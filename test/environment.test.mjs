import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {plan,artPrompt} from '../art-direction/environment/export.mjs';
import {worlds,load} from '../tools/load.mjs';

test('All eight locations have complete art directions for 192 objects, 32 surfaces and 32 stages',()=>{
  const ids=plan.worlds.map(w=>w.code).sort();
  assert.deepEqual(ids,[...worlds].sort());
  const prompts=new Set(),paths=new Set();
  for(const w of plan.worlds){
    const {story}=load(w.code);
    assert.equal(w.assets.length,12);
    for(const [i,a] of w.assets.entries()){
      assert.equal(a.filename.slice(0,2),String(i+1).padStart(2,'0'));
      assert.match(a.filename,/^[a-z0-9-]+\.png$/);
      paths.add(w.code+'/'+a.filename);
      const prompt=artPrompt(w,a);prompts.add(prompt);
      assert.doesNotMatch(prompt,/undefined|NaN/);
      if(i<4){
        assert.equal(a.type,'objects');assert.equal(a.cells.length,6);
        assert.ok(a.cells.every(s=>s&&prompt.includes(s)));
      }else if(i<8){
        assert.equal(a.type,'surface');assert.match(prompt,/1024 × 1024/);
      }else{
        assert.equal(a.type,'battle');assert.equal(a.town,i-6);
        assert.equal(a.city,story.cities[a.town-1]);assert.match(prompt,/154 pixels/);
      }
    }
  }
  assert.equal(prompts.size,96);assert.equal(paths.size,96);
});
for(const file of ['01-buildings-a.png','02-buildings-b.png']){
  test('Japan ships a lossless 1536 by 1024 RGBA sheet for '+file,()=>{
    const f=readFileSync(new URL('../client/art/environment/jap/'+file,import.meta.url));
    assert.equal(f.toString('hex',0,8),'89504e470d0a1a0a');
    assert.deepEqual([f.readUInt32BE(16),f.readUInt32BE(20),f[24],f[25]],[1536,1024,8,6]);
  });
}
