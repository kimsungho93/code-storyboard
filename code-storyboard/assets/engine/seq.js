// 시퀀스: 말풍선이 보낸 쪽에서 나와 받는 쪽 칸에 놓인다. 이어진 선 하나를 따라가면 전체 순서가 읽힌다.
const SEQ=(()=>{
 function plan(d){const n=d.actors.length,G=14,W=(1200-G*(n-1))/n,X=i=>i*(W+G)+W/2,ix=Object.fromEntries(d.actors.map((a,i)=>[a.id,i])),gap=Math.min(74,418/d.steps.length),h=Math.min(46,gap-14),top=72+(424-gap*d.steps.length)/2+gap/2,open=[];
  const M=d.steps.map((m,k)=>{const a=ix[m.from],b=ix[m.to],q=open.findLastIndex(o=>o.from===m.to&&o.to===m.from),answer=a!==b&&q>=0;if(answer)open.splice(q);else if(a!==b)open.push(m);
   const fs=Math.min(19,(W-20-60)/tw(m.word,1)),w=tw(m.word,fs)+60;return{...m,a,b,answer,fs,w,y:top+k*gap,x0:X(a),x1:X(b),c:m.fail?'red':role(d.actors[a]).color}});
  return{n,W,G,X,h,M}}
 function draw(d,k){const p=plan(d),cur=p.M[k],{h,W}=p;let s='';
  d.actors.forEach((a,i)=>{const r=role(a),on=i===cur.a||i===cur.b,bad=cur.fail&&i===cur.b,x=i*(W+p.G),dim=cur.fail&&!bad&&p.M[k-1]?.a!==i;
   s+=`<g class="lane c-${bad?'red':r.color} ${on?'lit':''} ${dim?'dim':''}" data-lane="${i}"><rect x="${x}" y="0" width="${W}" height="500" rx="22" fill="var(--soft)"/>${on?`<rect class="glow" x="${x}" y="0" width="${W}" height="500" rx="22" fill="var(--t)"/>`:''}`
    +(()=>{const nw=tw(a.name,21),sx=x+(W-nw-40)/2;return`<g class="lab">${ico(bad?'stop':r.icon,sx+14,32,28)}<text x="${sx+40}" y="39" style="font-size:21px">${esc(a.name)}</text></g>`})()+`</g>`});
  // 이동한 길
  p.M.slice(0,k+1).forEach((m,i)=>{const now=i===k,prev=p.M[i-1],col=now?`stroke:var(--c);stroke-width:4`:`stroke-width:2.500`,o=cur.fail&&i<k-1?'dim':'';
   if(prev&&prev.b===m.a)s+=`<path class="wire link c-${m.c} ${o}" ${now?'data-link="1"':''} style="${col}" d="M${m.x0} ${prev.y+h/2}V${m.a===m.b?m.y-h/2:m.y}"/>`;
   if(m.a===m.b)return;
   const dir=Math.sign(m.x1-m.x0),tipx=m.x1-dir*(m.w/2+3);
   s+=`<g class="c-${m.c} ${o}"><g ${now?'data-trail="1"':''} style="transform:translate(${m.x0}px,${m.y}px)"><path class="wire" style="${col};${m.answer?'stroke-dasharray:2 9':''}" d="M0 0H${m.x1-m.x0-dir*(m.w/2+4)}"/></g><circle cx="${m.x0}" cy="${m.y}" r="${now?7:5}" fill="${now?'var(--c)':'var(--line)'}"/><path ${now?'data-tip="1"':''} fill="${now?'var(--c)':'var(--line)'}" d="M${tipx} ${m.y}l${-11*dir}-8M${tipx} ${m.y}l${-11*dir} 8" stroke="${now?'var(--c)':'var(--line)'}" stroke-width="${now?4:2.500}" stroke-linecap="round"/></g>`});
  // 말풍선
  p.M.slice(0,k+1).forEach((m,i)=>{const now=i===k;s+=`<g ${now?'data-card="1"':''} class="c-${m.c} ${cur.fail&&i<k-1?'dim':''}" style="transform:translate(${m.x1}px,${m.y}px)"><g ${now?'data-in="1"':''}><rect x="${-m.w/2}" y="${-h/2}" width="${m.w}" height="${h}" rx="${h/2}" fill="${m.fail?'var(--c)':now?'var(--p)':'var(--bg)'}"/><g class="${m.fail?'on':''}">${ico(m.fail?'stop':m.icon||(/\?$/.test(m.word)?'ask':m.answer?'check':'mail'),-m.w/2+25,0,20)}</g><text x="${-m.w/2+42}" y="${m.fs*.36}" style="font-size:${m.fs}px;fill:${m.fail?'var(--on)':'var(--ink)'}">${esc(m.word)}</text></g></g>`});
  return s}
 function move(svg,d,k){const p=plan(d),m=p.M[k],q=a=>svg.querySelector(`[${a}]`),E='cubic-bezier(.45,0,.2,1)',card=q('data-card'),hold=k?450:300,go=m.a===m.b?0:900,at=(x,y)=>`translate(${x}px,${y}px)`,B={fill:'backwards'};
  // 1) 보내는 쪽에서 말풍선이 생긴다  2) 상대에게 이동한다  3) 도착하면 받는 쪽에 불이 켜진다
  q('data-in').animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.75},{transform:'scale(1)',opacity:1}],{duration:320,...B,delay:k?120:0});
  if(go){card.animate([{transform:at(m.x0,m.y)},{transform:at(m.x1,m.y)}],{duration:go,delay:hold+250,easing:E,...B});
   q('data-trail').animate([{transform:at(m.x0,m.y)+' scaleX(0)'},{transform:at(m.x0,m.y)+' scaleX(1)'}],{duration:go,delay:hold+250,easing:E,...B});
   q('data-tip').animate([{opacity:0},{opacity:1}],{duration:150,delay:hold+go+200,...B})}
  const end=hold+250+go,lane=q(`data-lane="${m.b}"`);
  q('data-link')?.animate([{opacity:0},{opacity:1}],{duration:200,...B});
  if(go)lane.querySelectorAll('.glow').forEach(e=>e.animate([{opacity:0},{opacity:1}],{duration:250,delay:end-120,...B}));
  if(m.fail)q('data-in').animate([0,-9,9,-6,6,0].map(x=>({transform:`translateX(${x}px)`})),{duration:450,delay:500})}
 return{draw,move,wait:(d,k)=>k===d.steps.length-1?3600:3300}})();
