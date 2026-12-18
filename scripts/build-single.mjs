import { build } from 'esbuild';
import { readFile,readdir,mkdir,writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extname,join } from 'node:path';
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.png':'image/png'};
const files={};
async function walk(dir,prefix=''){
  for(const item of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name<b.name?-1:1)){
    const path=join(dir,item.name), web=`${prefix}/${item.name}`;
    if(item.isDirectory()){await walk(path,web);continue;}
    const type=types[extname(item.name)];
    if(!item.isFile()||!type)throw new Error(`Unknown static asset type: ${web}`);
    const binary=type==='image/png';
    const body=await readFile(path);
    const tag=`"${createHash('sha256').update(body).digest('hex')}"`;
    files[web]=[body.toString(binary?'base64':'utf8'),type,tag,binary];
  }
}
await walk('public');
const notices=await Promise.all(['node_modules/jose/LICENSE.md','notices/primer-octicons-LICENSE.txt','notices/saxes-LICENSE.txt','node_modules/xmlchars/LICENSE'].map(f=>readFile(f,'utf8')));
const banner=['WayMark dashboard bundle. Built from project source with npm run build:single.',...notices].join('\n\n');
await mkdir('dist',{recursive:true});
await build({entryPoints:['src/single-entry.mjs'],outfile:'dist/waymark-single-file.js',format:'esm',platform:'browser',target:'es2022',bundle:true,minifySyntax:true,minifyWhitespace:false,legalComments:'inline',banner:{js:`/*\n${banner.replaceAll('*/','* /')}\n*/`},plugins:[{name:'embedded-assets',setup(build){build.onResolve({filter:/^waymark:embedded-assets$/},args=>({path:args.path,namespace:'waymark-assets'}));build.onLoad({filter:/.*/,namespace:'waymark-assets'},()=>({contents:`export default ${JSON.stringify(files)};`,loader:'js'}));}}]});
const names=(await readdir('migrations')).filter(n=>/^\d{4}_[a-z0-9_]+\.sql$/.test(n)).sort();
const chunks=['-- WayMark: initialize a NEW, empty D1 database. Run in order; if Console accepts only one statement, run them individually.\n-- Stop if any command fails. Do not re-run this initial setup on an existing installation.','CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL);'];
for(const name of names){chunks.push(`-- ${name}\n${(await readFile(join('migrations',name),'utf8')).trim()}\nINSERT INTO d1_migrations (name) VALUES ('${name}');`);}
await writeFile('dist/waymark-d1.sql',chunks.join('\n\n')+'\n');
console.log(`Built standalone Worker with ${Object.keys(files).length} assets and ${names.length} D1 migrations`);
