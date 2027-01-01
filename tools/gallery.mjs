import {worlds,load,read} from './load.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {Script} from 'node:vm';

const labels={
 title:'House records',tabs:['Life','Towns','Road'],gen:'Generation',secret:'Secret',family:'Family tree',
 fixed:'Married in the original story.',optional:'Optional relationship. Both agree to the terms.',
 heir:'Next keeper',branch:'Branch heir',quest:'Personal quest',skill:'Training tree',
 rule:'Choose one effect from one branch. Triggers once per duel. Excess healing grants 1 shield per point and excess vigour grants 2.',
 death:'Final watch and handover · spoilers',town:'People in town',road:'Road journal',memory:'Return in memory',
 angle:'Joint check',all:'All layers',parts:['Head','Chest','Coat','Leg L','Leg R','Upper arm L','Upper arm R','Forearm L','Forearm R','Fist L','Fist R'],
 world:'Choose a world',reset:'Reset',footer:'Writer and art review · 64 lives, 40 town roles and 48 encounters. Use the layer selector to inspect seams. A small-angle joint test does not certify an attack animation.'
};
const input=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')):null;
const out=process.argv[3]||'dist/RID-Atlas.html';
const uri=path=>'data:image/webp;base64,'+readFileSync(path).toString('base64');
const data=worlds.map((id,i)=>{
  const h=input?.houses?.[i]??load(id).story.house,rig=JSON.parse(read('client/art/houses/'+id+'.json'));
  if(h.id!==id||h.heroes.some((v,t)=>v.id!==rig.heroes[t].id))throw Error('Asset order differs');
  const file=id==='jap'?'family.webp':'houses/'+id+'-faces.webp';
  return {...h,rig,rows:id==='jap'?3:2,portraits:uri('client/art/'+file),sprites:uri(rig.file)};
});
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const markup=read('client/gallery.html').replace('lang="en"','lang="'+(input?.lang??'en')+'"')
  .replace('/*RIG*/',()=>read('client/rig.mjs').replace(/^export /gm,''))
  .replace('/*DATA*/',()=>'const tx='+json(input?.labels??labels)+',data='+json(data)+';');
new Script(markup.split('<script>')[1].split('</script>')[0]);
mkdirSync(dirname(out),{recursive:true});writeFileSync(out,markup);console.log(out,Buffer.byteLength(markup),'bytes');
