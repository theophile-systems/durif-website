// Metadata-only watch queue. Never downloads video/audio or changes published content.
import {existsSync} from 'node:fs';
import {readFile,mkdir,writeFile,rename} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(dirname(fileURLToPath(import.meta.url)));
const load=async name=>JSON.parse(await readFile(join(root,'src/content',name),'utf8'));
const [interviews,updates]=await Promise.all(['interviews.json','updates.json'].map(load));
const known=new Set(interviews.map(v=>v.videoId));
for(const v of updates){const u=new URL(v.url);if(u.hostname==='www.youtube.com'&&u.searchParams.get('v'))known.add(u.searchParams.get('v'))}
const out=join(root,'.durif-maintenance');await mkdir(out,{recursive:true});
const queuePath=join(out,'watch-queue.json');
let old=[];
try{old=JSON.parse(await readFile(queuePath,'utf8'));if(!Array.isArray(old))throw Error('Queue is not an array')}catch(e){if(e.code!=='ENOENT')throw e}
const queue=new Map(old.filter(v=>!known.has(v.videoId)).map(v=>[v.videoId,v]));
const args=process.argv.slice(2),fixture=args.includes('--self-test');
const localWindows='C:/mycode/Tools/toolz/Media-STT/.venv/Scripts/yt-dlp.exe';
const localPython='C:/mycode/Tools/toolz/Media-STT/.venv/Scripts/python.exe';
const usePython=!process.env.DURIF_YTDLP && process.platform==='win32' && existsSync(localPython);
const prefix=usePython?['-m','yt_dlp']:[];
const executable=process.env.DURIF_YTDLP||(usePython?localPython:null)||(process.platform==='win32'?(existsSync(localWindows)?localWindows:'yt-dlp.exe'):'yt-dlp');
const searches=[
 {query:'ytsearch30:Sylvain Durif',own:false},
 {query:'ytsearch20:Sylvain Dürif',own:false},
 {query:'https://www.youtube.com/@thegreatmonarch/videos',own:true}
];
const failures=[];const checkedAt=new Date().toISOString();let newCount=0,successful=0;
const processResult=(raw,source,target)=>{
 for(const row of raw.entries??[]){
  if(!row||!row.id||!/^[-\w]{11}$/.test(row.id)||known.has(row.id))continue;
  const title=String(row.title||'').trim();if(!title)continue;
  if(!source.own&&!/sylvain\s+d[uüû]rif|christ cosmique|grand monarque/i.test(title))continue;
  const url='https://www.youtube.com/watch?v='+row.id;
  const current=target.get(row.id);
  const date=/^\d{8}$/.test(row.upload_date||'')?row.upload_date.replace(/^(\d{4})(\d{2})(\d{2})$/,'$1-$2-$3'):null;
  if(!current){target.set(row.id,{videoId:row.id,url,title,channel:row.channel??row.uploader??null,source:source.query,publicationDate:date,durationSeconds:Number.isFinite(row.duration)?row.duration:null,status:'candidate',firstSeen:checkedAt,lastSeen:checkedAt});newCount++}
  else{current.lastSeen=checkedAt;if(!current.publicationDate&&date)current.publicationDate=date;}
 }
};
if(fixture){
 const test=new Map();
 const sample={entries:[{id:'FAKE1234567',title:'Sylvain Durif — entretien de test',upload_date:'20261226',channel:'Test'},{id:'FAKE7654321',title:'Autre sujet'},{id:interviews[0].videoId,title:'Sylvain Durif connu'}]};
 processResult(sample,searches[0],test);processResult(sample,searches[0],test);
 if(test.size!==1||test.get('FAKE1234567')?.publicationDate!=='2026-12-26')throw Error('Watch self-test failed');
 console.log('Watch self-test passed: filtering, known-ID exclusion, deduplication and dates. No live requests.');process.exit(0);
}
for(const s of searches){
 const r=spawnSync(executable,[...prefix,'--ignore-config','--flat-playlist','--skip-download','--dump-single-json','--playlist-end','30','--socket-timeout','15',s.query],{encoding:'utf8',timeout:90000,maxBuffer:10*1024*1024,windowsHide:true});
 if(r.error||r.status!==0){failures.push({source:s.query,error:JSON.stringify({error:r.error?.message,status:r.status,signal:r.signal,stderr:r.stderr,stdout:r.stdout}).slice(0,2000)});console.error('Source unavailable:',s.query);continue}
 try{processResult(JSON.parse(r.stdout),s,queue);successful++}
 catch(e){failures.push({source:s.query,error:String(e)});}
}
const rows=[...queue.values()].sort((a,b)=>String(b.publicationDate??b.firstSeen).localeCompare(String(a.publicationDate??a.firstSeen)));
const csvCell=x=>{let v=String(x??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
const cols=['videoId','publicationDate','title','channel','url','status','firstSeen','lastSeen'];
const csv=[cols.join(','),...rows.map(r=>cols.map(k=>csvCell(r[k])).join(','))].join('\r\n')+'\r\n';
await writeFile(queuePath+'.tmp',JSON.stringify(rows,null,2)+'\n','utf8');await rename(queuePath+'.tmp',queuePath);
await writeFile(join(out,'watch-queue.csv'),'\ufeff'+csv,'utf8');
await writeFile(join(out,'watch-last-run.json'),JSON.stringify({checkedAt,successful,sourceCount:searches.length,newCount,queueCount:rows.length,failures},null,2)+'\n','utf8');
console.log('Queue:',rows.length,'new:',newCount,'successful sources:',successful+'/'+searches.length,'report:',queuePath);
if(failures.length)console.log('Warnings: see watch-last-run.json; missing results do not imply no publications.');
if(!successful)process.exitCode=1;
