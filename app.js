/* arranque rápido: si ya hay datos en este navegador, la web se dibuja al instante y Firebase sincroniza por detrás */
const FAST=(()=>{try{return !!(localStorage.getItem("mf_sync")||localStorage.getItem("mf_p")||localStorage.getItem("mf_u"))}catch{return false}})();
const actMF=()=>document.querySelectorAll("script[data-mf]").forEach(o=>{const s=document.createElement("script");s.textContent=o.textContent;o.replaceWith(s)});
if(FAST)actMF();
let initializeApp,getFirestore,collection,getDocs,doc,setDoc,deleteDoc;
try{({initializeApp}=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"));({getFirestore,collection,getDocs,doc,setDoc,deleteDoc}=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js"))}catch(e){console.warn("Firebase no se pudo cargar, se usan datos locales:",e)}
const cfg={apiKey:"AIzaSyCAClQNozvxwicn0x-KvCN_tl2GRRx5UEE",authDomain:"compra-facil-257fb.firebaseapp.com",projectId:"compra-facil-257fb",storageBucket:"compra-facil-257fb.firebasestorage.app",messagingSenderId:"135825535278",appId:"1:135825535278:web:342f37da867cb1563c8abf",measurementId:"G-H30FYQ335E"};
/* colecciones compartidas (un documento por elemento) y ajustes (un documento por clave) */
const AR={mf_u:"usuarios",mf_p:"productos",mf_r:"resenas",mf_q:"preguntas",mf_o:"pedidos",mf_g:"reportes",mf_m:"mensajes",mf_bk:"reservas",mf_al:"registro_admin",mf_rec:"reclamos"},OB=["mf_cfg","mf_cp","mf_cats"];
const raw=Storage.prototype.setItem,LS=localStorage,rd=k=>{try{return JSON.parse(LS.getItem(k))}catch{return null}};
const sy={},qu={};let db=null;
const strip=(k,x)=>{if(k!=="mf_u")return x;const{clave,...r}=x;return r}; /* la contraseña NO se sube */
const ids=a=>Array.isArray(a)&&a.every(x=>x&&x.id!=null);
async function push(k){try{const v=rd(k);if(v==null)return;
 if(k in AR&&ids(v)){const c=AR[k],m=sy[k]||(sy[k]={}),seen=new Set();
  for(const x of v){const id=String(x.id),t=JSON.stringify(strip(k,x));seen.add(id);if(m[id]!==t){await setDoc(doc(db,c,id),{d:t});m[id]=t}}
  for(const id of Object.keys(m))if(!seen.has(id)){await deleteDoc(doc(db,c,id));delete m[id]}}
 else{const t=JSON.stringify(v);if(sy[k]!==t){await setDoc(doc(db,"config",k),{d:t});sy[k]=t}}}catch(e){console.warn("Firestore:",k,e)}}
async function pull(){
 const cf=await getDocs(collection(db,"config")),have=new Set();
 cf.forEach(d=>{const k=d.id;try{const t=d.data().d;sy[k]=t;raw.call(LS,k,t);have.add(k)}catch{}});
 for(const[k,c]of Object.entries(AR)){const sn=await getDocs(collection(db,c));if(sn.empty)continue;
  const m=sy[k]={},a=[];sn.forEach(d=>{const t=d.data().d;m[d.id]=t;a.push(JSON.parse(t))});
  a.sort((x,y)=>(x.f||x.desde||x.t||0)-(y.f||y.desde||y.t||0));have.add(k);
  if(k==="mf_u"){const old=Object.fromEntries((rd("mf_u")||[]).map(u=>[u.id,u.clave]));a.forEach(u=>{if(old[u.id]!=null)u.clave=old[u.id]})}
  raw.call(LS,k,JSON.stringify(a))}
 if(!LS.getItem("mf_v"))raw.call(LS,"mf_v","2");
 for(const k of[...Object.keys(AR),...OB])if(!have.has(k)&&rd(k)!=null)await push(k)} /* primera vez: sube lo que ya había en este navegador */
Storage.prototype.setItem=function(k,v){raw.call(this,k,v);if(db&&this===LS&&(k in AR||OB.includes(k))){clearTimeout(qu[k]);qu[k]=setTimeout(()=>push(k),400)}};
const KS=[...Object.keys(AR),...OB],nm=x=>{try{const v=JSON.parse(x);return JSON.stringify(Array.isArray(v)?v.map(y=>JSON.stringify(y)).sort():v)}catch{return x}},snap=Object.fromEntries(KS.map(k=>[k,nm(LS.getItem(k))]));
let okSync=false;
try{db=getFirestore(initializeApp(cfg));await Promise.race([pull(),new Promise((_,r)=>setTimeout(()=>r("tiempo agotado"),5000))]);okSync=true}catch(e){console.warn("Firestore no disponible, se usan datos locales:",e)}
if(okSync)try{raw.call(LS,"mf_sync","1")}catch{}
if(!FAST)actMF();
else if(okSync&&KS.some(k=>nm(LS.getItem(k))!==snap[k])){ /* llegaron datos nuevos de Firebase: se recarga una sola vez para mostrarlos */
 let t=0;try{t=+sessionStorage.getItem("mf_rl")||0}catch{}
 const go=()=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||""))return setTimeout(go,1500);try{sessionStorage.setItem("mf_rl",Date.now())}catch{}location.reload()};
 if(Date.now()-t>60000)go()}