(function(root){
'use strict';
function normalize(j,d){
  const {defState,cleanTable,newTableId,defaultTheme,playerEmojis,defaultAvatars,hkPresets,defHK}=d;
  const state=defState();
  const s=Object.assign(state,j,{cfg:Object.assign(state.cfg,j.cfg||{}),ledger:j.ledger||[]});
  const theme=Object.assign({},defaultTheme,(j.cfg&&j.cfg.theme)||{});
  if(j.cfg&&j.cfg.bg&&!(j.cfg.theme&&j.cfg.theme.bg))theme.bg=j.cfg.bg;
  s.cfg.theme=theme;
  const c=s.cfg;
  const seen=new Set();
  c.customTables=(Array.isArray(c.customTables)?c.customTables:[]).map(cleanTable).filter(Boolean).slice(0,40).map(t=>{
    if(!t.id||seen.has(t.id))t.id=newTableId(seen);
    seen.add(t.id);
    return t;
  });
  const activeCustom={};
  if(c.activeCustom&&typeof c.activeCustom==='object')Object.keys(c.activeCustom).forEach(k=>{
    if(c.customTables.some(t=>t.id===c.activeCustom[k]))activeCustom[k]=c.activeCustom[k];
  });
  c.activeCustom=activeCustom;
  if(!c.overs||typeof c.overs!=='object')c.overs={1:(j.cfg&&j.cfg.over)||{},2:{},3:{}};
  ['1','2','3','4','hk','wild1','wild2','wild3','wild4'].forEach(k=>{if(!c.overs[k])c.overs[k]={};});
  if(!c.instAmts||typeof c.instAmts!=='object')c.instAmts={};
  ['1','2','3','4','hk','wild1','wild2','wild3','wild4'].forEach(k=>{if(!c.instAmts[k])c.instAmts[k]={};});
  c.hk=Object.assign(defHK(),c.hk||{});
  if(!c.hk.over)c.hk.over={};
  if(!hkPresets[c.hk.preset])c.hk.preset='10-128';
  if([1,2,3,4].indexOf(c.preset)<0)c.preset=1;
  c.wildLimit=(Number.isInteger(+c.wildLimit)&&+c.wildLimit>=1&&+c.wildLimit<=50)?+c.wildLimit:4;
  c.wildPreset=[1,2,3,4].includes(+c.wildPreset)?+c.wildPreset:3;
  c.wildMeld=!!c.wildMeld;
  c.wildNoMult=c.wildNoMult!==false;
  c.wildMultN=(Number.isFinite(+c.wildMultN)&&+c.wildMultN>=1&&+c.wildMultN<=100)?+c.wildMultN:3;
  c.budaLoose=!!c.budaLoose;
  c.kongKeep=Object.assign({1:false,2:false,3:false,4:true},c.kongKeep||{});
  c.useSegment=true;
  c.wizard=false;
  c.largeFont=!!c.largeFont;
  c.useShortAnim=c.useShortAnim!==false;
  if(s.game!=='tw'&&s.game!=='hk'&&s.game!=='wild')s.game=(s.history&&s.history.length)?'tw':null;
  const rosterSize=Math.max(4,Math.min(100,Array.isArray(s.names)?s.names.length:0));
  s.names=Array.from({length:rosterSize},(_,i)=>String((s.names||[])[i]||('玩家'+(i+1))).slice(0,10));
  s.avatars=Array.from({length:rosterSize},(_,i)=>playerEmojis.includes((j.avatars||[])[i])?j.avatars[i]:defaultAvatars[i%defaultAvatars.length]);
  if(!Array.isArray(s.seat)||s.seat.length!==4||new Set(s.seat).size!==4||s.seat.some(p=>!Number.isInteger(p)||p<0||p>=rosterSize))s.seat=[0,1,2,3];
  s.playersReady=typeof j.playersReady==='boolean'?j.playersReady:!!(s.history&&s.history.length);
  return s;
}
function load(key,normalizeState,defaults,storage){
  try{
    const j=JSON.parse(storage.getItem(key));
    if(j&&j.names)return normalizeState(j);
  }catch(e){}
  return defaults();
}
root.MJStorage={normalize,load};
if(typeof module!=='undefined'&&module.exports)module.exports=root.MJStorage;
})(typeof globalThis!=='undefined'?globalThis:this);
