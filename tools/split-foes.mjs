// Optional offline extraction from runtime atlases. Requires ImageMagick 7.
import {read,worlds} from './load.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';

const output=process.argv[2]||'dist/foe-layers';
const run=(args,input)=>execFileSync('magick',args,{input,maxBuffer:64<<20});
function extract(src,stride,x,y,w,h){
  const result=Buffer.alloc(4*w*h);
  for(let j=0;j<h;j++){
    const offset=((j+y)*stride+x)*4;
    src.copy(result,4*w*j,offset,offset+4*w);
  }
  return result;
}
function png(raw,w,h,path){
  run(['-size',w+'x'+h,'-depth','8','rgba:-','png32:'+path],raw);
}
let count=0;
for(const id of worlds){
  const {cell,size,file,figures}=JSON.parse(read('client/art/foes/'+id+'.json'));
  const sprites=run([file,'-depth','8','rgba:-']);
  const faces=run(['client/art/foes/'+id+'-faces.webp','-depth','8','rgba:-']);
  if(sprites.length!==size[0]*size[1]*4||faces.length!==1254*1254*4)throw Error('Unexpected atlas size');
  for(const [i,f] of figures.entries()){
    const dir=join(output,f.id);
    mkdirSync(dir,{recursive:true});
    const layers=f.layers.map(({rect,...p})=>({...p,size:rect.slice(2)}));
    writeFileSync(join(dir,'rig.json'),JSON.stringify({...f,cell,layers},null,2)+'\n');
    png(extract(faces,1254,i%3*418+3,Math.floor(i/3)*418+3,412,412),412,412,join(dir,'portrait.png'));
    const whole=Buffer.alloc(cell[0]*cell[1]*4);
    for(const index of f.draw){
      const {rect,origin,file:name}=f.layers[index],raw=extract(sprites,size[0],...rect);
      const [,,w,h]=rect;
      png(raw,w,h,join(dir,name));count++;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const p=(y*w+x)*4;
        if(raw[p+3])whole.writeUInt32LE(raw.readUInt32LE(p),((origin[1]+y)*cell[0]+origin[0]+x)*4);
      }
    }
    png(whole,...cell,join(dir,'assembled.png'));
  }
}
console.log('Exported',count,'layers to',output);
