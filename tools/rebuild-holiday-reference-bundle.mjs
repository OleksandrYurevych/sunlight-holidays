// Rebuild the exact public reference-data concatenation. Node.js, no dependencies.
// Run from the repository root: node tools/rebuild-holiday-reference-bundle.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const files=[
  "holiday-reference-world-2027.js",
  "holiday-reference-world-2027-02.js",
  "holiday-reference-world-2027-03.js",
  "holiday-reference-world-2027-04.js",
  "holiday-reference-world-2027-05.js",
  "holiday-reference-world-2027-06.js",
  "holiday-reference-world-2027-07.js",
  "holiday-reference-world-2027-08.js",
  "holiday-reference-world-2027-09.js",
  "holiday-reference-world-2027-10.js",
  "holiday-reference-world-2027-11.js",
  "holiday-reference-world-2027-12.js",
  "holiday-reference-world-2027-13.js",
  "holiday-reference-world-2027-14.js",
  "holiday-reference-world-2027-15.js",
  "holiday-reference-world-2027-16.js",
  "holiday-reference-world-2027-17.js",
  "holiday-reference-world-2027-18.js",
  "holiday-reference-world-2027-19.js",
  "holiday-reference-world-2027-20.js",
  "holiday-reference-world-2027-21.js",
  "holiday-reference-world-2027-22.js",
  "holiday-reference-world-2027-23.js",
  "holiday-reference-world-2027-24.js",
  "holiday-reference-world-2027-25.js",
  "holiday-reference-world-2027-26.js",
  "holiday-reference-world-2027-27.js",
  "holiday-reference-world-2027-28.js",
  "holiday-reference-world-2026-01.js",
  "holiday-reference-world-2026-02.js",
  "holiday-reference-world-2026-03.js",
  "holiday-reference-world-2026-04.js",
  "holiday-reference-world-2026-05.js",
  "holiday-reference-world-2026-06.js",
  "holiday-reference-world-2026-07.js",
  "holiday-reference-world-2026-08.js",
  "holiday-reference-world-2026-09.js",
  "holiday-reference-world-2026-10.js",
  "holiday-reference-world-2026-11.js",
  "holiday-reference-world-2026-12.js",
  "holiday-reference-world-2026-13.js",
  "holiday-reference-world-2026-14.js",
  "holiday-reference-world-2026-15.js",
  "holiday-reference-world-2026-16.js",
  "holiday-reference-world-2026-17.js",
  "holiday-reference-world-2026-18.js",
  "holiday-reference-world-2026-19.js",
  "holiday-reference-world-2026-20.js",
  "holiday-reference-world-2026-21.js",
  "holiday-reference-world-2026-22.js",
  "holiday-reference-world-2026-23.js",
  "holiday-reference-world-2026-24.js",
  "holiday-reference-world-2026-25.js",
  "holiday-reference-world-2026-26.js",
  "holiday-reference-world-2026-27.js",
  "holiday-reference-world-2026-28.js",
  "holiday-reference-world-verified-gaps.js",
  "holiday-reference-syria.js",
  "holiday-reference-world-2028-01.js",
  "holiday-reference-world-2028-02.js",
  "holiday-reference-world-2028-03.js",
  "holiday-reference-world-2028-04.js",
  "holiday-reference-world-2028-05.js",
  "holiday-reference-world-2028-06.js",
  "holiday-reference-world-2028-07.js",
  "holiday-reference-world-2028-08.js"
];
const prefix="/* Generated concatenation of the existing public reference-data shards; source license headers retained. Do not edit directly. Rebuild in original index.html order from the paths and blob versions below. Original files remain intact. */\n";
const sections=files.map(path=>{
  const buf=readFileSync(resolve(root,path));
  const hash=createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex');
  return "/* "+path+" @ "+hash+" */\n"+buf.toString('utf8')+"\n";
});
writeFileSync(resolve(root,'holiday-reference-world-bundle.js'),prefix+sections.join('\n'),'utf8');
console.log('Bundled '+files.length+' reference shards with original order and license comments.');
