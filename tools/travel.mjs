// Compile a self-contained atlas. Optional translations replace narrative strings, never event effects.
import {read,worlds,load} from './load.mjs';
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {Script} from 'node:vm';
const out=process.argv[2]||'dist/RID-World-Map.html';
const locale=process.argv[3]?JSON.parse(readFileSync(process.argv[3],'utf8')):{};
const list=['reader/route','reader/market','game/rules','game/house','game/duel','game/road','game/atlas','game/archive','game/campaign','game/session','client/travel'];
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
const script=['"use strict";','const LORE_NEW={};',...worlds.map(id=>read('lore/'+id+'.js')),
  ...Object.entries({stories,sheets,grid,words:locale.labels??{}}).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';'),...parts].join('\n');
new Script(script);
const html=read('client/travel.html').replace('lang="en"','lang="'+(locale.lang||'en')+'"')
  .replace('RID · The eight roads',()=>locale.labels?.['RID · The eight roads']??'RID · The eight roads')
  .replace('/*STYLE*/',()=>read('client/travel.css')).replace('/*SCRIPT*/',()=>script.replace(/<\/script/gi,'<\\/script'));
mkdirSync(dirname(out),{recursive:true});
writeFileSync(out,html);
console.log(out,Buffer.byteLength(html),'bytes');
