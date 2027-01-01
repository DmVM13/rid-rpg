import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

export const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
export const worlds = ['sla','nor','gre','egy','jap','cel','azt','chi'];
export const traits = JSON.parse(read('balance/traits.json'));
export const echoes = JSON.parse(read('story/echoes.json'));
export function load(id) {
  if (!worlds.includes(id)) throw new Error('Unknown world');
  const context = {LORE_NEW:{}};
  runInNewContext(read('lore/'+id+'.js'),context,{filename:id+'.js',timeout:1000});
  const story=JSON.parse(read('story/'+id+'.json'));
  story.house=JSON.parse(read('story/houses/'+id+'.json'));
  return {story,lore:context.LORE_NEW[id]};
}
