// Run with Node.js. Only ship browser assets, never the tests or local saves.
import { readFileSync, writeFileSync } from 'node:fs';

const assets = ['index.html','atlas.css','engine.js','port.js','light.js','voyage.js','logbook.js','flight.js'];
const files = Object.fromEntries(assets.map(name => [
  name, readFileSync(new URL('./web/'+name,import.meta.url),'utf8')
]));

function serve(request) {
  if (!['GET','HEAD'].includes(request.method)) {
    return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  }
  const path = new URL(request.url).pathname;
  const name = path==='/' ? 'index.html' : path.slice(1);
  if (name==='favicon.ico') return new Response(null,{status:204});
  if (!Object.hasOwn(files,name)) return new Response('Not found',{status:404});
  const mime = name.endsWith('.css') ? 'text/css' : name.endsWith('.js') ? 'application/javascript' : 'text/html';
  const headers = {
    'Content-Type': mime+'; charset=utf-8',
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'"
  };
  return new Response(request.method==='HEAD' ? null : files[name],{headers});
}

const source='const files='+JSON.stringify(files)+';\n'+serve.toString()+'\nexport default {fetch:serve};\n';
writeFileSync(new URL('./worker.mjs',import.meta.url),source);

