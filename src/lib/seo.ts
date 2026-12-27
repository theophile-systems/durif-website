import {copy} from './copy';
import {indexCopy,entities} from './encyclopedia';
import {authorLabel,archiveLabels,authors} from './catalogue';
import {bibliography} from './bibliography';
import {updatedAt,hasEditorialUpdate} from './release';
import {url,locales,date,type Locale,type PageType,type Interview} from './site';
const editorialName={fr:'Paroles & perspectives',en:'Words & perspectives',es:'Palabras y perspectivas'};
const homeTitles={
 fr:'Sylvain Durif : entretiens, Christ cosmique et Elvita',
 en:'Sylvain Durif: interviews, the Cosmic Christ and Elvita',
 es:'Sylvain Durif: entrevistas, Cristo cósmico y Elvita'
};
const libTitles={
 fr:'Entretiens de Sylvain Durif : vidéos et passages horodatés',
 en:'Sylvain Durif interviews: videos and timestamped passages',
 es:'Entrevistas de Sylvain Durif: vídeos y pasajes con marcas de tiempo'
};
export function shareImage(lang:Locale,type:PageType,id?:string){
 const group=type==='topic'?id: ['elvita','references','authors','updates','timeline'].includes(type)?type:type==='author'?'authors':type==='reference'?'references':type==='index'||type==='entity'?'encyclopedia':undefined;
 return group?{path:'/assets/social/'+group+'-'+lang+'.jpg',width:1200,height:630}:{path:'/assets/bugarach.jpg',width:1000,height:663};
}
export const ogLocales:Record<Locale,string>={fr:'fr_FR',en:'en_US',es:'es_ES'};
export function makeTitle(lang:Locale,type:PageType,heading:string,v?:Interview){
 if(type==='home')return homeTitles[lang]+' | '+editorialName[lang];
 if(type==='library')return libTitles[lang];
 if(type==='entity')return heading+' · '+indexCopy[lang].title+' | '+editorialName[lang];
 if(type==='author')return heading+' · '+archiveLabels[lang].author+' | '+editorialName[lang];
 if(type==='reference')return heading+' · '+archiveLabels[lang].ref+' | '+editorialName[lang];
 if(type==='interview'&&v)return heading.includes('Sylvain Durif')?heading+' | '+v.channel+' · '+editorialName[lang]:'Sylvain Durif — '+heading;
 return heading+' — Sylvain Durif';
}
export function makeDescription(lang:Locale,type:PageType,description:string,v?:Interview){
 if(type==='home')return {
 fr:'Explorez les entretiens de Sylvain Durif, dit le Christ cosmique : vidéos, passages horodatés, Elvita, Merlin et prophéties. Portail documentaire indépendant.',
 en:'Explore the interviews of Sylvain Durif, known as the Cosmic Christ: timestamped passages, Elvita, Merlin and prophecies. Independent documentary portal.',
 es:'Explora las entrevistas de Sylvain Durif, conocido como el Cristo cósmico: pasajes con marcas de tiempo, Elvita, Merlín y profecías. Portal documental independiente.'
 }[lang];
 if(type==='interview'&&v)return v.channel+' · '+date(v.date,lang)+'. '+description+(v.clips.length?' '+({fr:v.clips.length+' passages horodatés.',en:v.clips.length+' timestamped passages.',es:v.clips.length+' pasajes con marcas de tiempo.'}[lang]):'');
 return description;
}
export function breadcrumbs(lang:Locale,type:PageType,id:string|undefined,heading:string){
 const c=copy[lang], base=[{name:c.home,path:url(lang)}];
 if(type==='home')return base;
 if(type==='interview')base.push({name:c.nav.library,path:url(lang,'library')});
 if(['authors','author','reference'].includes(type))base.push({name:c.nav.references,path:url(lang,'references')});
 if(type==='author')base.push({name:authorLabel(lang),path:url(lang,'authors')});
 if(type==='entity')base.push({name:indexCopy[lang].title,path:url(lang,'index')});
 if(type==='topic')base.push({name:c.nav.topics,path:url(lang,'topics')});
 return [...base,{name:heading,path:url(lang,type,id)}];
}
export function schema(site:URL,lang:Locale,type:PageType,id:string|undefined,heading:string,title:string,description:string){
 const absolute=(path:string)=>new URL(path,site).href;
 const root=absolute('/'),websiteId=root+'#website',publisherId=root+'#publisher',subjectId=root+'#subject',pageUrl=absolute(url(lang,type,id));
 const pageType=type==='home'?'WebPage':['library','topics','references','timeline','authors','updates','index'].includes(type)?'CollectionPage':type==='about'?'AboutPage':'WebPage';
 const focus=type==='entity'?{'@type':'Thing',name:entities.find(e=>e.id===id)?.label[lang]}:type==='author'?{'@type':'Person',name:authors.find(a=>a.id===id)?.name}:type==='reference'?{'@type':'Thing',name:bibliography.find(a=>a.id===id)?.title}: {'@id':subjectId};
 const picture=shareImage(lang,type,id);
 const graph:Record<string,unknown>[]=[
  {'@type':'Organization','@id':publisherId,name:'Théophile Systems',url:'https://theophile.systems/'},
  {'@type':'Person','@id':subjectId,name:'Sylvain Durif'},
  {'@type':'WebSite','@id':websiteId,url:root,name:'Sylvain Durif — Paroles & perspectives',alternateName:'Paroles & perspectives',inLanguage:[...locales],publisher:{'@id':publisherId},about:{'@id':subjectId}},
  {'@type':pageType,'@id':pageUrl+'#webpage',url:pageUrl,name:title,description,inLanguage:lang,isPartOf:{'@id':websiteId},about:focus,publisher:{'@id':publisherId},...(hasEditorialUpdate(type)?{dateModified:updatedAt}:{}),primaryImageOfPage:{'@type':'ImageObject',url:absolute(picture.path),width:picture.width,height:picture.height},...(type==='home'?{}:{breadcrumb:{'@id':pageUrl+'#breadcrumbs'}})}
 ];
 if(type!=='home')graph.push({'@type':'BreadcrumbList','@id':pageUrl+'#breadcrumbs',itemListElement:breadcrumbs(lang,type,id,heading).map((b,i)=>({'@type':'ListItem',position:i+1,name:b.name,item:absolute(b.path)}))});
 return JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c');
}
