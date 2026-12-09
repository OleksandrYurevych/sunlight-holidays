(() => {
'use strict';
const lang=()=>SLH.locale();
const words=()=>window.SL_HOLIDAY_COPY_I18N[lang()]||window.SL_HOLIDAY_COPY_I18N.en;
const ui=()=>window.SL_GREETING_DATA[lang()]||window.SL_GREETING_DATA.en;
const pad=v=>String(v).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
let active=null,revision=0;
const dialog=document.createElement('dialog');dialog.id='sl-holiday-copy-dialog';
const heading=document.createElement('h3');heading.id='sl-holiday-copy-title';
const head=document.createElement('div');head.className='sl-holiday-copy-head';
const close=document.createElement('button');close.type='button';close.textContent='×';
head.append(heading,close);
const preview=document.createElement('textarea');preview.readOnly=true;preview.rows=6;preview.dir='auto';
const copy=document.createElement('button');copy.type='button';copy.className='sl-holiday-copy-action';
const cardBtn=document.createElement('button');cardBtn.type='button';cardBtn.className='sl-holiday-copy-card';
const status=document.createElement('p');status.className='sl-holiday-copy-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
dialog.setAttribute('aria-labelledby',heading.id);dialog.append(head,preview,copy,status,cardBtn);document.body.append(dialog);
function holidayName(item){const current=item.article?.querySelector('.sl-holiday-name');return current?.dataset.original===item.name?current.textContent:SLH.getName(item.name,item.country)}
function makeMessage(item,target=lang(),translatedName){
 const row=window.SL_HOLIDAY_COPY_I18N[target]||window.SL_HOLIDAY_COPY_I18N.en, name=translatedName||(target===lang()?holidayName(item):SLH.getName(item.name,item.country,target)), now=new Date();
 const [month,day]=item.date.split('-').map(Number);const date=new Date(item.year,month-1,day,12);
 const today=key(now)===key(date);
 let dateText;try{dateText=new Intl.DateTimeFormat(target,{day:'numeric',month:'long',year:'numeric',calendar:'gregory'}).format(date)}catch(e){dateText=pad(day)+'.'+pad(month)+'.'+item.year}
 const sentence=row[today?0:1].replace(/\{(date|name)\}/g,(_,k)=>k==='date'?dateText:name);
 // Condolence and remembrance days need respectful wording, not congratulations.
 const solemn=/holocaust|genocide|victims?|mourning|remembrance|commemoration|memorial day|martyrs?|disaster|tragedy/i.test(item.name);
 return sentence+'\n'+(solemn?row[5]:row[2]+'\n'+(row[6]||(window.SL_GREETING_DATA[target]||window.SL_GREETING_DATA.en)[7]));
}
function redraw(){if(!active)return;heading.textContent=words()[3];close.setAttribute('aria-label',ui()[6]);copy.textContent='📑 '+ui()[3];const cardWords=window.SL_HOLIDAY_CARD_I18N?.[lang()]||window.SL_HOLIDAY_CARD_I18N?.en;cardBtn.textContent='💌 '+(cardWords?.[3]||'Generate card');cardBtn.hidden=typeof window.SLHolidayCard?.open!=='function';preview.setAttribute('aria-label',heading.textContent);preview.value=makeMessage(active);status.textContent=''}
function open(item){active=item;revision++;redraw();if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')}}
function dismiss(){revision++;active=null;if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open')}
close.onclick=dismiss;
dialog.addEventListener('close',()=>{active=null;revision++});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}});
async function copyText(){
 if(!active)return;
 const text=preview.value, ep=revision;let ok=false;
 try{if(navigator.clipboard){await navigator.clipboard.writeText(text);ok=true}}catch(e){}
 if(ep!==revision)return;
 if(!ok){preview.focus();preview.select();preview.setSelectionRange(0,text.length);try{ok=document.execCommand('copy')}catch(e){}}
 if(ep!==revision)return;
 if(ok){status.textContent='✓ '+ui()[5];copy.textContent='✓ '+ui()[5]}else{preview.focus();preview.select()}
}
copy.onclick=copyText;
cardBtn.onclick=()=>{if(!active||typeof window.SLHolidayCard?.open!=='function')return;const item=active;dismiss();window.SLHolidayCard.open(item)};
document.getElementById('lang').addEventListener('change',()=>{if(active){revision++;redraw()}});
function button(article,date,name,country,year){
 if(!/^\d{2}-\d{2}$/.test(date||'')||!Number.isInteger(year))return null;
 const b=document.createElement('button');b.type='button';b.className='holiday-copy';b.textContent='📑';b.title=words()[3];b.setAttribute('aria-label',words()[3]);b.onclick=()=>{open({article,date,name,country,year});void copyText()};return b
}
function attach(article,star,date,name,country,year){
 const tools=document.createElement('span');tools.className='sl-holiday-row-tools';tools.append(star);const b=button(article,date,name,country,year);if(b)tools.append(b);const card=window.SLHolidayCard?.button(article,date,name,country,year);if(card)tools.append(card);article.prepend(tools);
}
window.SLHolidayCopy={attach,makeMessage};
})();