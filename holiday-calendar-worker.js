'use strict';
// National calendar reference data: commenthol/date-holidays 3.37.0 (ISC code; CC BY-SA 3.0 data).
// https://github.com/commenthol/date-holidays/tree/v3.37.0/data/countries
self.onmessage=({data})=>{
 const year=data?.year;
 if(!Number.isInteger(year)||year<1900||year>2100){self.postMessage({error:'Invalid year'});return}
 try{
  let Holidays=typeof self.Holidays==='function'?self.Holidays:self.Holidays?.default;
  if(typeof Holidays!=='function'){
   importScripts('./vendor/date-holidays-3.37.0/umd.min.js');
   Holidays=typeof self.Holidays==='function'?self.Holidays:self.Holidays?.default;
  }
  if(typeof Holidays!=='function')throw new Error('Calendar constructor unavailable');
  const countries=new Holidays().getCountries('en');
  const rows=[],failed=[];
  for(const [code,country] of Object.entries(countries)){
   try{
    const hd=new Holidays(code);
    for(const h of hd.getHolidays(year,'en')){
     if(!['public','bank','observance','optional','school'].includes(h.type)||!h.date?.startsWith(year+'-')||!h.name)continue;
     rows.push([h.date.slice(5,10),country+' — '+h.name,code,h.type]);
    }
   }catch(_){failed.push(code)}
  }
  self.postMessage({year,rows,countries:Object.keys(countries).length,failed});
 }catch(e){self.postMessage({error:String(e?.message||e)})}
};