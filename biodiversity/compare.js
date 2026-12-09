'use strict';
const by=id=>document.getElementById(id);
const db=window.MARE_GBIF;
const windows=[[2015,2019],[2020,2024]],cards=[...document.querySelectorAll('[data-window]')];
const paints=['#ffcc74','#a5edd2'];
const make=(tag,attrs,parent)=>{const a=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);parent.append(a);return a};
const point=(lon,lat)=>[lon/15*480,(45-lat)/7*240];
for(const [id,i] of [['early',0],['late',1]]){
 const q=new URLSearchParams({basisOfRecord:'HUMAN_OBSERVATION',datasetKey:'8e9974a4-12e2-475f-9aec-5abdf24a1f50',geometry:'POLYGON((0 38,15 38,15 45,0 45,0 38))',hasCoordinate:'true',hasGeospatialIssue:'false',occurrenceStatus:'DETECTED',taxonKey:'VJVXV',year:windows[i].join(',')});
 by(id).href='https://www.gbif.org/occurrence/search?'+q;
}
if(!db){
 by('mapstate').textContent='The offline dataset did not load. Use the GBIF links below to compare the live tables.';
 cards.forEach(b=>b.disabled=true);
}else{
 const records=db.records['Caulerpa cylindracea'].CROMIS.records;
 const all=windows.map(([start,end])=>records.filter(([,yr,lon,lat])=>yr>=start&&yr<=end&&lon>=0&&lon<=15&&lat>=38&&lat<=45));
 const ceiling=Math.max(50,Math.ceil(Math.max(...all.map(a=>a.length))/50)*50);
 const state=[false,false],plots=[];
 cards.forEach((card,i)=>{
  card.setAttribute('aria-label','Open '+windows[i].join(' to '));
  const svg=card.querySelector('svg');
  for(const x of [3,6,9,12]){
   const [px]=point(x,38);make('line',{x1:px,y1:0,x2:px,y2:240,stroke:'#365968','stroke-width':.85},svg);
  }
  for(const y of [39,41,43]){
   const [,py]=point(0,y);make('line',{x1:0,y1:py,x2:480,y2:py,stroke:'#365968','stroke-width':.85},svg);
  }
  const coastline=db.polygons.map(ring=>ring.map(([lon,lat],j)=>{const [x,y]=point(lon,lat);return (j?'L':'M')+x.toFixed(2)+','+y.toFixed(2)}).join(' ')+'Z').join(' ');
  make('path',{d:coastline,fill:'#bdbba2',stroke:'#9ba68e','stroke-width':1,'fill-rule':'evenodd'},svg);
  for(const [lon,lat,label] of [[4.5,44.1,'FRANCE'],[10.2,44.5,'ITALY'],[12.3,39.2,'TYRRHENIAN SEA']]){
   const [x,y]=point(lon,lat);const t=make('text',{x,y,fill:label.includes('SEA')?'#bad3d0':'#153840','font-size':10,'font-family':'system-ui','font-weight':700,'text-anchor':'middle'},svg);t.textContent=label;
  }
  const g=make('g',{},svg);plots.push(g);
  card.addEventListener('click',()=>{
   card.setAttribute('aria-pressed','true');
   if(state[i]){by('mapstate').textContent=windows[i].join('–')+': '+all[i].length+' occurrence records. Both bars use a 0–'+ceiling+' scale.';return}
   state[i]=true;
   const seen=new Set();
   for(const [,,lon,lat] of all[i]){const k=lon+','+lat;if(seen.has(k))continue;seen.add(k);const [cx,cy]=point(lon,lat);make('circle',{cx,cy,r:2.9,fill:paints[i]},plots[i])}
   card.querySelector('.num > span').textContent=all[i].length;
   card.querySelector('.bar').style.width=(all[i].length/ceiling*100)+'%';
   card.setAttribute('aria-label',windows[i].join(' to ')+': '+all[i].length+' records');
   const both=state.every(Boolean);by('mapstate').textContent=both?'Both periods are open. Same rectangle, same '+ceiling+'-record scale.':'Open the other period to compare. Same '+ceiling+'-record scale for both.';
   by('quiz').hidden=!both;by('prompt').textContent=both?'Choose the conclusion supported by this comparison.':'Open both periods to unlock the question.';
  });
 });
}
const answers=[...document.querySelectorAll('[data-answer]')];
answers.forEach(b=>b.addEventListener('click',()=>{
 answers.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));
 const f=by('feedback'),k=b.dataset.answer;f.hidden=false;f.classList.toggle('caution',k!=='records');
 f.textContent=k==='records'?'Yes. These are counts of published records. Changes in survey effort, publishing, or the alga itself could affect the counts.':k==='cover'?'Look at what the bars count: records, not percent cover. What would you measure in the field?':'More survey effort is one possible explanation, but this comparison does not measure effort. Try again.';
}));
