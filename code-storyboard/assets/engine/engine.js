// 내용(JSON)을 받아 도식을 그린다. 좌표, 색, 움직임은 모두 여기서 정한다.
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tw=(s,f)=>[...String(s)].reduce((a,c)=>a+(c===' '?.28:c.charCodeAt(0)<128?.58:.95),0)*f;
const ICON={user:'<circle cx="12" cy="7.5" r="4.5"/><path d="M3 21.5c0-5 4-8 9-8s9 3 9 8"/>',screen:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',server:'<rect x="3" y="2.5" width="18" height="8" rx="2"/><rect x="3" y="13.5" width="18" height="8" rx="2"/><path d="M7 6.5h.01M7 17.5h.01M12 6.5h5M12 17.5h5"/>',db:'<ellipse cx="12" cy="5" rx="8.5" ry="3"/><path d="M3.5 5v14c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3V5M3.5 12c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3"/>',doc:'<path d="M5 2.5h9l5 5v14H5zM14 2.5v5h5M8.5 13h7M8.5 17h5"/>',truck:'<path d="M1.5 5h13v11h-13zM14.5 9h4l4 4v3h-8z"/><circle cx="6" cy="18.5" r="2.2"/><circle cx="18" cy="18.5" r="2.2"/>',check:'<path d="M4 12.5l5.5 5.5L20 6.5"/>',stop:'<path d="M6 6l12 12M18 6L6 18"/>',box:'<path d="M12 2.5l9 4.5v10l-9 4.5L3 17V7zM3 7l9 4.5L21 7M12 11.5v10"/>',ask:'<path d="M8.5 8.8a3.6 3.6 0 1 1 5.3 3.2c-1.2.7-1.8 1.4-1.8 2.8M12 18.6h.01"/>',back:'<path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3"/>',stamp:'<path d="M9 13c1-3-1-4-1-6.500a4 4 0 0 1 8 0c0 2.500-2 3.500-1 6.500h4v4H5v-4zM5 21h14"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.500 7l8.500 6 8.500-6"/>',list:'<path d="M9 6h12M9 12h12M9 18h12M3.500 6h.01M3.500 12h.01M3.500 18h.01"/>',calc:'<path d="M12 4v16M4 12h16"/>'};
const LINE=new Set(['check','stop','back','ask','calc','list']); // 안쪽을 채우지 않는 아이콘
const TONE={truck:'orange',box:'orange',stamp:'orange',ask:'violet',calc:'green',check:'green',back:'red',stop:'red'};
const ico=(n,cx,cy,s)=>`<g class="ico ${LINE.has(n)?'':'duo'}" transform="translate(${cx-s/2} ${cy-s/2}) scale(${s/24})">${ICON[n]||ICON.box}</g>`;
const ROLE={user:['user','pink'],screen:['screen','blue'],server:['server','violet'],db:['db','green'],external:['stamp','orange']};
const role=a=>({icon:a.icon||ROLE[a.role]?.[0]||'box',color:a.color||ROLE[a.role]?.[1]||'gray'});
const tile=(cx,cy,s,icon,color,on,d=0)=>`<g class="pop c-${color} ${on?'on':''}" style="--d:${d}s"><rect class="face" x="${cx-s/2}" y="${cy-s/2}" width="${s}" height="${s}" rx="${s*.26}"/>${ico(icon,cx,cy,s*.52)}</g>`;
const quiet=h=>h.replace('class="pop ','class="');
const car=(d,icon='mail')=>d?`<g class="car" data-path="${d}"><circle r="22"/>${ico(icon,0,0,24)}</g>`:'';
const wire=(d,cls='',c='')=>`<path class="wire ${cls} ${c?'c-'+c:''}" d="${d}"/>`;
const tip=(x,y,dir,c)=>`<path class="late c-${c}" fill="var(--c)" d="M${x} ${y}l${-14*dir}-9v18z"/>`;

const T={
 // 누가 누구에게 말하는지, 순서대로(seq.js)
 sequence:(d,k)=>SEQ.draw(d,k),
 // 조건에 따라 길이 갈라지는 업무(flow.js)
 flow:(d,k)=>FLOW.draw(d,k),
 // 무엇이 어디에 있고 서로 어떻게 연결되는지(arch.js)
 architecture:(d,k)=>ARCH.draw(d,k),
 // 변경 전후(diff.js), 상태 변화(state.js), 영향 범위(impact.js)
 diff:(d,k)=>DIFF.draw(d,k),state:(d,k)=>STATE.draw(d,k),impact:(d,k)=>IMPACT.draw(d,k),
 // 자료가 걸러지고 합쳐져 값이 되는 과정(data.js)
 data:(d,k)=>DATA.draw(d,k)
};
const MOVE={data:DATA,sequence:SEQ,flow:FLOW,architecture:ARCH,diff:DIFF,state:STATE,impact:IMPACT};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function player(root,doc,opt={}){let k=0,tm=0,ids=[];const q=s=>root.querySelector(s);
 root.innerHTML=`<div class="stage"><svg viewBox="-6 -6 1212 512" role="img"></svg></div><p class="say" aria-live="polite"></p><div class="ctl"><button class="go prev">이전</button><button class="play">재생</button><button class="go next">다음</button><div class="dots">${doc.steps.map((_,i)=>`<button aria-label="${i+1}번째 장면"><i></i></button>`).join('')}</div></div><div class="idebox" hidden></div>`;
 const box=q('.idebox'),ide=doc.code?IDE.mount(box,doc.code):null;
 const svg=q('svg'),dots=[...root.querySelectorAll('.dots button')];
 const show=(n,move=true)=>{ids.forEach(cancelAnimationFrame);ids=[];k=Math.max(0,Math.min(doc.steps.length-1,n));const go=move&&!still;svg.innerHTML=T[doc.template](doc,k);svg.setAttribute('class',go?'anim':'');svg.setAttribute('aria-label',doc.steps[k].say);
  svg.querySelectorAll('.wire.hot').forEach(w=>{if(w.classList.contains('done'))w.style.animation='none';else w.style.setProperty('--l',w.getTotalLength())});
  const c=svg.querySelector('.car');if(c){if(!go)c.remove();else{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',c.dataset.path);const len=p.getTotalLength(),t0=performance.now();const f=t=>{const u=Math.min(1,Math.max(0,(t-t0)/1100)),e=u<.5?2*u*u:1-(2-2*u)**2/2,a=p.getPointAtLength(len*e);c.setAttribute('transform',`translate(${a.x} ${a.y})`);if(u<1)ids.push(requestAnimationFrame(f));else c.remove()};f(t0)}}
  if(go)MOVE[doc.template]?.move(svg,doc,k,ids);
  if(ide){const f=!!(doc.steps[k].fail||doc.steps[k].code);clearTimeout(q.t);if(f&&go&&box.hidden)q.t=setTimeout(()=>{box.classList.add('in');ide(true);box.scrollIntoView({block:'nearest',behavior:'smooth'})},1100);else ide(f)}
  q('.say').textContent=doc.steps[k].say;q('.say').classList.toggle('bad',!!doc.steps[k].fail);dots.forEach((b,i)=>b.className=i===k?'on':i<k?'done':'')};
 const stop=()=>{clearTimeout(tm);if(!root.contains(box))clearTimeout(q.t);tm=0;q('.play').textContent='재생'},tick=()=>{tm=setTimeout(()=>{show(k+1);k===doc.steps.length-1?stop():tick()},MOVE[doc.template]?.wait(doc,k)??3000)};
 q('.play').onclick=()=>{if(tm)return stop();show(k===doc.steps.length-1?0:k);q('.play').textContent='멈춤';tick()};q('.prev').onclick=()=>{stop();show(k-1)};q('.next').onclick=()=>{stop();show(k+1)};dots.forEach((b,i)=>b.onclick=()=>{stop();show(i)});
 if(opt.step!=null)show(opt.step,false);else{show(0);q('.play').textContent='멈춤';tick()}return{stop}}
