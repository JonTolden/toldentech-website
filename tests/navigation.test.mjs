import test from 'node:test';
import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';
import {resolveClick} from '../src/navigation.js';

function fixture(){return parseHTML(`<!doctype html><html><body data-project="daq-lite" data-chapter="overview"><button data-chapter="2"><span id="chapter-label">The interfaces</span></button><button data-details="schematic">Schematic</button><dialog><button data-project="stm32wle-lora"><strong id="project-label">LoRa</strong></button></dialog><a class="wordmark" href="#overview">Home</a><a id="github" href="https://github.com/tstolpe29/toldentech-website">GitHub</a><main>Project content</main></body></html>`).document}

test('chapter navigation is not intercepted by active-project metadata on body',()=>{
 const document=fixture(),action=resolveClick(document.getElementById('chapter-label'));
 assert.equal(action.type,'chapter');assert.equal(action.value,'2');assert.equal(action.element.tagName,'BUTTON');
});
test('details and home actions resolve independently from body chapter metadata',()=>{
 const document=fixture();assert.equal(resolveClick(document.querySelector('[data-details]')).type,'details');assert.equal(resolveClick(document.querySelector('.wordmark')).type,'home');
});
test('only explicit project buttons select a project; ordinary links and content stay untouched',()=>{
 const document=fixture();assert.equal(resolveClick(document.getElementById('project-label')).value,'stm32wle-lora');assert.equal(resolveClick(document.getElementById('github')),null);assert.equal(resolveClick(document.querySelector('main')),null);
});
