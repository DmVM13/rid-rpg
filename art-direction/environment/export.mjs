import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,dirname} from 'node:path';

export const plan=JSON.parse(readFileSync(new URL('plan.json',import.meta.url),'utf8'));
const positions=['Top left','Top centre','Top right','Bottom left','Bottom centre','Bottom right'];
export function artPrompt(world,asset){
  const map=asset.type==='objects',ground=asset.type==='surface';
  const header=[
    'You are the environment artist for my mobile 2D RPG “Рід” (The Kin). Talk to me in Ukrainian.',
    'Produce only one original PNG for '+world.area+' · '+world.threshold+'. File '+asset.filename+'.',
    'Use style-reference.png for the print technique, colour and density of detail. Omit the depicted scene, people and spirits.'+
     (map?' Use map-reference.png ONLY for the slightly elevated front camera, spacing and scale. The grey buildings are placeholders. Replace all their shapes.':' Ignore the map camera for this asset.'),
    'Japanese woodblock print mixed with a dark graphic novel. Bold uneven black contours, hatching in shadows, faint paper grain, flat muted colours and restrained worn ink. Rainy night. Deep teal, ink blue, charcoal, weathered brown, brick red and sparse warm amber. No cartoon, 3D, glossy or pixel-art rendering. No people, text, letters, logos, watermark, diagram, frame or labels.',
    'Regional design direction. '+world.design+' Use this setting for materials and motifs. Draw only the subject requested below. Keep the architecture, plants and tools specific to this region.'
  ];
  if(map){
    header.push('Transparent RGBA PNG, exactly 1536 × 1024. Invisible 3-column × 2-row grid of 512 × 512 cells. One independent complete cutout per cell. Centres at x = 256, 768, 1280 and y = 256, 768. Keep each silhouette within 424 × 424 px, with at least 40 fully transparent pixels on every side of its cell. No touching, cropping or overlap.',
      'Use a front view from slightly above with vertical posts and level horizontal beams. All six objects share the same scale and upper-left moonlight. Warm illumination only inside lanterns and windows or an explicitly requested hearth. No landscape, ground plane, exterior cast shadow, halo, rain outside the silhouette or visible grid.',
      asset.cells.map((s,i)=>positions[i]+' — '+s+'.').join('\n'));
    if(asset.filename.startsWith('04'))header.push('The two chest entries are the same model viewed from the same angle. Keep the width, front panel, lock and feet aligned. Change only the lid, hinge and exposed interior.');
  }else if(ground){
    header.push('Exactly 1024 × 1024. Fully opaque and seamlessly repeatable on both axes. Orthographic camera vertically downward. One material fills every pixel. Low contrast, quiet grain, irregular subtle marks. No horizon, objects, characters, scenic elements, light spots, centre highlight, vignette, borders, text, shadows or distinct recurring landmark. Match the values and stroke flow along opposite edges.',
      'Surface to draw — '+asset.subject+'.');
  }else{
    header.push('Opaque 1536 × 1024 landscape. Eye-level side view for a 2D turn-based duel. No characters or creatures. Keep the lower 154 pixels across the full width exclusively plain dark wooden bridge planks, horizontal and uninterrupted. No railings, ropes, scattered props, puddles, steps, or holes on the playable floor. Keep the middle calm and lower in contrast and detail behind two standing figures. Put the landmark near the centre above them, so cropping both sides on a phone still preserves the location. Keep visual weight above the fighters or at the edges.',
      'Battle location — '+asset.city+'. '+asset.subject);
  }
  header.push('Make this one image only. Stop and wait for “далі”.');
  return header.join('\n\n');
}
export function writeBriefs(to){
  let count=0;
  for(const w of plan.worlds){
    const folder=join(to,w.code);
    mkdirSync(folder,{recursive:true});
    for(const a of w.assets){
      writeFileSync(join(folder,a.filename.replace(/\.png$/,'.txt')),artPrompt(w,a)+'\n');
      count++;
    }
  }
  return count;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const target=process.argv[2]??join(dirname(fileURLToPath(import.meta.url)),'../../dist/briefs');
  console.log('Wrote',writeBriefs(target),'individual art directions to',target);
}
