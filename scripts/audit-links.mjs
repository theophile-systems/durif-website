// HEAD-only external link availability survey; no document bodies are downloaded.
// 2xx = endpoint reachable, not proof of the content or its rights.
import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(dirname(fileURLToPath(import.meta.url)));
const load=async name=>JSON.parse(await readFile(join(root,'src/content',name),'utf8'));
const [refs,interviews,updates,milestones]=await Promise.all(['bibliography.json','interviews.json','updates.json','milestones.json'].map(load));
const map=new Map();
function add(address,ref){
 if(!address||!address.startsWith('https://'))return;
 const u=new URL(address);u.hash='';
 if(!map.has(u.href))map.set(u.href,new Set());
 map.get(u.href).add(ref);
}
for(const r of refs)for(const l of r.links)add(l.url,'bibliography:'+r.id);
for(const v of interviews)add(v.url,'interview:'+v.id);
for(const v of updates){add(v.url,'update:'+v.id);add(v.catalogue,'update:'+v.id+':secondary')}
for(const v of milestones)add(v.url,'timeline:'+v.id);
const curl=process.platform==='win32'?'curl.exe':'curl';
const timeout=Number(process.env.DURIF_LINK_TIMEOUT||12);
const results=[];
function request(url){
 return new Promise(resolve=>{
  let output='',error='';const p=spawn(curl,['--head','--silent','--show-error','--location','--max-redirs','5','--connect-timeout','5','--max-time',String(timeout),'--proto','=https','--proto-redir','=https','--user-agent','Durif-Documentation-LinkCheck/1.2','--output',process.platform==='win32'?'NUL':'/dev/null','--write-out','%{http_code}\t%{url_effective}\t%{content_type}',url],{windowsHide:true});
  let failed=false;
  p.stdout.on('data',b=>output+=b);p.stderr.on('data',b=>error+=b);
  p.on('error',e=>{failed=true;resolve({httpStatus:0,finalUrl:null,contentType:null,outcome:'unconfirmed',error:e.message.slice(0,300)})});
  p.on('close',code=>{
   if(failed)return;
   const [status,finalUrl,contentType]=output.trim().split('\t');const httpStatus=Number(status)||0;
   const outcome=code!==0?'unconfirmed':httpStatus>=200&&httpStatus<300?'reachable_head':[404,410].includes(httpStatus)?'review_http_404_410':[401,403,405,429].includes(httpStatus)?'unconfirmed_access_or_head':'review_http_status';
   resolve({httpStatus,finalUrl:finalUrl||null,contentType:contentType||null,outcome,error:code===0?null:error.trim().slice(0,300)});
  });
 });
}
const jobs=[...map.entries()];let next=0;
async function worker(){
 while(next<jobs.length){
  const [url,ids]=jobs[next++];const result=await request(url);
  results.push({url,records:[...ids],...result});
  console.log(result.outcome,result.httpStatus,url);
 }
}
await Promise.all(Array.from({length:4},worker));
results.sort((a,b)=>a.url.localeCompare(b.url));
const summary={};for(const r of results)summary[r.outcome]=(summary[r.outcome]||0)+1;
const out=join(root,'.durif-maintenance');await mkdir(out,{recursive:true});
const report={checkedAt:new Date().toISOString(),method:'HTTPS HEAD, up to five redirects; no body retrieval; inconclusive is not broken',total:results.length,summary,results};
await writeFile(join(out,'link-audit.json'),JSON.stringify(report,null,2)+'\n','utf8');
console.log('Result:',JSON.stringify(summary),'Report:',join(out,'link-audit.json'));
