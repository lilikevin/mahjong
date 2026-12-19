(function(root){
'use strict';
const QR_ROWS=["11111110110100111100001111111","10000010010011101010001000001","10111010110100100101101011101","10111010000010110111001011101","10111010001111101110001011101","10000010111110001100001000001","11111110101010101010101111111","00000000010010111000100000000","10100011001011111011000100101","00011101011101111101101100011","11100010000100011001010011101","01001100111001011000011011000","11111011101011001000101100001","00111100010100011101101100011","01111010101011110111001110001","11110000111110111011110110000","11100010001111101001101100001","00011001111001111101111100111","11101110110110011001101011001","00110001001001010011101010000","11010110111001001010111111010","00000000111000011100100011101","11111110101111111000101010001","10000010000110100010100010000","10111010010111101001111111001","10111010001010111100110011101","10111010111110010100010010011","10000010000001100010101001000","11111110110010111000101001001"];
const FONT='"PingFang HK",-apple-system,"Noto Sans TC","Microsoft JhengHei",sans-serif';
function drawQR(g,x,y,px){
  const n=QR_ROWS.length,q=4;
  g.fillStyle='#ffffff';g.fillRect(x,y,(n+2*q)*px,(n+2*q)*px);
  g.fillStyle='#000000';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(QR_ROWS[r].charAt(c)==='1')g.fillRect(x+(c+q)*px,y+(r+q)*px,px,px);
}
function createCanvas({names,totals,wins,theme,game,version,document:doc=root.document}){
  const W=1080,H=1920,canvas=doc.createElement('canvas');canvas.width=W;canvas.height=H;
  const g=canvas.getContext('2d');
  g.fillStyle=theme.bg;g.fillRect(0,0,W,H);g.strokeStyle=theme.acc;g.lineWidth=6;g.strokeRect(40,40,W-80,H-80);
  const fit=(txt,maxW,size,weight)=>{let z=size;g.font=(weight?weight+' ':'')+z+'px '+FONT;while(g.measureText(txt).width>maxW&&z>24){z-=2;g.font=(weight?weight+' ':'')+z+'px '+FONT;}};
  g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=theme.acc;g.font='bold 92px '+FONT;g.fillText('今晚雀局埋數',W/2,230);
  let date='';
  try{date=new Date().toLocaleDateString('zh-HK',{year:'numeric',month:'long',day:'numeric'});}catch(e){date=new Date().toISOString().slice(0,10);}
  g.fillStyle='#b9d6c4';fit(date+' · '+game,900,42,'');g.fillText(date+' · '+game,W/2,310);
  g.font='38px '+FONT;g.fillText('食糊 '+wins+' 次',W/2,372);
  const order=names.map((_,i)=>i).sort((a,b)=>totals[b]-totals[a]).slice(0,5),rowH=Math.min(180,Math.floor(840/order.length)),rowStep=rowH+20;
  const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();};
  let y=470;
  order.forEach((p,i)=>{
    g.fillStyle='rgba(255,255,255,0.09)';rr(90,y,900,rowH,28);g.fill();
    g.textAlign='left';g.fillStyle=theme.acc;g.font='bold '+Math.min(64,rowH*.36)+'px '+FONT;g.fillText(String(i+1),130,y+rowH*.63);
    g.fillStyle='#eef5ef';fit(String(names[p]),400,Math.min(60,rowH*.34),'bold');g.fillText(String(names[p]),215,y+rowH*.63);
    const value=totals[p];g.textAlign='right';g.fillStyle=value>=0?'#7ee08f':'#ff8b8b';g.font='bold '+Math.min(84,rowH*.46)+'px '+FONT;g.fillText((value>0?'+':'')+value,955,y+rowH*.66);
    y+=rowStep;
  });
  drawQR(g,110,1420,8);g.textAlign='left';g.fillStyle='#eef5ef';g.font='bold 46px '+FONT;g.fillText('掃描打開麻雀計番',470,1520);
  g.fillStyle='#9db';fit('lilikevin.github.io/mahjong',520,34,'');g.fillText('lilikevin.github.io/mahjong',470,1580);
  g.font='28px '+FONT;g.fillText(version,470,1640);
  return canvas;
}
root.MJShareCard={createCanvas};
if(typeof module!=='undefined'&&module.exports)module.exports=root.MJShareCard;
})(typeof globalThis!=='undefined'?globalThis:this);
