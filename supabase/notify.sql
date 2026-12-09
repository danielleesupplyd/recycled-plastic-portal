-- Telegram alerts to the portal owner. Run once in the SQL editor, after schema.sql.
-- Secrets live in Supabase Vault, never in this file:
--   select vault.create_secret('<bot token>', 'tg_bot_token');
--   select vault.create_secret('<chat id>', 'tg_chat_id');
--   select vault.create_secret('<owner email>', 'owner_email');
-- With no secrets stored, every alert is a silent no-op.

create extension if not exists pg_net with schema extensions;
alter table public.members add column if not exists last_seen_at timestamptz;

-- Send one Telegram message. Never raises: a failed alert must not block a signup or a save.
create or replace function public.notify_admin(msg text, path text default '') returns void
language plpgsql security definer set search_path = public as $$
declare
  tok text;
  chat text;
begin
  select decrypted_secret into tok from vault.decrypted_secrets where name = 'tg_bot_token';
  select decrypted_secret into chat from vault.decrypted_secrets where name = 'tg_chat_id';
  if tok is null or chat is null then return; end if;
  perform net.http_post(
    url := 'https://api.telegram.org/bot' || tok || '/sendMessage',
    body := jsonb_build_object('chat_id', chat, 'disable_web_page_preview', true,
      'text', left(msg, 3500) || E'\nhttps://danielleesupplyd.github.io/recycled-plastic-portal/' || coalesce(path, '')),
    headers := '{"Content-Type": "application/json"}'::jsonb);
exception when others then null;
end $$;

-- The owner's own actions and SQL-editor runs (no logged-in user) stay quiet.
create or replace function public.quiet_actor() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_email() = 'system'
      or public.my_email() = coalesce((select lower(decrypted_secret) from vault.decrypted_secrets where name = 'owner_email'), '')
$$;

create or replace function public.member_label(e text) returns text
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select coalesce(nullif(name, ''), split_part(email, '@', 1)) || case role when 'buyer' then ' (바이어)' else ' (에이전시)' end
       from members where email = e),
    split_part(coalesce(e, '?'), '@', 1))
$$;

create or replace function public.label_ko(kind text, v text) returns text
language sql immutable as $$
  select coalesce(case kind
    when 'stage' then case v when 'candidate' then '후보' when 'rfq' then '견적요청' when 'quoted' then '견적수신'
      when 'sample_req' then '샘플요청' when 'sample_in' then '샘플수령' when 'pass' then '합격' when 'fail' then '불합격' when 'contract' then '계약' end
    when 'status' then case v when 'new' then '미연락' when 'contacted' then '연락함' when 'replied' then '회신받음'
      when 'negotiating' then '협의중' when 'hold' then '보류' when 'dropped' then '제외' end
    when 'task' then case v when 'open' then '할 일' when 'doing' then '진행중' when 'done' then '완료' end
  end, v)
$$;

-- Keys that changed between two row images, ignoring bookkeeping columns.
create or replace function public.changed_keys(n jsonb, o jsonb, ignore text[]) returns text[]
language sql immutable as $$
  select coalesce(array_agg(key order by key), '{}') from jsonb_each(n)
   where not key = any(ignore) and n->key is distinct from o->key
$$;

create or replace function public.alert_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  n jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  o jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  r jsonb := coalesce(n, o);
  who text;
  sup text;
  sid bigint;
  title text;
  verb text := case tg_op when 'INSERT' then '추가' when 'DELETE' then '삭제' else '수정' end;
  msg text;
  path text := '';
begin
  if public.quiet_actor() then return null; end if;
  who := public.member_label(public.my_email());
  sid := case when tg_table_name = 'suppliers' then (r->>'id')::bigint else (r->>'supplier_id')::bigint end;
  if tg_table_name = 'offer_costs' then
    select supplier_id, material into sid, title from offers where id = (r->>'offer_id')::bigint;
  end if;
  select name_ko into sup from suppliers where id = sid;
  -- Rows removed by a cascade from their supplier: the supplier alert already covers them.
  if tg_op = 'DELETE' and tg_table_name in ('offers', 'supplier_contacts', 'offer_costs') and sup is null then return null; end if;
  if sid is not null and sup is not null then path := '#/s/' || sid; end if;

  if tg_table_name = 'tasks' then
    title := coalesce(r->>'title_ko', r->>'title_zh');
    path := '#/tasks';
    if tg_op = 'UPDATE' then
      if n->>'status' is distinct from o->>'status' then
        msg := '📋 ' || who || ' · 업무 ' || public.label_ko('task', o->>'status') || '→' || public.label_ko('task', n->>'status') || ': ' || title;
      elsif cardinality(public.changed_keys(n, o, array['updated_at', 'supplier_id'])) > 0 then
        msg := '📋 ' || who || ' · 업무 수정: ' || title;
      end if;
    else
      msg := '📋 ' || who || ' · ' || case when tg_op = 'INSERT' and exists (select 1 from members where email = public.my_email() and role = 'buyer')
        then '업무 지시' else '업무 ' || verb end || ': ' || title;
    end if;
  elsif tg_table_name = 'notes' then
    if r->>'kind' <> 'note' then return null; end if; -- automatic stage/status logs are covered by their own row alerts
    if r->>'task_id' is not null then
      select coalesce(title_ko, title_zh) into title from tasks where id = (r->>'task_id')::bigint;
      path := '#/tasks';
    end if;
    msg := '💬 ' || who || ' · 메모' || coalesce(' · ' || coalesce(sup, title), '') || ': ' || left(coalesce(r->>'body_ko', r->>'body_zh', ''), 120);
  elsif tg_table_name = 'offers' then
    if tg_op = 'UPDATE' and n->>'stage' is distinct from o->>'stage' then
      msg := '🔖 ' || who || ' · ' || coalesce(sup, '?') || ' ' || (r->>'material') || ': ' || public.label_ko('stage', o->>'stage') || '→' || public.label_ko('stage', n->>'stage');
    elsif tg_op <> 'UPDATE' or cardinality(public.changed_keys(n, o, array['updated_at'])) > 0 then
      msg := '🔖 ' || who || ' · ' || coalesce(sup, '?') || ' ' || (r->>'material') || ' 품목 ' || verb
        || case when tg_op = 'UPDATE' then ' (' || array_to_string(public.changed_keys(n, o, array['updated_at']), ', ') || ')' else '' end;
    end if;
  elsif tg_table_name = 'suppliers' then
    if tg_op = 'UPDATE' and n->>'status' is distinct from o->>'status' then
      msg := '🏭 ' || who || ' · ' || (r->>'name_ko') || ' 연락 상태: ' || public.label_ko('status', o->>'status') || '→' || public.label_ko('status', n->>'status');
    elsif tg_op <> 'UPDATE' or cardinality(public.changed_keys(n, o, array['updated_at'])) > 0 then
      msg := '🏭 ' || who || ' · 공급사 ' || verb || ': ' || (r->>'name_ko');
      if tg_op = 'DELETE' then path := '#/suppliers'; end if;
    end if;
  elsif tg_table_name = 'supplier_contacts' then
    msg := '🔒 ' || who || ' · 연락처 ' || verb || ': ' || coalesce(sup, '?');
  elsif tg_table_name = 'offer_costs' then
    msg := '🔒 ' || who || ' · 원가 ' || verb || ': ' || coalesce(sup, '?') || ' ' || coalesce(title, '');
  elsif tg_table_name = 'members' then
    if tg_op = 'UPDATE' and cardinality(public.changed_keys(n, o, array['last_seen_at'])) = 0 then return null; end if; -- touch() only
    msg := '🔐 ' || who || ' · 참여자·권한 ' || verb || ': ' || (r->>'email')
      || case when tg_op = 'UPDATE' then ' (' || array_to_string(public.changed_keys(n, o, array['last_seen_at']), ', ') || ')' else '' end;
    path := '#/members';
  end if;

  if msg is not null then perform public.notify_admin(msg, path); end if;
  return null;
exception when others then return null; -- never block a save because of an alert
end $$;

do $$
declare t text;
begin
  foreach t in array array['tasks', 'offers', 'suppliers', 'supplier_contacts', 'offer_costs', 'members'] loop
    execute format('drop trigger if exists portal_alert on public.%I', t);
    execute format('create trigger portal_alert after insert or update or delete on public.%I for each row execute function public.alert_change()', t);
  end loop;
end $$;
drop trigger if exists portal_alert on public.notes;
create trigger portal_alert after insert on public.notes for each row execute function public.alert_change();

create or replace function public.alert_signup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.notify_admin('🆕 신규 가입: ' || coalesce(new.email, '?')
    || case when exists (select 1 from members where email = lower(new.email)) then ' (참여자 등록됨)'
            else ' (미등록 — 참여자·권한에서 등록해야 볼 수 있음)' end, '#/members');
  return new;
exception when others then return new;
end $$;
drop trigger if exists portal_signup_alert on auth.users;
create trigger portal_signup_alert after insert on auth.users for each row execute function public.alert_signup();

-- Called by the site on each session start: records the visit, alerts on the first visit of the day (Seoul time).
create or replace function public.touch() returns void
language plpgsql security definer set search_path = public as $$
declare
  me text := public.my_email();
  prev timestamptz;
begin
  select last_seen_at into prev from members where email = me;
  if not found then return; end if;
  update members set last_seen_at = now() where email = me;
  if not public.quiet_actor() and (prev is null or (prev at time zone 'Asia/Seoul')::date < (now() at time zone 'Asia/Seoul')::date) then
    perform public.notify_admin('👀 접속: ' || public.member_label(me), '#/members');
  end if;
end $$;

-- Only the site's touch() is callable from the browser; everything else runs inside triggers.
revoke execute on function public.notify_admin(text, text) from public, anon, authenticated;
revoke execute on function public.quiet_actor() from public, anon, authenticated;
revoke execute on function public.member_label(text) from public, anon, authenticated;
revoke execute on function public.alert_change() from public, anon, authenticated;
revoke execute on function public.alert_signup() from public, anon, authenticated;
revoke execute on function public.touch() from public, anon;
grant execute on function public.touch() to authenticated;
