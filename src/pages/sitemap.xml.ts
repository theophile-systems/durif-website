import type { APIRoute } from 'astro';
import {allPages,isIndexable} from '../lib/site';
export const GET:APIRoute=({site})=>new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(site&&isIndexable?allPages().filter(p=>p.type!=='search').map(p=>'<url><loc>'+new URL(p.path,site).href+'</loc></url>').join(''):'')+'</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8'}});
