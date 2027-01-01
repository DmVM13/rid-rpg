// Inspect a local exported decision log. This command never writes a save or sends the payload.
import {readFileSync,statSync} from 'node:fs';
import {load} from './load.mjs';
import {replay} from '../game/session.mjs';
import {living,heirloom} from '../game/campaign.mjs';
const file=process.argv[2];
try{
  if(!file)throw Error('Usage: node tools/inspect.mjs path/to/export.json');
  const stat=statSync(file);
  if(!stat.isFile()||stat.size>4000000)throw Error('Invalid decision log');
  const raw=readFileSync(file,'utf8');
  const book=load(JSON.parse(raw).world);
  const {state:s}=replay(book,raw);
  console.log(JSON.stringify({
    edition:s.edition,revision:s.rev,world:s.line.world,act:s.line.keeper,cycle:s.line.cycle,
    era:s.line.era,town:s.line.town,keeper:living(s,book.story),pending:s.pending,
    combat:s.fight?{turn:s.fight.turn,boss:s.fight.boss,mode:s.mode}:null,
    deaths:s.history.length,teachers:s.history.map(h=>h.lesson),firstCall:s.firstCall,
    purse:s.line.money,material:s.line.materials,seals:s.line.seals,
    blade:heirloom(s,book.story),memories:Object.keys(s.records),oaths:s.badges
  },null,2));
} catch(error) {
  console.error('Could not inspect this record.',error.message);
  process.exitCode=1;
}
