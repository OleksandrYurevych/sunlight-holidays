'use strict';
// Source: date-holidays 3.37.0, ISC code / CC BY-SA 3.0 calendar data.
// Only explicit target-language translations are used; no unrelated-language fallback.
self.onmessage=({data})=>{
 const lang=data?.lang;
 if(typeof lang!=='string'||!/^[a-zA-Z-]{2,12}$/.test(lang))return;
 const variants=lang==='zh-Hans'?['zh-Hans','zh']:lang==='nb'?['nb','no']:lang==='fil'?['fil','tl']:[lang];
 try{
  if(typeof self.Holidays!=='function')importScripts('https://cdn.jsdelivr.net/npm/date-holidays@3.37.0/dist/umd.min.js');
  const H=self.Holidays, rows=[], common=new Map(), conflicts=new Set();
  const norm=s=>String(s).normalize('NFC').replace(/[’‘]/g,"'").trim().toLowerCase();
  for(const code of Object.keys(new H().getCountries('en'))){
   try{
    const hd=new H(code);
    for(const rule of hd.getRules()){
     const names=rule.name;
     if(!names||typeof names!=='object'||typeof names.en!=='string')continue;
     const translated=variants.map(k=>names[k]).find(v=>typeof v==='string'&&v.trim());
     if(!translated)continue;
     const key=norm(names.en);
     rows.push([code+'|'+key,translated]);
     if(common.has(key)&&common.get(key)!==translated)conflicts.add(key);else common.set(key,translated);
    }
   }catch(e){}
  }
  self.postMessage({lang,rows,common:[...common].filter(([k])=>!conflicts.has(k))});
 }catch(e){self.postMessage({lang,error:String(e?.message||e)})}
};