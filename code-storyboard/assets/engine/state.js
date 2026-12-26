// 상태 변화: 지금 상태와, 지금 할 수 있는 행동만 색이 들어온다.
const STATE=(()=>{const R=46,GO=1500,READ=2300,PRESS=650,NAME=50;
 function plan(d){const by=Object.fromEntries(d.states.map(s=>[s.id,s])),E=d.actions.map(([a,b,t])=>({a,b,t})),main=[];let c=d.states[0].id;while(c&&!main.includes(c)){main.push(c);c=E.find(e=>e.a===c)?.b}
  const W=1200/main.length,P={},low={};main.forEach((id,i)=>P[id]={x:W*(i+.5),col:i,row:0});
  for(let r=0;r<d.states.length;r++)E.forEach(e=>{if(P[e.a]&&!P[e.b]){let q=P[e.a].col;while(low[q]&&q<main.length)q++;if(q>=main.length)throw new Error(`"${by[e.b].name}" 상태를 놓을 자리가 없습니다`);low[q]=1;P[e.b]={x:W*(q+.5),col:q,row:1}}});
  const lost=d.states.filter(s=>!P[s.id]);if(lost.length)throw new Error('연결되지 않은 상태: '+lost.map(s=>s.name).join(', '));
  const two=Object.keys(low).length>0,arc=E.some(e=>P[e.a].row+P[e.b].row===0&&P[e.b].col-P[e.a].col!==1),Y=two?[arc?160:120,392]:[240,240];Object.values(P).forEach(p=>p.y=Y[p.row]);
  let up=0;E.forEach(e=>{const A=P[e.a],B=P[e.b],s=Math.sign(B.x-A.x);
   if(A.row===B.row&&B.col-A.col===1||A.row&&B.row){e.d=`M${A.x+s*(R+12)} ${A.y}H${B.x-s*(R+14)}`;e.l=[(A.x+B.x)/2,A.y-42]}
   else if(!A.row&&!B.row){const h=A.y-R-42-up++*36,r=s*14;e.d=`M${A.x+s*12} ${A.y-R-12}V${h+14}Q${A.x+s*12} ${h} ${A.x+s*12+r} ${h}H${B.x-s*12-r}Q${B.x-s*12} ${h} ${B.x-s*12} ${h+14}V${B.y-R-14}`;e.l=[(A.x+B.x)/2,h]}
   else if(A.col===B.col){const two=E.some(f=>f.a===e.b&&f.b===e.a),o=two?(B.row?-20:20):0;e.d=B.row?`M${A.x+o} ${A.y+R+NAME}V${B.y-R-14}`:`M${A.x+o} ${A.y-R-12}V${B.y+R+NAME+2}`;e.l=[A.x+o+(o<0?-1:1)*(tw(e.t,17)/2+30),(A.y+B.y+NAME)/2]}
   else if(B.row){e.d=`M${A.x} ${A.y+R+NAME}V${B.y-14}Q${A.x} ${B.y} ${A.x+s*14} ${B.y}H${B.x-s*(R+14)}`;e.l=[(A.x+B.x)/2,B.y-42]}
   else{e.d=`M${A.x+s*(R+12)} ${A.y}H${B.x-s*14}Q${B.x} ${A.y} ${B.x} ${A.y-14}V${B.y+R+NAME+2}`;e.l=[(A.x+B.x)/2,A.y-42]}
   const m=e.d.match(/([HV])([-\d.]+)$/),n=[...e.d.matchAll(/-?[\d.]+/g)].map(Number);e.tip=m[1]==='H'?[+m[2],n.at(-2),+m[2]>(n.at(-3))?0:180]:[n.at(-3)===undefined?A.x:(e.d.includes('Q')?n.at(-3):n[0]),+m[2],+m[2]>n.at(-2)?90:-90]});
  return{by,P,E}}
 const line=(e,c,w,at='')=>`<g ${at} fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path class="ln0" d="${e.d}"/><path class="tip0" transform="translate(${e.tip[0]} ${e.tip[1]}) rotate(${e.tip[2]})" d="M-8-7L0 0L-8 7"/></g>`;
 const pill=(e,c,at='')=>{const w=tw(e.t,17)+(c==='red'?50:28),[x,y]=e.l;return`<g ${at} class="pop c-${c}"><rect x="${x-w/2}" y="${y-17}" width="${w}" height="34" rx="17" fill="${c==='gray'?'var(--bg)':'var(--t)'}"/>${c==='red'?ico('stop',x-w/2+21,y,16):''}<text class="m" x="${x+(c==='red'?10:0)}" y="${y+6}" style="font-size:17px;fill:${c==='gray'?'var(--sub)':'var(--c)'}">${esc(e.t)}</text></g>`};
 const used=(p,d,k)=>{const a=d.steps[k-1]?.at,b=d.steps[k].at;if(!k||a===b||d.steps[k].restart)return;const e=p.E.find(e=>e.a===a&&e.b===b);if(!e)throw new Error(`바로 넘어갈 수 없는 상태입니다: ${a} → ${b}`);return e};
 function draw(d,k){const p=plan(d),st=d.steps[k],u=used(p,d,k);let s='',l='';if(st.deny&&!p.E.some(e=>e.t===st.deny))throw new Error('없는 행동입니다: '+st.deny);
  p.E.forEach(e=>{const can=e.a===st.at&&!st.deny,no=st.deny===e.t;s+=line(e,'var(--line)',2.5);l+=pill(e,'gray');if(can||no){s+=line(e,no?'var(--red)':'var(--blue)',3.5,'data-can="1"');l+=pill(e,no?'red':'blue',no?'data-no="1"':'data-can="1"')}});
  if(u){s+=line(u,'var(--blue)',3.5,'data-used="1" style="opacity:0"');l+=pill(u,'blue','data-press="1" style="opacity:0"')}
  const node=(n,on)=>{const{x,y}=p.P[n.id],c=n.color||TONE[n.icon]||'blue';return`<g ${on?'data-lit="1" class="on"':`class="c-${c}"`}>${on?`<circle data-ring="1" cx="${x}" cy="${y}" r="${R+9}" fill="var(--blueT)"/>`:''}<circle cx="${x}" cy="${y}" r="${R}" fill="${on?'var(--blue)':'var(--soft)'}"/>${ico(n.icon||'doc',x,y,38)}<text class="m" x="${x}" y="${y+R+32}" style="font-size:20px;${on?'fill:var(--blue)':''}">${esc(n.name)}</text></g>`};
  d.states.forEach(n=>{s+=node(n,false);if(n.id===st.at)s+=node(n,true)});
  if(u)l+=`<g data-token="1" style="opacity:0"><circle r="19" fill="var(--blue)" stroke="var(--bg)" stroke-width="4"/><g style="--c:var(--on)">${ico(d.token||'box',0,0,22)}</g></g>`;return s+l}
 function move(svg,d,k){const all=a=>svg.querySelectorAll(`[data-${a}]`),q=a=>all(a)[0],u=q('used'),B={fill:'backwards'},end=u?PRESS+GO:0;
  // 1) 행동을 누른다  2) LOT이 이동한다  3) 새 상태가 켜지고 다음에 할 수 있는 행동이 나타난다
  if(u){const tr=u.querySelector('.ln0'),L=tr.getTotalLength(),o={duration:GO,delay:PRESS,easing:'cubic-bezier(.45,0,.25,1)'};
   q('press').animate([{opacity:1,transform:'scale(1)'},{opacity:1,transform:'scale(.88)',offset:.12},{opacity:1,transform:'scale(1.12)',offset:.24},{opacity:1,transform:'scale(1)',offset:.32},{opacity:1,transform:'scale(1)'}],{duration:end});
   u.animate([{opacity:0},{opacity:0}],{duration:PRESS});u.animate([{opacity:1},{opacity:1}],{duration:GO,delay:PRESS});tr.animate([{strokeDasharray:`${L} ${L}`,strokeDashoffset:L},{strokeDasharray:`${L} ${L}`,strokeDashoffset:0}],o);u.querySelector('.tip0').animate([{opacity:0},{opacity:1}],{duration:200,delay:end-300,...B});
   q('token').animate(Array.from({length:31},(_,i)=>{const a=tr.getPointAtLength(L*i/30);return{transform:`translate(${a.x}px,${a.y}px)`,opacity:1}}),o)}
  const lit=q('lit');if(!d.steps[k].deny){lit.style.transformBox='fill-box';lit.style.transformOrigin='50% 40%';lit.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'scale(1.06)',offset:.55},{opacity:1,transform:'scale(1)'}],{duration:550,delay:end,...B});all('can').forEach(e=>e.animate([{opacity:0},{opacity:1}],{duration:400,delay:end+650,...B}))}
  q('no')?.animate([0,-8,8,-6,6,0].map(x=>({transform:`translateX(${x}px)`})),{duration:480,delay:450})}
 return{draw,move,wait:(d,k)=>{const s=d.steps,m=k&&s[k-1].at!==s[k].at&&!s[k].restart;return(m?PRESS+GO:500)+READ}}})();
