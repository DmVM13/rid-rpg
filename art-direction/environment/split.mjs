// Split and validate environment sheets. Requires ImageMagick 7 for the RGBA decoder.
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {plan} from './export.mjs';
const [region='jap',sheet='01-buildings-a.png',output='dist/environment',source]=process.argv.slice(2);
const world=plan.worlds.find(w=>w.code===region);
const spec=world?.assets.find(a=>a.filename===sheet);
if(spec?.type!=='objects')throw Error('Expected one object sheet in the environment plan');
const path=source??fileURLToPath(new URL('../../client/art/environment/'+region+'/'+sheet,import.meta.url));
const run=(args,input)=>execFileSync('magick',args,{input,maxBuffer:16000000});
const type=run(['identify','-format','%m:%wx%h:%[channels]',path]).toString();
if(!type.startsWith('PNG:1536x1024:')||!type.includes('a'))throw Error('Expected a 1536 by 1024 alpha PNG');
const pixels=run([path,'-depth','8','rgba:-']);
const result=[];
const target=join(output,region,sheet.slice(0,-4));mkdirSync(target,{recursive:true});
for(const [index,label] of spec.cells.entries()){
  const x=512*(index%3),y=512*Math.floor(index/3);
  let l=512,t=512,r=-1,b=-1,opaque=0;
  for(let v=0;v<512;v++)for(let u=0;u<512;u++){
    const a=pixels[4*((y+v)*1536+x+u)+3];
    if(!a)continue;
    if(a>247)opaque++;
    l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
  }
  const gutters=[l,t,511-r,511-b];
  if(Math.min(...gutters)<plan.margin||opaque<500||Math.abs(l+r-511)>4||Math.abs(t+b-511)>4)
    throw Error('Object outside its safe box, empty or off centre at '+index);
  const name=String(index+1).padStart(2,'0')+'.png';
  run([path,'-crop','512x512+'+x+'+'+y,'+repage','png32:'+join(target,name)]);
  result.push({index,file:name,label,rect:[x,y,512,512],inkBounds:[l,t,r-l+1,b-t+1],transparentPadding:gutters,anchor:[256,b+1]});
}
writeFileSync(join(target,'sprites.json'),JSON.stringify({sheet,region,pixelOrigin:'top-left',units:'px',sprites:result},null,2)+'\n');
console.log(resolve(target),result.length,'sprites. Minimum clear margin',Math.min(...result.flatMap(e=>e.transparentPadding)));
