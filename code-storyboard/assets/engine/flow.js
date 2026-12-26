// 흐름도: 질문에 답이 켜지면 그 길로 물건이 이동한다. 윗줄은 정상 진행, 아랫줄은 예외 처리.
const FLOW=(()=>{
 // 속도(밀리초): 답이 켜지는 시간, 이동하는 시간, 도착한 뒤 읽는 시간
 const ANSWER=1400,GO=1600,READ=2200;
 const KIND={ask:['ask','blue'],stop:['stop','red'],done:['check','blue']},HH=56;
 function plan(d){const by=Object.fromEntries(d.nodes.map(n=>[n.id,n])),main=[];let c=d.nodes[0];
  while(c&&!main.includes(c)){main.push(c);const y=by[c.yes],n=by[c.no];c=y?(y.kind==='stop'&&n&&n.kind!=='stop'?n:y):by[c.next]}
  const N=main.length,W=1200/N,hw=Math.min(86,W/2-32),P={},low={};main.forEach((n,i)=>P[n.id]={x:W*(i+.5),row:0,col:i});
  // 예외는 질문 바로 아래에, 그다음 처리는 오른쪽 빈칸에 놓는다
  main.forEach((n,i)=>{let id=[n.yes,n.no].find(t=>t&&!P[t]),col=i;while(id&&!P[id]){while(low[col])col++;if(col>=N)throw new Error(`흐름도 아랫줄에 "${by[id].label}"을 놓을 자리가 없습니다`);low[col]=id;P[id]={x:W*(col+.5),row:1,col};id=by[id].next}});
  const lost=d.nodes.filter(n=>!P[n.id]);if(lost.length)throw new Error('연결되지 않은 칸: '+lost.map(n=>n.label).join(', '));
  const two=Object.keys(low).length>0,Y=two?[118,392]:[250,250];for(const p of Object.values(P))p.y=Y[p.row];
  const E=[],add=(a,b,t)=>b&&E.push({a,b,t});d.nodes.forEach(n=>{add(n.id,n.next);add(n.id,n.yes,'예');add(n.id,n.no,'아니요')});
  const back=(a,b)=>E.some(e=>e.a===b&&e.b===a);
  E.forEach(e=>{const A=P[e.a],B=P[e.b];e.c=by[e.b].kind==='stop'?'red':'blue';
   if(A.row===B.row){const s=Math.sign(B.x-A.x);e.d=`M${A.x} ${A.y}H${B.x}`;e.tip=[B.x-s*(hw+11),B.y,s>0?0:180];e.chip=[(A.x+B.x)/2,A.y-34]}
   else if(A.col===B.col){const o=back(e.a,e.b)?(B.row?-26:26):0,s=B.row?1:-1;e.d=`M${A.x+o} ${A.y}V${B.y}`;e.tip=[A.x+o,B.y-s*(HH+11),s*90];e.chip=[A.x+o+(o?-1:1)*(tw(e.t||'',17)/2+14),(A.y+B.y)/2]}
   else if(B.row){const m=(A.y+B.y)/2;const r=18*Math.sign(B.x-A.x);e.d=`M${A.x} ${A.y}V${m-18}Q${A.x} ${m} ${A.x+r} ${m}H${B.x-r}Q${B.x} ${m} ${B.x} ${m+18}V${B.y}`;e.tip=[B.x,B.y-HH-11,90];e.chip=[A.x+54,m-26]}
   else{const r=18*Math.sign(B.x-A.x);e.d=`M${A.x} ${A.y}H${B.x-r}Q${B.x} ${A.y} ${B.x} ${A.y-18}V${B.y}`;e.tip=[B.x,B.y+HH+11,-90];e.chip=[A.x,A.y];if(low[B.col])throw new Error(`"${by[e.a].label}"에서 돌아가는 길이 다른 칸을 지나갑니다`)}});
  return{by,P,E,hw}}
 const seenAt=(d,k)=>d.steps.slice(d.steps.slice(0,k+1).findLastIndex(s=>s.restart)<0?0:d.steps.slice(0,k+1).findLastIndex(s=>s.restart),k+1).map(s=>s.at);
 function label(t,max){const w=tw(t,19);let L=[t];if(w>max&&t.includes(' ')){const q=t.split(' ');let best=1e9;for(let i=1;i<q.length;i++){const a=q.slice(0,i).join(' '),b=q.slice(i).join(' '),m=Math.max(tw(a,19),tw(b,19));if(m<best){best=m;L=[a,b]}}}return{L,fs:Math.min(19,19*max/Math.max(...L.map(x=>tw(x,19))))}}
 function card(n,p,hw,mode,lit){const[ic,c]=KIND[n.kind]||[n.icon||'doc','blue'],{x,y}=p,{L,fs}=label(n.label,hw*2-24),two=L.length>1,
   fill={idle:'var(--soft)',seen:'var(--t)',now:'var(--c)'}[mode],ink={idle:'var(--sub)',seen:'var(--ink)',now:'var(--on)'}[mode],shape=`<rect x="${x-hw}" y="${y-HH}" width="${hw*2}" height="${HH*2}" rx="20" stroke="var(--bg)" stroke-width="16" paint-order="stroke"`;
  return`<g class="c-${mode==='idle'?'gray':c} ${mode==='now'?'on':''}" ${lit?'data-lit="1"':''}>${shape} fill="${fill}"/><g class="${mode==='now'?'on':'c-'+(TONE[n.icon||ic]||'blue')}">${ico(n.icon||ic,x,y-(two?30:20),36)}</g>${L.map((t,i)=>`<text class="m" x="${x}" y="${y+(two?14+i*25:28)}" style="font-size:${fs}px;fill:${ink}">${esc(t)}</text>`).join('')}</g>`}
 function draw(d,k){const p=plan(d),S=seenAt(d,k),cur=S.at(-1),prev=S.at(-2);let s='',tips='',chips='';
  const went=e=>S.some((x,i)=>x===e.a&&S[i+1]===e.b),now=e=>e.a===prev&&e.b===cur;
  p.E.forEach(e=>s+=`<path d="${e.d}" fill="none" stroke="var(--line)" stroke-width="2.500"/>`);
  [...p.E].sort((a,b)=>now(a)-now(b)).forEach(e=>{const w=went(e),n=now(e);if(w)s+=`<path ${n?'data-trail="1"':''} class="c-${e.c}" d="${e.d}" fill="none" stroke="var(--c)" stroke-width="3.500" stroke-linecap="round"/>`;
   tips+=`<g class="c-${e.c}" ${n?'data-tip="1"':''}><path transform="translate(${e.tip[0]} ${e.tip[1]}) rotate(${e.tip[2]})" fill="none" stroke="${w?'var(--c)':'var(--line)'}" stroke-width="${w?3.500:2.500}" stroke-linecap="round" stroke-linejoin="round" d="M-9-8L0 0L-9 8"/></g>`;
   if(e.t){const[x,y]=e.chip,pill=(on,at='')=>`<g ${at} class="pop c-${e.c}"><text class="m" x="${x}" y="${y+6}" style="font-size:17px;fill:${on?'var(--c)':'var(--sub)'}">${e.t}</text></g>`;chips+=w?pill(true,n?'data-chip="1"':''):pill(false)}});
  s+=tips;if(prev)s+=`<g data-token="1" style="opacity:0"><circle r="19" fill="var(--blue)" stroke="var(--bg)" stroke-width="4"/><g style="--c:var(--on)">${ico(d.token||'box',0,0,24)}</g></g>`;
  d.nodes.forEach(n=>{const q=p.P[n.id],old=S.slice(0,-1).includes(n.id);s+=card(n,q,p.hw,old?'seen':'idle');if(n.id===cur)s+=card(n,q,p.hw,'now',true)});
  return s+chips}
 function move(svg,d,k){const q=a=>svg.querySelector(`[data-${a}]`),S=seenAt(d,k),lit=q('lit'),tr=q('trail'),B={fill:'backwards'},ask=!!q('chip'),t0=tr?(ask?ANSWER:300):0,go=GO,E='cubic-bezier(.45,0,.25,1)';
  // 1) 답이 켜진다  2) 물건이 그 길로 이동한다  3) 도착한 칸이 켜진다
  if(ask)q('chip').animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.6)',opacity:1,offset:.4},{transform:'scale(1.6)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}],{duration:ANSWER-150,delay:100,...B});
  if(tr){const L=tr.getTotalLength(),pl=plan(d),[A,Z]=[pl.P[S.at(-2)],pl.P[S.at(-1)]],out=(p,c)=>Math.abs(p.x-c.x)>pl.hw||Math.abs(p.y-c.y)>HH;let a0=0,a1=L;while(a0<L&&!out(tr.getPointAtLength(a0),A))a0+=2;while(a1>a0&&!out(tr.getPointAtLength(a1),Z))a1-=2; // 카드 밖으로 보이는 구간
   const o={duration:go,delay:t0,easing:E,...B};tr.animate([{strokeDasharray:`${L} ${L}`,strokeDashoffset:L-a0,opacity:1},{strokeDasharray:`${L} ${L}`,strokeDashoffset:L-a1,opacity:1}],o);
   if(t0)tr.animate([{opacity:0},{opacity:0}],{duration:t0});
   q('token').animate(Array.from({length:25},(_,i)=>{const a=tr.getPointAtLength(a0+(a1-a0)*i/24);return{transform:`translate(${a.x}px,${a.y}px)`,opacity:1}}),{duration:go,delay:t0,easing:E});
   q('tip').animate([{opacity:0},{opacity:1}],{duration:200,delay:t0+go*.6,...B})}
  lit.style.transformBox='fill-box';lit.style.transformOrigin='center';
  lit.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'scale(1.06)',offset:.55},{opacity:1,transform:'scale(1)'}],{duration:600,delay:tr?t0+go-150:0,...B})}
 return{draw,move,wait:(d,k)=>{const S=seenAt(d,k),p=d.nodes.find(n=>n.id===S.at(-2));return(p?(p.kind==='ask'?ANSWER:300)+GO:600)+READ}}})();
