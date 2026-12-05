import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {projects,chaptersFor,repository} from '../src/projects.js';

test('DAQ Lite is first and each project has complete independent story data',()=>{
 assert.equal(projects[0].id,'daq-lite');assert.equal(projects[1].id,'stm32wle-lora');
 assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
 for(const project of projects){const chapters=chaptersFor(project);assert.equal(chapters.length,5);assert.equal(chapters.at(-1).kind,'archive');assert.ok(project.summary&&project.status);assert.ok(project.firmware.note);assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length)}
 assert.equal(repository,'https://github.com/tstolpe29/toldentech-website');
});
test('every public model, poster, metadata and current schematic resolves locally',async()=>{
 for(const project of projects)for(const key of ['model','poster','metadata','schematic']){assert.ok(!project[key].startsWith('/'));const file=await stat(new URL('../'+project[key],import.meta.url));assert.ok(file.size>0,`${project.id} ${key} is empty`)}
});
test('CAD assets are valid GLB containers and chapter hotspots are available',async()=>{
 for(const project of projects){const bytes=await readFile(new URL('../'+project.model,import.meta.url));assert.equal(bytes.toString('utf8',0,4),'glTF');assert.equal(bytes.readUInt32LE(4),2);assert.equal(bytes.readUInt32LE(8),bytes.length);const metadata=JSON.parse(await readFile(new URL('../'+project.metadata,import.meta.url),'utf8'));for(const chapter of project.chapters)if(chapter.focus)assert.ok(metadata.hotspots[chapter.focus],`${project.id}: ${chapter.focus}`)}
});
test('deployed entrypoint is bundled, relative and contains no DEESC crosslink',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');const bundle=await readFile(new URL('../assets/app.js',import.meta.url),'utf8');
 assert.match(html,/src="\.\/assets\/app\.js"/);assert.match(html,/assets\/daq\/board-poster\.webp/);assert.doesNotMatch(html+bundle,/deescproto|deesc-website/i);assert.ok(bundle.length>1000);
});
