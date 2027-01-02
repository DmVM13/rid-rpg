// Compile our dependency-free modules, lore functions and local artwork into an offline file.
// This allowlist supports only named, single-line imports in the order below.
import { read,load } from './load.mjs';
import { writeFileSync,mkdirSync,readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { Script } from 'node:vm';
const out=process.argv[2]||'dist/RID-Playtest.html';
const list=['reader/route','reader/market','game/rules','game/house','game/duel','game/road','game/atlas','game/archive','game/depths','game/campaign','game/session','client/rig','client/screen'];
const parts=list.map(n=>read(n+'.mjs').replace(/^import [^\n]*\n/gm,'').replace(/^export /gm,''));
const {story}=load('jap');
const rig=JSON.parse(read('client/art/houses/jap.json'));
const paint='data:image/webp;base64,'+readFileSync(new URL('../'+rig.file,import.meta.url)).toString('base64');
const foeRig=JSON.parse(read('client/art/foes/jap.json'));
const foeSheet='data:image/webp;base64,'+readFileSync(new URL('../'+foeRig.file,import.meta.url)).toString('base64');
const foeLines=JSON.parse(read('story/foes/jap.json'));
const game=['"use strict";','const LORE_NEW={};',read('lore/jap.js'),
  'const duelRig='+JSON.stringify(rig)+',duelSheet='+JSON.stringify(paint)+';',
  'const foeRig='+JSON.stringify(foeRig)+',foeSheet='+JSON.stringify(foeSheet)+',foeLines='+JSON.stringify(foeLines)+';',
  'const book={story:'+JSON.stringify(story)+',lore:LORE_NEW.jap};',...parts].join('\n');
new Script(game);
const css=read('client/style.css').replace(/__([a-z]+)_art__/g,(_,name)=>
  'data:image/webp;base64,'+readFileSync(new URL('../client/art/'+(name==='foes'?'foes/jap-faces':name)+'.webp',import.meta.url)).toString('base64'));
const html=read('client/template.html').replace('/*STYLE*/',()=>css)
  .replace('/*SCRIPT*/',()=>game.replaceAll('</script','<\\/script'));
mkdirSync(dirname(out),{recursive:true});
writeFileSync(out,html);
console.log(out,Buffer.byteLength(html),'bytes');
