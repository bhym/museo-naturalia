'use strict';
const by=id=>document.getElementById(id);
const marks=[...document.querySelectorAll('.steps b')],answers=[...document.querySelectorAll('[data-answer]')];
let visits=0,prediction=null,revealed=false;
const title=by('stageTitle'),dive=by('dive'),reveal=by('reveal');
function render(){
 title.textContent=revealed?'The meadow was there':visits===3?'What can you conclude?':'Visit the same site';
 marks.forEach((m,i)=>{m.textContent=i<visits?'0':'–';m.setAttribute('aria-label',i<visits?'Not detected':'Not yet surveyed')});
 dive.hidden=visits>=3;dive.textContent='Make dive '+(visits+1);
 by('prediction').hidden=visits<3||revealed;
 reveal.disabled=!prediction;
 answers.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.answer===prediction)));
 by('result').hidden=!revealed;
 ['meadow','label'].forEach(id=>by(id).hidden=!revealed);by('cover').hidden=revealed;
 const credit='Photo: Karim saari / Wikimedia Commons, CC BY 4.0 (cropped).';
 by('caption').textContent=revealed?'A real meadow photo illustrates the simulated result. '+credit:'Fictional site. The seabed stays hidden until you make your prediction.';
}
dive.addEventListener('click',()=>{if(visits>=3)return;visits++;render();by('progress').textContent='Dive '+visits+': not detected.'+(visits===3?' Make your prediction.':'');if(visits===3)title.focus()});
answers.forEach(b=>b.addEventListener('click',()=>{prediction=b.dataset.answer;render()}));
reveal.addEventListener('click',()=>{if(!prediction)return;revealed=true;render();by('progress').textContent='Three dives. Zero detections.';const f=by('feedback');f.classList.toggle('caution',prediction!=='uncertain');f.textContent=prediction==='uncertain'?'That’s the distinction: the results left both possibilities open. In this example you missed a meadow.':prediction==='absent'?'Three misses did not rule it out. You surveyed an occupied site without detecting its meadow.':'The meadow happened to be present, but the three misses alone did not establish that.';title.focus()});
by('restart').addEventListener('click',()=>{visits=0;prediction=null;revealed=false;by('progress').textContent='No dives yet.';render();dive.focus()});
render();
