// 오류 지점의 실제 코드를 IDE 모양의 창으로 보여 준다.
const IDE=(()=>{
 const KW={java:'package|import|public|private|protected|class|final|static|void|int|long|boolean|return|if|else|for|while|new|throw|throws|try|catch|null|true|false',ts:'import|from|export|default|const|let|function|return|if|else|async|await|new|null|undefined|true|false|type|interface',sql:'SELECT|FROM|WHERE|AND|OR|AS|SUM|COUNT|NVL|JOIN|INNER|LEFT|ON|GROUP|ORDER|BY|INSERT|INTO|VALUES|UPDATE|SET|DELETE|DESC'};KW.xml=KW.sql;
 function hi(t,lang){const re=new RegExp(`(\\/\\/.*|--.*|<!--.*?-->)|("[^"]*"|'[^']*')|(${lang==='xml'?'<\\/?[\\w-]+|\\/?>':'(?!)'})|(@\\w+)|\\b(${KW[lang]||KW.java})\\b|\\b(\\d+)\\b|(#\\{\\w+\\})|(\\w+)(?=\\()`,'g'),C=['cm','st','tg','an','kw','nu','an','fn'];let o='',i=0,m;
  while(m=re.exec(t)){const g=m.slice(1).findIndex(x=>x!=null);o+=esc(t.slice(i,m.index))+`<i class="${C[g]}">${esc(m[0])}</i>`;i=m.index+m[0].length}return o+esc(t.slice(i))}
 // 표시할 부분만 물결선으로 감싼다
 const line=(t,f,hot)=>{const a=hot&&f.mark?t.indexOf(f.mark):-1;return a<0?hi(t,f.lang):hi(t.slice(0,a),f.lang)+`<u>${hi(f.mark,f.lang)}</u>`+hi(t.slice(a+f.mark.length),f.lang)};
 const pane=f=>`<div class="crumb">${f.path.split('/').map(esc).join('<b>›</b>')}</div><div class="src" tabindex="0">${f.lines.map((t,i)=>{const n=f.start+i,h=n===f.hot;if(h&&f.after)return`<div class="ln del"><span class="no">${n}</span><b>−</b><code>${hi(t,f.lang)}</code></div><div class="ln ins"><span class="no">${n}</span><b>+</b><code>${hi(f.after,f.lang)}</code></div>`;return`<div class="ln ${h?'hot':''}">${''}<span class="no">${n}</span>${f.after?'<b></b>':''}<code>${line(t,f,h)||' '}</code>${h?`<em>${esc(f.note)}</em>`:''}</div>`}).join('')}</div>`;
 function mount(el,code){let k=0;const sel=n=>{k=n;el.querySelectorAll('.ft').forEach((b,i)=>b.setAttribute('aria-selected',i===n));el.querySelector('.pane').innerHTML=pane(code.files[n])};
  el.innerHTML=`<div class="ide ${code.files.some(f=>f.after)?'chg':''}"><div class="bar" role="tablist">${code.files.map(f=>`<button class="ft" role="tab"><i class="dot ${f.lang}"></i><span>${esc(f.path.split('/').at(-1))}</span><small>${esc(f.role)}</small></button>`).join('')}</div><div class="pane"></div>${code.log?`<div class="con"><b>오류 기록</b><code>${esc(code.log)}</code></div>`:''}</div>`;
  el.querySelectorAll('.ft').forEach((b,i)=>b.onclick=()=>sel(i));sel(0);
  return on=>{const was=!el.hidden;el.hidden=!on;if(on&&!was)sel(0)}}
 return{mount}})();
