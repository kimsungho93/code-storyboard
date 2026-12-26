// Claude Code 훅. 스킬이 불린 뒤에만 움직인다.
//  - *.flow.json을 저장하면 바로 검사하고 HTML을 만든다. 틀린 곳은 모델에게 돌려준다.
//  - 검사에 걸린 파일이 남은 채로 끝내려 하면 한 번 붙잡는다.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const say = (o) => { process.stdout.write(JSON.stringify(o)); process.exit(0); };
let input;
try { input = JSON.parse(fs.readFileSync(0, 'utf8')); } catch { process.exit(0); }
const memo = path.join(os.tmpdir(), 'code-storyboard', `${String(input.session_id ?? 'x').replace(/[^\w-]/g, '')}.json`);
const load = () => { try { return JSON.parse(fs.readFileSync(memo, 'utf8')); } catch { return {}; } };
const keep = (s) => { fs.mkdirSync(path.dirname(memo), { recursive: true }); fs.writeFileSync(memo, JSON.stringify(s)); };

if (input.hook_event_name === 'Stop') {
  const left = Object.entries(load()).filter(([f, n]) => n && fs.existsSync(f));
  // 이미 한 번 붙잡았으면 놓아준다. 모델이 고치지 못하는 상황에서 끝없이 도는 것을 막는다.
  if (left.length && !input.stop_hook_active) say({ decision: 'block', reason: `아직 HTML이 만들어지지 않았습니다: ${left.map(([f]) => f).join(', ')}. 고칠 항목을 고쳐서 다시 저장하세요. 고칠 수 없는 항목이라면 어떤 항목이 왜 남았는지 사용자에게 그대로 알리세요.` });
  process.exit(0);
}

const f = input.tool_input?.file_path;
if (!f || !/\.flow\.json$/i.test(f)) process.exit(0);
const file = path.resolve(input.cwd ?? '.', f);
if (!fs.existsSync(file)) process.exit(0);
let r;
try { const m = await import('./build.mjs'); r = m.build(file); if (!r.errors.length) r.recheck = m.recheck(r); } catch (e) { r = { errors: [`검사 프로그램 오류: ${e.message}`] }; }
keep({ ...load(), [file]: r.errors.length });
if (r.errors.length) say({ decision: 'block', reason: `HTML을 만들지 않았습니다. 고칠 항목 ${r.errors.length}개\n${r.errors.slice(0, 15).map((e) => `- ${e}`).join('\n')}${r.errors.length > 15 ? `\n- 외 ${r.errors.length - 15}개` : ''}` });
say({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: `검사를 통과했습니다. 만든 파일: ${r.html} (도식: ${r.kinds.join(', ')}, 원본과 대조한 근거 ${r.proofs}곳)${r.guesses.length ? `\n사용자에게 알릴 "확인 필요": ${r.guesses.join(' / ')}` : ''}\n${r.recheck}` } });
