import {recentPublications,updatesLabel} from './catalogue';
import {url,interviews,type Locale} from './site';
import {updatedAt,release} from './release';
const xml=(v:string)=>v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const rfc=(day:string)=>new Date(day+'T00:00:00Z').toUTCString();
export function feed(site:URL|undefined,lang:Locale){
 const origin=site??new URL('https://durif.theophile.systems');
 const resolve=(path:string)=>new URL(path,origin).href;
 const sitePath=resolve(url(lang)),feedPath=resolve(lang==='fr'?'/rss.xml':'/'+lang+'/rss.xml');
 const title='Sylvain Durif — '+updatesLabel(lang);
 const desc={fr:'Éditions du portail indépendant, entretiens et nouvelles publications documentaires.',en:'Independent portal updates, interviews and new documentary publications.',es:'Actualizaciones del portal independiente, entrevistas y nuevas publicaciones documentales.'}[lang];
 const items=[
 {title:({fr:'Édition ',en:'Edition ',es:'Edición '}[lang])+release+' — '+({fr:'bibliothèque et veille',en:'library and monitoring',es:'biblioteca y seguimiento'}[lang]),date:updatedAt,description:({fr:'Nouvelles fiches auteurs et ouvrages, chronologie, sources repérées et flux RSS.',en:'New author and work records, timeline, sources and RSS feed.',es:'Nuevas fichas de autores y obras, cronología, fuentes y RSS.'}[lang]),link:resolve(url(lang,'updates')),guid:resolve(url(lang,'updates'))+'#release-'+release},
 ...recentPublications.map(v=>({title:v.title[lang],date:v.date,description:v.note[lang],link:resolve(url(lang,'updates'))+'#'+v.id,guid:resolve(url(lang,'updates'))+'#'+v.id})),
 ...interviews.map(v=>({title:v.locales[lang].title,date:v.date,description:v.locales[lang].summary,link:resolve(url(lang,'interview',v.id)),guid:resolve(url(lang,'interview',v.id))}))
 ].sort((a,b)=>b.date.localeCompare(a.date));
 const content='<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>'+xml(title)+'</title><link>'+xml(sitePath)+'</link><description>'+xml(desc)+'</description><language>'+lang+'</language><lastBuildDate>'+rfc(updatedAt)+'</lastBuildDate><atom:link href="'+xml(feedPath)+'" rel="self" type="application/rss+xml"/>'+items.map(i=>'<item><title>'+xml(i.title)+'</title><link>'+xml(i.link)+'</link><guid isPermaLink="false">'+xml(i.guid)+'</guid><pubDate>'+rfc(i.date)+'</pubDate><description>'+xml(i.description)+'</description></item>').join('\n')+'</channel></rss>';
 return new Response(content,{headers:{'Content-Type':'application/rss+xml; charset=utf-8'}});
}
