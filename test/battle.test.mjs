import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {battleCrop,battleSite,battleFrame} from '../client/battle.mjs';
import {worlds,load} from '../tools/load.mjs';
import {createGame,command} from '../game/campaign.mjs';
import {GUARDIANS} from '../game/depths.mjs';

function texture(key){
  const bytes=readFileSync(new URL('../client/art/'+key+'.webp',import.meta.url));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  if(bytes.toString('ascii',12,16)==='VP8X'){
    return [bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1,!!(bytes[20]&16)];
  }
  assert.equal(bytes.toString('ascii',12,16),'VP8 ');
  return [bytes.readUInt16LE(26)&16383,bytes.readUInt16LE(28)&16383,false];
}
test('Eight transparent guardian cells and forty region-specific stage crops are present',()=>{
  assert.deepEqual(texture('depths/guardians'),[2048,1024,true]);
  for(const id of worlds)assert.deepEqual(texture('battles/'+id),[1536,2048,false]);
  for(const id of worlds)assert.deepEqual(texture('battles/'+id+'-figures'),[972,972,true]);
  const rects=[1,2,3,4,5].map(battleCrop);
  for(const [i,[x,y,w,h]] of rects.entries()){
    assert.equal(w/h,1.5);assert.ok(x>=0&&y>=0&&x+w<=1536&&y+h<=2048);
    for(const [u,v,a,b] of rects.slice(i+1))assert.ok(u>=x+w||x>=u+a||v>=y+h||y>=v+b);
  }
  assert.throws(()=>battleCrop(0));assert.throws(()=>battleCrop(6));
});
test('Encounters use the road destination, historical watch or local guardian hall',()=>{
  for(const id of worlds){
    const book={...load(id),atlas:true,overland:true},story=book.story;
    for(let slot=0;slot<6;slot++){
      assert.equal(battleSite(story,{slot}),story.house.enemies[slot].town);
    }
    for(let act=1;act<=5;act++){
      assert.equal(battleSite(story,{act,boss:story.acts[act-1].boss}),act);
    }
    let s=createGame(book);
    for(const step of [{type:'enter',kind:'vault',town:1,x:825,y:2000},
      {type:'inscription',slot:0},{type:'inscription',slot:1},
      {type:'ringBell',option:GUARDIANS[id].right},{type:'challenge'}])
      s=command(s,book,{...step,rev:s.rev});
    assert.equal(battleSite(story,s.fight),1);
  }
});
test('Phone composition keeps both silhouettes and the bridge deck inside the frame',()=>{
  for(let k=1;k<=5;k++)for(const [w,h] of [[360,240],[390,320],[320,360],[740,345],[1200,800]]){
    const frame=battleFrame(w,h,k),[u,v,a,b]=battleCrop(k),[x,y,sw,sh]=frame.crop;
    assert.ok(x>=u-.01&&y>=v-.01&&x+sw<=u+a+.01);
    assert.ok(Math.abs(y+sh-v-b)<.01);
    const {ground,heroX,enemyX,size}=frame;
    assert.ok(ground<h&&ground-size>0);
    assert.ok(heroX-size*.30>0&&enemyX+size*.5<w);
    assert.ok(heroX+size*.30<enemyX-size*.5);
  }
});
