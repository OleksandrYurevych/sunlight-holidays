/* Original holiday scene backgrounds; no additional navigation or controls. */
(()=>{
"use strict";
if(!document.body)return;
/* Radio inbox and holiday alerts are distinct. Give radio a distinct icon,
   keeping its existing count, click handler and account visibility. */
const radio=document.getElementById('sl-radio-inbox-button');
if(radio){
 const drawRadio=()=>{if(radio.textContent.startsWith('🔔'))radio.textContent='📻'+radio.textContent.slice('🔔'.length)};
 drawRadio();new MutationObserver(drawRadio).observe(radio,{childList:true,characterData:true,subtree:true})
}
const body=document.body, BASE=new URL('./',location.href), PERIOD=54000;
body.classList.add('sl-holiday-live-wallpaper');
const deck=document.createElement('div');deck.className='holiday-scene-deck';deck.setAttribute('aria-hidden','true');
const layers=[0,1].map(()=>{const image=document.createElement('img');image.alt='';image.decoding='async';image.draggable=false;deck.append(image);return image});
body.prepend(deck);
const portrait=matchMedia('(max-width:760px), (orientation:portrait)'), reduced=matchMedia('(prefers-reduced-motion:reduce)'), connection=navigator.connection;
const limited=()=>reduced.matches||connection?.saveData===true||/^(slow-2g|2g)$/.test(connection?.effectiveType||'');
let scenes=[],index=-1,front=0,busy=false,timer=0,nextImg=null,currentURL='';
function safe(v){
 try{if(typeof v!=='string'||!v)return '';const u=new URL(v,BASE);return u.origin===location.origin&&u.pathname.startsWith(BASE.pathname)?u.href:''}catch{return ''}
}
const asset=s=>(portrait.matches&&safe(s.mobile))||safe(s.desktop);
function position(s){
  const p=typeof s.position==='object'&&s.position?(portrait.matches?s.position.mobile:s.position.desktop):s.position;
  const v=portrait.matches?s.mobilePosition||p:p;
  return typeof v==='string'&&CSS.supports('object-position',v)?v:'50% 50%';
}
function prepare(s){
 const url=asset(s);if(!url)return Promise.resolve(null);
 return new Promise(resolve=>{
   const img=new Image();img.decoding='async';let done=false;
   const finish=ok=>{if(done)return;done=true;clearTimeout(deadline);img.onload=img.onerror=null;resolve(ok?{s,url}:null)};
   const deadline=setTimeout(()=>finish(false),12000);
   img.onload=()=>finish(true);img.onerror=()=>finish(false);img.src=url;if(img.complete)finish(img.naturalWidth>0)
 });
}
function stop(){clearTimeout(timer);timer=0}
function schedule(){stop();if(!limited()&&!document.hidden&&!busy&&scenes.length>1)timer=setTimeout(advance,PERIOD)}
function prefetch(){
 if(limited()||document.hidden||index<0||scenes.length<2||nextImg)return;
 const i=(index+1)%scenes.length;nextImg={i,promise:prepare(scenes[i])}
}
function reveal(p,i){
 const back=index<0?front:1-front,img=layers[back];img.src=p.url;img.style.objectPosition=position(p.s);
 img.classList.add('is-visible');if(index>=0)layers[front].classList.remove('is-visible');
 front=back;index=i;currentURL=p.url;body.dataset.holidayScene=p.s.id;body.classList.add('holiday-scene-ready');
 try{localStorage.setItem('sl-last-holiday-scene',p.s.id)}catch{}
}
async function advance(){
 if(busy||limited()||document.hidden)return;
 busy=true;stop();let found=false;
 for(let n=1;n<scenes.length;n++){
  const i=(index+n)%scenes.length,p=nextImg?.i===i?await nextImg.promise:await prepare(scenes[i]);nextImg=null;
  if(p&&asset(p.s)===p.url&&!limited()&&!document.hidden){reveal(p,i);found=true;break}
  if(limited()||document.hidden)break;
 }
 busy=false;if(!found)nextImg=null;prefetch();schedule()
}
function preferences(){
 const still=limited();body.classList.toggle('holiday-scene-static',still);
 body.classList.toggle('holiday-scene-hidden',document.hidden);
 if(still||document.hidden){stop();if(still)nextImg=null}else{prefetch();schedule()}
}
document.addEventListener('visibilitychange',preferences);
reduced.addEventListener?.('change',preferences);connection?.addEventListener?.('change',preferences);
portrait.addEventListener?.('change',async()=>{
 nextImg=null;if(index<0||busy)return;const i=index,s=scenes[i];
 if(asset(s)===currentURL){layers[front].style.objectPosition=position(s);return}
 busy=true;stop();const p=await prepare(s);if(p&&index===i&&asset(s)===p.url)reveal(p,i);
 busy=false;prefetch();schedule()
});
const credits={
 en:'Original festive backgrounds · AI-generated illustrations',uk:'Оригінальні святкові фони · ілюстрації, створені ШІ',ru:'Оригинальные праздничные фоны · иллюстрации, созданные ИИ',pl:'Oryginalne świąteczne tła · ilustracje AI',ro:'Fundaluri festive originale · ilustrații generate cu IA',de:'Originale festliche Hintergründe · KI-Illustrationen',fr:'Fonds festifs originaux · illustrations générées par IA',es:'Fondos festivos originales · ilustraciones generadas por IA',it:'Sfondi festivi originali · illustrazioni generate con IA',pt:'Fundos festivos originais · ilustrações geradas por IA',nl:'Originele feestelijke achtergronden · AI-illustraties',tr:'Özgün bayram fonları · yapay zekâ çizimleri',ar:'خلفيات احتفالية أصلية · رسوم مولَّدة بالذكاء الاصطناعي',ja:'オリジナルのお祝い背景 · AI生成イラスト',zh:'原创节日背景 · AI生成插画',ko:'오리지널 축제 배경 · AI 생성 일러스트',hi:'मौलिक उत्सव पृष्ठभूमियाँ · एआई से बनी तस्वीरें',ka:'ორიგინალური სადღესასწაულო ფონები · AI ილუსტრაციები',hy:'Բնօրինակ տոնական ֆոներ · AI պատկերազարդումներ',el:'Πρωτότυπα εορταστικά φόντα · εικόνες AI',cs:'Originální slavnostní pozadí · ilustrace AI',sk:'Originálne sviatočné pozadia · ilustrácie AI',hu:'Eredeti ünnepi hátterek · AI-illusztrációk',bg:'Оригинални празнични фонове · AI илюстрации',sr:'Оригиналне празничне позадине · AI илустрације',hr:'Izvorne svečane pozadine · AI ilustracije',sv:'Originala festbakgrunder · AI-illustrationer',no:'Originale festbakgrunner · KI-illustrasjoner',da:'Originale festlige baggrunde · AI-illustrationer',fi:'Alkuperäiset juhlahengiset taustat · tekoälykuvitukset',lt:'Originalūs šventiniai fonai · DI iliustracijos',lv:'Oriģināli svētku foni · MI ilustrācijas',et:'Originaalsed pühadetaustad · AI illustratsioonid',bn:'মৌলিক উৎসবের পটভূমি · এআই-নির্মিত চিত্র',ur:'اصل تہوارانہ پس منظر · مصنوعی ذہانت سے بنائی گئی تصاویر',id:'Latar perayaan orisinal · ilustrasi AI',vi:'Hình nền lễ hội nguyên bản · minh họa AI',th:'ภาพพื้นหลังเทศกาลต้นฉบับ · ภาพประกอบ AI',tl:'Orihinal na mga background sa pagdiriwang · mga ilustrasyong AI',sw:'Mandharinyuma halisi za sherehe · michoro ya AI'
};
let credit;
function localizeCredit(){
  if(!credit)return;
  const lang=(document.querySelector('#lang')?.value||document.documentElement.lang||'en').slice(0,2);
  credit.textContent=credits[lang]||credits.en;
}
function addCredit(){
  const footer=document.querySelector('body>footer');if(!footer)return;
  credit=document.createElement('small');credit.className='holiday-artwork-credit';footer.append(credit);localizeCredit();
  document.querySelector('#lang')?.addEventListener('change',()=>setTimeout(localizeCredit,0));
  new MutationObserver(localizeCredit).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
(async()=>{
 try{
  const r=await fetch(new URL('holiday-scenes.json?v=20261228-holidays',BASE),{cache:'no-store'});if(!r.ok)return;
  const data=await r.json(),unique=new Set();
  scenes=(Array.isArray(data.scenes)?data.scenes:[]).filter(s=>s&&typeof s.id==='string'&&safe(s.desktop)&&!unique.has(s.id)&&unique.add(s.id));
  if(!scenes.length)return;
  let previous='';try{previous=localStorage.getItem('sl-last-holiday-scene')}catch{}
  const selected=new URL(location.href).searchParams.get('scene'),requested=scenes.findIndex(s=>s.id===selected);
  const start=requested>=0?requested:limited()?0:(()=>{const x=Math.floor(Math.random()*scenes.length);return scenes.length>1&&scenes[x].id===previous?(x+1)%scenes.length:x})();
  for(let n=0;n<scenes.length;n++){const i=(start+n)%scenes.length,p=await prepare(scenes[i]);if(p&&asset(p.s)===p.url){reveal(p,i);break}}
  if(index<0)return;addCredit();preferences();
 }catch(_){/* Keep the original gradient on any missing or failed artwork. */}
})();
})();
