// Compile the self-contained atlas or the optional on-foot client. Optional translations replace narrative strings, never event effects.
import {read,worlds,load} from './load.mjs';
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {Script} from 'node:vm';
const field=process.argv.includes('--open');
const args=process.argv.slice(2).filter(a=>a!=='--open');
const out=args[0]||(field?'dist/RID-Open-World.html':'dist/RID-World-Map.html');
const locale=args[1]?JSON.parse(readFileSync(args[1],'utf8')):{};
const list=['reader/route','reader/market','game/rules','game/house','game/duel','game/road','game/atlas','game/archive','game/depths','game/campaign','game/session','client/travel'];
if(field)list.splice(-1,0,'game/overland','client/rig','game/rooms','client/landscape','client/interior','client/roam','client/battle');
const parts=list.map(n=>read(n+'.mjs').replace(/^import [^\n]*\n/gm,'').replace(/^export /gm,''));
const grid=JSON.parse(read('client/art/maps/layout.json'));
const stories=worlds.map(id=>{
  const {story}=load(id);
  const record={...story,notes:JSON.parse(read('story/foes/'+id+'.json')),...locale.worlds?.[id]};
  if(record.id!==id||record.acts.length!==5||grid.towns[id].length!==5||record.house.npcs.length!==5)throw Error(id);
  return record;
});
const image=key=>'data:image/webp;base64,'+readFileSync(new URL('../client/art/'+key+'.webp',import.meta.url)).toString('base64');
const sheets={};
for(const id of worlds){
  sheets[id]=image('maps/'+id);
  sheets[id+'hero']=image(id==='jap'?'family':'houses/'+id+'-faces');
  sheets[id+'foe']=image('foes/'+id+'-faces');
}
for(const key of Object.keys(grid))if(key!=='towns')sheets[key]=image('maps/'+key);
const extra={};
if(field){
  extra.fieldFrames=JSON.parse(read('client/art/field/frames.json'));
  extra.fieldArt=Object.fromEntries(['village','wild'].map(k=>[k,image('field/'+k)]));
  extra.battleFigures=Object.fromEntries(worlds.map(k=>[k,image('battles/'+k+'-figures')]));
  extra.battleArt=Object.fromEntries(worlds.map(k=>[k,image('battles/'+k)]));
  extra.chambers=locale.chambers??JSON.parse(read('story/depths.json'));
  for(const key of ['rooms1','rooms2','relics'])extra.fieldArt[key]=image('depths/'+key);
  sheets.guardians=image('depths/guardians');
  extra.fieldRigs={};
  for(const id of worlds){
    extra.fieldRigs[id]=JSON.parse(read('client/art/houses/'+id+'.json'));
    extra.fieldArt[id]=image('houses/'+id+'-parts');
  }
}
const script=['"use strict";','const LORE_NEW={};',...worlds.map(id=>read('lore/'+id+'.js')),
  ...Object.entries({stories,sheets,grid,...extra,words:locale.labels??{}}).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';'),...parts].join('\n');
new Script(script);
const html=read('client/travel.html').replace('lang="en"','lang="'+(locale.lang||'en')+'"')
  .replace('RID · The eight roads',()=>field?(locale.labels?.['RID · Open world']??'RID · Open world'):(locale.labels?.['RID · The eight roads']??'RID · The eight roads'))
  .replace('/*STYLE*/',()=>read('client/travel.css')+(field?'\n'+read('client/roam.css')+'\n'+read('client/battle.css'):'')).replace('/*SCRIPT*/',()=>script.replace(/<\/script/gi,'<\\/script'));
mkdirSync(dirname(out),{recursive:true});
writeFileSync(out,html);
console.log(out,Buffer.byteLength(html),'bytes');
