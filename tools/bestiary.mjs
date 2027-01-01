import {worlds,read} from './load.mjs';
import {bestiary} from './foes.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {Script} from 'node:vm';

const [out='dist/RID-Bestiary.html',localePath]=process.argv.slice(2);
const labels={
  lang:'en',brand:'RID',title:'The bestiary',world:'World',road:'On the road',gate:'At the threshold',map:'All encounters',
  tabs:['Story','Rehearse','Layers'],portrait:'Portrait',body:'Figure',act:'Act',origin:'Before you met',tell:'Watch closely',
  mercy:'Offer peace',record:'Keepsake',returnScene:'On your return',early:'First sign',after:'The last image',relic:'Relic',
  phase:'Phase',knot:'Knot',counter:'Answer',or:'or',hits:'hits',turn:'Turn',won:'Passage won',peace:'A peaceful parting',
  lost:'The path closes',restart:'Restart',hp:'Life',grit:'Resolve',energy:'Vigour',next:'Next',prev:'Previous',fatal:'Fatal',
  practice:'Practice only. No supplies or lives are spent. Changing the opponent or act starts anew.',
  prize:'Keepsakes this visit',progress:'Duel wins',field:'Field notes',combat:'Combat rehearsal',moves:{cut:'Cut',spell:'Spell',guard:'Guard',focus:'Focus',call:'Call',tonic:'Tonic'},
  reply:'Guard first. Then answer with',now:'Counter now with',open:'An opening. Make peace or strike for 12.',
  finish:'The road is clear. Try for the keepsake next time.',parts:'Layers',all:'Whole figure',spread:'Separate',pose:'Test pose',reset:'Reset',
  art:'Single-view concept. Small rotations can expose overlaps. Layer names match the export.',
  deck:'Fixed +3 gear, two tonics and the previous keeper where available.',again:'Try another approach.',show:'Show',close:'Close',
  legend:'Forecast · ⚔ damage, ♥ life change, ◆ vigour left.',intents:null,noscript:'Enable JavaScript to read the book offline.'
};
const localized=localePath?JSON.parse(readFileSync(localePath,'utf8')):null;
const copy=localized?.labels??labels;
const url=path=>'data:image/webp;base64,'+readFileSync(new URL('../'+path,import.meta.url)).toString('base64');
const volumes=worlds.map((id,i)=>{
  const source=bestiary(id),w=localized?.books[i]??source;
  if(w.id!==id||w.figures.length!==9||w.figures.some((p,n)=>p.key!==source.figures[n].key))throw Error('Mismatched world '+id);
  const rig=JSON.parse(read('client/art/foes/'+id+'.json'));
  return {...w,rig,faces:url('client/art/foes/'+id+'-faces.webp'),sheet:url(rig.file)};
});
const modules=['game/rules','game/house','game/duel','game/road','game/practice','client/rig','client/bestiary'];
const code=['"use strict";','const volumes='+JSON.stringify(volumes)+',ui='+JSON.stringify(copy)+';',
  ...modules.map(f=>read(f+'.mjs').replace(/^import [^\n]*\n/gm,'').replace(/^export /gm,''))].join('\n');
new Script(code);
const html=read('client/bestiary.html').replace('__LANG__',copy.lang).replace('__TITLE__',copy.brand+' · '+copy.title)
  .replace('__NOSCRIPT__',copy.noscript).replace('/*SCRIPT*/',()=>code.replaceAll('</script','<\\/script'));
mkdirSync(dirname(out),{recursive:true});
writeFileSync(out,html);
console.log(out,Buffer.byteLength(html),'bytes');
