# SUPPLY'D 재생 플라스틱 소싱 포털 · 再生塑料采购门户

에이전시(공급사 조사·보고)와 바이어(확인·업무 지시)가 함께 쓰는 한국어/중국어 간체 프로젝트 사이트입니다.

- 정적 사이트(HTML·CSS·JavaScript, 빌드 없음) → GitHub Pages
- 데이터·로그인: Supabase (Postgres + Auth + 행 단위 권한)
- 외부 CDN·웹폰트 없음 (중국 본토 접속 고려)

이 저장소에는 **코드만** 있습니다. 공급사·단가·연락처 데이터는 데이터베이스에만 저장되며, 로그인한 참여자에게 권한별로만 보입니다.

## 설정

1. Supabase 프로젝트를 만들고 SQL Editor에서 `supabase/schema.sql`(또는 데이터가 포함된 비공개 setup.sql)을 한 번 실행합니다.
2. Authentication → Providers → Email에서 "Confirm email"을 끕니다(참여자 메일함으로 인증 메일이 가지 않아도 가입되도록).
3. `config.js`에 Project URL과 publishable(anon) 키를 넣습니다. 이 두 값은 공개되어도 되는 값이며, 접근은 `schema.sql`의 권한 정책이 막습니다.

## 권한

참여자·권한 화면에서 관리자가 사람마다 켜고 끕니다: 관리자, 연락처 보기, 원가 보기, 공급사 정보 수정, 업무 작성·변경, 메모 작성. 마지막 관리자는 해제할 수 없습니다.

## 확인

```
node lib.test.mjs
```
