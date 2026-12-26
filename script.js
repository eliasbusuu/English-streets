const KEY='englishStreets',app=document.getElementById('app');
const fresh=()=>({xp:0,coins:0,streak:0,best:0,last:'',day:{},w:{},fav:[],skill:{},cfg:{name:'',n:10,rate:1,sound:true,light:false}});
let P=fresh(),V=[],S=[],D=[],Q,timer;
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.w)P={...P,...s,cfg:{...P.cfg,...s.cfg}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const today=(off=0)=>new Date(Date.now()-off*864e5).toLocaleDateString('sv');
const shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\(.*?\)/g,'').replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const st=id=>P.w[id]||{a:0,c:0,e:0,s:0,l:0,next:0,m:[],d:[]};
const mastered=w=>w.l>=4&&w.m.length>1&&w.d.length>1;
const status=id=>{const w=st(id);return !w.a?'Nova':mastered(w)?'Dominada':w.l>1?'Em revisão':'Aprendendo'};
const btn=(t,f,c='')=>{const b=document.createElement('button');b.innerHTML=t;b.className=c;b.onclick=f;return b};
const add=(...e)=>app.append(...e);
const html=h=>app.insertAdjacentHTML('beforeend',h);
function say(t,slow){if(!window.speechSynthesis)return alert('Este navegador não tem voz.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=slow?.55:P.cfg.rate;const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')==='en-US');if(v)u.voice=v;speechSynthesis.speak(u)}
let ac;function beep(...f){if(!P.cfg.sound)return;try{ac=ac||new AudioContext;f.forEach((hz,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.frequency.value=hz;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.16)})}catch(e){}}
function record(id,ok,mode){
 const t=today();if(P.last!==t){P.streak=P.last===today(1)?P.streak+1:1;P.last=t;P.best=Math.max(P.best,P.streak)}
 const k=P.skill[mode]||(P.skill[mode]=[0,0]);k[ok?0:1]++;P.day[t]=(P.day[t]||0)+1;
 if(id){const w=st(id);w.a++;if(ok){w.c++;w.s++;w.l=Math.min(5,w.l+1);if(!w.m.includes(mode))w.m.push(mode);if(!w.d.includes(t))w.d=[...w.d,t].slice(-3)}else{w.e++;w.s=0;w.l=Math.max(0,w.l-2)}
  w.next=Date.now()+(ok?[0,1,3,7,14,30][w.l]:0)*864e5;P.w[id]=w}
 if(ok){P.xp+=10;if(P.day[t]%10===0)P.coins+=5}
 save();ok?beep(660,990):beep(220,160)}
const priority=w=>{const s=st(w.id);return s.a?(s.next<=Date.now()?100:0)+s.e*5-s.l*3+Math.random():10+Math.random()*5};
function start(mode,pool){
 const n=P.cfg.n;let items;
 if(mode==='Frases')items=shuf(S).slice(0,n);else if(mode==='Diálogos')items=shuf(D).slice(0,n);
 else{pool=pool||V;if(mode==='Revisão')pool=V.filter(w=>st(w.id).e&&!mastered(st(w.id)));if(mode==='Street Master')pool=V.filter(w=>w.level>1);
  items=[...pool].map(w=>[priority(w),w]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1])}
 Q={mode,items:shuf(items),i:0,ok:0,t:Date.now()};location.hash='play';ask()}
function ask(){
 app.innerHTML='';const x=Q.items[Q.i];
 if(!Q.items.length)return html('<h2>Nada para revisar</h2><p>Jogue uma missão. Os erros aparecem aqui.</p>');
 if(!x){const m=Math.round((Date.now()-Q.t)/1000);beep(523,659,784,1047);P.coins+=Q.ok;save();html(`<h1>Missão concluída</h1><p>${Q.ok} acertos, ${Q.items.length-Q.ok} erros, ${m} s<br>+${Q.ok*10} XP</p>`);return add(btn('Jogar de novo',()=>start(Q.mode),'go'))}
 html(`<progress value="${Q.i}" max="${Q.items.length}"></progress><small>${Q.mode}</small>`);
 let done=false;const mode=Q.mode;
 const finish=(ok,answer,audio)=>{if(done)return;done=true;record(x.id,ok,mode);if(ok)Q.ok++;app.querySelectorAll('.opt,input,.chk').forEach(e=>e.disabled=true);
  html(`<p class="sign" style="padding:8px">${ok?'Acertou!':'Errou.'} Resposta: <b>${esc(answer)}</b></p>`);add(btn('Ouvir',()=>say(audio)),btn('Continuar',()=>{Q.i++;ask()},'go'))};
 const choices=(right,others,audio)=>shuf([right,...others]).forEach(o=>{const b=btn(esc(o),()=>{if(done)return;b.classList.add(o===right?'ok':'no');finish(o===right,right,audio)},'opt');add(b)});
 const type=(valid,show,audio)=>{const i=document.createElement('input');i.placeholder='Digite aqui';i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;
  const go=()=>{const v=norm(i.value);if(v)finish(valid.map(norm).includes(v),show,audio)};i.onkeydown=e=>{if(e.key==='Enter')go()};add(i,btn('Responder',go,'go chk'));i.focus()};
 if(mode==='Frases'){const g=[...x.en.matchAll(/\{(.+?)\}/g)].map(m=>m[1]),full=x.en.replace(/[{}]/g,'');html(`<h2>${x.en.replace(/\{.+?\}/g,'_____')}</h2><p>${x.pt}</p>${g.length>1?'<small>Digite as duas lacunas, separadas por espaço.</small>':''}`);type([g.join(' ')],full,full)}
 else if(mode==='Diálogos'){html(`<small>${x.t}</small><h2>“${x.a}”</h2>`);add(btn('Ouvir a fala',()=>say(x.a)));choices(x.o[0],x.o.slice(1),x.a+' '+x.o[0])}
 else if(mode==='Escuta'){html('<h2>Ouça e escreva em inglês</h2>');add(btn('Tocar áudio',()=>say(x.en),'go'),btn('Tocar devagar',()=>say(x.en,true)));type([x.en],x.en+' = '+x.pt,x.en)}
 else if(mode==='Tradução'||mode==='Street Master'){const toEn=mode==='Street Master'||Math.random()<.5;html(`<h2>${esc(toEn?x.pt:x.en)}</h2><p>Escreva em ${toEn?'inglês':'português'}.</p>`);
  const same=V.filter(w=>norm(toEn?w.pt:w.en)===norm(toEn?x.pt:x.en));const valid=same.flatMap(w=>{const a=toEn?w.en:w.pt;return [a,...a.split('/')]});type(valid,toEn?x.en:x.pt,x.en)}
 else{const rev=Math.random()<.5,k=rev?'en':'pt';html(`<h2>${esc(rev?x.pt:x.en)}</h2>`);if(!rev)add(btn('Ouvir',()=>say(x.en)));
  const o=[...new Set(shuf(V.filter(w=>w[k]!==x[k]&&norm(w[rev?'pt':'en'])!==norm(x[rev?'pt':'en']))).map(w=>w[k]))].slice(0,3);choices(x[k],o,x.en)}}
function pairs(n){
 app.innerHTML=`<h2>Pares</h2><small id="info">Toque no inglês e depois no português.</small><div class="grid"><div id="l"></div><div id="r"></div></div>`;
 const set=[];for(const w of shuf(V))if(set.length<n&&!set.some(s=>s.en===w.en||s.pt===w.pt))set.push(w);
 let sel,left=n,err=0,t=Date.now();const missed=new Set;
 set.forEach(w=>{const b=btn(esc(w.en),()=>{sel?.[1].classList.remove('go');sel=[w,b];b.classList.add('go');say(w.en)});l.append(b)});
 shuf(set).forEach(w=>{const b=btn(esc(w.pt),()=>{if(!sel)return;const[s,a]=sel;sel=null;a.classList.remove('go');
  if(s===w){a.className=b.className='ok';a.disabled=b.disabled=true;record(w.id,!missed.has(w.id),'Pares');if(!--left){beep(523,784,1047);info.textContent=`Vitória! ${Math.round((Date.now()-t)/1000)} s, ${err} erros.`;add(btn('Jogar de novo',()=>pairs(n),'go'))}}
  else{err++;missed.add(s.id);beep(200);info.textContent=`Não combina. Erros: ${err}`}});r.append(b)})}
const cats=()=>[...new Set(V.map(w=>w.cat))];
const views={
 home(){html(`<h1>Learn English. Own the Streets.</h1><p>Olá, ${esc(P.cfg.name||'jogador')}. Nível ${1+Math.floor(P.xp/200)}, ${P.xp} XP, ${P.coins} moedas, ${P.streak&&(P.last===today()||P.last===today(1))?P.streak:0} dia(s) seguidos.</p><p>Meta de hoje: ${Math.min(10,P.day[today()]||0)}/10</p><progress max="10" value="${P.day[today()]||0}"></progress>`);
  const names=['Downtown','Broker','Dukes','Bohan','Algonquin','Alderney'];
  cats().forEach((c,i)=>{const ws=V.filter(w=>w.cat===c),seen=ws.filter(w=>st(w.id).c).length;
   const prev=i&&V.filter(w=>w.cat===cats()[i-1]&&st(w.id).c).length,open=!i||prev>=5||seen;
   const b=btn(`<b>${names[i%6]}${i>5?' '+(1+Math.floor(i/6)):''}: ${c}</b><br><small>${open?seen+' de '+ws.length+' palavras':'Acerte 5 palavras do distrito anterior'}</small><progress max="${ws.length}" value="${seen}"></progress>`,()=>start('Vocabulário',ws),'sign');b.disabled=!open;add(b)});
  html('<p><small>Developed by Elias Lopes Viana.</small></p>')},
 modes(){html('<h2>Missões</h2>');['Vocabulário','Escuta','Frases','Tradução','Diálogos','Street Master','Revisão'].forEach(m=>add(btn(m==='Revisão'?'Comeback: revisar meus erros':m,()=>start(m),'sign')));[3,5,8,12].forEach(n=>add(btn(`Pares: ${n}`,()=>pairs(n))))},
 dict(){html(`<h2>Dicionário (${V.length})</h2>`);const q=document.createElement('input');q.placeholder='Buscar em inglês ou português';const c=document.createElement('select');c.innerHTML=['Todas','Favoritas','Erradas',...cats()].map(x=>`<option>${x}</option>`).join('');const list=document.createElement('div');
  const draw=()=>{list.innerHTML='';const f=c.value,t=norm(q.value);V.filter(w=>(norm(w.en).includes(t)||norm(w.pt).includes(t))&&(f==='Todas'||f==='Favoritas'&&P.fav.includes(w.id)||f==='Erradas'&&st(w.id).e||w.cat===f)).slice(0,60).forEach(w=>{
   const row=document.createElement('div');row.className='grid';row.append(btn(`<b>${esc(w.en)}</b><br>${esc(w.pt)}<br><small>${status(w.id)}</small>`,()=>say(w.en)),btn(P.fav.includes(w.id)?'★ Favorita':'☆ Favoritar',()=>{P.fav=P.fav.includes(w.id)?P.fav.filter(i=>i!==w.id):[...P.fav,w.id];save();draw()}));list.append(row)})};
  q.oninput=c.onchange=draw;add(q,c,list);draw()},
 stats(){const ws=Object.values(P.w),k=Object.values(P.skill),ok=k.reduce((a,b)=>a+b[0],0),all=ok+k.reduce((a,b)=>a+b[1],0);
  html(`<h2>Perfil</h2><p>Exercícios: ${all}. Precisão: ${all?Math.round(ok/all*100):0}%.<br>Estudadas: ${ws.length}. Dominadas: ${ws.filter(mastered).length}. Maior sequência: ${P.best}.</p>${Object.entries(P.skill).map(([m,[a,b]])=>`${m}: ${Math.round(a/(a+b)*100)}%<progress max="${a+b}" value="${a}"></progress>`).join('')}<h2>Conquistas</h2>`);
  [['First Steps',all>0],['Getting Started',all>=10],['Word Collector',ws.length>=50],['Street Legend',ws.filter(mastered).length>=25],['On Fire',P.best>=7],['High Roller',P.xp>=1000]].forEach(([n,y])=>html(`<div>${y?'🏅':'🔒'} ${n}</div>`));
  html('<h2>Ajustes</h2>');const c=P.cfg,set=(k,v)=>{c[k]=v;save();apply()};
  const field=(label,k,opts)=>{const e=document.createElement(opts?'select':'input');if(opts)e.innerHTML=opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');e.value=c[k];e.onchange=()=>set(k,k==='name'?e.value:+e.value);html(label);add(e)};
  field('Apelido','name');field('Exercícios por sessão','n',[[5,5],[10,10],[20,20]]);field('Velocidade do áudio','rate',[[1,'Normal'],[.8,'Lenta']]);
  add(btn('Alternar tema claro/escuro',()=>set('light',!c.light)),btn('Exportar progresso',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(P)],{type:'application/json'}));a.download='english-streets-progresso.json';a.click()}));
  const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{const d=JSON.parse(await f.files[0].text());if(!d.w||!d.cfg||!Number.isFinite(d.xp)||!Array.isArray(d.fav))throw 0;P={...fresh(),...d,cfg:{...fresh().cfg,...d.cfg}};save();apply();render();alert('Progresso importado.')}catch(e){alert('Arquivo inválido. Use um JSON exportado por este app.')}};
  html('Importar progresso');add(f,btn('Apagar progresso',()=>{if(confirm('Apagar todo o progresso?')){P=fresh();save();apply();render()}},'no'))}};
function apply(){document.body.className=P.cfg.light?'light':'';snd.textContent=P.cfg.sound?'🔊':'🔇'}
function render(){const h=location.hash.slice(1);if(h==='play'){if(!Q)location.hash='home';return}app.innerHTML='';(views[h]||views.home)()}
snd.onclick=()=>{P.cfg.sound=!P.cfg.sound;save();apply()};
document.querySelectorAll('nav a,header a').forEach(a=>a.addEventListener('click',()=>{if(location.hash===a.hash)render()}));
apply();
Promise.all(['vocabulary','sentences','dialogues'].map(n=>fetch(`data/${n}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}))).then(([v,s,d])=>{V=v;S=s;D=d;onhashchange=render;render()}).catch(()=>app.textContent='Não foi possível carregar os dados. Publique no GitHub Pages ou use um servidor local (abrir o arquivo direto não funciona).');
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
