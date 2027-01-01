// Design contract only. No product is registered or purchasable in this edition.
// Only a future trusted store adapter may supply a verified ownership snapshot.
// The campaign reducer has no dependency on this module.
export const CATALOG=Object.freeze([
  Object.freeze({sku:'rid.frame.indigo',kind:'nonconsumable',art:'indigo-edge',testUSD:2.99}),
  Object.freeze({sku:'rid.ink.copper',kind:'nonconsumable',art:'copper-title',testUSD:1.99}),
  Object.freeze({sku:'rid.folio.night',kind:'nonconsumable',art:'night-endpaper',testUSD:4.99})
]);
export function libraryOfArt(){return {revision:0,owned:[],selected:null};}
export function eligible(s,context) {
  return context.screen==='customise' && context.openedByPlayer===true &&
    context.adapterReady===true && context.quiet!==true &&
    s.history.length>=2 && !s.pending && !s.fight && !s.result;
}
// Replace the whole set, including revoked purchases. Duplicate and stale callbacks are harmless.
export function reconcile(previous,snapshot) {
  const {revision,skus}=snapshot;
  if(!Number.isSafeInteger(revision)||revision<1||!Array.isArray(skus)||
    !skus.every(k=>CATALOG.some(item=>item.sku===k))) throw Error('Unknown art snapshot');
  if(revision<=previous.revision) return previous;
  const owned=CATALOG.filter(item=>skus.includes(item.sku)).map(item=>item.art);
  return {revision,owned,selected:owned.includes(previous.selected)?previous.selected:null};
}
export function wearArt(wardrobe,art){
  if(art!==null&&!wardrobe.owned.includes(art))throw Error('Art unavailable');
  return {...wardrobe,selected:art};
}
