import {worlds,load,read} from './load.mjs';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';

export function artList() {
  const out=[];
  for(const id of worlds){
    const {story:s}=load(id);
    const add=(part,label,brief,tile=null)=>{
      const keeper=part.startsWith('keeper.');
      const available=keeper||(id==='jap'&&(tile!==null||part==='panorama'));
      const file=keeper&&id!=='jap'?'houses/'+id+'-faces.webp':tile===null?'lanterns.webp':'family.webp';
      out.push({id:id+'.'+part,region:s.area,label,brief,status:available?'prototype':'needed',
        path:available?'client/art/'+file:null,tile:available?tile:null,...(keeper?{
        grid:[4,id==='jap'?3:2],rig:'client/art/houses/'+id+'.json',layers:11}: {})});
    };
    s.cast.forEach((c,i)=>add('keeper.'+(i+1),c.name,c.bio,i));
    const rig='client/art/foes/'+id+'.json',figures=JSON.parse(read(rig)).figures;
    s.roster.forEach((k,tile)=>{
      const brief=tile<6?s.house.enemies[tile].appearance:s.bossStories[tile-6][4];
      out.push({id:figures[tile].id,region:s.area,label:s.creatures[k],brief,status:'prototype',
        path:'client/art/foes/'+id+'-faces.webp',tile,grid:[3,3],rig,layers:figures[tile].layers.length});
    });
    add('weapon',s.wares[0],'Keep the hilt recognisable after every reforge.',11);
    add('panorama',s.gate,s.town);
    s.cities.forEach((n,i)=>add('town.'+(i+1),n,s.landmarks[i]));
  }
  return out;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const jobs=artList();
  mkdirSync('dist',{recursive:true});
  writeFileSync('dist/art-manifest.json',JSON.stringify(jobs,null,2)+'\n');
  console.log('Art manifest',jobs.length,'requests,',jobs.filter(j=>j.status==='prototype').length,'reference assets');
}
