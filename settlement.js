(function(root){
'use strict';
function transactions(ws,{dealer,streak,baseFan,fanValue,seat}){
  const bonus=1+2*streak,tx=[];
  ws.forEach(w=>{
    const payers=w.self?seat.filter(i=>i!==w.p):[w.disc];
    payers.forEach(q=>{
      const dealerWin=q===dealer||w.p===dealer;
      const fan=w.total+(dealerWin?bonus:0);
      tx.push({w:w.p,l:q,amt:Math.round((baseFan+fan)*(w.mult||1)*fanValue),
        d:{bf:baseFan,pat:w.total,df:dealerWin?1:0,sf:dealerWin?2*streak:0,mult:w.mult||1,fv:fanValue}});
    });
  });
  return tx;
}
function applyHand(ledger,txns,playerCount,win){
  const rows=ledger.map(r=>({from:r.from,to:r.to,amt:r.amt,k:r.k}));
  const cash=Array(playerCount).fill(0),ev=[],keep=[],handled={};
  const has=(w,l)=>txns.find(t=>t.w===w&&t.l===l);
  rows.forEach(r=>{
    const dir=has(r.to,r.from),rev=has(r.from,r.to);
    if(dir){
      const prev=r.amt,half=Math.ceil(prev*1.5);
      r.amt=half+dir.amt;r.k++;r.hit=true;keep.push(r);
      handled[r.from+'>'+r.to]=1;
      ev.push({t:'la',from:r.from,to:r.to,amt:r.amt,k:r.k,prev,half,add:dir.amt,d:dir.d});
    }else if(rev){
      const pay=Math.floor(r.amt/2);cash[r.from]-=pay;cash[r.to]+=pay;
      ev.push({t:'ti',from:r.from,to:r.to,amt:r.amt,pay});
    }else if(!win||txns.every(t=>t.w===r.to))keep.push(r);
    else{cash[r.from]-=r.amt;cash[r.to]+=r.amt;ev.push({t:'settle',from:r.from,to:r.to,amt:r.amt});}
  });
  txns.forEach(t=>{
    if(handled[t.l+'>'+t.w])return;
    keep.push({from:t.l,to:t.w,amt:t.amt,k:1});
    ev.push({t:'new',from:t.l,to:t.w,amt:t.amt,k:1,d:t.d});
  });
  return {ledger:keep,cash,ev};
}
function ledgerFigures(rows,playerCount){
  const incoming=Array(playerCount).fill(0),outgoing=Array(playerCount).fill(0);
  rows.forEach(r=>{incoming[r.to]+=r.amt;outgoing[r.from]+=r.amt;});
  return {incoming,outgoing,net:incoming.map((n,p)=>n-outgoing[p])};
}
function settleHK(ws,{playerCount,seat,ronFor,shareFor}){
  const deltas=Array(playerCount).fill(0);
  ws.forEach(w=>{
    const share=shareFor(w.total);
    if(w.qiang&&!w.self){deltas[w.disc]-=3*share;deltas[w.p]+=3*share;}
    else if(w.self){
      if(w.bao!=null&&w.bao!==w.p){deltas[w.bao]-=3*share;deltas[w.p]+=3*share;}
      else seat.forEach(p=>{if(p!==w.p){deltas[p]-=share;deltas[w.p]+=share;}});
    }else{const ron=ronFor(w.total);deltas[w.disc]-=ron;deltas[w.p]+=ron;}
  });
  return deltas;
}
function advanceRound(state,keep,fromDraw){
  const next={dealerSeat:state.dealerSeat,streak:state.streak,wind:state.wind};
  if(keep){if(!fromDraw)next.streak++;}
  else{next.streak=0;next.dealerSeat=(next.dealerSeat+1)%4;if(next.dealerSeat===0)next.wind=(next.wind+1)%4;}
  return next;
}
root.MJSettlement={transactions,applyHand,ledgerFigures,settleHK,advanceRound};
if(typeof module!=='undefined'&&module.exports)module.exports=root.MJSettlement;
})(typeof globalThis!=='undefined'?globalThis:this);
