// 데이터 변화: 수량만큼 긴 블록이 남고, 모이고, 이어 붙어 합계가 된다.
const DATA=(()=>{const COL=['blue','orange','violet','green'],X0=330,fmt=n=>n.toLocaleString('ko-KR');
 function plan(d){const R=d.rows.map((r,i)=>({...r,i})),keep=R.filter(r=>r.keep),names=[...new Set(R.map(r=>r.group))],gs=names.map(n=>keep.filter(r=>r.group===n)).filter(g=>g.length),sum=g=>g.reduce((a,r)=>a+r.value,0),wd=g=>g.reduce((a,r)=>a+r.w,0);
  // 너비는 수량에 비례하되, 글자가 들어갈 만큼은 확보한다. 가장 긴 줄이 620을 넘지 않게 비율을 줄인다.
  let sc=620/Math.max(...gs.map(sum),...R.map(r=>r.value));const fit=()=>R.forEach(r=>r.w=Math.max(tw(fmt(r.value),24)+40,tw(r.label,17)+14,r.value*sc));fit();for(let i=0;i<60&&Math.max(...gs.map(wd),...R.map(r=>r.w))>620;i++){sc*=.95;fit()}
  const gap=Math.min(94,400/R.length),h=Math.min(58,gap-14),top=82+(400-R.length*gap)/2+(gap-h)/2,gg=Math.min(94,(376-(gs.length-1)*18)/keep.length),gt=76+(376-keep.length*gg-(gs.length-1)*18)/2+(gg-h)/2;
  let n=0;const at={};gs.forEach((g,gi)=>g.forEach((r,j)=>{at[r.i]={gi,j,y:gt+n++*gg+gi*18}}));
  // 블록이 붙는 시각(초). 한 번에 하나씩 붙는다.
  const docks=keep.length-gs.length,each=Math.min(1.35,6/Math.max(1,docks));let t=.5;const time={};gs.forEach(g=>g.slice(1).forEach(r=>{time[r.i]=t;t+=each}));
  return{R,gs,names,sum,wd,h,top,gap,at,time,each,end:t}}
 function state(d,ph,p=plan(d)){const S={},q=['show','filter','gather','add','result'].indexOf(ph),{h}=p,rowsH=Math.min(110,330/p.gs.length),wy=i=>96+(366-rowsH*p.gs.length)/2+rowsH*(i+.5);
  const put=(id,x,y,o,html,delay=0,dur=.7)=>S[id]={x,y,o,html,delay,dur};
  put('db',0,0,q<4?1:0,`<rect width="1200" height="500" rx="24" fill="var(--soft)"/><g class="c-${role(d.place).color}">${ico(role(d.place).icon,40,36,30)}<text x="66" y="43" style="font-size:22px">${esc(d.place.name)}</text></g>`);
  put('win',0,0,q<4?0:1,`<rect x="230" y="20" width="740" height="470" rx="24" fill="var(--soft)"/><rect x="250" y="88" width="700" height="382" rx="18" fill="var(--bg)"/><g class="c-blue">${ico('screen',274,54,30)}<text x="302" y="61" style="font-size:22px">${esc(d.screen)}</text></g>`);
  p.R.forEach(r=>{const a=p.at[r.i],c=COL[p.names.indexOf(r.group)%4],w=r.w,out=!r.keep,num=fmt(r.value);let x=X0,y=p.top+r.i*p.gap,o=1,del=q===0?r.i*.12:0,dur=.7,cy=y,nx=40,no=1,dx=190,dy=y,dd=0;
   if(out){if(q>=2)o=0}else if(q>=2){y=a.y;cy=y;dy=y;if(q>=3){const g=p.gs[a.gi],y1=p.at[g[0].i].y,before=g.slice(0,a.j).reduce((s,b)=>s+b.w,0),last=Math.max(0,...g.map(b=>p.time[b.i]||0));del=p.time[r.i]||0;dur=a.j?.95:.4;y=cy=y1;x=X0+before;if(a.j){no=0;cy=a.y}dx=x+4;dy=y1+h/2+16;dd=last?last+1.1:.3}}
   const off=out&&q>=1;
   if(q===4){o=0;del=0;y=p.at[p.gs[a?.gi??0][0].i].y;if(a&&!a.j){nx=272;cy=wy(a.gi)-h/2}}
   put('b'+r.i,x,y,o,`<g class="c-${off?'gray':c}"><rect x="0" y="0" width="${w}" height="${h}" rx="12" fill="${off?'none':'var(--p)'}" stroke="${off?'var(--line)':'var(--soft)'}" stroke-width="${off?2.500:3}" ${off?'stroke-dasharray="7 7"':''}/><text class="m" x="${w/2}" y="${h/2+9}" style="font-size:24px;fill:${off?'var(--sub)':'var(--ink)'}">${num}</text></g>`,del,dur);
   put('n'+r.i,nx,cy+h/2+7,out?(q>1?0:q?.5:1):no,`<text style="font-size:21px">${esc(r.group)}</text>`,q===3?del:q===4?0:del,dur);
   put('d'+r.i,dx,dy+h/2+7,q===4||(out&&q>1)?0:off?.6:1,`<text class="t2">${esc(r.label)}</text>`,q===3?dd:del,.5);
   if(out)put('w'+r.i,x+w+18,y+h/2+7,q===1?1:0,`<text class="c-red" style="fill:var(--c)">${esc(r.why||'제외')}</text>`,.3,.3)});
  p.gs.forEach((g,i)=>{const y=p.at[g[0].i].y,s=p.sum(g),e=X0+p.wd(g),tx=e+58+tw(fmt(s),46);
   g.slice(1).forEach((r,j)=>{const jx=X0+g.slice(0,j+1).reduce((a,b)=>a+b.w,0);put('p'+r.i,jx,y+h/2,q===3?1:0,`<circle r="15" fill="var(--bg)"/><path d="M-7 0H7M0-7V7" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>`,q===3?p.time[r.i]+.8:0,.25)});
   put('e'+i,e+20,y+h/2+12,q===3?1:0,`<text style="font-size:34px;fill:var(--sub)">=</text>`,.1,.3);
   put('t'+i,q<4?tx:928,(q<4?y+h/2:wy(i))+16,q>=3?1:0,`<text class="num e" data-g="${i}">${fmt(s)}</text>`,q===3?.1:0,.8);
   if(g.length>1)put('f'+i,928-tw(fmt(s),46)-24,wy(i)+8,q===4?1:0,`<text class="t2 e">${g.length<5?g.map(r=>fmt(r.value)).join(' + '):'기록 '+g.length+'개를 더한 값'}</text>`,.7,.4);
   if(i)put('l'+i,0,wy(i)-rowsH/2,q===4?1:0,`<path class="wire" style="stroke-width:2" d="M272 0H928"/>`,.4,.3)});
  return S}
 const css=s=>`translate(${s.x}px,${s.y}px)`;
 const draw=(d,k)=>Object.entries(state(d,d.steps[k].phase)).map(([id,s])=>`<g data-id="${id}" style="transform:${css(s)};opacity:${s.o}">${s.html}</g>`).join('');
 function move(svg,d,k,ids){const p=plan(d),ph=d.steps[k].phase,A=state(d,ph),B=k?state(d,d.steps[k-1].phase):null,E='cubic-bezier(.35,0,.15,1)';
  for(const[id,s]of Object.entries(A)){const el=svg.querySelector(`[data-id="${id}"]`),b=B?B[id]:{x:s.x-(id==='db'||id==='win'?0:24),y:s.y,o:0};
   // 합계는 제자리에 있고, 블록이 붙는 순간마다 숫자가 올라간다.
   const T=ph==='add'&&id[0]==='t'&&el.querySelector('[data-g]');
   if(T){const g=p.gs[+T.dataset.g],pts=[];let v=0;g.forEach((r,j)=>{v+=r.value;const at=j?p.time[r.i]+.8:0;pts.push([at,v]);if(j)T.animate([{fontSize:'46px'},{fontSize:'56px'},{fontSize:'46px'}],{duration:420,delay:at*1000})});T.textContent=fmt(g[0].value);
    const t0=performance.now(),run=now=>{const t=(now-t0)/1000,i=Math.max(0,pts.findLastIndex(q=>q[0]<=t)),a=i?pts[i-1][1]:pts[0][1],u=Math.min(1,Math.max(0,(t-pts[i][0])/.35));T.textContent=fmt(Math.round(a+(pts[i][1]-a)*u));if(t<p.end+1)ids.push(requestAnimationFrame(run))};ids.push(requestAnimationFrame(run))}
   // 블록은 옆으로 간 다음 위로 올라가 붙는다.
   if(ph==='add'&&id[0]==='b'&&p.time[+id.slice(1)]!=null){el.animate([{transform:css(b),easing:E},{transform:`translate(${s.x}px,${b.y}px)`,offset:.55,easing:'cubic-bezier(.4,0,.3,1.25)'},{transform:css(s)}],{duration:s.dur*1000,delay:s.delay*1000,fill:'backwards'});continue}
   if(ph==='add'&&id[0]==='d'&&s.o){el.animate([{opacity:0},{opacity:s.o}],{duration:350,delay:s.delay*1000,fill:'backwards'});continue}
   if(css(b)===css(s)&&b.o===s.o)continue;
   el.animate([{transform:css(b),opacity:b.o},{transform:css(s),opacity:s.o}],{duration:s.dur*1000,delay:s.delay*1000,easing:E,fill:'backwards'})}}
 const wait=(d,k)=>d.steps[k].phase==='add'?(plan(d).end+2.4)*1000:3200;
 return{draw,move,wait}})();
