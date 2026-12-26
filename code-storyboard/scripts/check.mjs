// 입력(JSON)을 검사하고, 그리는 엔진이 쓰는 자료로 바꾼다. 문제마다 위치와 고치는 방법을 돌려준다.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets');
export const ENGINE = ['data', 'seq', 'flow', 'grid', 'arch', 'diff', 'state', 'impact', 'ide', 'engine']
  .map((f) => fs.readFileSync(path.join(ASSETS, 'engine', `${f}.js`), 'utf8')).join('\n');
const ctx = vm.createContext({ matchMedia: () => ({ matches: true }), console });
vm.runInContext(`${ENGINE}\nthis.T=T;this.ICONS=Object.keys(ICON);this.IMPACT=IMPACT;`, ctx);

export const TEMPLATES = {
  sequence: '시퀀스', data: '데이터 변화', flow: '흐름도', state: '상태 변화',
  architecture: '구조도', error: '오류 지점', diff: '변경 전후', impact: '영향 범위',
};
const ROLES = { user: 0, screen: 1, server: 2, db: 3, external: 3 };

// 질문에 뚜렷한 신호가 있는데 맞는 도식이 하나도 없으면 다시 고르게 한다.
const SIGNALS = [
  [/오류|에러|장애|버그|exception/i, ['error', 'diff'], '오류의 원인을 묻는 질문'],
  [/(고치|바꾸|수정하|변경하|늘리|줄이|지우|없애)면|영향|어디까지 (바|손)/, ['impact'], '고쳤을 때의 영향을 묻는 질문'],
  [/전후|전이랑 후|(뭐|무엇|어디)가? ?(어떻게 )?(바뀌었|달라졌|바뀐|달라진)|바뀐 ?(점|거|것|내용)|변경 ?(점|내용|사항)/, ['diff'], '달라진 점을 묻는 질문'],
  [/(숫자|수량|합계|금액|건수|값|데이터)[^?]{0,14}(어디서|어떻게 (나|계산|만들|구)|왜 이)/, ['data'], '숫자가 만들어지는 과정을 묻는 질문'],
  [/구조|아키텍처|전체 그림|어떤 시스템|시스템.{0,8}(구성|연결)/, ['architecture'], '전체 구성을 묻는 질문'],
];

const JARGON = [
  [/\bAPI\b/i, '서버에 부탁'], [/\bDTO\b|\bVO\b/i, '자료'], [/\bnull\b|널 ?값/i, '빈칸'], [/\bSELECT\b/i, '찾기'],
  [/\bINSERT\b/i, '저장'], [/\bUPDATE\b/i, '고치기'], [/\bJOIN\b|조인/i, '합치기'], [/\bGROUP BY\b/i, '모으기'],
  [/쿼리|\bSQL\b/i, 'DB에 물어보기'], [/\bMapper\b|매퍼|\bController\b|컨트롤러|\bService\b|서비스/i, '서버'],
  [/\bException\b|예외/i, '오류'], [/파라미터|\bparameter/i, '조건'], [/렌더링/, '화면에 나오기'], [/함수|메서드/, '처리'],
  [/트랜잭션/, '한 번에 저장'], [/컬럼/, '항목'], [/\bSTATUS\b/i, '상태'], [/테이블/, '표나 기록'], [/호출/, '부탁'], [/\b[a-z]+[A-Z]\w*\b|\b[A-Za-z]+_\w+\b/, '한글 업무 용어'],
];
const len = (s) => [...String(s)].length;
const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
export function findLoose(hay, needle) {
  const words = String(needle).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const m = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')).exec(hay);
  return m && { line: hay.slice(0, m.index).split('\n').length, text: m[0] };
}

export function check(doc, base) {
  const errors = [];
  const err = (w, m) => errors.push(`${w}: ${m}`);
  if (!obj(doc)) return { errors: ['전체: {"question", "root", "views"} 객체여야 합니다.'], views: [] };

  const text = (v, w, max, { plain = true, end = false, allow } = {}) => {
    if (typeof v !== 'string' || !v.trim()) { err(w, '글자를 써야 합니다. 비어 있거나 문자열이 아닙니다.'); return ''; }
    if (len(v) > max) err(w, `"${v}"은(는) ${len(v)}자입니다. ${max}자 이하로 핵심만 남기세요.`);
    if (plain) for (const [re, alt] of JARGON) {
      const m = v.match(re);
      if (m && !allow?.test(m[0])) err(w, `어려운 말 "${m[0]}"이(가) 있습니다. "${alt}"처럼 쉬운 말로 바꾸세요.`);
    }
    if (end && !/[요다까?!]$/.test(v.trim())) err(w, `"${v}"을(를) "~해요"로 끝나는 한 문장으로 쓰세요.`);
    return v.trim();
  };
  const say = (v, w) => text(v, w, 22, { end: true });
  const list = (v, w, min, max) => {
    if (!Array.isArray(v)) { err(w, '배열이어야 합니다.'); return []; }
    if (v.length < min || v.length > max) err(w, `${v.length}개입니다. ${min}~${max}개여야 합니다.${v.length > max ? ' 핵심만 남기거나 도식을 나누세요.' : ''}`);
    return v;
  };
  const icon = (v, w) => { if (v !== undefined && !ctx.ICONS.includes(v)) err(w, `"${v}" 아이콘은 없습니다. ${ctx.ICONS.join(', ')} 중에서 고르거나 빼세요.`); return v; };
  const unique = (names, w) => { const d = names.find((n, i) => names.indexOf(n) !== i); if (d) err(w, `"${d}"이(가) 두 번 나옵니다. 이름을 서로 다르게 쓰세요.`); };
  const ref = (v, names, w) => { if (!names.includes(v)) err(w, `"${v}"은(는) 없는 이름입니다. ${names.join(', ')} 중 하나를 글자까지 똑같이 쓰세요.`); return v; };

  // ── 원본 코드 ──
  text(doc.question, 'question', 200, { plain: false });
  const root = typeof doc.root === 'string' ? path.resolve(base, doc.root) : null;
  if (!root || !fs.existsSync(root) || !fs.statSync(root).isDirectory()) { err('root', `소스 최상위 폴더의 경로를 쓰세요. 이 JSON 파일이 있는 폴더(${base}) 기준의 상대 경로나 절대 경로입니다.`); return { errors, views: [] }; }
  const open = (f, w) => {
    if (typeof f !== 'string') { err(w, '파일 경로를 쓰세요.'); return null; }
    const full = path.resolve(root, f);
    if (!full.startsWith(root + path.sep) || !fs.existsSync(full) || !fs.statSync(full).isFile()) { err(w, `"${f}" 파일이 없습니다. root(${root}) 기준 상대 경로로 쓰세요.`); return null; }
    return fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  };
  const find = (f, code, w) => {
    const body = open(f, `${w}.file`);
    if (body === null) return null;
    if (typeof code !== 'string' || code.replace(/\s/g, '').length < 8) { err(`${w}.code`, '근거가 되는 줄을 원본에서 그대로 복사하세요. 8자 이상이어야 합니다.'); return null; }
    const hit = findLoose(body, code);
    if (!hit) { err(`${w}.code`, `"${f}"에 "${code}"이(가) 없습니다. 파일을 다시 열고 그대로 복사하세요. "..."으로 줄이면 안 됩니다.`); return null; }
    return { ...hit, lines: body.split('\n') };
  };

  const view = (v, w) => {
    const ev = []; const guesses = [];
    // 근거: 원본의 한 줄을 대거나, 확인하지 못한 이유를 밝힌다
    const proof = (o, w2, label) => {
      if (obj(o.src)) { const h = find(o.src.file, o.src.code, `${w2}.src`); if (h) ev.push({ label, file: o.src.file, line: h.line, code: h.lines[h.line - 1].trim() }); return true; }
      if (typeof o.guess === 'string') { guesses.push(`${label}: ${text(o.guess, `${w2}.guess`, 60, { plain: false })}`); return true; }
      err(w2, '근거가 없습니다. "src": {"file", "code"}에 원본의 한 줄을 넣으세요. 코드에서 확인하지 못했다면 "guess": "이유"를 쓰세요.');
      return false;
    };
    const snippet = (c, w2) => {
      const h = find(c.file, c.code, w2);
      if (!h) return null;
      const a = Math.max(1, h.line - 3); let L = h.lines.slice(a - 1, h.line + 4);
      const cut = Math.min(...L.filter((t) => t.trim()).map((t) => t.match(/^\s*/)[0].length));
      L = L.map((t) => t.slice(cut).replace(/\t/g, '  '));
      const ext = path.extname(c.file).slice(1).toLowerCase();
      ev.push({ label: c.note ?? '코드', file: c.file, line: h.line, code: h.lines[h.line - 1].trim() });
      return { path: c.file.replace(/\\/g, '/'), lang: { ts: 'ts', tsx: 'ts', js: 'ts', jsx: 'ts', vue: 'ts', xml: 'xml', sql: 'sql' }[ext] ?? 'java', start: a, hot: h.line, lines: L };
    };
    const title = text(v.title, `${w}.title`, 24);
    const out = { template: v.template, title };
    const B = {};

    B.sequence = (isErr) => {
      const names = list(v.actors, `${w}.actors`, 2, 5).map((a, i) => {
        if (!(a?.role in ROLES)) err(`${w}.actors[${i}].role`, `${Object.keys(ROLES).join(', ')} 중에서 고르세요.`);
        return text(a?.name, `${w}.actors[${i}].name`, 7);
      });
      unique(names, `${w}.actors`);
      out.template = 'sequence'; out.actors = v.actors.map((a) => ({ id: a.name, role: a.role, name: a.name }));
      const S = list(v.steps, `${w}.steps`, 3, 10); const asked = [];
      out.steps = S.map((s, i) => {
        const p = `${w}.steps[${i}]`; ref(s.from, names, `${p}.from`); ref(s.to, names, `${p}.to`);
        if (i && S[i - 1].to !== s.from) err(`${p}.from`, `앞 단계가 "${S[i - 1].to}"에서 끝났으므로 "${S[i - 1].to}"에서 시작해야 합니다. 중간 단계가 빠졌으면 넣으세요.`);
        const q = asked.findLastIndex((o) => o.from === s.to && o.to === s.from); const answer = s.from !== s.to && q >= 0;
        if (answer) asked.splice(q); else if (s.from !== s.to) asked.push(s);
        if (!answer || s.src || s.guess) proof(s, p, s.say); // 대답은 부탁할 때의 근거를 따른다
        if (s.fail && !isErr) err(`${p}.fail`, 'fail은 template이 "error"일 때만 씁니다.');
        return { from: s.from, to: s.to, word: text(s.word, `${p}.word`, 12), say: say(s.say, `${p}.say`), icon: icon(s.icon, `${p}.icon`), ...(s.fail ? { fail: true } : {}) };
      });
    };

    B.error = () => {
      B.sequence(true);
      const f = v.steps?.filter((s) => s.fail) ?? [];
      if (f.length !== 1 || !v.steps.at(-1).fail) err(`${w}.steps`, '마지막 단계 하나에만 "fail": true를 넣으세요. 멈춘 뒤의 단계는 쓰지 않습니다.');
      const files = list(v.code, `${w}.code`, 1, 2).map((c, i) => {
        const p = `${w}.code[${i}]`; const s = snippet(c, p); if (!s) return null;
        if (c.mark && !s.lines[s.hot - s.start].includes(c.mark)) err(`${p}.mark`, `문제의 줄에 "${c.mark}"이(가) 없습니다. 그 줄의 일부를 그대로 쓰거나 빼세요.`);
        return { ...s, role: text(c.role, `${p}.role`, 12), note: text(c.note, `${p}.note`, 24, { allow: /null/i }), mark: c.mark };
      }).filter(Boolean);
      let log;
      if (v.log !== undefined) {
        const h = find(v.log?.file, v.log?.code, `${w}.log`);
        if (h) {
          const i = h.line - 1; log = [h.lines[i], ...h.lines.slice(i + 1).filter((t) => /^\s+at /.test(t)).slice(0, 1)].join('\n').trim();
          // 오류 기록이 가리키는 줄과 도식의 문제 지점을 맞춰 본다
          const frames = [...h.lines.slice(i, i + 40).join('\n').matchAll(/\(([\w$]+\.\w+):(\d+)\)/g)].map((m) => [m[1], +m[2]]);
          const all = files.length && frames.length ? walk(root) : [];
          const top = frames.find(([n]) => all.some((x) => path.basename(x) === n)); // 맨 위에 있는 우리 소스
          if (top && !files.some((x) => path.basename(x.path) === top[0] && Math.abs(x.hot - top[1]) <= 5)) err(`${w}.code`, `오류 기록은 ${top[0]}의 ${top[1]}번째 줄에서 멈췄다고 합니다. 그 줄을 code에 넣으세요.`);
        }
      }
      out.code = { files, ...(log ? { log } : {}) };
      const F = v.facts ?? {};
      out.facts = [['증상', 'symptom'], ['원인', 'cause'], ['해결', 'fix']].map(([k, id]) => [k, text(F[id], `${w}.facts.${id}`, 40)]);
      if (!['confirmed', 'likely'].includes(v.verdict)) err(`${w}.verdict`, '"confirmed"(기록과 코드로 확인함) 또는 "likely"(아직 추정)를 쓰세요.');
      if (v.verdict === 'confirmed' && !log) err(`${w}.verdict`, '오류 기록(log)이 없으면 원인을 확인했다고 할 수 없습니다. log를 넣거나 "likely"로 쓰세요.');
      if (v.verdict === 'likely') { out.facts[1][0] = '원인(추정)'; guesses.push('원인은 아직 추정입니다.'); }
    };

    B.data = () => {
      if (!(v.place?.role in ROLES)) err(`${w}.place.role`, '실제로 계산하는 곳을 쓰세요: db, server, screen 중 하나입니다.');
      out.place = { role: v.place?.role, name: text(v.place?.name, `${w}.place.name`, 8) }; out.screen = text(v.screen, `${w}.screen`, 14);
      out.rows = list(v.rows, `${w}.rows`, 2, 8).map((r, i) => {
        const p = `${w}.rows[${i}]`;
        if (typeof r.value !== 'number' || !(r.value > 0)) err(`${p}.value`, '0보다 큰 숫자를 쓰세요.');
        if (typeof r.keep !== 'boolean') err(`${p}.keep`, '계산에 들어가면 true, 빠지면 false를 쓰세요.');
        return { label: text(r.label, `${p}.label`, 9), group: text(r.group, `${p}.group`, 8), value: r.value, keep: r.keep, ...(r.keep ? {} : { why: text(r.why, `${p}.why`, 14) }) };
      });
      const kept = out.rows.filter((r) => r.keep); const groups = new Set(kept.map((r) => r.group));
      if (!kept.length) err(`${w}.rows`, '계산에 들어가는 기록이 하나도 없습니다.');
      if (kept.length === groups.size) err(`${w}.rows`, '더해지는 기록이 없습니다. 같은 group에 keep이 true인 기록을 2개 이상 넣으세요. 원래 더하지 않는 화면이라면 template을 "sequence"로 바꾸세요.');
      if (groups.size > 4) err(`${w}.rows`, 'group은 4개까지만 씁니다.');
      const phases = ['show', ...(kept.length < out.rows.length ? ['filter'] : []), ...(groups.size > 1 ? ['gather'] : []), 'add', 'result'];
      out.steps = phases.map((phase) => ({ phase, say: say(v.say?.[phase], `${w}.say.${phase}`) }));
      list(v.sources, `${w}.sources`, 1, 4).forEach((s, i) => proof(s, `${w}.sources[${i}]`, s.label ?? '계산'));
      out.note = '숫자는 이해를 돕기 위한 예시예요.';
    };

    B.flow = () => {
      const N = list(v.nodes, `${w}.nodes`, 3, 9); const names = N.map((n, i) => text(n.name, `${w}.nodes[${i}].name`, 12)); unique(names, `${w}.nodes`);
      const edges = [];
      out.nodes = N.map((n, i) => {
        const p = `${w}.nodes[${i}]`; const ask = n.kind === 'ask';
        if (n.kind !== undefined && !['ask', 'stop', 'done'].includes(n.kind)) err(`${p}.kind`, 'ask(질문), stop(예외), done(끝) 중에서 고르거나 빼세요.');
        for (const k of ask ? ['yes', 'no'] : n.next === undefined ? [] : ['next']) { ref(n[k], names, `${p}.${k}`); edges.push([n.name, n[k]]); }
        if (ask && !/\?$/.test(n.name)) err(`${p}.name`, '질문은 "~나요?"로 끝나야 합니다.');
        if (!ask && (n.yes || n.no)) err(p, 'yes와 no는 kind가 "ask"일 때만 씁니다.');
        if (ask) proof(n, p, n.name); else if (n.src || n.guess) proof(n, p, n.name);
        return { id: n.name, label: n.name, kind: n.kind, icon: icon(n.icon, `${p}.icon`), next: n.next, yes: n.yes, no: n.no };
      });
      if (!N.some((n) => n.kind === 'ask')) err(`${w}.nodes`, '갈라지는 조건이 없습니다. 조건 없이 차례대로 일어나는 일이라면 template을 "sequence"로 바꾸세요.');
      const S = list(v.steps, `${w}.steps`, 3, 10);
      out.steps = S.map((s, i) => {
        const p = `${w}.steps[${i}]`; ref(s.at, names, `${p}.at`);
        if (i && !s.restart && !edges.some(([a, b]) => a === S[i - 1].at && b === s.at)) err(`${p}.at`, `"${S[i - 1].at}"에서 "${s.at}"(으)로 바로 가는 길이 없습니다. 사이의 단계를 넣거나, 다른 경우를 새로 보여 주는 것이면 "restart": true를 넣으세요.`);
        return { at: s.at, say: say(s.say, `${p}.say`), ...(s.restart ? { restart: true } : {}) };
      });
    };

    B.state = () => {
      const N = list(v.states, `${w}.states`, 3, 7); const names = N.map((n, i) => text(n.name, `${w}.states[${i}].name`, 7)); unique(names, `${w}.states`);
      out.states = N.map((n, i) => ({ id: n.name, name: n.name, icon: icon(n.icon, `${w}.states[${i}].icon`) }));
      const A = list(v.actions, `${w}.actions`, 2, 10);
      out.actions = A.map((a, i) => { const p = `${w}.actions[${i}]`; ref(a.from, names, `${p}.from`); ref(a.to, names, `${p}.to`); proof(a, p, a.name); return [a.from, a.to, text(a.name, `${p}.name`, 7)]; });
      const S = list(v.steps, `${w}.steps`, 2, 8);
      out.steps = S.map((s, i) => {
        const p = `${w}.steps[${i}]`; ref(s.at, names, `${p}.at`);
        if (s.deny !== undefined) { ref(s.deny, A.map((a) => a.name), `${p}.deny`); if (A.some((a) => a.name === s.deny && a.from === s.at)) err(`${p}.deny`, `"${s.at}"에서는 "${s.deny}"을(를) 할 수 있습니다. 할 수 없는 행동만 deny에 쓰세요.`); }
        if (i && S[i - 1].at !== s.at && !A.some((a) => a.from === S[i - 1].at && a.to === s.at) && !s.restart) err(`${p}.at`, `"${S[i - 1].at}"에서 "${s.at}"(으)로 바로 바뀌는 행동이 없습니다.`);
        return { at: s.at, say: say(s.say, `${p}.say`), ...(s.deny ? { deny: s.deny } : {}), ...(s.restart ? { restart: true } : {}) };
      });
    };

    B.architecture = () => {
      const Z = list(v.systems, `${w}.systems`, 2, 6); const names = [];
      Z.forEach((z, i) => { if (!(z.role in ROLES)) err(`${w}.systems[${i}].role`, `${Object.keys(ROLES).join(', ')} 중에서 고르세요.`); text(z.name, `${w}.systems[${i}].name`, 7); list(z.items, `${w}.systems[${i}].items`, 1, 5).forEach((t, j) => names.push(text(t, `${w}.systems[${i}].items[${j}]`, 11))); });
      unique(names, `${w}.systems`);
      const used = [...new Set(Z.map((z) => ROLES[z.role]))].sort();
      out.zones = Z.map((z) => ({ col: used.indexOf(ROLES[z.role]), role: z.role, name: z.name, items: (z.items ?? []).map((t) => ({ id: t, name: t })) }));
      const L = list(v.links, `${w}.links`, 1, 12); L.forEach((l, i) => { const p = `${w}.links[${i}]`; ref(l.from, names, `${p}.from`); ref(l.to, names, `${p}.to`); proof(l, p, `${l.from} → ${l.to}`); });
      out.links = L.map((l) => [l.from, l.to]);
      out.steps = list(v.steps, `${w}.steps`, 2, 8).map((s, i) => {
        const p = `${w}.steps[${i}]`; ref(s.to, names, `${p}.to`);
        if (s.from !== undefined && !L.some((l) => l.from === s.from && l.to === s.to)) err(p, `links에 "${s.from}" → "${s.to}"이(가) 없습니다. links에 있는 방향 그대로 쓰세요.`);
        return { say: say(s.say, `${p}.say`), to: s.to, ...(s.from ? { from: s.from } : {}), ...(s.icon ? { icon: icon(s.icon, `${p}.icon`) } : {}) };
      });
    };

    B.diff = () => {
      out.rows = list(v.rows, `${w}.rows`, 1, 4).map((r, i) => { const p = `${w}.rows[${i}]`; return { label: text(r.label, `${p}.label`, 10), before: text(r.before, `${p}.before`, 14), after: text(r.after, `${p}.after`, 14), ...(r.bad ? { bad: true } : {}), ...(r.worse ? { worse: true } : {}) }; });
      v.rows.forEach((r, i) => { if (r.bad && r.worse) err(`${w}.rows[${i}]`, 'bad(전이 문제)와 worse(후가 나빠짐)를 함께 쓸 수 없습니다. 하나만 남기세요.'); });
      if (out.rows.every((r) => r.before === r.after)) err(`${w}.rows`, '달라진 것이 없습니다.');
      out.steps = ['before', 'after'].map((phase) => ({ phase, say: say(v.say?.[phase], `${w}.say.${phase}`) }));
      if (!['proposed', 'applied'].includes(v.status)) err(`${w}.status`, '"proposed"(아직 고치지 않은 제안) 또는 "applied"(이미 고침)를 쓰세요.');
      if (!obj(v.code)) { proof(v, w, '변경 내용'); return; }
      const c = v.code; const p = `${w}.code`; const done = v.status === 'applied';
      if (typeof c.before !== 'string' || typeof c.after !== 'string' || c.before.trim() === c.after.trim()) { err(p, 'before와 after에 서로 다른 한 줄을 쓰세요.'); return; }
      const s = snippet({ file: c.file, code: done ? c.after : c.before }, p); if (!s) { err(p, done ? 'status가 "applied"이면 after가 원본에 있어야 합니다.' : 'status가 "proposed"이면 before가 원본에 있어야 합니다.'); return; }
      const k = s.hot - s.start; const pad = s.lines[k].match(/^\s*/)[0]; const now = s.lines[k];
      s.lines[k] = done ? pad + c.before.trim() : now; s.after = done ? now : pad + c.after.trim(); s.role = done ? '바뀐 줄' : '바꿀 줄(제안)';
      out.code = { files: [s] }; out.steps.push({ phase: 'code', code: true, say: say(v.say?.code, `${w}.say.code`) });
      if (!done) out.note = '아직 고치지 않은 제안이에요.';
    };

    B.impact = () => {
      const R = v.target ?? {}; const names = [text(R.name, `${w}.target.name`, 11)];
      const C = list(v.columns, `${w}.columns`, 1, 3); C.forEach((c, i) => { text(c.name, `${w}.columns[${i}].name`, 7, { allow: /쿼리/ }); list(c.items, `${w}.columns[${i}].items`, 1, 5).forEach((t, j) => names.push(text(t, `${w}.columns[${i}].items[${j}]`, 11, { allow: /쿼리/ }))); }); unique(names, `${w}.columns`);
      out.root = { id: R.name, name: R.name, icon: icon(R.icon, `${w}.target.icon`) ?? 'box' };
      out.cols = C.map((c) => ({ name: c.name, items: (c.items ?? []).map((t) => ({ id: t, name: t, ...(/화면/.test(c.name) ? { icon: 'screen' } : {}) })) }));
      const L = list(v.links, `${w}.links`, 1, 14); L.forEach((l, i) => { const p = `${w}.links[${i}]`; ref(l.from, names, `${p}.from`); ref(l.to, names, `${p}.to`); proof(l, p, `${l.from} → ${l.to}`); });
      out.links = L.map((l) => [l.from, l.to]); out.unsure = L.filter((l) => l.guess).map((l) => [l.from, l.to]);
      // 빠뜨린 곳이 없는지 원본 전체에서 이름을 찾아 확인한다
      const words = list(R.keywords, `${w}.target.keywords`, 1, 4).filter((k) => typeof k === 'string' && k.length > 2);
      const seen = new Set([...L.map((l) => l.src?.file), ...(v.ignore ?? []).map((x, i) => { text(x.why, `${w}.ignore[${i}].why`, 60, { plain: false }); return x.file; })].filter(Boolean).map((f) => path.resolve(root, f)));
      const miss = words.length ? grep(root, words).filter((f) => !seen.has(f)) : [];
      if (miss.length) err(`${w}.links`, `${words.join(', ')}이(가) 나오는데 도식에 없는 파일이 있습니다: ${miss.slice(0, 8).map((f) => path.relative(root, f).replace(/\\/g, '/')).join(', ')}${miss.length > 8 ? ` 외 ${miss.length - 8}개` : ''}. 파일을 열어 보고, 영향이 있으면 links의 근거로 넣고, 없으면 "ignore": [{"file", "why"}]에 이유를 쓰세요.`);
      if (errors.length) return;
      const hit = ctx.IMPACT.reach({ ...out, steps: [] });
      out.steps = [{ level: 0, say: '여기를 고쳐요' }];
      out.cols.forEach((c, i) => {
        const h = c.items.map((t) => hit[t.id]).filter(Boolean); const n = h.length; const q = h.filter((x) => x === 2).length;
        if (n) out.steps.push({ level: i + 1, say: q ? `${c.name} ${n}개 중 ${q}개는 확인이 필요해요` : i === out.cols.length - 1 ? `${c.name} ${n}개를 확인해요` : `${c.name} ${n}개가 바뀌어요` });
      });
      if (out.steps.length === 1) err(`${w}.links`, '"target"의 이름에서 시작하는 연결이 없습니다.');
    };

    const before = errors.length;
    try { B[v.template](); } catch (e) { err(w, `형식이 맞지 않습니다(${e.message}). references/${v.template}.md의 예시와 비교하세요.`); }
    if (errors.length === before && out.steps) out.steps.forEach((s, k) => { try { const h = ctx.T[out.template](JSON.parse(JSON.stringify(out)), k); if (/NaN|undefined/.test(h)) err(w, `${k + 1}번째 장면을 그릴 수 없습니다. 빠진 값이 있는지 확인하세요.`); } catch (e) { if (!errors.some((x) => x.endsWith(e.message))) err(w, e.message); } });
    return { template: v.template, label: TEMPLATES[v.template], doc: out, ev, guesses };
  };

  const V = list(doc.views, 'views', 1, 3); const kinds = V.map((v) => v?.template);
  V.forEach((v, i) => { if (!TEMPLATES[v?.template]) err(`views[${i}].template`, `${Object.keys(TEMPLATES).join(', ')} 중에서 고르세요.`); });
  unique(kinds, 'views');
  if (errors.some((e) => /^views/.test(e))) return { errors, views: [] };
  const views = V.map((v, i) => view(v, `views[${i}]`));
  // 신호가 여러 개면 그중 하나만 맞아도 통과시킨다
  const heard = SIGNALS.filter(([re]) => re.test(doc.question ?? ''));
  if (heard.length && !heard.some(([, ok]) => ok.some((t) => kinds.includes(t))) && !(typeof doc.routeReason === 'string' && len(doc.routeReason) >= 10)) {
    const [, ok, what] = heard[0];
    err('views', `${what}으로 보이는데 ${ok.map((t) => `"${t}"(${TEMPLATES[t]})`).join(' 또는 ')}이(가) 없습니다. SKILL.md의 표를 다시 보고 고르세요. 지금 도식이 정말 맞다면 "routeReason"에 이유를 쓰세요.`);
  }
  return { errors, views };
}

const SKIP = /^(node_modules|target|build|dist|out|bin|\..*)$/; const TXT = /\.(java|kt|xml|sql|jsx?|tsx?|vue|jsp|html|py|cs|properties|ya?ml)$/i;
function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (!SKIP.test(e.name)) walk(f, out); } else if (TXT.test(e.name)) out.push(f); }
  return out;
}
function grep(root, words) {
  const re = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'));
  return walk(root).filter((f) => !(f.endsWith('.html') && fs.existsSync(f.replace(/\.html$/, '.flow.json'))) && fs.statSync(f).size < 2e6 && re.test(fs.readFileSync(f, 'utf8')));
}
