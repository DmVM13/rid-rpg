// Offline production tool. Run with the source PNG sheets named by world and ImageMagick 7.
// Each registration is neck X,Y, near/far armpit, near/far fist, elbow Y, hem Y.
// Measured in one 362 by 543 cell. Left and right refer to the viewer.
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {worlds, load} from './load.mjs';
const anchors={
sla:[[195,109,151,268,91,313,222,379],[191,116,148,254,103,309,222,458],[192,109,135,231,95,272,222,297],[191,119,150,252,90,299,235,477],[185,105,148,264,95,309,218,401],[187,120,138,241,76,298,225,452],[193,109,148,252,90,295,215,385],[188,118,139,252,86,297,216,447]],
nor:[[193,110,167,253,130,302,228,367],[181,106,151,242,115,285,222,442],[188,103,145,238,105,287,216,360],[184,116,150,235,115,288,219,465],[183,112,160,243,128,299,225,411],[185,106,155,246,117,290,228,463],[186,109,151,249,118,286,227,393],[185,112,137,236,103,279,214,430]],
gre:[[201,109,143,258,92,299,218,317],[182,110,151,239,104,287,210,448],[166,104,119,235,68,276,220,452],[162,104,108,216,62,263,219,408],[196,105,147,252,99,301,221,350],[194,105,145,252,106,294,218,472],[178,103,130,237,88,276,214,347],[169,111,111,226,62,271,210,460]],
egy:[[184,102,143,247,106,290,211,436],[180,106,145,236,93,272,213,443],[179,105,135,234,90,282,208,350],[175,108,135,228,96,268,213,442],[187,105,158,249,123,291,215,427],[176,108,132,230,107,271,216,444],[176,108,135,233,90,275,208,370],[184,116,143,245,110,277,221,449]],
jap:[[198,103,167,250,145,293,223,365],[185,109,168,245,140,277,227,466],[188,109,157,242,123,286,224,368],[191,108,155,241,121,271,226,476],[200,100,158,271,131,306,216,386],[187,106,164,247,134,280,228,473],[180,104,144,241,105,289,212,396],[186,105,149,246,120,271,222,379]],
cel:[[191,102,154,256,124,316,204,369],[177,106,146,236,121,279,213,420],[183,104,148,235,111,271,211,357],[180,104,137,230,108,269,209,439],[192,105,164,260,136,288,209,355],[174,101,140,227,113,284,203,412],[188,104,150,248,117,285,213,368],[167,103,144,235,125,253,210,442]],
azt:[[181,105,152,243,114,289,218,365],[178,116,142,226,105,273,221,448],[184,103,147,241,104,282,220,352],[172,110,141,231,114,283,217,446],[187,109,158,247,120,277,224,388],[180,112,145,236,104,272,225,454],[182,109,139,235,101,277,225,388],[176,110,153,237,115,277,221,454]],
chi:[[189,104,147,259,107,305,212,359],[187,109,171,241,148,279,222,475],[176,109,139,237,99,276,214,362],[178,108,158,247,136,282,219,473],[197,103,156,264,124,309,216,469],[180,106,153,240,123,281,213,454],[173,107,131,248,88,293,203,379],[190,106,157,255,136,297,213,369]]};
const W=362,H=543,L=W*H, maximum=32<<20;
const run=(args,input)=>execFileSync('magick',args,{input,maxBuffer:maximum});
const parts=['head','chest','coat','legL','legR','armL','armR','sleeveL','sleeveR','handL','handR'];
const parent=[1,2,-1,2,2,1,1,5,6,7,8];
function tile(sheet,i) {
  const pixels=Buffer.alloc(L*4), col=(i%4)*W, row=(i>>2)*H;
  for(let y=0;y<H;y++){
    const offset=((row+y)*4*W+col)*4;
    sheet.copy(pixels,y*4*W,offset,offset+W*4);
  }
  // Drop the low-opacity haze and stray components around painted silhouettes.
  const seen=new Uint8Array(L),list=new Int32Array(L);
  let biggest=[];
  for(let k=0;k<L;k++){
    if(seen[k]||pixels[k*4+3]<135)continue;
    list[0]=k;seen[k]=1;let count=1;
    for(let j=0;j<count;j++){
      const u=list[j];
      for(const v of [u-W,u+W,u-1,u+1]){
        if(v<0||v>=L||seen[v]||pixels[v*4+3]<135||Math.abs((v%W)-(u%W))>1)continue;
        list[count++]=v;seen[v]=1;
      }
    }
    if(count>biggest.length)biggest=list.slice(0,count);
  }
  if(biggest.length<35000)throw Error('Missing silhouette '+i);
  const live=new Uint8Array(L);
  for(const u of biggest){
    live[u]=1;
    for(const v of [u-W,u+W,u-1,u+1])if(v>=0&&v<L&&pixels[v*4+3]>45)live[v]=1;
  }
  return {pixels,live};
}
function cut(sheet,i,a) {
  const {pixels,live}=tile(sheet,i);
  const [neck,top,left,right,near,far,bend,hem]=a;
  const centre=Math.round((left+right)/2), wrist=bend+55;
  const pivots=[[neck,top-7],[centre,230],[centre,268],[centre-56,hem],[centre+55,hem],
    [left-15,top+35],[right+12,top+36],[near+11,bend],[far-14,bend],[near,wrist],[far,wrist]];
  const bins=parts.map(()=>[]), labels=new Uint8Array(L);
  for(let u=0;u<L;u++){
    if(!live[u])continue;
    const x=u%W,y=Math.floor(u/W),side=Number(x>centre),hand=side?far:near, pit=side?right:left;
    const delta=Math.max(0,Math.min(1,(y-top-24)/(bend-top-24)));
    const edge=pit+delta*(hand-pit+(side?-39:39));
    const inside=side?x>=edge:x<=edge;
    const within=Math.abs(x-hand)<(y>wrist?29:y>bend?38:48);
    let z=1;
    if(y<top-0.21*Math.abs(x-neck) && Math.abs(x-neck)<116)z=0;
    else if(inside&&within&&y>top+15+Math.abs(x-pit)*0.36&&y<(wrist+52))z=(y<bend?5:y<wrist?7:9)+side;
    else if(y>hem+Math.max(0,9-Math.abs(x-centre)/5))z=3+side;
    else if(y>225+Math.abs(x-centre)*0.1)z=2;
    bins[z].push(u);labels[u]=z;
  }
  const layers=bins.map((bin,z)=>{
    if(bin.length<220)throw Error('Tiny layer '+[i,parts[z],bin.length]);
    // Neighbouring pieces share a three-pixel inset to cover small rotations.
    let edge=bin;
    for(let t=0;t<3;t++){
      let added=[];
      for(const u of edge)for(const v of [u-W,u+W,u-1,u+1])if(live[v]&&labels[v]!==z&&Math.abs(v%W-u%W)<=1)added.push(v);
      edge=[...new Set(added)];bin.push(...edge);
    }
    let x=W,y=H,r=0,b=0;
    for(const u of bin){x=Math.min(x,u%W);r=Math.max(r,u%W);y=Math.min(y,Math.floor(u/W));b=Math.max(b,Math.floor(u/W));}
    const width=r-x+1,height=b-y+1,raw=Buffer.alloc(width*height*4);
    for(const u of bin)pixels.copy(raw,((Math.floor(u/W)-y)*width+u%W-x)*4,4*u,4*u+4);
    const [px,py]=pivots[z];
    return {name:parts[z],parent:parts[parent[z]]??null,origin:[x,y],pivot:[px-x,py-y],rect:[0,0,width,height],raw};
  });
  // Verify exact coverage and source colour in bind pose before compression.
  const rebuilt=Buffer.alloc(4*L);
  for(const p of layers){
    const [x,y]=p.origin,[,,w,h]=p.rect;
    for(let j=0;j<w*h;j++)if(p.raw[j*4+3])p.raw.copy(rebuilt,4*((y+Math.floor(j/w))*W+x+j%w),4*j,4*j+4);
  }
  for(let j=0;j<L;j++)if(live[j]?rebuilt.readUInt32LE(4*j)!==pixels.readUInt32LE(4*j):rebuilt[j*4+3])throw Error('Bind mismatch');
  return layers;
}
function pack(heroes,file){
  let x=4,y=4,row=0;
  const width=1536, layers=heroes.flatMap(h=>h.layers).sort((a,b)=>b.rect[3]-a.rect[3]);
  for(const p of layers){
    const [,,w,h]=p.rect;
    if(x+w+4>width){x=4;y+=row+8;row=0;}
    p.rect=[x,y,w,h];x+=w+8;row=Math.max(h,row);
  }
  const height=y+row+4, atlas=Buffer.alloc(width*height*4);
  for(const p of layers){
    const [x0,y0,w,h]=p.rect;
    for(let j=0;j<h;j++)p.raw.copy(atlas,((y0+j)*width+x0)*4,j*w*4,(j+1)*w*4);
    delete p.raw;
  }
  run(['-size',width+'x'+height,'-depth','8','rgba:-','-quality','90','-define','webp:method=5',file],atlas);
  return [width,height];
}
if(process.argv[2]==='--split'){
  const folder=process.argv[3]||'dist/layers';
  for(const id of worlds) {
    const rig=JSON.parse(readFileSync('client/art/houses/'+id+'.json','utf8'));
    const pixels=run([rig.file,'-depth','8','rgba:-']), [stride]=rig.size;
    for(const hero of rig.heroes){
      const dir=join(folder,hero.id);mkdirSync(dir,{recursive:true});
      writeFileSync(join(dir,'rig.json'),JSON.stringify({...hero,cell:rig.cell,draw:rig.draw},null,2));
      for(const p of hero.layers){
        const [x,y,w,h]=p.rect,raw=Buffer.alloc(w*h*4);
        for(let j=0;j<h;j++)pixels.copy(raw,4*j*w,4*((j+y)*stride+x),4*((j+y)*stride+x+w));
        run(['-depth','8','-size',w+'x'+h,'rgba:-','PNG32:'+join(dir,p.name+'.png')],raw);
      }
    }
  }
} else {
  if(!process.argv[2])throw Error('Pass source PNG directory or --split [destination]');
  mkdirSync('client/art/houses',{recursive:true});
  for(const id of worlds){
    const file='client/art/houses/'+id+'-parts.webp';
    const sheet=run([join(process.argv[2],id+'.png'),'-depth','8','rgba:-']);
    if(sheet.length!==32*L)throw Error('Expected a 1448x1086 sheet');
    const heroes=load(id).story.cast.map((c,i)=>({id:id+'.keeper.'+(i+1),name:c.name,
      layers:cut(sheet,i,anchors[id][i])}));
    const size=pack(heroes,file);
    console.log(id,size,heroes.length*parts.length,'layers verified');
    writeFileSync('client/art/houses/'+id+'.json',JSON.stringify({file,size,cell:[W,H],
      draw:[4,3,6,8,10,2,1,0,5,7,9],heroes},null,2)+'\n');
  }
}
