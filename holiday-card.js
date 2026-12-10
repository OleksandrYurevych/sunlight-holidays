(() => {
'use strict';
const W=1200,H=1680,URL_HOLIDAYS='https://oleksandryurevych.github.io/sunlight-holidays/';
const QR=[
'00000000000000000000000000000000000000000','00000000000000000000000000000000000000000','00000000000000000000000000000000000000000','00000000000000000000000000000000000000000',
'00001111111001101111000101110011111110000','00001000001001101111100011011010000010000','00001011101000000100010010001010111010000','00001011101001010111100110110010111010000','00001011101001011010001000011010111010000','00001000001011011111111101000010000010000','00001111111010101010101010101011111110000','00000000000000111001110001011000000000000','00001001011010110110000101010101000000000','00000111110001101110101010001111000110000','00000111101101011110110110000001101010000','00001001110011010101001011010100110100000','00000000011001011011101001010110010100000','00000110100011000011000110101010111110000','00000011001111110011111011011111101100000','00000111000100111110111101010010000100000','00001111011100010101010101111010100100000','00000101010001000010110000011101010100000','00001000111110001000010001000100001010000','00000110110011101110000011011001000010000','00001100101000001000010001011101000000000','00000010110101111011010011001110001110000','00001100111000110100111110100001110010000','00000110110001000111001101011001000100000','00001011101111110100110001001111100110000','00000000000010010110010110011000110010000','00001111111001011110111010001010111100000','00001000001010011100111101001000100000000','00001011101001001111001011101111110010000','00001011101010110001111001000010111000000','00001011101001001011101001110000110010000','00001000001000101000010001111010000000000','00001111111010100101101111001100100100000',
'00000000000000000000000000000000000000000','00000000000000000000000000000000000000000','00000000000000000000000000000000000000000','00000000000000000000000000000000000000000'];
const siteLang=()=>SLH.locale(),lang=()=>cardLanguage.value||siteLang(),dict=(code=siteLang())=>window.SL_HOLIDAY_CARD_I18N[code]||window.SL_HOLIDAY_CARD_I18N.en, greetings=()=>window.SL_GREETING_DATA[siteLang()]||window.SL_GREETING_DATA.en;
const rtl=()=>['ar','he','fa','ur'].includes(lang());
const el=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n};
const dialog=el('dialog');dialog.id='sl-card-dialog';dialog.setAttribute('aria-labelledby','sl-card-title');
const head=el('div','sl-card-head'),title=el('h3');title.id='sl-card-title';const close=el('button');close.type='button';close.textContent='×';head.append(title,close);
const form=el('form','sl-card-form'),recipient=el('input'),sender=el('input'),rlabel=el('label'),slabel=el('label'),rtext=el('span'),stext=el('span');
for(const i of [recipient,sender]){i.type='text';i.maxLength=100;i.dir='auto';i.autocomplete='off'}
rlabel.append(rtext,recipient);slabel.append(stext,sender);
const generate=el('button');generate.type='submit';generate.className='sl-card-generate';const rewardLabel=el('label'),rewardText=el('span');rewardLabel.append(rewardText);rewardLabel.hidden=true;const languageLabel=el('label'),languageText=el('span'),cardLanguage=el('select');languageLabel.append(languageText,cardLanguage);for(const [code,row] of Object.entries(window.SL_GREETING_DATA))cardLanguage.add(new Option(row[1]+' '+row[0],code));form.append(languageLabel,rlabel,slabel,rewardLabel,generate);
const canvas=el('canvas','sl-card-preview');canvas.width=W;canvas.height=H;canvas.hidden=true;
const actions=el('div','sl-card-actions');actions.hidden=true;const png=el('button'),pdf=el('button'),copyImage=el('button','sl-card-copy-image');png.type=pdf.type=copyImage.type='button';actions.append(png,pdf,copyImage);
const status=el('p','sl-card-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
const rewardStatus=el('p','sl-card-reward-status');rewardStatus.setAttribute('role','status');rewardStatus.setAttribute('aria-live','polite');dialog.append(head,form,canvas,actions,status,rewardStatus);document.body.append(dialog);
const logo=new Image();logo.src='./gift.svg';const signatureArt=new Image();const signatureReady=new Promise(resolve=>{signatureArt.onload=()=>resolve(true);signatureArt.onerror=()=>resolve(false)});signatureArt.src='./holiday-signature-background.jpg?v=1';let active=null,dialogEpoch=0,pendingReward=null,awarding=false;
function rewardLabels(){rewardLabel.hidden=!SLCardReward.available();rewardText.textContent='☀ +2 SP → Holidays';}window.addEventListener(SLCardReward.event,()=>{pendingReward=null;rewardStatus.textContent='';rewardLabels()});
function labels(){rewardLabels();languageText.textContent=(window.SL_HOLIDAY_LANGUAGE_EXTRA[siteLang()]||window.SL_HOLIDAY_LANGUAGE_EXTRA.en)[0];const a=dict();title.textContent='💌 '+a[0];rtext.textContent=a[1];stext.textContent=a[8]+' ('+(a[9]||a[2])+')';generate.textContent=a[3];png.textContent=a[4];pdf.textContent=a[5];copyImage.textContent='📑 '+a[10];close.setAttribute('aria-label',greetings()[6]);canvas.setAttribute('aria-label',a[0]);dialog.dir=['ar','he','fa','ur'].includes(siteLang())?'rtl':'ltr'}
function nameOf(item){const n=item.article?.querySelector('.sl-holiday-name');return lang()===siteLang()&&n?.dataset.original===item.name?n.textContent:SLH.getName(item.name,item.country,lang())}
function textParts(value){try{return [...new Intl.Segmenter(lang(),{granularity:'word'}).segment(value)].map(v=>v.segment)}catch(e){return value.split(/(\s+)/)}}
function chars(value){try{return [...new Intl.Segmenter(lang(),{granularity:'grapheme'}).segment(value)].map(v=>v.segment)}catch(e){return Array.from(value)}}
function wrap(ctx,text,max){const lines=[];for(const p of String(text).split('\n')){let line='';for(const part of textParts(p)){if(ctx.measureText(line+part).width<=max){line+=part;continue}if(line.trim()){lines.push(line.trim());line=''}if(ctx.measureText(part).width<=max){line=part.trimStart();continue}for(const c of chars(part)){if(line&&ctx.measureText(line+c).width>max){lines.push(line);line=''}line+=c}}lines.push(line.trim())}return lines}
function drawText(ctx,text,top,height,maxWidth,size,min,weight,color,opts={}){ctx.save();let lines,leading;for(let n=size;n>=min;n--){ctx.font=weight+' '+n+'px '+(opts.serif?'Georgia, Times New Roman, serif, system-ui':'system-ui, sans-serif');leading=n*1.34;lines=wrap(ctx,text,maxWidth);if(lines.length*leading<=height)break}if(lines.length*leading>height)throw Error('Text exceeds available space');ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=rtl()?'rtl':'ltr';const y=top+(height-lines.length*leading)/2+leading/2;ctx.shadowColor=opts.glow||'#000';ctx.shadowBlur=opts.glow?18:5;lines.forEach((line,i)=>{if(opts.outline){ctx.save();ctx.shadowBlur=0;ctx.lineJoin='round';ctx.lineWidth=opts.outlineWidth||3;ctx.strokeStyle='rgba(15,8,25,.95)';ctx.strokeText(line,opts.x||W/2,y+i*leading,maxWidth);ctx.restore()}ctx.fillText(line,opts.x||W/2,y+i*leading,maxWidth)});ctx.restore()}
function frame(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function sun(ctx,x,y,r){ctx.save();ctx.strokeStyle='#ffcc68';ctx.lineWidth=4;ctx.shadowColor='#ffc24f';ctx.shadowBlur=18;for(let i=0;i<16;i++){const a=i*Math.PI/8;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*(r+10),y+Math.sin(a)*(r+10));ctx.lineTo(x+Math.cos(a)*(r+25),y+Math.sin(a)*(r+25));ctx.stroke()}const g=ctx.createRadialGradient(x-r*.25,y-r*.3,3,x,y,r);g.addColorStop(0,'#fff8d4');g.addColorStop(.6,'#ffd475');g.addColorStop(1,'#d78926');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore()}
function rule(ctx,y){const g=ctx.createLinearGradient(160,y,1040,y);g.addColorStop(0,'#d8a64600');g.addColorStop(.5,'#ffe5a0');g.addColorStop(1,'#d8a64600');ctx.strokeStyle=g;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(160,y);ctx.lineTo(1040,y);ctx.stroke()}
function drawQR(ctx,x,y){const unit=5;ctx.fillStyle='#fff';ctx.fillRect(x,y,QR.length*unit,QR.length*unit);ctx.fillStyle='#000';QR.forEach((row,j)=>[...row].forEach((bit,i)=>{if(bit==='1')ctx.fillRect(x+i*unit,y+j*unit,unit,unit)}))}
function botanical(ctx,x,y,angle,scale){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
 ctx.lineCap='round';ctx.lineJoin='round';
 const stem=ctx.createLinearGradient(0,0,130,205);stem.addColorStop(0,'#e8c887');stem.addColorStop(1,'#548b76');
 ctx.strokeStyle=stem;ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(12,65,68,116,126,200);ctx.stroke();
 function leaf(x,y,a,len){ctx.save();ctx.translate(x,y);ctx.rotate(a);const g=ctx.createLinearGradient(0,-10,len,10);g.addColorStop(0,'#b0c3a0');g.addColorStop(1,'#467c70');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.42,-len*.29,len,0);ctx.quadraticCurveTo(len*.48,len*.27,0,0);ctx.fill();ctx.strokeStyle='#d9cb8caa';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len*.85,0);ctx.stroke();ctx.restore()}
 function flower(x,y,r,petals,tint){ctx.save();ctx.translate(x,y);for(let j=0;j<petals;j++){ctx.rotate(Math.PI*2/petals);const g=ctx.createLinearGradient(0,0,0,-r);g.addColorStop(0,'#d9a45b');g.addColorStop(.48,tint);g.addColorStop(1,'#fff5d4');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-r*.7,-r*.4,-r*.45,-r,0,-r);ctx.bezierCurveTo(r*.45,-r,r*.7,-r*.4,0,0);ctx.fill()}ctx.fillStyle='#d9a24b';ctx.beginPath();ctx.arc(0,0,r*.19,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0ad';for(let j=0;j<8;j++){ctx.beginPath();ctx.arc(Math.cos(j*Math.PI/4)*r*.12,Math.sin(j*Math.PI/4)*r*.12,1.8,0,Math.PI*2);ctx.fill()}ctx.restore()}
 leaf(13,42,-.65,59);leaf(31,75,2.85,53);leaf(56,110,-.62,70);leaf(77,140,2.95,57);leaf(101,170,-.45,53);
 flower(1,3,31,8,'#ecd39a');flower(48,77,24,7,'#c9d9cb');flower(117,191,20,7,'#f1d79c');
 ctx.restore()
}
function signatureBackdrop(ctx){
 const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#102d39');bg.addColorStop(.48,'#182337');bg.addColorStop(1,'#132c31');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const glow=ctx.createRadialGradient(600,175,12,600,175,850);glow.addColorStop(0,'#f7d48c29');glow.addColorStop(.48,'#52958a12');glow.addColorStop(1,'#10223000');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 // Flowing light strands remain outside the text area.
 ctx.save();ctx.globalAlpha=.34;for(let i=0;i<7;i++){ctx.lineWidth=1.6;ctx.strokeStyle=i%2?'#77b5a7':'#d4bb77';ctx.beginPath();ctx.moveTo(0,270+i*21);ctx.bezierCurveTo(76,570+i*30,-32,1090+i*22,0,1390+i*20);ctx.stroke();ctx.beginPath();ctx.moveTo(W,270+i*21);ctx.bezierCurveTo(W-76,570+i*30,W+32,1090+i*22,W,1390+i*20);ctx.stroke()}ctx.restore();
 botanical(ctx,94,95,-.28,.85);botanical(ctx,W-94,95,Math.PI/2+.28,.85);
 botanical(ctx,94,H-95,-Math.PI/2-.28,.85);botanical(ctx,W-94,H-95,Math.PI+.28,.85);
 for(let i=0;i<72;i++){const x=76+(i*197%1048),y=80+(i*331%1520);if(x>165&&x<1035&&y>315&&y<1440)continue;ctx.fillStyle=i%3===0?'#ffe8a9aa':'#c3e3d43c';ctx.beginPath();ctx.arc(x,y,i%3+1,0,Math.PI*2);ctx.fill()}
}
function draw(translatedName){
 if(!active)return;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
 const labels=dict(lang()), name=translatedName||nameOf(active), parts=SLHolidayCopy.makeMessage(active,lang(),name).split('\n'), body=parts.slice(1).join('\n');
 const [month,day]=active.date.split('-').map(Number),date=new Date(active.year,month-1,day,12);
 const dateText=new Intl.DateTimeFormat(lang(),{day:'numeric',month:'long',year:'numeric',calendar:'gregory'}).format(date);
 if(signatureArt.complete&&signatureArt.naturalWidth){
 ctx.drawImage(signatureArt,0,0,W,H);
 const gold={serif:true,glow:'#e8a239'},violet={serif:true,glow:'#e62dff'};
 function panel(x,y,w,h,alpha){ctx.save();frame(ctx,x,y,w,h,24);ctx.fillStyle='rgba(13,9,30,'+alpha+')';ctx.fill();ctx.restore()}
 // Leave the mountain landscape visible; use a small translucent veil only behind the date.
 panel(390,378,420,102,.16);
 drawText(ctx,'LIGHT OF THE SUN',312,64,820,46,27,'700','#ffe3a1',gold);
 drawText(ctx,(window.SL_HOLIDAY_UI[lang()]||window.SL_HOLIDAY_UI.en)[0],380,42,820,30,18,'500','#ffdc88',gold);
 drawText(ctx,dateText,426,51,800,30,18,'500','#fff3d2',gold);
 drawText(ctx,name,488,205,810,67,20,'700','#fff0bc',gold);
 const rx=410,rw=610,cx=715;
 panel(rx,724,rw,312,.24);
 if(recipient.value.trim()){
 drawText(ctx,labels[7]||labels[1],726,40,570,26,16,'500','#ffdf9e',{x:cx,serif:true});
 ctx.save();ctx.strokeStyle='#fa5aff';ctx.lineWidth=2;ctx.shadowColor='#ed1cff';ctx.shadowBlur=19;frame(ctx,rx+12,773,rw-24,111,18);ctx.stroke();ctx.restore();
 drawText(ctx,recipient.value.trim(),779,98,565,57,18,'700','#fff0fc',{x:cx,...violet});
 }
 drawText(ctx,body,887,149,565,30,14,'500','#fff3df',{x:cx,serif:true,outline:true});
 // Dedicated sender area below the coins, separated from QR and footer. No background panel.
 if(sender.value.trim()){
  const signX=765,signWidth=300;
  ctx.save();ctx.beginPath();ctx.rect(600,1541,330,87);ctx.clip();
  try{
   drawText(ctx,labels[8]||labels[2],1543,25,signWidth,22,10,'600','#ffe6ae',{x:signX,serif:true,outline:true,outlineWidth:3});
   drawText(ctx,sender.value.trim(),1570,55,signWidth,32,8,'700','#fff5db',{x:signX,serif:true,outline:true,outlineWidth:4});
  }finally{ctx.restore()}
 }
 // QR has its own four-module quiet zone. Keep it in the open space above the corner flowers.
 drawQR(ctx,945,1325);
 drawText(ctx,'Light of the Sun Holidays',1630,28,630,20,15,'500','#ffdf91',{x:580,serif:true});
 }else{
 signatureBackdrop(ctx);
 const edge=ctx.createLinearGradient(0,0,W,H);edge.addColorStop(0,'#fff1a8');edge.addColorStop(.35,'#ee9d4d');edge.addColorStop(.65,'#ed47ff');edge.addColorStop(1,'#ffe6a3');ctx.save();ctx.strokeStyle=edge;ctx.lineWidth=5;ctx.shadowColor='#ffcc6a';ctx.shadowBlur=25;frame(ctx,38,38,W-76,H-76,46);ctx.stroke();ctx.shadowBlur=0;ctx.lineWidth=1.5;ctx.strokeStyle='#e6bb6a88';frame(ctx,58,58,W-116,H-116,35);ctx.stroke();ctx.restore();
 sun(ctx,600,145,42);
 if(logo.complete&&logo.naturalWidth){ctx.save();ctx.shadowColor='#e7bb64';ctx.shadowBlur=14;ctx.drawImage(logo,555,101,90,90);ctx.restore()}
 drawText(ctx,'LIGHT OF THE SUN',219,54,1020,42,27,'700','#ffe3a1');
 drawText(ctx,(window.SL_HOLIDAY_UI[lang()]||window.SL_HOLIDAY_UI.en)[0],276,44,1000,29,18,'500','#e5bf82');rule(ctx,338);
 drawText(ctx,dateText,355,60,1000,34,21,'500','#f6d58d');
 drawText(ctx,name,424,244,1000,74,24,'800','#fff0ce');
 rule(ctx,684);
 if(recipient.value.trim()){drawText(ctx,labels[7]||labels[1],702,40,970,26,18,'500','#deb879');drawText(ctx,recipient.value.trim(),744,125,970,60,22,'700','#fff2d7',{serif:true,glow:'#dc38ff'})}
 drawText(ctx,body,891,300,960,42,20,'500','#fff3df');
 rule(ctx,1205);
 if(sender.value.trim()){drawText(ctx,labels[8]||labels[2],1220,35,990,26,17,'500','#d9b77f');drawText(ctx,sender.value.trim(),1257,110,990,43,19,'700','#fff0cb')}
 drawQR(ctx,920,1390);drawText(ctx,'Light of the Sun Holidays',1600,38,1020,24,17,'500','#f3d18e');

 }
 canvas.hidden=false;actions.hidden=false;status.textContent=''
}
// PDF embeds the already rendered card, preserving complex-script glyphs and exact design.
function makePdf(jpg,w,h){
 const bytes=new TextEncoder(),parts=[],offsets=[0];let length=0;
 const push=v=>{const b=typeof v==='string'?bytes.encode(v):v;parts.push(b);length+=b.length};
 const obj=(n,content)=>{offsets[n]=length;push(n+' 0 obj\n');for(const p of content)push(p);push('\nendobj\n')};
 const pw=600,ph=pw*h/w;push('%PDF-1.4\n');
 obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);
 obj(2,['<< /Type /Pages /Count 1 /Kids [3 0 R] >>']);
 obj(3,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>']);
 obj(4,['<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n',jpg,'\nendstream']);
 const stream='q\n'+pw+' 0 0 '+ph+' 0 0 cm\n/Im0 Do\nQ\n';obj(5,['<< /Length '+bytes.encode(stream).length+' >>\nstream\n'+stream+'endstream']);
 const xref=length;push('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<6;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');push('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'})
}
function save(href,ext,revoke=false){const a=el('a');a.href=href;a.download='Light-of-the-Sun-Holiday-'+active.year+'-'+active.date+'.'+ext;document.body.append(a);a.click();a.remove();if(revoke)setTimeout(()=>URL.revokeObjectURL(href),30000)}
function renderSafe(name){try{if(!active)return false;draw(name);return true}catch(e){canvas.hidden=actions.hidden=true;status.textContent=dict()[6];return false}}
form.addEventListener('submit',async e=>{e.preventDefault();if(awarding||!active)return;const renderEpoch=dialogEpoch,item=active,target=lang();awarding=true;generate.disabled=true;cardLanguage.disabled=true;let translated;try{await Promise.race([signatureReady,new Promise(resolve=>setTimeout(resolve,4000))]);translated=target===siteLang()?nameOf(item):await SLH.getNameFor(item.name,item.country,target)}catch(e){translated=SLH.getName(item.name,item.country,target)}finally{awarding=false;generate.disabled=false;cardLanguage.disabled=false}if(renderEpoch!==dialogEpoch||active!==item||lang()!==target||!renderSafe(translated))return;if(!SLCardReward.available())return;const ep=dialogEpoch,owner=SLCardReward.owner(),project='sunlight-holidays';if(!pendingReward||pendingReward.owner!==owner)pendingReward={id:SLCardReward.token(),project,owner};const request=pendingReward;awarding=true;generate.disabled=true;rewardStatus.textContent='☀ +2 SP …';try{const result=await SLCardReward.award(request.id,request.project);if(ep!==dialogEpoch||SLCardReward.owner()!==owner)return;if(['ok','owned'].includes(result.status)){pendingReward=null;rewardStatus.textContent='✓ +'+Number(result.amount??2).toLocaleString(siteLang())+' SP · '+SLCardReward.projectName(result.project_id)+(result.balance!=null?' · '+Number(result.balance).toLocaleString(lang())+' SP':'')}else{rewardStatus.textContent='⚠ +2 SP · '+dict()[6]}}finally{awarding=false;generate.disabled=false}});
cardLanguage.addEventListener('change',()=>{canvas.hidden=actions.hidden=true;status.textContent='';});
for(const input of [recipient,sender])input.addEventListener('input',()=>{canvas.hidden=actions.hidden=true;status.textContent=''});
copyImage.onclick=async()=>{if(!active||canvas.hidden||copyImage.disabled)return;const ep=dialogEpoch;copyImage.disabled=true;status.textContent='';try{
 if(!navigator.clipboard?.write||typeof ClipboardItem!=='function')throw Error('Image clipboard unavailable');
 // Safari requires clipboard.write to start in the original click gesture.
 const pngData=new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG encoding failed')),'image/png'));
 await navigator.clipboard.write([new ClipboardItem({'image/png':pngData})]);
 if(ep===dialogEpoch&&!canvas.hidden)status.textContent='✓ '+dict()[11];
 }catch(e){if(ep===dialogEpoch&&!canvas.hidden)status.textContent=dict()[12]}finally{copyImage.disabled=false}};
png.onclick=()=>{try{save(canvas.toDataURL('image/png'),'png')}catch(e){status.textContent=dict()[6]}};
pdf.onclick=()=>{try{const encoded=canvas.toDataURL('image/jpeg',.96).split(',')[1],jpg=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));save(URL.createObjectURL(makePdf(jpg,W,H)),'pdf',true)}catch(e){status.textContent=dict()[6]}};
function closeCard(){dialogEpoch++;if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');active=null;recipient.value=sender.value='';canvas.hidden=actions.hidden=true}
close.onclick=closeCard;dialog.addEventListener('close',()=>{dialogEpoch++;active=null;recipient.value=sender.value='';canvas.hidden=actions.hidden=true});
document.getElementById('lang').addEventListener('change',()=>{if(active){labels();canvas.hidden=actions.hidden=true}});
function open(item){dialogEpoch++;active=item;pendingReward=null;rewardStatus.textContent='';cardLanguage.value=siteLang();labels();recipient.value=sender.value='';canvas.hidden=actions.hidden=true;status.textContent='';if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')}}
function button(article,date,name,country,year){if(!/^\d{2}-\d{2}$/.test(date||'')||!Number.isInteger(year))return null;const b=el('button','holiday-card-button');b.type='button';b.textContent='💌';b.title=dict()[0];b.setAttribute('aria-label',dict()[0]);b.onclick=()=>open({article,date,name,country,year});return b}
window.SLHolidayCard={button,open,makePdf,qr:QR,url:URL_HOLIDAYS};
})();