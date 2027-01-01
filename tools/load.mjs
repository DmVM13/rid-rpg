import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

export const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const context = { LORE_NEW: {} };
runInNewContext(read('lore/sla.js'), context, { filename: 'lore/sla.js', timeout: 1000 });
export const lore = context.LORE_NEW.sla;
export const story = JSON.parse(read('story/sla.json'));
export const echoes = JSON.parse(read('story/echoes.json'));
export const eventById = id => lore.ev.find(event => event.i === id);
