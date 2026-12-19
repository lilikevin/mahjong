'use strict';
const assert=require('node:assert/strict');
const S=require('./settlement.js');

const tx=(w,l,amt)=>({w,l,amt});

{
  const rows=S.transactions([
    {p:0,self:false,disc:3,total:4},
    {p:1,self:false,disc:3,total:2}
  ],{dealer:0,streak:0,baseFan:0,fanValue:1,seat:[0,1,2,3]});
  assert.deepEqual(rows.map(x=>[x.w,x.l,x.amt]),[[0,3,5],[1,3,2]]);
}

{
  const result=S.settleHK([{p:0,self:true,bao:1,total:8}],{
    playerCount:4,seat:[0,1,2,3],ronFor:()=>99,shareFor:()=>3
  });
  assert.deepEqual(result,[9,-9,0,0]);
}

{
  const result=S.applyHand([{from:1,to:0,amt:20,k:1}],[tx(0,1,5)],4,true);
  assert.deepEqual(result.ledger,[{from:1,to:0,amt:35,k:2,hit:true}]);
  assert.deepEqual(result.cash,[0,0,0,0]);
  const kicked=S.applyHand([{from:1,to:0,amt:21,k:1}],[tx(1,0,1)],4,true);
  assert.deepEqual(kicked.cash,[10,-10,0,0]);
  assert.deepEqual(kicked.ledger,[{from:0,to:1,amt:1,k:1}]);
}

{
  const rows=S.transactions([{p:0,self:false,disc:1,total:4}],{
    dealer:0,streak:2,baseFan:0,fanValue:1,seat:[0,1,2,3]
  });
  assert.equal(rows[0].amt,9);
  assert.deepEqual(S.advanceRound({dealerSeat:0,streak:2,wind:0},true,false),{
    dealerSeat:0,streak:3,wind:0
  });
  assert.deepEqual(S.advanceRound({dealerSeat:3,streak:2,wind:0},false,false),{
    dealerSeat:0,streak:0,wind:1
  });
}

{
  const prior=[{from:0,to:1,amt:20,k:1}];
  const unchanged=S.applyHand(prior,[],5,false);
  assert.deepEqual(unchanged.ledger,prior);
  const after=S.applyHand(unchanged.ledger,[tx(4,1,7)],5,false);
  assert.deepEqual(after.ledger,[prior[0],{from:1,to:4,amt:7,k:1}]);
}

console.log('Settlement scenarios passed.');
