// 변경 전후: 달라진 것만 색이 들어온다.
const DIFF=(()=>{const FLY=1300,EACH=900,X=[250,790],W=410;
 const G=d=>{const n=d.rows.length,p=Math.min(132,430/n);return{p,h:Math.min(96,p-16),y:i=>62+(434-p*n)/2+p*(i+.5)}};
 const box=(x,y,h,t,fill,ink,at='')=>{const fs=Math.min(30,30*(W-50)/tw(t,30));return`<g ${at} class="pop"><rect x="${x}" y="${y-h/2}" width="${W}" height="${h}" rx="22" fill="${fill}"/><text class="m" x="${x+W/2}" y="${y+fs*.36}" style="font-size:${fs}px;fill:${ink}">${esc(t)}</text></g>`};
 function draw(d,k){const g=G(d),on=d.steps[k].phase!=='before';let s=['전','후'].map((t,i)=>`<text class="m" x="${X[i]+W/2}" y="36" style="font-size:24px;fill:${i&&on?'var(--blue)':'var(--sub)'}">${t}</text>`).join('');
  d.rows.forEach((r,i)=>{const y=g.y(i),ch=r.before!==r.after;s+=`<text x="0" y="${y+8}" style="font-size:21px">${esc(r.label)}</text>`+box(X[0],y,g.h,r.before,r.bad?'var(--redT)':'var(--soft)',r.bad?'var(--red)':on&&ch?'var(--sub)':'var(--ink)');
   if(!on){s+=`<rect x="${X[1]+1}" y="${y-g.h/2+1}" width="${W-2}" height="${g.h-2}" rx="21" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round"/>`;return}
   const c=ch?'var(--blue)':'var(--line)',x=X[0]+W+20,u=X[1]-20;s+=`<g data-arrow="${i}" fill="none" stroke="${c}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"><path d="M${x} ${y}H${u}M${u-9} ${y-8}L${u} ${y}L${u-9} ${y+8}"/></g>`+box(X[0],y,g.h,r.before,r.bad?'var(--redT)':'var(--soft)',r.bad?'var(--red)':'var(--ink)',`data-ghost="${i}" style="opacity:0"`)+box(X[1],y,g.h,r.after,r.worse?'var(--orangeT)':ch?'var(--blueP)':'var(--soft)',r.worse?'var(--orange)':ch?'var(--ink)':'var(--sub)',`data-new="${i}"`)});return s}
 function move(svg,d,k){const ph=d.steps[k].phase,B={fill:'backwards'},E='cubic-bezier(.45,0,.2,1)';if(ph==='before'){svg.querySelectorAll('.pop').forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:450,delay:i*160,easing:E,...B}));return}
  if(ph!=='after')return; // 전의 값이 오른쪽으로 건너가서 새 값으로 바뀐다
  d.rows.forEach((r,i)=>{const t=300+i*EACH,q=a=>svg.querySelector(`[data-${a}="${i}"]`),dx=X[1]-X[0];
   q('ghost').animate([{transform:'none',opacity:1},{transform:`translateX(${dx}px)`,opacity:1,offset:.82},{transform:`translateX(${dx}px) scaleY(0)`,opacity:1}],{duration:FLY,delay:t,easing:E});
   q('new').animate([{transform:'scaleY(0)'},{transform:'scaleY(1.06)',offset:.7},{transform:'scaleY(1)'}],{duration:420,delay:t+FLY,...B});q('arrow').animate([{opacity:0},{opacity:1}],{duration:300,delay:t+FLY*.5,...B})})}
 return{draw,move,wait:(d,k)=>d.steps[k].phase==='after'?300+FLY+EACH*d.rows.length+1800:2800}})();
