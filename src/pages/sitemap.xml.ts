import type { APIRoute } from 'astro';
import {updatedAt,hasEditorialUpdate} from '../lib/release';
import {allPages,isIndexable,locales,url,pageEligible} from '../lib/site';
const xml=(value:string)=>value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
export const GET:APIRoute=({site})=>{
 const pages=site&&isIndexable?allPages().filter(p=>pageEligible(p.type,p.id)):[];
 const body=pages.map(p=>{
  const absolute=(path:string)=>xml(new URL(path,site).href);
  const links=[...locales.map(l=>({lang:l,path:url(l,p.type,p.id)})),{lang:'x-default',path:url('fr',p.type,p.id)}];
  return '<url><loc>'+absolute(p.path)+'</loc>'+(hasEditorialUpdate(p.type)?'<lastmod>'+updatedAt+'</lastmod>':'')+links.map(l=>'<xhtml:link rel="alternate" hreflang="'+l.lang+'" href="'+absolute(l.path)+'"/>').join('')+'</url>';
 }).join('\n');
 return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+body+'\n</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8'}});
};
