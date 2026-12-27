import type { APIRoute } from 'astro';
import {isIndexable} from '../lib/site';
// Let crawlers see noindex when it is enabled; robots.txt is not an access control.
export const GET:APIRoute=({site})=>new Response('User-agent: *\nAllow: /\n'+(isIndexable&&site?'Sitemap: '+new URL('/sitemap.xml',site).href+'\n':''),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
