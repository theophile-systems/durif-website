import {readdirSync,readFileSync,existsSync,statSync} from 'node:fs';
import {join,resolve,relative} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dist=resolve('dist'),rows=JSON.parse(readFileSync('src/content/interviews.json','utf8'));
const languages=['fr','en','es'];
const expectedClips=rows.reduce((a,v)=>a+v.clips.length,0);
assert.ok(rows.length>=9);assert.ok(expectedClips>=38);
const toSeconds=s=>{assert.match(s,/^\d{2}:\d{2}:\d{2}$/);const [h,m,sec]=s.split(':').map(Number);assert.ok(m<60&&sec<60);return h*3600+m*60+sec};
const ids=new Set();
for(const row of rows){
 assert.match(row.videoId,/^[\w-]{11}$/);assert.equal(row.url,'https://www.youtube.com/watch?v='+row.videoId);assert.match(row.date,/^\d{4}-\d{2}-\d{2}$/);
 for(const l of languages){assert.ok(row.locales[l].title);assert.ok(row.locales[l].summary)}
 for(const c of row.clips){assert.equal(c.seconds,toSeconds(c.start));assert.ok(c.seconds>=0&&c.seconds<toSeconds(c.end)&&toSeconds(c.end)<=row.duration);assert.ok(!ids.has(c.recordId),c.recordId);ids.add(c.recordId);for(const l of languages){assert.ok(c.locales[l].title);assert.ok(c.locales[l].description)}}
}
const bibliography=JSON.parse(readFileSync('src/content/bibliography.json','utf8'));
const entities=JSON.parse(readFileSync('src/content/entities.json','utf8'));
const authors=JSON.parse(readFileSync('src/content/authors.json','utf8'));
const pending=JSON.parse(readFileSync('src/content/updates.json','utf8'));
const milestones=JSON.parse(readFileSync('src/content/milestones.json','utf8'));
const updatedAt=readFileSync('src/lib/release.ts','utf8').match(/updatedAt='(\d{4}-\d{2}-\d{2})'/)?.[1];
assert.ok(updatedAt);
assert.ok(bibliography.length>=49);
const bibIds=new Set(),pdfLinks=bibliography.flatMap(e=>e.links).filter(l=>l.kind==='pdf');
assert.ok(pdfLinks.length>=8);
for(const e of bibliography){
 assert.match(e.id,/^[a-z0-9-]+$/);assert.ok(!bibIds.has(e.id));bibIds.add(e.id);
 assert.ok(e.title&&e.author);
 assert.ok(['mentioned','context','unresolved'].includes(e.relation));assert.ok(['propheties','arthurien','cosmologies','culture','cooperation','institutions'].includes(e.group));
 for(const lang of languages)assert.ok(e.notes[lang],e.id+' '+lang);
 if(e.relation==='mentioned')assert.ok(e.mentions.length>0,e.id);
 if(e.relation==='context')assert.equal(e.mentions.length,0,e.id);
 for(const m of e.mentions){const v=rows.find(v=>v.id===m.video);assert.ok(v,e.id+' '+m.video);assert.ok(Number.isInteger(m.seconds)&&m.seconds>=0&&m.seconds<v.duration,e.id+' invalid timestamp')}
 for(const l of e.links){assert.ok(l.label);assert.ok(['author','read','notice','pdf','context'].includes(l.kind));assert.ok(l.url.startsWith('https://')||l.url.startsWith('/documents/'),e.id+' invalid URL');if(l.url.startsWith('https://'))new URL(l.url)}
}
const authorIds=new Set();
for(const a of authors){assert.match(a.id,/^[a-z0-9-]+$/);assert.ok(!authorIds.has(a.id));authorIds.add(a.id);assert.ok(a.name&&a.works.length);for(const id of a.works)assert.ok(bibIds.has(id),id);for(const lang of languages)assert.ok(a.profile[lang])}
const entityIds=new Set(entities.map(e=>e.id));assert.equal(entityIds.size,entities.length);assert.ok(entities.length>=30);
for(const e of entities){assert.match(e.id,/^[a-z0-9-]+$/);assert.ok(e.mentions.length);assert.ok(['person','figure','place','text','concept','project'].includes(e.kind));assert.ok(['arthurien','propheties','cosmologies','cooperation','institutions'].includes(e.topic));for(const l of languages)assert.ok(e.label[l]&&e.description[l]);for(const m of e.mentions){const v=rows.find(r=>r.id===m.video);assert.ok(v&&v.clips.some(c=>c.seconds===m.seconds),e.id+' missing anchor')};for(const r of e.references)assert.ok(bibIds.has(r),e.id+' missing bibliography');for(const r of e.related)assert.ok(entityIds.has(r)&&r!==e.id,e.id+' missing related entity');for(const l of e.links)assert.ok(l.url.startsWith('https://')&&l.label)}
const pendingIds=new Set(),videoIds=new Set(rows.map(v=>v.videoId));
for(const u of pending){assert.match(u.id,/^[a-z0-9-]+$/);assert.ok(!pendingIds.has(u.id));pendingIds.add(u.id);assert.match(u.date,/^\d{4}-\d{2}-\d{2}$/);assert.ok(['reported','primary'].includes(u.verification));assert.ok(u.url.startsWith('https://'));for(const lang of languages)assert.ok(u.title[lang]&&u.note[lang]);if(u.format==='interview'){const id=new URL(u.url).searchParams.get('v');assert.ok(id&&!videoIds.has(id),'New interview already in corpus')}}
const localPdf=readFileSync('dist/documents/wion-lignum-vitae-1595-pages-307-311.pdf');
assert.equal(localPdf.subarray(0,5).toString(),'%PDF-');
assert.equal(createHash('sha256').update(localPdf).digest('hex'),'b4d9a12108a82c1979b125c20125dae2cec18564d15358df95f53ac22bc4e454');
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(join(dir,x.name)):[join(dir,x.name)])}
function exists(path){const target=join(dist,decodeURIComponent(path));return existsSync(target)&&statSync(target).isDirectory()?existsSync(join(target,'index.html')):existsSync(target)}
const files=walk(dist).filter(p=>p.endsWith('.html'));const pagesPerLocale=11+rows.length+5+bibliography.length+authors.length+entities.length;assert.equal(files.length,3*pagesPerLocale+1);
let checked=0,anchorsChecked=0,structured=0,indexable=0;
const anchorCache=new Map();const langCounts={fr:0,en:0,es:0},titles=new Set();
const site=process.env.PUBLIC_SITE_URL||(process.env.VERCEL_PROJECT_PRODUCTION_URL?'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL:undefined);
const effectiveIndexing=!!site&&process.env.PUBLIC_INDEXING==='true'&&(!process.env.VERCEL_ENV||process.env.VERCEL_ENV==='production');
for(const file of files){
 const html=readFileSync(file,'utf8'),path=relative(dist,file).replace(/\\/g,'/'),lang=html.match(/<html lang="(fr|en|es)"/)?.[1],title=html.match(/<title>([^<]+)<\/title>/)?.[1];
 assert.ok(lang,file);langCounts[lang]++;assert.ok(title,file+' no title');assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,file+' h1 count');
 assert.ok(!titles.has(title),file+' duplicate title '+title);titles.add(title);
 assert.ok(/<meta name="description" content="[^"]+"/.test(html),file+' no description');
 assert.ok(html.includes('Théophile'),file+' no credit');
 assert.ok(html.includes('datetime="'+updatedAt+'"'),file+' missing update date');
 if(/(?:^|\/)(bibliotheque|library|biblioteca)\/index\.html$/.test(path)){for(const e of bibliography)assert.ok(html.includes('id="'+e.id+'"'),file+' missing '+e.id);assert.equal((html.match(/data-biblio-item(?:[ =>])/g)||[]).length,bibliography.length,file+' missing bibliography cards')}
assert.ok(!html.includes('>undefined<'),file+' undefined');
 const is404=path==='404.html',isSearch=/(?:^|\/)(recherche|search|buscar)\/index\.html$/.test(path);
 const robot=html.match(/<meta name="robots" content="([^"]+)"/)?.[1];
 const isUnresolved=bibliography.some(e=>e.relation==='unresolved'&&new RegExp('/(?:ouvrages|works|obras)/'+e.id+'/index\\.html$').test('/'+path));
 const shouldIndex=effectiveIndexing&&!is404&&!isSearch&&!isUnresolved;
 assert.ok(shouldIndex?robot?.startsWith('index,'):robot?.startsWith('noindex,'),file+' robots '+robot);
 if(shouldIndex)indexable++;
 const analytics=html.includes('<vercel-analytics ');assert.equal(analytics,process.env.VERCEL_ENV==='production'&&!is404&&!isSearch,file+' analytics state');
 if(site&&!is404){
  const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const desired=new URL('/'+path.replace(/index\.html$/,''),site).href;assert.equal(canonical,desired,file+' canonical');
  const alternates=[...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];assert.equal(alternates.length,4,file+' hreflang');
  assert.deepEqual(alternates.map(x=>x[1]).sort(),['en','es','fr','x-default']);for(const alt of alternates)assert.ok(exists(new URL(alt[2]).pathname),alt[2]);
  if(!isSearch){const data=html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)?.[1];assert.ok(data,file+' no structured data');const graph=JSON.parse(data)['@graph'];assert.ok(graph.some(x=>x['@type']==='WebSite'));assert.ok(graph.some(x=>x['@type']==='Organization'&&x.name==='Théophile Systems'));structured++}
 }
 for(const m of html.matchAll(/(?:href|src)="(\/[^"?#]*)(?:[?#][^"]*)?"/g)){assert.ok(exists(m[1]),file+' missing '+m[1]);checked++}
 for(const m of html.matchAll(/href="((?:\/[^"?#]*|))#([^"]+)"/g)){
  let target=m[1]?join(dist,decodeURIComponent(m[1])):file;
  if(statSync(target).isDirectory())target=join(target,'index.html');
  if(!anchorCache.has(target))anchorCache.set(target,new Set([...readFileSync(target,'utf8').matchAll(/\bid="([^"]+)"/g)].map(x=>x[1])));
  assert.ok(anchorCache.get(target).has(decodeURIComponent(m[2])),file+' missing anchor '+m[0]);anchorsChecked++;
 }
}
assert.deepEqual(langCounts,{fr:pagesPerLocale+1,en:pagesPerLocale,es:pagesPerLocale});
assert.ok(existsSync(join(dist,'pagefind/pagefind.js')));
const sitemap=readFileSync(join(dist,'sitemap.xml'),'utf8'),robots=readFileSync(join(dist,'robots.txt'),'utf8');
const expectedIndex=effectiveIndexing?3*(pagesPerLocale-1-bibliography.filter(e=>e.relation==='unresolved').length):0;
assert.equal(indexable,expectedIndex);assert.equal((sitemap.match(/<url>/g)||[]).length,expectedIndex);
assert.equal((sitemap.match(/<xhtml:link /g)||[]).length,expectedIndex*4);
assert.equal((sitemap.match(/<lastmod>/g)||[]).length,expectedIndex);
assert.match(robots,/Allow: \//);assert.equal(robots.includes('Sitemap:'),effectiveIndexing);
for(const l of languages){const rss=readFileSync(join(dist,l==='fr'?'rss.xml':l+'/rss.xml'),'utf8');assert.match(rss,/<rss version="2.0"/);assert.equal((rss.match(/<item>/g)||[]).length,rows.length+pending.length+1);assert.ok(rss.includes('<language>'+l+'</language>'));}
for(const topic of ['arthurien','propheties','cosmologies','cooperation','institutions','elvita','references','authors','updates','timeline','encyclopedia'])for(const l of languages)assert.ok(existsSync(join(dist,'assets/social',topic+'-'+l+'.jpg')));
console.log('Verified '+files.length+' HTML documents; '+checked+' internal links/assets; '+anchorsChecked+' local anchors; '+rows.length+' interviews; '+expectedClips+' passages; 3 languages; Pagefind; '+structured+' JSON-LD pages; '+indexable+' indexable pages; '+bibliography.length+' bibliography entries; '+pdfLinks.length+' PDF links; '+authors.length+' author profiles; '+pending.length+' monitored publications; '+(milestones.length+rows.length+pending.length)+' chronological entries; '+entities.length+' encyclopedia entries; '+entities.reduce((n,e)=>n+e.mentions.length,0)+' entity-passage links; 3 RSS feeds; 33 social cards.');
