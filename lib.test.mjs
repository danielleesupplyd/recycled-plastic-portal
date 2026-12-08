// Run: node lib.test.mjs
import assert from 'node:assert/strict';
import { html, raw, safeUrl, telOf, mailOf, pick, inSpec, stageCounts, toRow } from './lib.js';

assert.equal(String(html`<b>${'<img onerror=x>'}</b>`), '<b>&lt;img onerror=x&gt;</b>');
assert.equal(String(html`<i>${raw('<em>ok</em>')}${['a', '&']}${null}${false}</i>`), '<i><em>ok</em>a&amp;</i>');
assert.equal(String(html`<a title="${'" onclick="x'}">`), '<a title="&quot; onclick=&quot;x">');

assert.equal(safeUrl('javascript:alert(1)'), '');
assert.equal(safeUrl('https://cntk.co.kr (보안 인증서 오류)'), 'https://cntk.co.kr');
assert.equal(safeUrl(' http://e-cycle.or.kr/about/branches/'), 'http://e-cycle.or.kr/about/branches/');
assert.equal(telOf('031-353-4092 (진주지점 070-4600-0152)'), '0313534092');
assert.equal(telOf('+84 2743 799 656'), '+842743799656');
assert.equal(telOf('확인 필요'), '');
assert.equal(mailOf('iokhan@iokhan.net / upion@vietkhai-int.com'), 'iokhan@iokhan.net');

assert.deepEqual(pick({ title_ko: '가', title_zh: null }, 'title', 'zh'), { text: '가', lang: 'ko' });
assert.deepEqual(pick({ title_ko: '가', title_zh: '甲' }, 'title', 'zh'), { text: '甲', lang: 'zh' });
assert.equal(pick({}, 'title', 'ko'), null);

assert.equal(inSpec(14.2, 8, 20), true);
assert.equal(inSpec(1.8, null, 1.5), false);
assert.equal(inSpec(20, 20, null), true);
assert.equal(inSpec('', 1, 2), null);

const c = stageCounts([{ material: 'PP', stage: 'rfq' }, { material: 'PP', stage: 'rfq' }, { material: 'ABS', stage: 'fail' }]);
assert.equal(c.PP.rfq, 2);
assert.equal(c.ABS.candidate, 0);

assert.deepEqual(toRow([['price', ' 520 '], ['note_ko', ''], ['materials[]', 'PP'], ['materials[]', 'ABS']], ['price']),
  { price: 520, note_ko: null, materials: ['PP', 'ABS'] });
console.log('lib ok');

// Both languages carry the same keys
const { T } = await import('./i18n.js');
const missing = [...Object.keys(T.ko).filter((k) => !(k in T.zh)), ...Object.keys(T.zh).filter((k) => !(k in T.ko))];
assert.deepEqual(missing, [], `i18n key mismatch: ${missing}`);
console.log('i18n ok');
