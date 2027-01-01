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
 {title:({fr:'Édition ',en:'Edition ',es:'Edición '}[lang])+release+' — '+({fr:'nouvelles publications',en:'new publications',es:'nuevas publicaciones'}[lang]),date:updatedAt,description:({fr:'Neuf épisodes de L’Odyssée du Monarque et les liens vers les entretiens cités par la chaîne.',en:'Nine episodes of L’Odyssée du Monarque with links to interviews cited by the channel.',es:'Nueve episodios de L’Odyssée du Monarque con enlaces a las entrevistas citadas por el canal.'}[lang]),link:resolve(url(lang,'updates')),guid:resolve(url(lang,'updates'))+'#release-'+release},
 ...recentPublications.map(v=>({title:v.format==='animation'?v.source+' — '+v.title[lang]:v.title[lang],date:v.date,description:v.note[lang],link:resolve(url(lang,'updates'))+'#'+v.id,guid:resolve(url(lang,'updates'))+'#'+v.id})),
 ...interviews.map(v=>({title:v.locales[lang].title,date:v.date,description:v.locales[lang].summary,link:resolve(url(lang,'interview',v.id)),guid:resolve(url(lang,'interview',v.id))}))
 ].sort((a,b)=>b.date.localeCompare(a.date));
 const content='<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>'+xml(title)+'</title><link>'+xml(sitePath)+'</link><description>'+xml(desc)+'</description><language>'+lang+'</language><lastBuildDate>'+rfc(updatedAt)+'</lastBuildDate><atom:link href="'+xml(feedPath)+'" rel="self" type="application/rss+xml"/>'+items.map(i=>'<item><title>'+xml(i.title)+'</title><link>'+xml(i.link)+'</link><guid isPermaLink="false">'+xml(i.guid)+'</guid><pubDate>'+rfc(i.date)+'</pubDate><description>'+xml(i.description)+'</description></item>').join('\n')+'</channel></rss>';
 return new Response(content,{headers:{'Content-Type':'application/rss+xml; charset=utf-8'}});
}
