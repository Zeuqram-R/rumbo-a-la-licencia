{
const $=s=>document.querySelector(s),app=$('#app'),nav=$('#nav'),tip=$('#tip'),ask=$('#ask');
const KEY='rumbo-licencia-1';
let P={st:{},mi:0,days:0,last:'',miss:{},best:null};
try{P={...P,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch{}};
try{navigator.storage?.persist?.()}catch{}
// Enlace con el avance: al abrirlo en otro teléfono se une al que haya (nunca borra nada)
const packed=()=>btoa(JSON.stringify([UNITS.map((_,i)=>P.st[i]||0),P.mi,P.days,P.last,P.miss,P.best]));
const link=()=>location.href.split('#')[0]+'#avance='+encodeURIComponent(packed());
const num=(v,m)=>Math.max(0,Math.min(m,Math.floor(Number(v))||0));
function unir(h){try{const[st,mi,days,last,miss,best]=JSON.parse(atob(decodeURIComponent(h)));
 UNITS.forEach((_,i)=>{const v=Math.max(P.st[i]||0,num(st[i],3));if(v)P.st[i]=v});
 P.mi=Math.max(P.mi,num(mi,1e6));if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(last)&&num(days,9999)>P.days){P.days=num(days,9999);P.last=last}
 for(const k in miss){const[u,i]=k.split('-');if(/^\d-\d$/.test(k)&&UNITS[u]?.q[i])P.miss[k]=Math.max(P.miss[k]||0,num(miss[k],2))||1}
 if(best!=null)P.best=Math.max(P.best||0,num(best,50));save();return true}catch{return false}}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const Q=id=>{const[u,i]=id.split('-');return UNITS[u].q[i]};
const allQ=UNITS.flatMap((u,i)=>u.q.map((_,j)=>i+'-'+j)),words=UNITS.flatMap(u=>u.w);
const W=k=>words.find(w=>w[0]==k);
// ---- audiolibro: archivos MP3, para que siga sonando con la pantalla bloqueada
const au=new Audio();au.preload='metadata';
let ch=-1,want=false;const mmss=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`;
// Cada capítulo se baja completo (y el siguiente por adelantado) para poder adelantar y no cortarse sin señal
const blobs={},url=c=>`audio/capitulo-${c+1}.mp3`;
const grab=c=>blobs[c]??=fetch(url(c)).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>blobs[c]=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))).catch(()=>{delete blobs[c]});
const src=(c,t,play)=>{au.src=typeof blobs[c]=='string'?blobs[c]:url(c);au.playbackRate=au.defaultPlaybackRate=P.rate||1;if(t)au.addEventListener('loadedmetadata',()=>{au.currentTime=t},{once:true});if(play)au.play().catch(()=>{})};
const load=(c,t=0,play)=>{ch=c;src(c,t,play);want=!!play;
 Promise.resolve(grab(c)).then(()=>{if(ch==c&&typeof blobs[c]=='string'&&!au.src.startsWith('blob:')){const at=au.currentTime||t,on=!au.paused||(au.error&&want);src(c,at,on)}if(AUDIO[c+1])grab(c+1)});
 if('mediaSession'in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:`${c+1}. ${AUDIO[c].t}`,artist:'Rumbo a la licencia',album:'Audiolibro del examen de Florida'})}catch{}draw()};
const skip=n=>{au.currentTime=Math.max(0,Math.min((au.duration||AUDIO[ch].d)-1,au.currentTime+n))};
const jump=n=>{if(AUDIO[ch+n])load(ch+n,0,true)};
if('mediaSession'in navigator)for(const[k,f]of[['play',()=>au.play()],['pause',()=>au.pause()],['seekbackward',()=>skip(-15)],['seekforward',()=>skip(15)],['previoustrack',()=>jump(-1)],['nexttrack',()=>jump(1)]])try{navigator.mediaSession.setActionHandler(k,f)}catch{}
let keep=0;
au.ontimeupdate=()=>{tick();if(Math.abs(au.currentTime-keep)>5){keep=au.currentTime;P.au=[ch,keep|0];save()}};
au.onplay=au.onpause=()=>draw();
au.onerror=()=>{if(!au.src.startsWith('blob:')&&blobs[ch]instanceof Promise)return;const n=$('#aline');if(n)n.innerHTML='<b>No se pudo cargar el audio</b><small>Revisa tu internet y toca el capítulo otra vez.</small>'};
au.onended=()=>{if(AUDIO[ch+1])load(ch+1,0,true);else{P.au=[0,0];save();load(0)}};
function tick(){const n=$('#aline');if(!n||ch<0)return;const t=au.currentTime,A=AUDIO[ch];let l=A.L[0];for(const x of A.L){if(x[0]<=t+.1)l=x;else break}n.innerHTML='<b></b><small></small>';n.children[0].textContent=l[2];n.children[1].textContent=l[1]=='en'?'Inglés':'Español';$('#seek').value=t;$('#t0').textContent=mmss(t);$('#t1').textContent=mmss(A.d)}
function draw(){if(!$('#play'))return;$('#play').innerHTML=ic(au.paused?'play':'pause');$('#play').setAttribute('aria-label',au.paused?'Reproducir':'Pausa');$('#atit').textContent=`${ch+1}. ${AUDIO[ch].t}`;$('#seek').max=AUDIO[ch].d;document.querySelectorAll('[data-ch]').forEach(b=>b.classList.toggle('on',b.dataset.ch==ch));tick()}
function audio(){if(ch<0){const[c,t]=P.au||[0,0];load(AUDIO[c]?c:0,t)}
 app.innerHTML=`<div class="wrap page"><h2>Audiolibro</h2><p>Ponlo mientras trabajas. Sigue sonando con la pantalla bloqueada y pasa solo al siguiente capítulo.</p><p><b id="atit"></b></p><div class="now-line" id="aline"></div><div><input class="seek" id="seek" type="range" min="0" step="1" aria-label="Posición"><div class="times"><span id="t0"></span><span id="t1"></span></div></div><div class="ctl"><button data-skip="-15" aria-label="Atrás 15 segundos">−15</button><button id="play"></button><button data-skip="15" aria-label="Adelante 15 segundos">+15</button></div><div class="speed" role="group" aria-label="Velocidad">${[[.8,'Lento'],[1,'Normal'],[1.2,'Rápido']].map(([r,l])=>`<button data-rate="${r}" aria-pressed="${(P.rate||1)==r}">${l}</button>`).join('')}</div><button class="go alt" id="down">Guardar todo para escuchar sin internet</button><div>${AUDIO.map((a,i)=>`<button class="row" data-ch="${i}"><span><b>${i+1}. ${a.t}</b><small>${Math.round(a.d/60)} minutos</small></span>${ic('play')}</button>`).join('')}</div></div>`;
 $('#seek').oninput=e=>{au.currentTime=+e.target.value};draw()}
// ---- voz y sonidos
const voz='speechSynthesis'in window;let lastSay='',slow=false;
const say=t=>{if(!voz)return;au.pause();slow=t==lastSay&&!slow;lastSay=t;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[“”]/g,''));u.lang='en-US';const v=speechSynthesis.getVoices().find(v=>/^en[-_]US/.test(v.lang));if(v)u.voice=v;u.rate=slow?.55:.85;speechSynthesis.speak(u)}catch{}};
let ac;const ding=ok=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)();(ok?[660,880]:[300,240]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.11;o.frequency.value=f;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.21)})}catch{}};
const esc=s=>s.replace(/"/g,'&quot;');
const sayB=(t,l='Escuchar',c='')=>voz?`<button class="say ${c}" data-say="${esc(t)}">${ic('vol')}${l}</button>`:'';
// ---- palabras que se pueden tocar
const keys=Object.keys(DIC).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[-]/g,'\\-'));
const re=new RegExp('(?<![\\w-])('+keys.join('|')+')(?![\\w-])','gi');
const tap=t=>t.replace(re,m=>`<button class="w" data-w="${m.toLowerCase()}">${m}</button>`);
// ---- navegación
const TABS=[['ruta','road','Ruta'],['audio','ear','Audio'],['repaso','rep','Repaso'],['palabras','book','Palabras'],['examen','exam','Examen']];
let tab='ruta',S=null;
function show(t){tab=t;S=null;nav.hidden=false;app.style.cssText='';nav.innerHTML=TABS.map(([k,i,l])=>`<button data-tab="${k}" ${k==t?'aria-current="page"':''}>${ic(i)}${l}</button>`).join('');({avance,ruta,audio,repaso,palabras,examen})[t]();scrollTo(0,0)}
const fija=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,ios=/iPhone|iPad/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent);
let inst=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;if(tab=='ruta'&&!S)show('ruta')});
const aviso=()=>{const y=P.hint||fija||!(ios||inst)?'':`<div class="wrap"><div class="tipbox"><b>Primero, ponla en tu pantalla de inicio</b><span>${ios?'En Safari, toca el botón Compartir y luego “Agregar a inicio”. Después ábrela siempre desde ese ícono, para no perder tu avance.':'Así la abres como cualquier otra app y no pierdes tu avance.'}</span>${ios?'':'<button class="go" id="inst">Instalar</button>'}<button class="go alt" id="nohint">Ya está</button></div></div>`;return y+(unido?`<div class="wrap"><div class="tipbox" role="status"><b>${unido}</b></div></div>`:'')};
let unido='';
function avance(){const t=UNITS.reduce((a,_,i)=>a+(P.st[i]||0),0);app.innerHTML=`<div class="wrap page"><h2>Mi avance</h2><p>Tu avance se guarda solo en este teléfono, cada vez que terminas algo.</p><div><div class="score">${Math.round(t/27*100)}%</div><p>${t} de 27 vueltas · ${P.mi} millas${P.best!=null?` · mejor examen: ${P.best} de 50`:''}</p></div><h2>Llevarlo a otro teléfono</h2><p>Manda este enlace a tu otro teléfono y pégalo allá, en esta misma pantalla. También sirve como copia de seguridad: guárdalo en WhatsApp.</p><button class="go" id="share">Mandar el enlace de mi avance</button><p id="shared" role="status"></p><h2>Traer un avance</h2><input class="find" id="pega" type="text" autocomplete="off" placeholder="Pega aquí el enlace" aria-label="Enlace de avance"><button class="go alt" id="trae">Usar este avance</button><p id="traido" role="status"></p><button class="go alt" data-tab="ruta">Volver a la ruta</button></div>`}
function ruta(){
 const now=UNITS.findIndex((_,i)=>!(P.st[i]>0)),low=now<0?UNITS.findIndex((_,i)=>P.st[i]<3):now,cur=low<0?0:low,tot=UNITS.reduce((a,_,i)=>a+(P.st[i]||0),0);
 app.innerHTML=`<header class="sky"><div class="wrap"><h1>Rumbo a la licencia</h1><p>Aprende en español y pasa el examen de Florida en inglés.</p><div class="stats"><span><b>${P.days}</b> ${P.days==1?'día seguido':'días seguidos'}</span><span><b>${P.mi}</b> millas</span><span><b>${Math.round(tot/27*100)}%</b> del camino</span></div></div>${scene()}</header>
 <div class="land">${aviso()}<div class="trip" id="trip"><svg id="way" aria-hidden="true"></svg>${UNITS.map((u,i)=>{const s=P.st[i]||0;return`<button class="stop ${i%2?'r':''} ${i==cur?'now':''}" data-unit="${i}"><span class="post">${art(u.a)}</span><span class="lab"><b>${u.t}</b><small>${i==cur?(s?'Sigue aquí':'Empieza aquí'):u.d}</small><span class="pips" role="img" aria-label="${s} de 3 vueltas">${[0,1,2].map(k=>`<i class="${k<s?'on':''}"></i>`).join('')}</span></span></button>`}).join('')}</div>
 <div class="wrap"><button class="go alt" data-tab="avance">Mi avance</button></div><div class="wrap fine">Cada parada tiene 3 vueltas: con español, con ayuda al tocar, y solo inglés. Contenido basado en el manual oficial de Florida (revisión 08/2023). No es una app oficial del estado; las preguntas reales pueden usar otras palabras.</div></div>`;
 way()}
function way(){const t=$('#trip');if(!t)return;const w=t.clientWidth,h=150,n=UNITS.length;let d=`M${w/2} 0`,py=0,px=w/2;UNITS.forEach((_,i)=>{const x=i%2?w-64:64,y=i*h+h/2;d+=`C${px} ${py+h*.5} ${x} ${y-h*.5} ${x} ${y}`;px=x;py=y});d+=`C${px} ${py+60} ${w/2} ${py+40} ${w/2} ${n*h}`;
 const s=$('#way');s.setAttribute('viewBox',`0 0 ${w} ${n*h}`);s.innerHTML=`<path d="${d}" fill="none" style="stroke:var(--road)" stroke-width="58"/><path d="${d}" fill="none" stroke="#ffc21a" stroke-width="4" stroke-dasharray="18 14"/>${UNITS.map((_,i)=>i%3==1?palm(26,i*h+130,.75):i%3==2?palm(w-24,i*h+136,.7):'').join('')}`}
addEventListener('resize',way);
function repaso(){const n=Object.keys(P.miss).length;app.innerHTML=`<div class="wrap page"><h2>Repaso</h2>${n?`<p>Tienes <b>${n}</b> ${n==1?'pregunta':'preguntas'} para repasar. Cuando aciertas una dos veces, sale de la lista.</p><button class="go" data-go="miss">Repasar mis errores</button>`:`<p>Todavía no tienes errores guardados. Cuando falles una pregunta, aparecerá aquí para practicarla otra vez.</p>`}<button class="go alt" data-go="mix">Mezcla de 10 preguntas</button>${voz?'<button class="go alt" data-go="ear">Entrenar el oído</button>':''}<div class="art">${mani('ok')}</div></div>`}
function palabras(){app.innerHTML=`<div class="wrap page"><h2>Palabras</h2><input class="find" id="find" type="search" placeholder="Busca en inglés o español" aria-label="Buscar palabra"><div id="list"></div></div>`;const f=()=>{const v=$('#find').value.toLowerCase().trim();$('#list').innerHTML=words.filter(w=>(w[0]+w[1]).toLowerCase().includes(v)).map(w=>`<button class="row" data-say="${esc(w[0])}"><span><b>${w[0]}</b><small>${w[1]} · se dice “${w[2]}”</small></span>${voz?ic('vol'):''}</button>`).join('')||'<p>No encontré esa palabra.</p>'};$('#find').oninput=f;f()}
function examen(){app.innerHTML=`<div class="wrap page"><h2>Examen de práctica</h2><p>Con el formato del real: 50 preguntas en inglés, sin ayuda. Pasas con 40 correctas.</p>${P.best!=null?`<p>Tu mejor resultado: <b>${P.best} de 50</b></p>`:''}<button class="go" data-go="e50">Hacer el examen de 50</button><button class="go alt" data-go="e10">Examen corto de 10</button><div class="art">${mani('happy')}</div><p class="es">En el corto pasas con 8. Al final verás cada error explicado en español.</p></div>`}
// ---- lecciones
const mc=(id,h)=>({k:'mc',id,h,o:mix([0,1,2])});
const pick=(w,i)=>mix([w[0],...mix(words.filter(x=>x[0]!=w[0]&&x[1]!=w[1])).slice(0,i).map(x=>x[0])]);
function lesson(u){const s=Math.min(P.st[u]||0,2),U=UNITS[u],w=U.w.map(x=>x[0]),ids=mix(U.q.map((_,i)=>u+'-'+i)),q=[];
 const ear=k=>({k:'ear',w:k,o:pick(W(k),2)}),fill=k=>({k:'fill',w:k,o:pick(W(k),2)}),pair=a=>({k:'pair',l:mix(a),r:mix(a)});
 if(s==0){const A=w.slice(0,3),B=w.slice(3);q.push(...A.map(x=>({k:'new',w:x})),pair(A),mc(ids[0],2),...B.map(x=>({k:'new',w:x})),pair(B));if(voz)q.push(ear(mix(w)[0]));q.push(...ids.slice(1,4).map(i=>mc(i,2)))}
 else if(s==1){const m=mix(w);q.push(pair(m.slice(0,4)));if(voz)q.push(ear(m[4]));q.push(fill(m[0]),...ids.slice(0,4).map(i=>mc(i,1)),fill(m[1]),...ids.slice(4).map(i=>mc(i,1)))}
 else q.push(...ids.map(i=>mc(i,0)));
 start({mode:'unit',u,s,q})}
const start=x=>{au.pause();S={i:0,ok:0,no:[],n:x.q.length,sel:null,done:false,...x};step()};
function go(k){
 if(k=='miss')start({mode:'rep',q:mix(Object.keys(P.miss)).slice(0,12).map(i=>mc(i,1))});
 if(k=='mix')start({mode:'rep',q:mix(allQ).slice(0,10).map(i=>mc(i,1))});
 if(k=='ear')start({mode:'rep',q:mix(words).slice(0,10).map(w=>({k:'ear',w:w[0],o:pick(w,2)}))});
 if(k=='e50'||k=='e10')start({mode:'exam',q:mix(allQ).slice(0,k=='e50'?50:10).map(i=>mc(i,0))})}
function step(){
 if(S.i>=S.q.length)return finish();
 nav.hidden=true;tip.hidden=true;app.style.cssText='height:100%;padding:0';
 const c=S.q[S.i];S.sel=null;S.done=false;let h='',f='<button class="go" id="chk" disabled>Comprobar</button>';
 const O=(a,sub)=>`<div class="opts">${a.map(([v,t],i)=>`<button class="opt" data-opt="${v}">${t}${sub?`<small>${sub[i]}</small>`:''}</button>`).join('')}</div>`;
 if(c.k=='new'){const w=W(c.w);h=`<p class="ask">Palabra nueva</p>${w[3]?`<div class="art">${art(w[3],w[1])}</div>`:''}<div><div class="big">${w[0]}</div><div class="pron">se dice “${w[2]}”</div></div><h2>${w[1]}</h2>${sayB(w[0])}<div class="ex"><p class="q" style="font-size:19px">${w[4]}</p><p class="es">${w[5]}</p></div>${sayB(w[4],'Escuchar la frase')}`;f='<button class="go" id="nxt">Ya la tengo</button>'}
 if(c.k=='pair'){h=`<h2>Une las parejas</h2><p class="ask">Toca una palabra en inglés y luego su significado.</p><div class="two"><div class="opts">${c.l.map(w=>`<button class="opt" data-l="${w}">${w}</button>`).join('')}</div><div class="opts">${c.r.map(w=>`<button class="opt" data-r="${w}">${W(w)[1]}</button>`).join('')}</div></div>`;f='<button class="go" id="nxt" disabled>Seguir</button>'}
 if(c.k=='ear'){h=`<h2>¿Qué escuchaste?</h2>${sayB(c.w,'Escuchar','huge')}<p class="es" style="text-align:center">Tócalo otra vez para oírlo más lento.</p>${O(c.o.map(w=>[w,W(w)[1]]))}<button class="say" id="skip">Ahora no puedo escuchar</button>`}
 if(c.k=='fill'){const w=W(c.w);h=`<h2>Completa la frase</h2><p class="q">${w[4].replace(new RegExp('\\b'+c.w+'\\b','i'),'<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>')}</p><p class="es">${w[5]}</p>${O(c.o.map(w=>[w,w]))}`}
 if(c.k=='mc'){const q=Q(c.id);h=`<p class="ask">${S.mode=='exam'?`Pregunta ${S.i+1} de ${S.n}`:['Como en el examen: solo inglés','Toca una palabra para ver qué significa','Lee en inglés, con apoyo en español'][c.h]}</p>${q[5]&&(c.h||/this sign|solid|broken/i.test(q[0]))?`<div class="art">${art(q[5],'Dibujo de la pregunta')}</div>`:''}<div><p class="q">${c.h?tap(q[0]):q[0]}</p>${c.h==2?`<p class="es">${q[1]}</p>`:''}</div>${S.mode=='exam'?'':sayB(q[0])}${O(c.o.map(i=>[i,q[2][i]]),c.h==2?c.o.map(i=>q[3][i]):null)}`;if(S.mode=='exam')f='<button class="go" id="chk" disabled>Siguiente</button>'}
 app.innerHTML=`<div class="wrap les"><div class="top"><button id="quit" aria-label="Salir">×</button><div class="bar" role="progressbar" aria-valuenow="${S.i}" aria-valuemax="${S.q.length}"><i style="width:${S.i/S.q.length*100}%"></i></div></div><div class="mid">${h}</div><div class="foot" id="foot">${f}</div></div>`;scrollTo(0,0)}
function check(){
 const c=S.q[S.i],q=c.k=='mc'&&Q(c.id),good=q?S.sel=='0':S.sel==c.w;S.done=true;
 if(good&&!c.again)S.ok++;
 if(q){if(!good){P.miss[c.id]=2;if(!S.no.includes(c.id))S.no.push(c.id)}else if(P.miss[c.id]&&!c.again&&--P.miss[c.id]<=0)delete P.miss[c.id];save()}
 if(S.mode=='exam'){S.i++;return step()}
 if(!good&&!c.again)S.q.push({...c,again:1,h:Math.max(c.h||0,1),o:mix(c.o)});
 document.querySelectorAll('.opt').forEach(b=>{b.disabled=true;const v=b.dataset.opt;if(q?v=='0':v==c.w)b.classList.add('good');else if(v==S.sel)b.classList.add('bad')});
 ding(good);
 const why=q?q[4]:`${c.w} = ${W(c.w)[1]}`;
 $('#foot').innerHTML=`<div class="fb ${good?'y':'n'}" role="status">${mani(good?'happy':'oops')}<div><b>${good?mix(['¡Muy bien!','¡Eso es!','¡Perfecto!'])[0]:'Casi. Míralo así:'}</b>${why}</div></div><button class="go" id="nxt">Seguir</button>`;$('#nxt').focus({preventScroll:true})}
function finish(){
 const ex=S.mode=='exam',pass=ex&&S.ok>=S.n*.8,mi=ex?S.ok*2:10+S.ok;
 P.mi+=mi;if(P.last!=day()){P.days=P.last==day(-1)?P.days+1:1;P.last=day()}
 if(S.mode=='unit'&&(P.st[S.u]||0)==S.s)P.st[S.u]=S.s+1;
 if(ex&&S.n==50)P.best=Math.max(P.best||0,S.ok);save();
 const next=S.mode=='unit'&&S.s<2;
 app.style.cssText='';const s=S;S=null;
 app.innerHTML=`<div class="wrap page end">${!ex||pass?[...Array(24)].map((_,i)=>`<i class="conf" style="left:${i*4.2}%;background:${['#f0531c','#ffc21a','#2f6bff','#17b3b0'][i%4]};animation-delay:${i%7*.14}s"></i>`).join(''):''}${mani(!ex||pass?'happy':'ok')}${ex?`<h2>${pass?'¡Pasaste!':'Todavía no, pero vas en camino'}</h2><div class="score">${s.ok} de ${s.n}</div><p>${pass?'Con este resultado aprobarías.':`Necesitas ${Math.ceil(s.n*.8)}. Repasa estos errores y vuelve a intentarlo.`}</p>`:`<h2>${s.mode=='unit'?['¡Primera vuelta lista!','¡Segunda vuelta lista!','¡Parada completada!'][s.s]:'¡Repaso terminado!'}</h2><p>Ganaste <b>${mi} millas</b>.${next?' En la próxima vuelta hay menos español.':''}</p>`}${next?`<button class="go" data-unit="${s.u}">Hacer la siguiente vuelta</button>`:ex&&s.no.length?'<button class="go" data-go="miss">Repasar mis errores</button>':''}<button class="go ${next||ex&&s.no.length?'alt':''}" data-tab="ruta">Volver a la ruta</button>${ex?s.no.map(id=>{const q=Q(id);return`<div class="rev"><p><b>${q[0]}</b></p><p class="es">${q[1]}</p><p><b>${q[2][0]}</b> <span class="es">(${q[3][0]})</span></p><p>${q[4]}</p></div>`}).join(''):''}</div>`;scrollTo(0,0)}
let L=null;
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b){tip.hidden=true;return}const d=b.dataset;
 if(d.w){tip.textContent=DIC[d.w];tip.hidden=false;const r=b.getBoundingClientRect();tip.style.top=scrollY+r.bottom+6+'px';tip.style.left=Math.max(12,Math.min(r.left,innerWidth-tip.offsetWidth-12))+'px';say(d.w);return}
 tip.hidden=true;
 if(d.say)return say(d.say);if(d.tab)return show(d.tab);if(d.unit)return lesson(+d.unit);if(d.go)return go(d.go);
 if(d.ch)return load(+d.ch,0,true);if(d.skip)return skip(+d.skip);if(d.rate){P.rate=au.playbackRate=au.defaultPlaybackRate=+d.rate;save();document.querySelectorAll('[data-rate]').forEach(x=>x.setAttribute('aria-pressed',x==b));return}
 if(b.id=='nohint'){P.hint=1;save();return show('ruta')}
 if(b.id=='inst'&&inst){inst.prompt();inst=null;return}
 if(b.id=='share'){const u=link(),copy=()=>navigator.clipboard.writeText(u).then(()=>{$('#shared').textContent='Enlace copiado. Pégalo en WhatsApp.'}).catch(()=>{$('#shared').textContent=u});if(navigator.share)navigator.share({title:'Mi avance',url:u}).catch(e=>{if(e.name!='AbortError')copy()});else copy();return}
 if(b.id=='trae'){const m=$('#pega').value.trim().match(/#avance=(\S+)/),ok=m&&unir(m[1]);if(ok)avance();$('#traido').textContent=ok?'Listo: tu avance ya está en este teléfono.':'Ese enlace no se pudo leer. Cópialo completo y prueba otra vez.';return}
 if(b.id=='down'){b.disabled=true;(async()=>{try{const c=await caches.open('audio-1');for(let i=0;i<AUDIO.length;i++){b.textContent=`Guardando ${i+1} de ${AUDIO.length}…`;if(!await c.match(url(i)))await c.add(url(i))}b.textContent='Listo: ya funciona sin internet'}catch{b.textContent='No se pudo. Toca para intentar otra vez';b.disabled=false}})();return}
 if(b.id=='play')return void(au.paused?au.play().catch(()=>{}):au.pause());
 if(d.opt!=null&&S&&!S.done){S.sel=d.opt;document.querySelectorAll('.opt').forEach(x=>{x.classList.toggle('sel',x==b);x.setAttribute('aria-pressed',x==b)});$('#chk').disabled=false;return}
 if(d.l){document.querySelectorAll('[data-l]').forEach(x=>x.classList.toggle('sel',x==b));L=b;say(d.l);return}
 if(d.r&&L&&L.isConnected){const ok=L.dataset.l==d.r;ding(ok);if(ok){for(const x of[L,b]){x.classList.remove('sel');x.classList.add('good','done');x.disabled=true}L=null;if(!document.querySelector('[data-l]:not(.done)')){S.ok++;$('#nxt').disabled=false}}else{b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),500)}return}
 if(b.id=='chk')return check();if(b.id=='nxt'||b.id=='skip'){S.i++;return step()}
 if(b.id=='quit')ask.hidden=false;if(b.id=='stay')ask.hidden=true;if(b.id=='leave'){ask.hidden=true;show(S&&S.mode=='exam'?'examen':'ruta')}
});
const boot=d=>{if(d&&d.S){S=d.S;step()}else show(d&&d.tab||'ruta')};
const llega=()=>{const m=location.hash.match(/^#avance=(.+)$/);if(!m)return false;unido=unir(m[1])?'Listo: tu avance ya está en este teléfono.':'Ese enlace de avance no se pudo leer. Pide que te lo manden otra vez.';history.replaceState(null,'',location.pathname);return true};
addEventListener('hashchange',()=>{if(llega())show('ruta')});
llega();boot();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
