// 구조도: 시스템 하나가 카드 하나다. 선은 시스템끼리만 잇고, 지금 오가는 길만 색이 들어온다.
const ARCH=(()=>{const GO=1700,READ=2300,HD=92,ROW=40,PAD=18,MAX=5;
 function plan(d){const zs=d.zones,n=Math.max(...zs.map(z=>z.col))+1,home={};
  zs.forEach((z,i)=>{if(z.items.length>MAX)throw new Error(`"${z.name}"의 항목은 ${MAX}개까지만 적습니다`);z.items.forEach(it=>home[it.id]=i)});
  d.links.flat().forEach(id=>{if(home[id]==null)throw new Error('구조도에 없는 항목을 연결했습니다: '+id)});
  const W=n>4?190:n>3?232:284,G=n>1?Math.min(230,(1200-W*n)/(n-1)):0,x0=(1200-W*n-G*(n-1))/2;
  const C=zs.map((z,i)=>({i,z,col:z.col,x:x0+z.col*(W+G),w:W,h:HD+z.items.length*ROW+PAD}));
  const pairs=[...new Set(d.links.map(([a,b])=>[home[a],home[b]]).filter(([a,b])=>a!==b).map(([a,b])=>(C[a].col-C[b].col||a-b)<=0?a+','+b:b+','+a))].map(p=>p.split(',').map(Number));
  const GAP=pairs.some(([a,b])=>C[a].col===C[b].col)?64:28; // 위아래로 주고받는 카드가 있으면 간격을 넓힌다
  const cols=Array.from({length:n},(_,c)=>C.filter(b=>b.col===c)),skip=pairs.filter(([a,b])=>C[b].col-C[a].col>1);
  // 높이를 맞춘다: 혼자 있는 카드끼리, 같은 열에 쌓인 카드끼리
  const solo=Math.max(0,...cols.filter(c=>c.length===1).map(c=>c[0].h)),room=500-(skip.length?skip.length*16+14:0);
  cols.forEach(c=>{const m=c.length===1?solo:Math.max(...c.map(b=>b.h));if(m*c.length+GAP*(c.length-1)<=room)c.forEach(b=>b.h=m);else if(c.reduce((t,b)=>t+b.h,0)+GAP*(c.length-1)>room)throw new Error('한 열에 내용이 너무 많습니다: '+c.map(b=>b.z.name).join(', ')+'. 한 열에는 카드 2개, 항목은 합쳐서 6개까지입니다. 카드를 합치거나 항목을 줄이세요')});
  const place=()=>cols.forEach(c=>{let y=(room-c.reduce((t,b)=>t+b.h,0)-GAP*(c.length-1))/2;c.forEach(b=>{b.y=y;b.cy=y+b.h/2;y+=b.h+GAP})});place();
  // 연결된 상대의 높이를 따라 위아래 순서를 정한다
  const near=b=>{const o=pairs.filter(p=>p.includes(b.i)).map(([p,q])=>C[p===b.i?q:p]).filter(q=>q.col!==b.col);return o.length?o.reduce((t,q)=>t+q.cy,0)/o.length:250};
  for(let r=0;r<4;r++)cols.forEach(c=>{const v=new Map(c.map(b=>[b,near(b)]));c.sort((a,b)=>v.get(a)-v.get(b)||a.i-b.i);place()});
  // 열을 건너뛰는 선은 위나 아래로 돌아간다. 양 끝 카드가 열의 바깥쪽에 있는 방향을 고른다
  const out=(b,up)=>cols[b.col].at(up?0:-1)===b,ups=new Set(skip.filter(([a,b])=>out(C[a],1)+out(C[b],1)>out(C[a],0)+out(C[b],0)).map(String)),dy=ups.size?ups.size*16+14:0;C.forEach(b=>{b.y+=dy;b.cy+=dy});
  const low=Math.max(...C.map(b=>b.y+b.h)),top=Math.min(...C.map(b=>b.y));let su=0,sk=0;
  const E=pairs.map(([a,b])=>{const A=C[a],B=C[b],mid=o=>o.x+o.w/2;let p;
   if(A.col===B.col){const[T,U]=A.y<B.y?[A,B]:[B,A],c=cols[A.col];p=c.indexOf(U)-c.indexOf(T)===1?[[mid(T),T.y+T.h],[mid(U),U.y]]:[[T.x+W,T.cy],[T.x+W+26,T.cy],[T.x+W+26,U.cy],[U.x+W,U.cy]];if(T!==A)p.reverse()}
   else if(B.col-A.col===1){const src=cols[A.col].filter(o=>pairs.some(([s,t])=>s===o.i&&C[t].col===B.col&&Math.abs(C[t].cy-o.cy)>1)),x=A.x+W+G*(Math.max(0,src.indexOf(A))+1)/(Math.max(1,src.length)+1);p=[[A.x+W,A.cy],[x,A.cy],[x,B.cy],[B.x,B.cy]]}
   else{const up=ups.has(a+','+b),y=up?top-16-16*su++:low+16+16*sk++,end=(o,s)=>out(o,up)?[[mid(o),up?o.y:o.y+o.h],[mid(o),y]]:[[s>0?o.x+W:o.x,o.cy],[(s>0?o.x+W:o.x)+s*22,o.cy],[(s>0?o.x+W:o.x)+s*22,y]];p=[...end(A,1),...end(B,-1).reverse()]}
   return{a,b,p}});
  return{C,E,home}}
 const memo=new WeakMap(),get=d=>memo.get(d)||(memo.set(d,plan(d)),memo.get(d));
 function draw(d,k){const p=get(d),cur=d.steps[k],past=d.steps.slice(0,k),H=p.home,tone=cur.fail?'red':'blue';
  if(H[cur.to]==null||cur.from&&!d.links.some(([a,b])=>a===cur.from&&b===cur.to))throw new Error(`연결되지 않은 이동입니다: ${cur.from} → ${cur.to}`);
  const on=(e,s)=>s.from&&(H[s.from]===e.a&&H[s.to]===e.b||H[s.from]===e.b&&H[s.to]===e.a);let s='';
  const wire=(e,c,w,extra='')=>`<path ${extra} d="${GRID.round(e,12)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  p.E.forEach(e=>{s+=wire(e.p,past.some(q=>on(e,q))?'var(--blueP)':'var(--line)',2.5)});
  const live=cur.from&&p.E.find(e=>on(e,cur));
  p.C.forEach(({i,z,x,y,w,h})=>{const r=role(z),dst=H[cur.to]===i,src=cur.from&&H[cur.from]===i,hit=dst||src;
   s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="var(--soft)"/>`;
   if(hit)s+=`<g class="c-${dst?tone:'blue'}"><rect ${dst?'data-lit="1"':''} x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="var(--t)"/></g>`;
   s+=`<g class="c-${r.color}"><rect x="${x+20}" y="${y+20}" width="54" height="54" rx="17" fill="var(--bg)"/>${ico(r.icon,x+47,y+47,30)}</g><text x="${x+90}" y="${y+56}" style="font-size:${Math.min(25,25*(w-106)/tw(z.name,25))}px;font-weight:800">${esc(z.name)}</text>`;
   z.items.forEach((it,j)=>{const cy=y+HD+j*ROW+ROW/2-2,fs=Math.min(19,19*(w-64)/tw(it.name,19)),tx=x+34,label=(c,b,at='')=>`<text ${at} x="${tx}" y="${cy+6.5}" style="font-size:${fs}px;font-weight:${b};fill:${c}">${esc(it.name)}</text>`;
    s+=label('var(--sub)',500);
    if(it.id===cur.from)s+=`<rect x="${x+18}" y="${cy-18}" width="${w-36}" height="36" rx="12" fill="var(--blueP)"/>`+label('var(--ink)',700);
    if(it.id===cur.to)s+=`<g data-row="1" class="c-${tone}"><rect x="${x+18}" y="${cy-18}" width="${w-36}" height="36" rx="12" fill="var(--c)"/>${label('var(--on)',700)}${cur.fail?`<g class="on">${ico('stop',x+w-38,cy,18)}</g>`:''}</g>`})});
  if(live){const q=H[cur.from]===live.a?live.p:[...live.p].reverse(),z=q.at(-1),v=q.findLast(o=>Math.hypot(o[0]-z[0],o[1]-z[1])>1),u=Math.hypot(z[0]-v[0],z[1]-v[1]),e=[z[0]-(z[0]-v[0])/u*7,z[1]-(z[1]-v[1])/u*7],a=Math.atan2(z[1]-v[1],z[0]-v[0])*180/Math.PI;
   s+=`<g class="c-${tone}">${wire([...q.slice(0,-1),e],'var(--c)',4,'data-trail="1"')}<path data-tip="1" transform="translate(${e}) rotate(${a})" d="M-9-8L0 0L-9 8" fill="none" stroke="var(--c)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g><g data-token="1" style="opacity:0"><circle r="20" fill="var(--blue)" stroke="var(--bg)" stroke-width="5"/><g class="on">${ico(cur.icon||'mail',0,0,22)}</g></g>`}
  return s}
 function move(svg,d,k){const q=a=>svg.querySelector(`[data-${a}]`),tr=q('trail'),B={fill:'backwards'},end=tr?300+GO:0;
  if(tr){const L=tr.getTotalLength(),o={duration:GO,delay:300,easing:'cubic-bezier(.45,0,.25,1)'};tr.animate([{strokeDasharray:`${L} ${L}`,strokeDashoffset:L},{strokeDasharray:`${L} ${L}`,strokeDashoffset:0}],{...o,...B});q('tip').animate([{opacity:0},{opacity:1}],{duration:200,delay:end-120,...B});
   q('token').animate(Array.from({length:61},(_,i)=>{const a=tr.getPointAtLength(L*i/60),z=Math.min(1,i/5,(60-i)/4);return{transform:`translate(${a.x}px,${a.y}px) scale(${z})`,opacity:1}}),o)}
  q('lit').animate([{opacity:0},{opacity:1}],{duration:450,delay:end-100,...B});const r=q('row');r.style.transformBox='fill-box';r.style.transformOrigin='center';
  r.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'scale(1.04)',offset:.6},{opacity:1,transform:'none'}],{duration:500,delay:end,...B})}
 return{draw,move,plan,wait:(d,k)=>(d.steps[k].from?300+GO:600)+READ}})();
