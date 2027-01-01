(() => {
'use strict';
const ui=window.SL_HOLIDAY_UI, greetings=window.SL_GREETING_DATA, select=document.getElementById('lang');
const codes=['en','uk','ru','pl','de','ar','fr','es','it','pt','ro','hy','ka','tr','el','nl','cs','sk','hu','sv','bg','az','zh-Hans','ja','ko','he','hi','id','vi','sw','fa','ur','bn','th','ms','fil','nb','da','fi','sr'];
const originalKeys=["New Year's Day","Christmas Day","Independence Day","Labor Day","Easter Sunday","Good Friday"];
const norm=s=>String(s).normalize('NFC').replace(/[’‘]/g,"'").trim().toLowerCase();
const locale=()=>ui[select.value]?select.value:'en';
const L=i=>(ui[locale()]||ui.en)[i];
const storeKey='sl-holidays-language';
function readLang(){try{return localStorage.getItem(storeKey)}catch(e){return null}}
function storeLang(){try{localStorage.setItem(storeKey,locale())}catch(e){}}
const normalizeLocale=value=>{const raw=String(value||'').trim().toLowerCase().split('-')[0];const code=({ua:'uk',zh:'zh-Hans',no:'nb',tl:'fil',iw:'he'})[raw]||raw;return codes.includes(code)&&Object.hasOwn(ui,code)?code:'';};
const selected=normalizeLocale(new URLSearchParams(location.search).get('lang'))||normalizeLocale(readLang())||'en';
select.replaceChildren(...codes.map(code=>new Option(greetings[code][1]+' '+greetings[code][0],code)));
select.value=ui[selected]?selected:'en';
const sourceMaps=new Map(), machineMaps=new Map();
let worker=null, translator=null, generation=0, observer=null, pending=[], running=0, regionNames=null, regionLocale=null;
function machine(lang=locale()){if(!machineMaps.has(lang))machineMaps.set(lang,new Map());return machineMaps.get(lang)}
function region(code,lang=locale()){if(!code)return '';try{if(regionLocale!==lang){regionNames=new Intl.DisplayNames([lang],{type:'region'});regionLocale=lang}return regionNames.of(code)||code}catch(e){return code}}
function splitName(name,country,lang=locale()){const parts=String(name).split(' — ');if(country&&parts.length>1){try{if(window.rowCountry(['',parts[0]])===country||new Intl.DisplayNames(['en'],{type:'region'}).of(country)===parts[0])return [region(country,lang)+' — ',parts.slice(1).join(' — ')]}catch(e){}}return ['',String(name)]}
function findName(name,country,lang=locale()){
 const [prefix,raw]=splitName(name,country,lang),key=norm(raw);
 if(lang==='en')return {text:String(name),raw,key,known:true};
 const alias=key==='new year'||key==='new year day'?"new year's day":key==='christmas'?'christmas day':key==='labour day'||key==="workers' day"||key==="worker's day"?'labor day':key==='easter'?'easter sunday':key;
 const idx=originalKeys.findIndex(v=>norm(v)===alias);
 const m=sourceMaps.get(lang),hit=(key==='human rights day'?window.SL_HOLIDAY_COPY_I18N?.[lang]?.[4]:key==='international animal rights day'?window.SL_HOLIDAY_LANGUAGE_EXTRA?.[lang]?.[1]:null)||(idx>=0?(ui[lang]||ui.en)[42+idx]:null)||m?.rows.get((country||'')+'|'+key)||m?.common.get(key)||machine(lang).get(key);
 return {text:prefix+(hit||raw),prefix,raw,key,known:!!hit};
}
function getName(name,country,lang=locale()){return findName(name,country,lang).text}
async function getNameFor(name,country,lang){let info=findName(name,country,lang);if(info.known)return info.text;if(!sourceMaps.has(lang)&&typeof Worker==='function'){await new Promise(resolve=>{let w;let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timer);w?.terminate();resolve()};const timer=setTimeout(finish,6000);try{w=new Worker('./holiday-name-worker.js?v=1');w.onmessage=e=>{const d=e.data;if(d.lang===lang&&!d.error)sourceMaps.set(lang,{rows:new Map(d.rows||[]),common:new Map(d.common||[])});finish()};w.onerror=finish;w.postMessage({lang})}catch(e){finish()}})}info=findName(name,country,lang);return info.text}
function addName(parent,name,country){const span=document.createElement('span');span.className='sl-holiday-name';span.dir='auto';span.title=name;span.dataset.original=name;span.dataset.country=country||'';const info=findName(name,country);span.textContent=info.text;parent.append(span);if(!info.known){span.dataset.untranslated='1';observer?.observe(span)}return span}
function refreshNames(){for(const span of document.querySelectorAll('.sl-holiday-name')){const info=findName(span.dataset.original,span.dataset.country);span.textContent=info.text;if(info.known){delete span.dataset.untranslated;observer?.unobserve(span)}else{span.dataset.untranslated='1';observer?.observe(span)}}}
function drain(){
 if(!translator)return;
 while(running<3&&pending.length){
  const job=pending.shift();if(!job.span.isConnected||job.epoch!==generation)continue;
  const info=findName(job.span.dataset.original,job.span.dataset.country);
  if(info.known){job.span.textContent=info.text;delete job.span.dataset.untranslated;continue}
  const ep=generation,cache=machine(),engine=translator;running++;
  Promise.resolve(engine.translate(info.raw)).then(value=>{if(ep!==generation||typeof value!=='string'||!value.trim())return;cache.set(info.key,value.trim());if(job.span.isConnected){job.span.textContent=info.prefix+value.trim();delete job.span.dataset.untranslated}}).catch(()=>{}).finally(()=>{running--;drain()})
 }
}
function watch(){observer?.disconnect();observer=null;if(!translator||typeof IntersectionObserver!=='function')return;
 observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);pending.push({span:entry.target,epoch:generation})}drain()},{rootMargin:'180px'});
 for(const node of document.querySelectorAll('.sl-holiday-name[data-untranslated]'))observer.observe(node);
}
async function startNative(ep,lang,gesture){
 if(lang==='en'||!window.Translator?.availability||!window.Translator?.create)return;
 try{const options={sourceLanguage:'en',targetLanguage:lang};const state=await window.Translator.availability(options);
 if(ep!==generation||state==='unavailable'||(state!=='available'&&!gesture))return;
 const engine=await window.Translator.create(options);if(ep!==generation){engine.destroy?.();return}translator=engine;watch();}catch(e){}
}
function startNames(gesture=false){
 const lang=locale(),ep=++generation;
 worker?.terminate();worker=null;observer?.disconnect();observer=null;translator?.destroy?.();translator=null;pending=[];
 refreshNames();
 if(lang==='en')return;
 if(!sourceMaps.has(lang)&&typeof Worker==='function'){
  try{const w=new Worker('./holiday-name-worker.js?v=1');worker=w;
   w.onmessage=e=>{if(ep!==generation)return;const d=e.data;if(d.lang===lang&&!d.error){sourceMaps.set(lang,{rows:new Map(d.rows||[]),common:new Map(d.common||[])});if(document.getElementById('holidaySearch')?.value.trim()&&typeof window.renderHolidays==='function'){window.renderHolidays()}else{refreshNames()}}w.terminate();if(worker===w)worker=null};
   w.onerror=()=>{w.terminate();if(worker===w)worker=null};
  }catch(e){}
 }
 void startNative(ep,lang,gesture)
}
function apply(){
 const lang=locale();document.documentElement.lang=lang;document.documentElement.dir=['ar','he','fa','ur'].includes(lang)?'rtl':'ltr';
 for(const [id,i] of [['title',0],['intro',1],['world',2],['calendar',3],['traditions',4]])document.getElementById(id).textContent=L(i);
 document.getElementById('greetings').textContent=greetings[lang][2];document.title=L(0)+' — Light of the Sun';
 document.querySelector('header > a').textContent='← '+L(5);
 const link=document.getElementById('greetings-link');link.href='./greetings.html?lang='+encodeURIComponent(lang);
 storeLang();
}
select.addEventListener('change',()=>{apply();startNames(true);const url=new URL(location.href);url.searchParams.set('lang',locale());history.replaceState(null,'',url)});
window.SLH={L,locale,getName,getNameFor,addName,startNames,apply,region,match:(name,country,q)=>!q||norm(name).includes(q)||norm(getName(name,country)).includes(q)};
apply();
})();