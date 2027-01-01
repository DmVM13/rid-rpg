import {worlds,load} from './load.mjs';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';

export function artList() {
  const out=[];
  for(const id of worlds){
    const {story:s}=load(id);
    const add=(part,label,brief,tile=null)=>{
      const available=id==='jap'&&(tile!==null||part==='panorama');
      const file=tile===null?'lanterns.webp':'family.webp';
      out.push({id:id+'.'+part,region:s.area,label,brief,status:available?'prototype':'needed',
        path:available?'client/art/'+file:null,tile:available?tile:null});
    };
    s.cast.forEach((c,i)=>add('keeper.'+(i+1),c.name,c.bio,i));
    s.roster.slice(6).forEach((k,i)=>add('boss.'+k,s.creatures[k],s.bossStories[i][4],8+i));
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
