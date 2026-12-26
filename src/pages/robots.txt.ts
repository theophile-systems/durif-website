import type { APIRoute } from 'astro';
import {isIndexable} from '../lib/site';
export const GET:APIRoute=({site})=>new Response('User-agent: *\n'+(isIndexable&&site?'Allow: /\nSitemap: '+new URL('/sitemap.xml',site).href+'\n':'Disallow: /\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
