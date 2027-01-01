import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const bundle=readFileSync(resolve(root,'vendor/date-holidays-3.37.0/umd.min.js'));
assert.equal(createHash('sha256').update(bundle).digest('hex'),'39cb077321830d8417fd2a573bcf652c3d76b9ad6c1d877974a835ebb94d59b8');
const output=[],imports=[];
const context=vm.createContext({postMessage:message=>output.push(message)});
context.self=context;
context.importScripts=url=>{
 imports.push(url);
 assert.equal(url,'./vendor/date-holidays-3.37.0/umd.min.js');
 vm.runInContext(bundle.toString('utf8'),context);
};
vm.runInContext(readFileSync(resolve(root,'holiday-calendar-worker.js'),'utf8'),context);
const years=[[2024,3389],[2026,3390],[2027,3454],[2028,3382],[2030,3362]];
for(const [year,expected] of years){
 context.onmessage({data:{year}});
 const row=output.at(-1);
 assert.equal(row.year,year);assert.equal(row.countries,207);assert.equal(row.failed.length,0);assert.equal(row.rows.length,expected);
 assert(row.rows.some(r=>r[0]==='07-04'&&r[2]==='US'&&r[1].includes('Independence Day')));
 assert(row.rows.some(r=>r[0]==='01-01'&&r[2]==='MD'&&r[1].includes("New Year's Day")));
 console.log(year,row.rows.length,'records,',row.countries,'countries');
}
context.onmessage({data:{year:1899}});assert.equal(output.at(-1).error,'Invalid year');assert.equal(imports.length,1);
console.log('Offline worker and exact pinned hash passed.');
