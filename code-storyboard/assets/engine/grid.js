// 칸끼리 잇는 배치 계산(영향 범위에서 쓴다): 선은 직각으로만 꺾인다. 칸 순서와 선이 지나갈 자리는 엇갈림이 가장 적은 배치를 계산해서 정한다.
const GRID=(()=>{const HD=54,IH=62,PITCH=74,PAD=14;
 const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
 function plan(d){const n=Math.max(...d.zones.map(z=>z.col))+1,G=n>3?104:150,W=(1200-G*(n-1))/n,cols=Array.from({length:n},(_,c)=>d.zones.filter(z=>z.col===c).map(z=>({...z,items:[...z.items]})));
  const off=cols.map(()=>0);
  const place=()=>{const P={};cols.forEach((zs,c)=>{const H=z=>HD+z.items.length*PITCH+PAD-(PITCH-IH),tot=zs.reduce((a,z)=>a+H(z),0)+(zs.length-1)*22;let y=(500-tot)/2+off[c];zs.free=(500-tot)/2;zs.forEach(z=>{z.y=y;z.h=H(z);z.x=c*(W+G);z.items.forEach((it,j)=>P[it.id]={x:z.x+PAD,w:W-PAD*2,cy:y+HD+j*PITCH+IH/2,col:c,z,it});y+=z.h+22});if(tot>500)throw new Error('한 열에 칸이 너무 많습니다: '+zs.map(z=>z.name).join(', '))});return P};
  d.links.flat().forEach(id=>{if(!place()[id])throw new Error('구조도에 없는 칸을 연결했습니다: '+id)});
  // 1) 칸과 영역의 순서를 바꿔 가며 엇갈림을 줄인다
  const cost=()=>{const P=place();let c=0;const L=d.links.map(([a,b])=>P[a].col<=P[b].col?[P[a],P[b]]:[P[b],P[a]]);L.forEach(([a,b],i)=>{c+=Math.abs(a.cy-b.cy)/2000+(Math.abs(a.cy-b.cy)>1?.25:0);L.slice(i+1).forEach(([p,q])=>{if(a.col===p.col&&b.col===q.col&&(a.cy-p.cy)*(b.cy-q.cy)<0)c+=2})});return c+off.reduce((t,o)=>t+Math.abs(o)/900,0)};
  const improve=(o,k)=>{let best=cost(),keep=o[k];for(const p of perms(o[k])){o[k]=p;const c=cost();if(c<best-.02){best=c;keep=p}}o[k]=keep};
  for(let r=0;r<3;r++)cols.forEach((zs,c)=>{improve(cols,c);cols[c].forEach(z=>improve(z,'items'))});
  // 높이를 옮겨서 일직선으로 이어지는 선을 늘린다
  const shift=()=>cols.forEach((zs,c)=>{const P=place(),old=off[c];let best=cost(),keep=old;d.links.forEach(([a,b])=>{const[A,B]=P[a].col===c?[P[a],P[b]]:P[b].col===c?[P[b],P[a]]:[];if(!A||B.col===c)return;const o=old+B.cy-A.cy;if(Math.abs(o)>zs.free+.1)return;off[c]=o;const k=cost();if(k<best-.02){best=k;keep=o}});off[c]=keep});
  for(let r=0;r<4;r++){shift();cols.forEach((zs,c)=>cols[c].forEach(z=>improve(z,'items')))}
  const P=place();
  // 2) 연결마다 지나갈 틈과 출입구를 정한다
  const nets=Array.from({length:n-1},()=>({})),port={},net=(g,key)=>nets[g][key]??={key,L:[],R:[]},E=d.links.map(([a,b],i)=>({a,b,i,A:P[a],B:P[b],hop:[]}));
  const plug=(id,side,io,to)=>{const m=(port[id+side]??={});(m[io]??=[]).push(to);return{id,side,key:io}};
  E.forEach(e=>{const{a,b,A,B}=e;if(A.col===B.col){const g=A.col<n-1?A.col:A.col-1,s=A.col<n-1?'R':'L',N=net(g,'s'+e.i),S=s==='R'?N.L:N.R;e.p=plug(a,s,'out',B.cy);e.q=plug(b,s,'in',A.cy);S.push(e.p,e.q);e.hop=[[g,'s'+e.i]];return}
   const f=B.col>A.col?1:-1,gs=[];for(let c=A.col;c!==B.col;c+=f)gs.push(f>0?c:c-1);const k0=a+f;e.p=plug(a,f>0?'R':'L','out',B.cy);e.q=plug(b,f>0?'L':'R','in',A.cy);
   e.lanes=gs.slice(1).map((_,j)=>{const c=A.col+f*(j+1),zs=cols[c];return Math.max(...zs.map(z=>z.y+z.h))+20});
   gs.forEach((g,j)=>{const key=j?'x'+e.i:k0,N=net(g,key),[I,O]=f>0?[N.L,N.R]:[N.R,N.L];I.push(j?{y:e.lanes[j-1]}:e.p);O.push(j<gs.length-1?{y:e.lanes[j]}:e.q);e.hop.push([g,key])})});
  const Y={};for(const[ps,m]of Object.entries(port)){const id=ps.slice(0,-1),avg=k=>m[k].reduce((a,b)=>a+b,0)/m[k].length,ks=Object.keys(m).sort((x,y)=>avg(x)-avg(y));ks.forEach((k,i)=>Y[ps+k]=P[id].cy+(i-(ks.length-1)/2)*24)}
  const y=o=>o.y??Y[o.id+o.side+o.key];
  // 거의 같은 높이면 똑바로 잇는다
  E.forEach(e=>{if(e.hop.length===1&&e.A.col!==e.B.col&&port[e.b+e.q.side].in.length===1&&Math.abs(y(e.p)-y(e.q))<22)Y[e.q.id+e.q.side+e.q.key]=y(e.p)});
  // 3) 틈 안에서 세로선의 순서를 정한다
  const X=nets.map((N,g)=>{const ks=Object.keys(N),x0=g*(W+G)+W,x=i=>x0+G*(i+1)/(ks.length+1),score=o=>{let s=0;const V=o.map((k,i)=>{const l=N[k].L,r=N[k].R,a=[...l,...r].map(y);return{k,x:x(i),a:Math.min(...a),b:Math.max(...a),l,r}});V.forEach(v=>V.forEach(w=>{if(v===w)return;const hs=[...w.l.map(q=>[y(q),x0,w.x,q]),...w.r.map(q=>[y(q),w.x,x0+G,q])];hs.forEach(([q,p1,p2])=>{if(v.x>p1&&v.x<p2&&q>v.a-4&&q<v.b+4)s+=1});[...v.l.map(q=>[y(q),x0,v.x,q]),...v.r.map(q=>[y(q),v.x,x0+G,q])].forEach(([q,p1,p2,o1])=>hs.forEach(([t,t1,t2,o2])=>{if(!(o1.id&&o1.id===o2.id&&o1.key==='in'&&o2.key==='in')&&Math.abs(q-t)<6&&Math.min(p2,t2)>Math.max(p1,t1))s+=20}))}));return s};
   let best=ks,b=1e9;(ks.length<7?perms(ks):[ks]).forEach(o=>{const s=score(o);if(s<b){b=s;best=o}});return Object.fromEntries(best.map((k,i)=>[k,x(i)]))});
  const edge=(p,o)=>o.side==='R'?p.x+p.w:p.x;
  E.forEach(e=>{const pts=[[edge(e.A,e.p),y(e.p)]];e.hop.forEach(([g,k],j)=>{const x=X[g][k],to=j<e.hop.length-1?e.lanes[j]:y(e.q);pts.push([x,pts.at(-1)[1]],[x,to])});const s=e.q.side==='L'?-1:1;pts.push([edge(e.B,e.q)+s*3,y(e.q)]);e.pts=pts;e.d=round(pts);e.tip=[...pts.at(-1),s<0?0:180]});
  return{cols,P,E,W}}
 function round(p,R=6){p=p.filter((q,i)=>!i||Math.abs(q[0]-p[i-1][0])+Math.abs(q[1]-p[i-1][1])>.5);p=p.filter((q,i)=>!i||i===p.length-1||!(q[0]===p[i-1][0]&&q[0]===p[i+1][0]||q[1]===p[i-1][1]&&q[1]===p[i+1][1]));
  let d=`M${p[0]}`;for(let i=1;i<p.length-1;i++){const[a,b,c]=[p[i-1],p[i],p[i+1]],l=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]),r=Math.min(R,l(a,b)/2,l(b,c)/2),t=(u)=>[b[0]+(u[0]-b[0])/l(u,b)*r,b[1]+(u[1]-b[1])/l(u,b)*r];d+=`L${t(a)}Q${b} ${t(c)}`}return d+`L${p.at(-1)}`}
 return{plan,round}})();
