/* Gemeinsame Hilfsfunktionen der interaktiven Beispiele im Prog1-Skript.
   Jede Seite erzeugt eine Liste von Schritten (build) und zeichnet einen Schritt (draw);
   Viz.player übernimmt Zurück / Nächster Schritt / Abspielen / Von vorn und die Pfeiltasten. */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const KW=new Set('public private protected static final new for while do if else return import class void true false this super null break continue switch case default extends instanceof'.split(' '));
const TY=new Set('int long short byte char boolean double float String Random Arrays System Math Object Scanner'.split(' '));

/* Syntaxhervorhebung für eine Zeile Java-Code */
function hl(line,extraTypes){
  const ty=extraTypes?new Set([...TY,...extraTypes]):TY;
  const re=/(\/\/.*$)|("(?:[^"\\]|\\.)*")|('(?:[^'\\]|\\.)')|([A-Za-z_]\w*)|(\d+(?:\.\d+)?[lLfFdD]?)|([\s\S])/g;
  let out='',m;
  while((m=re.exec(line))){
    if(m[1])out+=`<span class="cm">${esc(m[1])}</span>`;
    else if(m[2]||m[3])out+=`<span class="st">${esc(m[0])}</span>`;
    else if(m[4])out+=KW.has(m[4])?`<span class="kw">${m[4]}</span>`:ty.has(m[4])?`<span class="ty">${m[4]}</span>`:m[4];
    else if(m[5])out+=`<span class="nu">${m[5]}</span>`;
    else out+=esc(m[0]);
  }
  return out;
}

/* Codeblock: lines = Array von Zeilen (oder fertigem HTML mit {html:...}), active = Zeilennummer(n) */
function code(el,lines,active,opt={}){
  const on=[].concat(active??[]);
  el.innerHTML=lines.map((l,k)=>{
    const html=typeof l==='object'?l.html:(hl(l,opt.types)||' ');
    return `<span class="ln${on.includes(k)?' on':''}${opt.chg&&opt.chg.includes(k)?' chg':''}">${html}</span>`}).join('');
}

/* Erklärung zum aktuellen Schritt */
function msg(el,s,i,n){
  el.className='msg'+(s.err?' err':'');
  el.innerHTML=`<span class="step">Schritt ${i+1} von ${n} · ${s.t}</span>${s.m}${s.cond?`<span class="cond">${s.cond}</span>`:''}`;
}

/* Variablen: Liste von [name, wert, {hot, big, sep}] */
function vars(el,list){
  el.innerHTML=list.map(([k,v,o={}])=>`<div class="var${o.hot?' hot':''}${o.big?' big':''}">${k}${o.sep??' ='} <b>${v}</b></div>`).join('');
}

/* Eine Array-Zelle */
function cell(o){
  return `<div class="cell${o.cur?' cur':''}"><div class="tag${o.tagCls?' '+o.tagCls:''}">${o.tag||''}</div>`+
    `<div class="box${o.cls?' '+o.cls:''}${o.cur?' cur':''}">${o.v}</div><div class="idx">[${o.i}]</div>`+
    (o.ptr!==undefined?`<div class="ptr">${o.ptr?'↑<br>'+o.ptr:''}</div>`:'')+'</div>';
}

/* Schrittsteuerung */
function player(o){
  let steps=[],i=0,timer=null;
  const speed=o.speed||900;
  const render=()=>{o.draw(steps[i],i,steps.length,steps);$('back').disabled=i===0;$('next').disabled=i>=steps.length-1};
  const stop=()=>{clearInterval(timer);timer=null;$('play').textContent='Abspielen'};
  const go=k=>{i=Math.max(0,Math.min(steps.length-1,k));render()};
  $('next').onclick=()=>{stop();go(i+1)};
  $('back').onclick=()=>{stop();go(i-1)};
  $('reset').onclick=()=>{stop();go(0)};
  $('play').onclick=()=>{
    if(timer)return stop();
    if(i>=steps.length-1)go(0);
    $('play').textContent='Pause';
    timer=setInterval(()=>{if(i>=steps.length-1)return stop();go(i+1)},speed);
  };
  document.addEventListener('keydown',e=>{
    if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
    if(e.key==='ArrowRight'){stop();go(i+1)}else if(e.key==='ArrowLeft'){stop();go(i-1)}});
  return{
    rebuild(){stop();steps=o.build();i=0;render()},
    redraw:render,stop,go,
    get steps(){return steps},get index(){return i}
  };
}

/* Segment-Umschalter: ids → aktiv? */
function pressed(map){for(const [id,on] of Object.entries(map))$(id).setAttribute('aria-pressed',!!on)}

/* java.util.Random exakt nachgebaut (nextInt() und nextInt(bound)) */
const MASK=(1n<<48n)-1n,MUL=0x5DEECE66Dn;
function JRandom(s){let seed=(BigInt(s)^MUL)&MASK;
  const next=b=>{seed=(seed*MUL+0xBn)&MASK;return Number(BigInt.asIntN(32,seed>>(48n-BigInt(b))))};
  return{nextInt(n){if(n===undefined)return next(32);let u=next(31),r=u%n;while(u-r+n-1>2147483647){u=next(31);r=u%n}return r}}}

/* Höhe des iframes im Skript an den Inhalt anpassen */
function autoHeight(){
  let fe=null;try{fe=window.frameElement}catch(e){}
  if(!fe)return;
  const box=$('hero')||document.body;
  const fit=()=>{const r=box.getBoundingClientRect();fe.style.height=Math.ceil(r.bottom+window.scrollY+Math.max(6,parseFloat(getComputedStyle(box).marginBottom)||0))+'px'};
  const vizFitObs=new ResizeObserver(fit);vizFitObs.observe(document.body);
  addEventListener('load',fit);fit();
}

/* ---------- Speichermodell: Stack und Heap ----------
   machine() liefert ein Objekt M, mit dem ein Szenario Schritt für Schritt beschrieben wird:
   M.step(zeile, titel, text, ()=>{ M.call(...); M.set(...); ... })
   Werte: Zahl/Text, null, undefined (nicht initialisiert) oder {ref:id} (Referenz). */
function machine(){
  let frames=[],heap=[],out='',hot=new Set(),n=0,fresh=new Set();
  const steps=[];
  const top=()=>frames[frames.length-1];
  const fi=()=>frames.length-1;
  const M={
    call(name,vars=[]){frames.push({name,vars:vars.map(v=>[...v]),ending:false});vars.forEach(([k])=>hot.add(fi()+'.'+k))},
    set(k,v){const f=top(),e=f.vars.find(x=>x[0]===k);if(e)e[1]=v;else f.vars.push([k,v]);hot.add(fi()+'.'+k)},
    get(k){const e=top().vars.find(x=>x[0]===k);return e&&e[1]},
    mark(k){hot.add(fi()+'.'+k)},
    del(k){const f=top();f.vars=f.vars.filter(x=>x[0]!==k)},
    end(){top().ending=true},
    pop(){frames.pop()},
    obj(type,fields,label){const id='o'+(++n);heap.push({id,type,label:label||'',fields:Object.entries(fields).map(([k,v])=>[k,v]),arr:false});fresh.add(id);return{ref:id}},
    arr(type,values,label){const id='o'+(++n);heap.push({id,type,label:label||'',fields:values.map((v,i)=>[i,v]),arr:true});fresh.add(id);return{ref:id}},
    field(r,k,v){const o=heap.find(o=>o.id===(r.ref||r));const e=o.fields.find(x=>String(x[0])===String(k));e[1]=v;hot.add(o.id+'.'+k)},
    read(r,k){const o=heap.find(o=>o.id===(r.ref||r));return o.fields.find(x=>String(x[0])===String(k))[1]},
    sweep(){heap=heap.filter(o=>!o.lost)},
    print(s){out+=s},
    step(line,t,m,fn,extra){
      hot=new Set();fresh=new Set();
      if(fn)fn();
      const reach=new Set(),visit=v=>{if(v&&v.ref&&!reach.has(v.ref)){reach.add(v.ref);const o=heap.find(o=>o.id===v.ref);if(o)o.fields.forEach(f=>visit(f[1]))}};
      frames.forEach(f=>f.vars.forEach(v=>visit(v[1])));
      heap.forEach(o=>{o.lost=!reach.has(o.id)});
      steps.push(Object.assign({line,t,m,frames:JSON.parse(JSON.stringify(frames)),heap:JSON.parse(JSON.stringify(heap)),out,hot:[...hot],fresh:[...fresh]},extra||{}));
    },
    steps
  };
  return M;
}

/* Zeichnet Stack, Heap und Pfeile für einen Schritt */
function mem(el,s,opt={}){
  const val=(v,key)=>{
    const h=s.hot.includes(key)?' hot':'';
    if(v&&v.ref)return `<span class="val${h}"><span class="dot" data-ref="${v.ref}">●</span></span>`;
    if(v===null)return `<span class="val null${h}">null</span>`;
    if(v===undefined)return `<span class="val null${h}">?</span>`;
    return `<span class="val${h}">${esc(v)}</span>`;
  };
  const fr=s.frames.map((f,i)=>`<div class="frame${i===s.frames.length-1&&!f.ending?' top':''}${f.ending?' ending':''}">`+
    `<div class="fh">${esc(f.name)}<span>${f.ending?'wird beendet':i===s.frames.length-1?'wird ausgeführt':'wartet'}</span></div>`+
    f.vars.map(([k,v])=>`<div class="fv">${esc(k)} ${val(v,i+'.'+k)}</div>`).join('')+'</div>').join('');
  const ob=s.heap.map(o=>`<div class="obj${o.lost?' lost':''}${s.fresh.includes(o.id)?' new':''}" data-id="${o.id}">`+
    `<div class="oh">${esc(o.type)}<span>${esc(o.label)}</span></div>`+
    (o.arr?`<div class="oarr">${o.fields.map(([k,v])=>`<div class="c"><div class="fld${s.hot.includes(o.id+'.'+k)?' hot':''}">${v&&v.ref?'<span class="dot" data-ref="'+v.ref+'">●</span>':esc(v)}</div><div class="i">[${k}]</div></div>`).join('')}</div>`
      :o.fields.map(([k,v])=>`<div class="fv">${esc(k)} ${val(v,o.id+'.'+k)}</div>`).join(''))+
    (o.lost?'<div class="gc">keine Referenz mehr → Garbage Collection</div>':'')+'</div>').join('');
  el.className='mem'+(opt.heap===false?' nh':'');
  el.innerHTML=`<div class="stack"><p class="memh">Stack</p><div class="frames">${fr||'<div class="ph">leer</div>'}</div></div>`+
    `<div class="heap"><p class="memh">Heap</p><div class="objs">${ob||'<div class="ph">keine Objekte</div>'}</div></div>`+
    '<svg class="arrows" aria-hidden="true"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#800000" stroke="none"/></marker></defs></svg>';
  arrows(el);
}
function arrows(el){
  const svg=el.querySelector('.arrows');if(!svg)return;
  [...svg.querySelectorAll('path.a')].forEach(p=>p.remove());
  const b=el.getBoundingClientRect();
  el.querySelectorAll('[data-ref]').forEach(d=>{
    const t=el.querySelector(`.obj[data-id="${d.dataset.ref}"]`);if(!t)return;
    const s=d.getBoundingClientRect(),r=t.getBoundingClientRect();
    const x1=s.right-b.left,y1=s.top+s.height/2-b.top;
    let path;
    if(r.left-b.left>x1+10){const x2=r.left-b.left,y2=r.top-b.top+14,dx=Math.max(30,(x2-x1)/2);path=`M${x1},${y1} C${x1+dx},${y1} ${x2-dx},${y2} ${x2},${y2}`}
    else{const x2=r.right-b.left,y2=r.top-b.top+14,cx=Math.max(x1,x2)+40;path=`M${x1},${y1} C${cx},${y1} ${cx},${y2} ${x2},${y2}`}
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');
    p.setAttribute('d',path);p.setAttribute('class','a');p.setAttribute('marker-end','url(#ah)');svg.appendChild(p);
  });
}
let memRo=null;
function watchArrows(el){if(memRo)return;memRo=new ResizeObserver(()=>arrows(el));memRo.observe(el)}

const R=n=>Math.floor(Math.random()*n);
window.Viz={$,esc,hl,code,msg,vars,cell,player,pressed,JRandom,autoHeight,R,machine,mem,watchArrows};
})();
