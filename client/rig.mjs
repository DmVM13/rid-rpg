// All joints use integer coordinates in the same bind canvas. The draw order is back to front.
// Angles are degrees relative to the parent. Limit tests to a few degrees until hidden art exists.
export function paintLayers(ctx,sheet,rig,slot,{angles={},spread=0,only=null}={}){
  const figure=(rig.heroes??rig.figures)[slot],pieces=figure.layers;
  const byName=new Map(pieces.map(p=>[p.name,p]));
  ctx.clearRect(0,0,...rig.cell);
  for(const idx of figure.draw??rig.draw){
    const p=pieces[idx];
    if(only&&p.name!==only)continue;
    const [x,y,w,h]=p.rect, [u,v]=p.origin;
    ctx.save();
    const chain=[];
    for(let part=p;part;part=byName.get(part.parent))chain.unshift(part);
    for(const part of chain){
      const angle=angles[part.name]||0;
      if(!angle)continue;
      const a=part.origin[0]+part.pivot[0],b=part.origin[1]+part.pivot[1];
      ctx.translate(a,b);ctx.rotate(angle*Math.PI/180);ctx.translate(-a,-b);
    }
    if(spread)ctx.translate((u+w/2-rig.cell[0]/2)*spread,(v+h/2-rig.cell[1]/2)*spread);
    ctx.drawImage(sheet,x,y,w,h,u,v,w,h);
    ctx.restore();
  }
}
