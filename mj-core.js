(function(root){
'use strict';
const SUITS=['萬','筒','索'],HON='東南西北中發白';
const FLOWERS=['春','夏','秋','冬','梅','蘭','菊','竹'];
const YAO=[0,8,9,17,18,26,27,28,29,30,31,32,33];
const tName=i=>i<27?(i%9+1)+SUITS[(i/9)|0]:HON[i-27];
const suitOf=i=>i<27?((i/9)|0):3;
const numOf=i=>i<27?(i%9+1):0;
const isHon=i=>i>=27;

function decompose(cnt,nSets){
  const res=[];
  for(let p=0;p<34;p++){
    if(cnt[p]<2)continue;
    cnt[p]-=2;
    const sets=[];
    (function rec(){
      let i=0;while(i<34&&cnt[i]===0)i++;
      if(i===34){if(sets.length===nSets)res.push({pair:p,sets:sets.map(s=>({t:s.t,tile:s.tile}))});return;}
      if(sets.length>=nSets)return;
      if(cnt[i]>=3){cnt[i]-=3;sets.push({t:'pung',tile:i});rec();sets.pop();cnt[i]+=3;}
      if(i<27&&(i%9)<=6&&cnt[i+1]>0&&cnt[i+2]>0){
        cnt[i]--;cnt[i+1]--;cnt[i+2]--;sets.push({t:'chow',tile:i});rec();sets.pop();cnt[i]++;cnt[i+1]++;cnt[i+2]++;
      }
    })();
    cnt[p]+=2;
  }
  return res;
}
function isLik(cnt,style){
  if(style==='seven'){
    let triplets=0,pairs=0;
    for(const c of cnt){
      if(c===0)continue;
      if(c===3)triplets++;
      else if(c===2)pairs++;
      else if(c===4)pairs+=2;
      else return false;
    }
    return triplets===1&&pairs===7;
  }
  let triplets=0;
  for(const c of cnt){
    if(c===0||c===2||c===4)continue;
    if(c===3)triplets++;
    else return false;
  }
  return triplets===1;
}
function isShisan(cnt){
  const isY=t=>YAO.indexOf(t)>=0;
  if(!YAO.every(t=>cnt[t]>=1))return false;
  const c=cnt.slice();
  const valid=()=>{
    let total=0,pairs=0;
    for(let t=0;t<34;t++){
      if(c[t]>0&&!isY(t))return false;
      if(isY(t)){if(c[t]===2)pairs++;else if(c[t]!==1)return false;total+=c[t];}
    }
    return total===14&&pairs===1;
  };
  for(let t=0;t<34;t++){
    if(c[t]>=3){c[t]-=3;const ok=valid();c[t]+=3;if(ok)return true;}
    if(t<27&&(t%9)<=6&&c[t]>0&&c[t+1]>0&&c[t+2]>0){
      c[t]--;c[t+1]--;c[t+2]--;const ok=valid();c[t]++;c[t+1]++;c[t+2]++;if(ok)return true;
    }
  }
  return false;
}
function budaInfo(cnt,flags){
  const mode=(flags&&flags.budaMode)||root.BUDA_MODE||'strict';
  const minGap=mode==='loose'?2:3;
  let doubles=0,total=0;
  const sets=[];
  for(let t=27;t<34;t++){
    if(cnt[t]<1||cnt[t]>2)return null;
    if(cnt[t]===2)doubles++;
    total+=cnt[t];
  }
  for(let suit=0;suit<3;suit++){
    const nums=[];
    for(let n=1;n<=9;n++){
      const count=cnt[suit*9+n-1];
      if(count>2)return null;
      if(count>=1){nums.push(n);if(count===2)doubles++;total+=count;}
    }
    if(nums.length<1||(mode==='strict'&&nums.length!==3))return null;
    for(let i=0;i<nums.length;i++)for(let j=i+1;j<nums.length;j++)if(nums[j]-nums[i]<minGap)return null;
    sets.push(nums);
  }
  if(doubles!==1||total!==17)return null;
  const keys=sets.map(a=>a.join(','));
  return {sets,isLong:keys.every(k=>['1,4,7','2,5,8','3,6,9'].includes(k))&&new Set(keys).size===3,isFeng:new Set(keys).size===1};
}
function isBuda(cnt,flags){return budaInfo(cnt,flags)!==null;}
const API={SUITS,HON,FLOWERS,YAO,tName,suitOf,numOf,isHon,decompose,isLik,isShisan,budaInfo,isBuda};
root.MJCORE=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
