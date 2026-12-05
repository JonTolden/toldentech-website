import {projects,repository,chaptersFor} from './projects.js';
import {resolveClick} from './navigation.js';

const $=selector=>document.querySelector(selector);
const $$=selector=>[...document.querySelectorAll(selector)];
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let project=projects[0],chapters=chaptersFor(project),active=-1,scene,scenePromise,selection=0,scrollQueued=false,lastFocus;
const pad=value=>String(value).padStart(2,'0');

function chapterMarkup(chapter,index){
 const titleTag=index===0?'h1':'h2';
 const action=chapter.kind==='archive'?`<button class="detail-link" data-open="projects-dialog">EXPLORE PROJECTS <span>[+]</span></button><a class="detail-link" href="${repository}" target="_blank" rel="noopener noreferrer">ADD A PROJECT <span>[+]</span></a>`:`<button class="detail-link" data-details="${chapter.kind==='firmware'?'firmware':'overview'}">PROJECT DETAILS <span>[+]</span></button><button class="detail-link" data-details="schematic">SCHEMATIC <span>[+]</span></button>`;
 return `<section class="chapter" id="${escape(chapter.id)}" aria-label="${escape(chapter.label)}"><article class="scene-copy" data-kind="${escape(chapter.kind)}" aria-hidden="true"><p class="eyebrow">${escape(chapter.eyebrow)}</p><${titleTag}>${chapter.title.map(line=>`<span>${escape(line)}</span>`).join('')}</${titleTag}><p class="scene-description">${escape(chapter.description)}</p><div class="scene-facts">${chapter.facts.map(([label,value])=>`<div class="scene-fact"><span class="fact-label">${escape(label)}</span><span class="fact-value">${escape(value)}</span></div>`).join('')}</div><div class="chapter-actions">${action}</div></article></section>`;
}

function renderChapters(){
 chapters=chaptersFor(project);active=-1;
 $('#chapters').innerHTML=chapters.map(chapterMarkup).join('');
 $('#chapter-buttons').innerHTML=chapters.map((chapter,index)=>`<button class="chapter-dot" data-chapter="${index}" aria-label="${index+1}. ${escape(chapter.label)}"><span class="chapter-tooltip">${escape(chapter.label.toUpperCase())}</span></button>`).join('');
 $('#chapter-total').textContent=pad(chapters.length);
 $('#specimen-name').textContent=project.name;
 $('#specimen-sub').textContent=`JON TOLDEN / PROJECT ${project.number}`;
 $('#board-poster').src=project.poster;
 document.body.dataset.project=project.id;
 document.title=`Tolden Technologies — ${project.name}`;
}

function renderProjects(){
 $$('.project-count').forEach(el=>el.textContent=`[${pad(projects.length)}]`);
 $('#project-list').innerHTML=projects.map(item=>`<button class="project-row" data-project="${escape(item.id)}"><span class="project-number">${item.number}</span><span class="project-row-name"><strong>${escape(item.name)}</strong><small>${escape(item.category)}</small></span><span class="project-row-status">${escape(item.status)}</span><span class="project-row-plus">+</span></button>`).join('');
}

function renderDetails(){
 $('#details-title').textContent=project.name;$('#details-status').textContent=project.status.toUpperCase();$('#details-identifier').textContent=`TOLDEN / PROJECT ${project.number}`;
 $('#panel-overview').innerHTML=`<div class="overview-grid"><div><p class="project-summary">${escape(project.summary)}</p><p class="model-note">${escape(project.modelNote)}</p><img class="details-poster" src="${project.poster}" alt="CAD visualization of the ${escape(project.name)} circuit board"></div><dl class="specifications">${project.specifications.map(([label,value])=>`<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl></div>`;
 $('#panel-schematic').innerHTML=`<div class="schematic-toolbar"><p>${escape(project.name)} / circuit architecture</p><a href="${project.schematic}" target="_blank" rel="noopener noreferrer">Open full schematic PDF [+]</a></div><iframe title="${escape(project.name)} schematic" data-src="${project.schematic}#view=FitH" loading="lazy"></iframe>`;
 $('#panel-firmware').innerHTML=`<div class="firmware-layout"><div><h3>${escape(project.firmware.title)}</h3><p>${escape(project.firmware.summary)}</p><p class="firmware-limits">${escape(project.firmware.note)}</p></div><div><ul class="firmware-fields">${project.firmware.fields.map((field,index)=>`<li><span>${pad(index+1)}</span>${escape(field)}</li>`).join('')}</ul><div class="firmware-caption">${escape(project.status)} / ${escape(project.name)}</div></div></div>`;
}

function selectTab(name,focus=false){
 $$('[data-tab]').forEach(tab=>{const selected=tab.dataset.tab===name;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;if(selected&&focus)tab.focus()});
 $$('.details-panel').forEach(panel=>panel.hidden=panel.id!==`panel-${name}`);
 if(name==='schematic'){const frame=$('#panel-schematic iframe');if(!frame.src)frame.src=frame.dataset.src}
}

function openDialog(id){
 const dialog=document.getElementById(id);if(!dialog)return;
 lastFocus=document.activeElement;
 if(id==='details-dialog')renderDetails();
 dialog.showModal();document.body.classList.add('modal-open');scene?.setPaused(true);
}
function closeDialog(dialog){if(!dialog)return;dialog.close();document.body.classList.remove('modal-open');scene?.setPaused(false);lastFocus?.focus({preventScroll:true})}

function progress(){const range=Math.max(1,document.documentElement.scrollHeight-innerHeight);return Math.min(1,Math.max(0,scrollY/range))*(chapters.length-1)}
function updateScroll(){
 scrollQueued=false;const position=progress(),index=Math.min(chapters.length-1,Math.round(position));
 if(index!==active){active=index;const chapter=chapters[index];
  $$('.scene-copy').forEach((el,i)=>{el.classList.toggle('is-active',i===index);el.setAttribute('aria-hidden',String(i!==index));el.inert=i!==index});
  $$('.chapter-dot').forEach((el,i)=>i===index?el.setAttribute('aria-current','step'):el.removeAttribute('aria-current'));
  $('#chapter-current').textContent=pad(index+1);$('#chapter-name').textContent=chapter.label.toUpperCase();$('#instrument-coordinate').textContent=`VIEW_${String(index+1).padStart(3,'0')}`;
  $('#advance-label').textContent=index===chapters.length-1?'RETURN TO THE START':'SCROLL TO EXPLORE';
  $('#advance').setAttribute('aria-label',index===chapters.length-1?'Return to the first chapter':'Continue to the next chapter');
  $('#hotspot-label .hotspot-text').textContent=chapter.focusLabel||'';
  document.body.dataset.chapter=chapter.id;
 }
 const normalized=position/(chapters.length-1);$('#scroll-percent').textContent=String(Math.round(normalized*100)).padStart(3,'0');$('#journey-progress-fill').style.transform=`scaleX(${normalized})`;
 scene?.setPosition(position,chapters[active]);
}
function goToChapter(index,behavior=motion.matches?'instant':'smooth'){
 const target=Math.max(0,Math.min(chapters.length-1,index));
 const range=document.documentElement.scrollHeight-innerHeight;
 window.scrollTo({top:range*target/(chapters.length-1),behavior});
 history.replaceState(null,'',`#${project.id}/${chapters[target].id}`);
 if(behavior==='instant')updateScroll();
}

async function selectProject(id,initial=false){
 const next=projects.find(item=>item.id===id);if(!next)return;
 project=next;const token=++selection;renderChapters();renderDetails();
 document.body.classList.remove('world-ready');$('#loading-status').classList.remove('complete');$('#load-percent').textContent='00';
 if(!initial)goToChapter(0,'instant');else updateScroll();
 try{
  scenePromise??=import('./scene.js').then(({createWorld})=>createWorld($('#world'),{reducedMotion:motion.matches,hotspot:$('#hotspot-label')}));
  scene=await scenePromise;
  await scene.setProject(project,value=>{if(token===selection)$('#load-percent').textContent=String(Math.round(value*100)).padStart(2,'0')});
  if(token!==selection)return;
  updateScroll();document.body.classList.add('world-ready');$('#loading-status').classList.add('complete');document.body.dataset.render='webgl';
 }catch(error){
  if(token!==selection)return;
  document.body.dataset.render='poster';$('#loading-status').classList.add('complete');console.warn('Using the static project view.',error);
 }
}

document.addEventListener('click',event=>{
 const action=resolveClick(event.target);if(!action)return;
 switch(action.type){
  case 'open':openDialog(action.value);break;
  case 'close':closeDialog(action.element.closest('dialog'));break;
  case 'project':closeDialog(action.element.closest('dialog'));selectProject(action.value);break;
  case 'details':openDialog('details-dialog');selectTab(action.value);break;
  case 'tab':selectTab(action.value);break;
  case 'chapter':goToChapter(Number(action.value));break;
  case 'home':event.preventDefault();goToChapter(0);break;
 }
});
$$('dialog').forEach(dialog=>dialog.addEventListener('cancel',event=>{event.preventDefault();closeDialog(dialog)}));
$('.details-tabs').addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const tabs=$$('[data-tab]'),current=tabs.indexOf(document.activeElement);let index=event.key==='Home'?0:event.key==='End'?tabs.length-1:(current+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;selectTab(tabs[index].dataset.tab,true)});
$('#advance').addEventListener('click',()=>goToChapter(active===chapters.length-1?0:active+1));
addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateScroll)}},{passive:true});
addEventListener('resize',updateScroll,{passive:true});
motion.addEventListener('change',()=>scene?.setReducedMotion(motion.matches));
renderProjects();
const requested=location.hash.slice(1).split('/');
selectProject(projects.some(item=>item.id===requested[0])?requested[0]:projects[0].id,true).then(()=>{const chapter=chapters.findIndex(item=>item.id===requested[1]);if(chapter>0)goToChapter(chapter,'instant')});
