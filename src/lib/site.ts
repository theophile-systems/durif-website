import raw from '../content/interviews.json';
import bibliographyRows from '../content/bibliography.json';
import authorRows from '../content/authors.json';
import entityRows from '../content/entities.json';
export const locales = ['fr','en','es'] as const;
export type Locale = typeof locales[number];
export const interviews = raw;
export type Interview = typeof interviews[number];
export type Clip = Interview['clips'][number];
export const localeNames: Record<Locale,string> = {fr:'Français',en:'English',es:'Español'};
export const sections = {
  fr: {library:'entretiens',topics:'dossiers',elvita:'elvita',references:'bibliotheque',timeline:'chronologie',about:'a-propos',search:'recherche'},
  en: {library:'interviews',topics:'topics',elvita:'elvita',references:'library',timeline:'timeline',about:'about',search:'search'},
  es: {library:'entrevistas',topics:'temas',elvita:'elvita',references:'biblioteca',timeline:'cronologia',about:'acerca',search:'buscar'}
} as const;
export const topics = ['arthurien','propheties','cosmologies','cooperation','institutions'] as const;
export type Topic = typeof topics[number];
export const typeList = ['home','library','interview','topics','topic','elvita','references','timeline','about','search','authors','author','reference','updates','index','entity'] as const;
export type PageType = typeof typeList[number];
const slugs: Record<Topic,Record<Locale,string>> = {
 arthurien:{fr:'merlin-homme-vert',en:'merlin-green-man',es:'merlin-hombre-verde'},
 propheties:{fr:'grand-monarque-propheties',en:'grand-monarch-prophecies',es:'gran-monarca-profecias'},
 cosmologies:{fr:'cosmologies-spiritualite',en:'cosmologies-spirituality',es:'cosmologias-espiritualidad'},
 cooperation:{fr:'information-cooperation',en:'information-cooperation',es:'informacion-cooperacion'},
 institutions:{fr:'institutions',en:'institutions',es:'instituciones'}
};
export function url(lang:Locale, type:PageType='home', id?:string):string{
 const prefix=lang==='fr'?'':'/'+lang;
 const section=sections[lang];
 const authorDir={fr:'auteurs',en:'authors',es:'autores'}[lang],workDir={fr:'ouvrages',en:'works',es:'obras'}[lang],updatesDir={fr:'nouveautes',en:'updates',es:'novedades'}[lang];
 const indexDir={fr:'index-encyclopedique',en:'encyclopedia',es:'enciclopedia'}[lang];
 const p=type==='index'?indexDir:type==='entity'?indexDir+'/'+id:type==='authors'?section.references+'/'+authorDir:type==='author'?section.references+'/'+authorDir+'/'+id:type==='reference'?section.references+'/'+workDir+'/'+id:type==='updates'?updatesDir:type==='home'?'':type==='interview'?section.library+'/'+id:type==='topic'?section.topics+'/'+slugs[id as Topic][lang]:section[type as keyof typeof section];
 return prefix+'/'+(p?p+'/':'');
}
export function allPages(){
 return locales.flatMap(lang=>[
 ...(['home','library','topics','elvita','references','timeline','about','search','authors','updates','index'] as const).map(type=>({lang,type,id:undefined,path:url(lang,type)})),
 ...interviews.map(v=>({lang,type:'interview' as const,id:v.id,path:url(lang,'interview',v.id)})),
 ...topics.map(id=>({lang,type:'topic' as const,id,path:url(lang,'topic',id)})),
 ...bibliographyRows.map(r=>({lang,type:'reference' as const,id:r.id,path:url(lang,'reference',r.id)})),
 ...entityRows.map(r=>({lang,type:'entity' as const,id:r.id,path:url(lang,'entity',r.id)})),
 ...authorRows.map(r=>({lang,type:'author' as const,id:r.id,path:url(lang,'author',r.id)})),
 ]);
}
export const tagged = (v:Interview,t:Topic) => v.clips.some(c=>c.dossier===t);
export function passages(t:Topic){return interviews.flatMap(video=>video.clips.filter(clip=>clip.dossier===t).map(clip=>({video,clip})))}
export function date(s:string,lang:Locale){return new Intl.DateTimeFormat(lang,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(s+'T00:00:00Z'))}
export function duration(s:number){const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' h '+String(m).padStart(2,'0'):m?m+' min':s+' s'}
export function timestamp(v:Interview,c:Clip){return v.url+'&t='+c.seconds+'s'}
export const sourceNote = {fr:'Les extraits sont des résumés éditoriaux de transcriptions automatiques corrigées. Les locuteurs et les minutages doivent être confirmés à l’écoute.',en:'Passage summaries are editorial paraphrases of corrected automatic transcripts. Speaker attribution and timestamps should be checked against the audio.',es:'Los pasajes son resúmenes editoriales de transcripciones automáticas corregidas. La atribución y las marcas de tiempo deben comprobarse escuchando el audio.'};
export const tags: Record<string,Record<Locale,string>> = {'Elvita':{fr:'Elvita',en:'Elvita',es:'Elvita'},'Références':{fr:'Références',en:'References',es:'Referencias'},'Spiritualité':{fr:'Spiritualité',en:'Spirituality',es:'Espiritualidad'},'Institutions':{fr:'Institutions',en:'Institutions',es:'Instituciones'}};
export const isIndexable = (():boolean => {
 const opt=process.env.PUBLIC_INDEXING==='true';
 return opt && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV==='production');
})();

export const pageEligible=(type:PageType,id?:string)=>type!=='search'&&!(type==='reference'&&bibliographyRows.find(e=>e.id===id)?.relation==='unresolved');
