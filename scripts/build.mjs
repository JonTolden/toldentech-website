import { build } from 'esbuild';
import {readdir,unlink} from 'node:fs/promises';
const result = await build({entryPoints:{app:'src/main.js'},outdir:'assets',bundle:true,splitting:true,format:'esm',platform:'browser',target:['es2020'],minify:true,legalComments:'eof',chunkNames:'scene-[hash]',metafile:true});
for(const [path,info] of Object.entries(result.metafile.outputs))console.log(`${path}: ${(info.bytes/1024).toFixed(1)} kB`);
// Only obsolete generated chunks are removed; project assets are untouched.
const emitted=new Set(Object.keys(result.metafile.outputs));
for(const name of await readdir('assets'))if(/^scene-[A-Z0-9]+\.js$/.test(name)&&!emitted.has(`assets/${name}`))await unlink(`assets/${name}`);
