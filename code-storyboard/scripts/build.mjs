#!/usr/bin/env node
// 사용법: node build.mjs <이름>.flow.json   → 검사를 통과하면 같은 자리에 <이름>.html을 만든다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASSETS, ENGINE, check } from './check.mjs';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ASKS = { sequence: '누가 누구에게 말하나', data: '숫자가 어떻게 나오나', flow: '어떤 길로 가나', state: '지금 무엇을 할 수 있나', architecture: '무엇이 어디에 있나', error: '어디서 왜 멈췄나', diff: '무엇이 달라졌나', impact: '어디까지 바뀌나' };

export function build(file) {
  const full = path.resolve(file);
  const html = full.replace(/(\.flow)?\.json$/i, '') + '.html';
  // 예전 결과가 새 결과로 오해받지 않도록 먼저 지운다. 이 프로그램이 만든 파일만 지운다.
  const stale = () => { if (fs.existsSync(html) && fs.readFileSync(html, 'utf8').includes('<!--code-storyboard-->')) fs.unlinkSync(html); };
  let doc;
  try { doc = JSON.parse(fs.readFileSync(full, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { stale(); return { errors: [`JSON 문법 오류: ${e.message}`] }; }
  const { errors, views } = check(doc, path.dirname(full));
  if (errors.length) { stale(); return { errors: [...new Set(errors)] }; }
  if (fs.existsSync(html) && !fs.readFileSync(html, 'utf8').includes('<!--code-storyboard-->')) return { errors: [`${html}: 다른 파일이 이미 있습니다. JSON의 이름을 바꾸세요.`] };
  fs.writeFileSync(html, page(views), 'utf8');
  return { errors: [], html, kinds: views.map((v) => v.label), proofs: views.reduce((n, v) => n + v.ev.length, 0), guesses: views.flatMap((v) => v.guesses), pairs: views.flatMap((v) => v.ev) };
}

// 뜻이 맞는지는 프로그램이 판단할 수 없다. 화면의 말과 실제 코드를 나란히 보여 주어 모델이 스스로 대조하게 한다.
export const recheck = (r) => `끝내기 전에 아래 짝을 한 번 읽으세요. 왼쪽은 화면에 나오는 말, 오른쪽은 실제 코드입니다. 날짜, 주기, 숫자, "이상/초과", 예와 아니요의 방향이 다르면 고쳐서 다시 저장하고, 모두 맞으면 답하세요.\n${r.pairs.map((e) => `- ${e.label} | ${e.file}:${e.line} | ${e.code.slice(0, 160)}`).join('\n')}`;

function page(views) {
  const V = views.map((v) => {
    const facts = v.doc.facts ? `<div class="facts">${v.doc.facts.map(([k, t]) => `<div><b>${esc(k)}</b><span>${esc(t)}</span></div>`).join('')}</div>` : '';
    const foot = `<div class="foot">${v.doc.note ? `<p>${esc(v.doc.note)}</p>` : ''}${v.guesses.map((g) => `<p class="warn">확인 필요: ${esc(g)}</p>`).join('')}<details><summary>근거 코드 ${v.ev.length}곳</summary><ul>${v.ev.map((e) => `<li>${esc(e.label)} <code>${esc(e.file)}:${e.line}</code></li>`).join('')}</ul></details></div>`;
    return { label: v.label, doc: v.doc, extra: facts + foot };
  });
  const tabs = V.length < 2 ? '' : `<div class="tabs few" role="tablist">${views.map((v, i) => `<button role="tab" data-v="${i}"><b>${v.label}</b><span>${ASKS[v.template]}</span></button>`).join('')}</div>`;
  const css = fs.readFileSync(path.join(ASSETS, 'style.css'), 'utf8');
  return `<!DOCTYPE html><!--code-storyboard--><html lang="ko" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(V[0].doc.title)}</title><style>${css}</style></head><body><main>
<header><h1></h1><div class="sw" role="group" aria-label="테마"><button data-t="light">라이트</button><button data-t="dark">다크</button></div></header>
${tabs}<div id="p"></div><div id="x"></div></main>
<script>${ENGINE}</script><script>
const VIEWS=${JSON.stringify(V).replace(/</g, '\\u003c')};const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),qs=new URLSearchParams(location.search);let cur,at=0;
const theme=t=>{document.documentElement.dataset.theme=t;$$('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t))};$$('[data-t]').forEach(b=>b.onclick=()=>theme(b.dataset.t));theme(qs.get('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
const open=(i,step)=>{cur?.stop();at=i;$('h1').textContent=VIEWS[i].doc.title;$$('[data-v]').forEach(b=>b.setAttribute('aria-selected',+b.dataset.v===i));cur=player($('#p'),VIEWS[i].doc,{step});$('#x').innerHTML=VIEWS[i].extra};
$$('[data-v]').forEach(b=>b.onclick=()=>open(+b.dataset.v));open(+(qs.get('v')||0),qs.has('step')?+qs.get('step'):undefined);
addEventListener('beforeprint',()=>{theme('light');open(at,VIEWS[at].doc.steps.length-1)});
</script></body></html>`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file || !fs.existsSync(file)) { console.error('사용법: node build.mjs <이름>.flow.json'); process.exit(1); }
  const r = build(file);
  if (r.errors.length) { console.error(`HTML을 만들지 않았습니다. 고칠 항목 ${r.errors.length}개\n${r.errors.map((e) => `- ${e}`).join('\n')}`); process.exit(1); }
  console.log(`만든 파일: ${r.html}\n도식: ${r.kinds.join(', ')}\n원본과 대조한 근거: ${r.proofs}곳${r.guesses.length ? `\n확인 필요:\n${r.guesses.map((g) => `- ${g}`).join('\n')}` : ''}\n${recheck(r)}`);
}
