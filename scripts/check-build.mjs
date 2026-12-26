import {readdirSync,readFileSync,existsSync,statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const dist=resolve('dist'), rows=JSON.parse(readFileSync('src/content/interviews.json','utf8'));
assert.equal(rows.length,9);assert.equal(rows.reduce((a,v)=>a+v.clips.length,0),23);
for(const row of rows){assert.match(row.videoId,/^[\w-]{11}$/);assert.match(row.date,/^\d{4}-\d{2}-\d{2}$/);for(const l of ['fr','en','es'])assert.ok(row.locales[l].title);for(const c of row.clips){assert.ok(c.seconds>=0&&c.seconds<=row.duration);for(const l of ['fr','en','es'])assert.ok(c.locales[l].description)}}
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(join(dir,x.name)):[join(dir,x.name)])}
const files=walk(dist).filter(p=>p.endsWith('.html'));assert.equal(files.length,67);
let checked=0;const langCounts={fr:0,en:0,es:0};
for(const file of files){
 const html=readFileSync(file,'utf8'),lang=html.match(/<html lang="(fr|en|es)"/)?.[1];assert.ok(lang,file);langCounts[lang]++;
 assert.ok(/<h1(?:\s|>)/.test(html),file+' no h1');assert.ok(/<title>[^<]+<\/title>/.test(html),file+' no title');
 assert.ok(html.includes('Théophile'),file+' no credit');assert.ok(!html.includes('>undefined<'),file+' undefined value');
 for(const m of html.matchAll(/(?:href|src)="(\/[^"?#]*)(?:[?#][^"]*)?"/g)){
  const target=join(dist,decodeURIComponent(m[1]));const path=existsSync(target)&&statSync(target).isDirectory()?join(target,'index.html'):target;
  assert.ok(existsSync(path),file+' missing '+m[1]);checked++;
 }
}
assert.deepEqual(langCounts,{fr:23,en:22,es:22});assert.ok(existsSync(join(dist,'pagefind/pagefind.js')));assert.ok(existsSync(join(dist,'sitemap.xml')));assert.ok(existsSync(join(dist,'robots.txt')));
console.log('Verified '+files.length+' HTML documents (66 pages + 404), '+checked+' internal link/assets references, 9 interviews, 23 passages, 3 languages and Pagefind.');
