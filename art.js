/* Original canvas artwork for Embervale. All scenery is generated locally. */
const EmberArt = (() => {
  const T = 48, W = 38, H = 28;
  const terrain = document.createElement('canvas');
  terrain.width = W * T; terrain.height = H * T;
  const g = terrain.getContext('2d');
  const rand = (x,y) => { const n=Math.sin(x*127.1+y*311.7)*43758.5453; return n-Math.floor(n); };
  const road = (x,y) => Math.abs(y-13)<=1 || Math.abs(x-9)<=1&&y>=8&&y<=20;
  const pond = (x,y) => ((x-5)**2/15+(y-21)**2/9)<1;
  const mountain = (x,y) => x>27&&y<12&&rand(x,y)>.19;
  const ellipse=(c,x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
  const poly=(c,points,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fill()};
  function tile(x,y){
    const px=x*T,py=y*T,r=rand(x,y),d=rand(x+37,y+81);
    if(pond(x,y)){
      g.fillStyle=r>.5?'#286a7c':'#317489';g.fillRect(px,py,T+1,T+1);
      const glow=g.createLinearGradient(px,py,px+T,py+T);glow.addColorStop(0,'#72b8b634');glow.addColorStop(.6,'#ffffff00');glow.addColorStop(1,'#102e4830');g.fillStyle=glow;g.fillRect(px,py,T,T);
      for(let i=0;i<3;i++){let xx=px+6+rand(x*4+i,y)*35,yy=py+5+rand(x,y*7+i)*36;g.strokeStyle=i===0?'#b9e1ce88':'#a1d3d455';g.lineWidth=1.5;g.beginPath();g.ellipse(xx,yy,6+i*2,2,0,.1,Math.PI-.1);g.stroke()}
      if(d>.65){ellipse(g,px+33,py+32,7,3,'#79a75d');ellipse(g,px+31,py+31,2,1,'#b5cf83')}
    }else if(road(x,y)){
      g.fillStyle=r>.5?'#a98e68':'#ad946e';g.fillRect(px,py,T+1,T+1);
      for(let i=0;i<6;i++){const xx=px+rand(x*13+i,y)*T,yy=py+rand(x,y*17+i)*T;ellipse(g,xx,yy,2+rand(i,x)*3,1.5,i%2?'#c4aa7c88':'#735e4577')}
      if(!road(x,y-1))for(let i=0;i<5;i++)ellipse(g,px+i*11+rand(i,x)*4,py+rand(x+i,y)*8,5,2,'#648458aa');
      if(!road(x,y+1))for(let i=0;i<5;i++)ellipse(g,px+i*11+rand(i,y)*4,py+T-rand(x,y+i)*8,5,2,'#648458aa');
      if(d>.8)poly(g,[[px+13,py+30],[px+20,py+29],[px+23,py+33],[px+15,py+34]],'#d3b68966');
    }else{
      g.fillStyle=mountain(x,y)?(r>.5?'#566b62':'#607369'):(r>.6?'#4f7654':r>.27?'#547b58':'#587f5b');g.fillRect(px,py,T+1,T+1);
      for(let i=0;i<5;i++){const xx=px+rand(x*13+i,y)*T,yy=py+rand(x,y*17+i)*T;ellipse(g,xx,yy,4+rand(i,x)*6,2.5,mountain(x,y)?'#3d57524b':i%2?'#84a87046':'#315d4355')}
      if(mountain(x,y)){poly(g,[[px+10,py+37],[px+16,py+27],[px+28,py+27],[px+34,py+38]],'#87958a88');ellipse(g,px+20,py+30,7,2,'#aab5a277')}
      else{
        for(let i=0;i<4;i++){const xx=px+5+rand(x*23+i,y)*38,yy=py+5+rand(x,y*31+i)*38;g.strokeStyle=i%2?'#8fae7888':'#284e3c88';g.lineWidth=1;g.beginPath();g.moveTo(xx,yy+3);g.lineTo(xx-2,yy-2);g.moveTo(xx,yy+2);g.lineTo(xx+2,yy-3);g.stroke()}
        if(d>.7){const xx=px+8+r*28,yy=py+11+d*25;ellipse(g,xx,yy,3,3,'#e6c676');ellipse(g,xx+4,yy+2,2,2,'#f4e5a5');ellipse(g,xx-3,yy-2,2,2,'#d7978a')}
      }
    }
    // Soft sun flecks reduce the tiled look without changing walkable cells.
    if(r>.93&&!pond(x,y))ellipse(g,px+31,py+8,8,3,'#eee2ac13');
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)tile(x,y);
  // Irregular shore outline and reeds.
  for(let y=16;y<27;y++)for(let x=0;x<12;x++)if(pond(x,y)){for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!pond(x+dx,y+dy)){const px=x*T+24,py=y*T+24;ellipse(g,px+dx*19,py+dy*19,dx?3:17,dy?3:17,'#b8bd8a66')}}
  function ground(c,cam,w,h,now){
    c.drawImage(terrain,cam.x,cam.y,w,h,0,0,w,h);
    // Live water glints, shore ripples, and drifting fireflies.
    for(let y=17;y<26;y++)for(let x=1;x<10;x++)if(pond(x,y)){
      const sx=x*T-cam.x,sy=y*T-cam.y;
      if(sx<-T||sx>w||sy<-T||sy>h)continue;
      const phase=(now/1400+rand(x,y)*7)%1;
      c.strokeStyle=`rgba(190,238,224,${(1-phase)*.32})`;c.lineWidth=1.2;
      c.beginPath();c.ellipse(sx+24,sy+24,4+phase*18,1.5+phase*4,0,.1,2.8);c.stroke();
      const shimmer=Math.sin(now/480+x*4+y*6)*.5+.5;
      ellipse(c,sx+11+shimmer*18,sy+11,2.5,1,`rgba(223,250,223,${.12+shimmer*.23})`);
    }
    for(let i=0;i<13;i++){
      const wx=rand(i,17)*W*T,wy=rand(i,23)*H*T;
      const sx=wx-cam.x+Math.sin(now/1800+i)*8,sy=wy-cam.y+Math.cos(now/2100+i)*9;
      if(sx<0||sx>w||sy<0||sy>h||pond(Math.floor(wx/T),Math.floor(wy/T)))continue;
      const a=.14+(Math.sin(now/600+i*7)+1)*.14;
      ellipse(c,sx,sy,1.6,1.6,`rgba(245,226,153,${a})`);
    }
    const v=c.createRadialGradient(w*.5,h*.46,Math.min(w,h)*.15,w*.5,h*.46,Math.max(w,h)*.72);v.addColorStop(0,'#071d1700');v.addColorStop(1,'#071b204c');c.fillStyle=v;c.fillRect(0,0,w,h)}
  function tree(c,x,y,seed,now){
    const sway=Math.sin(now/1700+seed)*1.3;
    ellipse(c,x+25,y+43,23,7,'#162b25aa');
    poly(c,[[x+20,y+25],[x+28,y+23],[x+30,y+42],[x+19,y+42]],'#684b32');
    poly(c,[[x+26,y+26],[x+30,y+24],[x+30,y+42],[x+25,y+42]],'#9a6942');
    const crowns=[[23,12,15],[10,20,12],[37,19,12],[22,26,15],[33,8,11]];
    for(let i=0;i<crowns.length;i++){const [ox,oy,r]=crowns[i],cx=x+ox+sway,cy=y+oy;ellipse(c,cx+2,cy+4,r+1,r*.84,'#204d39');const grad=c.createRadialGradient(cx-5,cy-7,2,cx,cy,r+3);grad.addColorStop(0,i%2?'#80ad68':'#71a55f');grad.addColorStop(.55,i%2?'#4e8755':'#4a8150');grad.addColorStop(1,'#285c43');ellipse(c,cx,cy,r,r*.84,grad);ellipse(c,cx-r*.3,cy-r*.28,r*.27,r*.13,'#a8c78055')}
    for(let i=0;i<7;i++){let xx=x+8+rand(seed*11+i,1)*33,yy=y+6+rand(seed,13+i)*23;ellipse(c,xx+sway,yy,1.5,1,'#c3d78c88')}
  }
  function stump(c,x,y){
    ellipse(c,x+24,y+42,17,5,'#172d2399');
    poly(c,[[x+16,y+37],[x+18,y+28],[x+31,y+28],[x+33,y+38]],'#694731');
    ellipse(c,x+24.5,y+28,7.5,3.5,'#b88a59');
    ellipse(c,x+24.5,y+28,4.5,2,'#d9b77c');
    c.strokeStyle='#855e3f';c.lineWidth=1;c.beginPath();c.ellipse(x+24.5,y+28,6,2.8,0,0,Math.PI*2);c.stroke();
    ellipse(c,x+12,y+38,4,2,'#55794c');ellipse(c,x+37,y+39,4,2,'#55794c');
  }
  function rock(c,x,y){
    ellipse(c,x+24,y+42,22,6,'#1c302b99');
    poly(c,[[x+3,y+35],[x+10,y+17],[x+25,y+10],[x+40,y+21],[x+44,y+35],[x+36,y+41],[x+9,y+40]],'#455c5e');
    poly(c,[[x+3,y+35],[x+10,y+17],[x+25,y+10],[x+23,y+30],[x+13,y+40]],'#a0b2aa');
    poly(c,[[x+25,y+10],[x+40,y+21],[x+44,y+35],[x+23,y+30]],'#718681');
    poly(c,[[x+23,y+30],[x+44,y+35],[x+36,y+41],[x+13,y+40]],'#526b67');
    poly(c,[[x+10,y+17],[x+25,y+10],[x+20,y+17]],'#d2d8be');
    ellipse(c,x+31,y+28,5,2,'#d2af71');ellipse(c,x+35,y+33,3,1.5,'#f0cb84');
  }
  function depletedRock(c,x,y,now){
    ellipse(c,x+24,y+41,22,5,'#1c302b77');
    poly(c,[[x+6,y+38],[x+11,y+29],[x+21,y+32],[x+24,y+39]],'#667a74');
    poly(c,[[x+22,y+40],[x+28,y+30],[x+39,y+32],[x+43,y+39]],'#84938b');
    poly(c,[[x+17,y+38],[x+21,y+34],[x+28,y+36],[x+31,y+41]],'#a3afa0');
    for(let i=0;i<3;i++){const xx=x+11+i*12,yy=y+29+(i%2)*4;ellipse(c,xx,yy,2,1,'#c2ac78')}
    const glow=.3+Math.sin(now/460+x)*.15;
    ellipse(c,x+25,y+29,3,2,`rgba(234,206,143,${glow})`);
  }
  function house(c,x,y){
    ellipse(c,x+50,y+100,66,13,'#24392788');
    c.fillStyle='#4b3a2b';c.fillRect(x+3,y+20,91,78);
    c.fillStyle='#91704f';c.fillRect(x+8,y+25,81,72);
    for(let i=0;i<5;i++){c.strokeStyle='#674c36aa';c.lineWidth=2;c.beginPath();c.moveTo(x+8,y+35+i*13);c.lineTo(x+90,y+35+i*13);c.stroke()}
    poly(c,[[x-11,y+27],[x+47,y-27],[x+106,y+27]],'#4d302f');
    poly(c,[[x-6,y+22],[x+47,y-22],[x+101,y+22]],'#925543');
    for(let i=0;i<5;i++){c.strokeStyle='#b7735455';c.lineWidth=2;c.beginPath();c.moveTo(x+3+i*17,y+13-i*6);c.lineTo(x+21+i*17,y+17-i*6);c.stroke()}
    c.fillStyle='#332a29';c.fillRect(x+36,y+63,23,34);c.fillStyle='#c5a36a';c.fillRect(x+38,y+64,19,33);c.fillStyle='#8a5c3d';c.fillRect(x+40,y+67,15,30);ellipse(c,x+52,y+83,2,2,'#e4d49d');
    for(const wx of [15,72]){c.fillStyle='#4b352e';c.fillRect(x+wx-2,y+42,18,20);c.fillStyle=`rgba(255,218,126,${.76+Math.sin(Date.now()/440+wx)*.12})`;c.fillRect(x+wx,y+44,14,15);c.strokeStyle='#71543c';c.lineWidth=2;c.strokeRect(x+wx,y+44,14,15);c.beginPath();c.moveTo(x+wx+7,y+44);c.lineTo(x+wx+7,y+59);c.stroke()}
    c.fillStyle='#332f26';c.fillRect(x+4,y+91,88,7);c.fillStyle='#e3c183';c.fillRect(x+2,y+91,91,3);
    c.font='bold 8px Georgia';c.textAlign='center';const signLabel='TRADING POST',signW=Math.min(88,c.measureText(signLabel).width+12);c.fillStyle='#31473b';c.fillRect(x+47-signW/2,y+105,signW,17);c.strokeStyle='#c0a76e';c.lineWidth=1;c.strokeRect(x+47-signW/2+0.5,y+105.5,signW-1,17);c.fillStyle='#f2ddb0';c.fillText(signLabel,x+47,y+117);c.textAlign='start';
  }
  function handTool(c,kind,weapon='training'){
    c.lineCap='round';
    if(kind==='tree'){
      c.strokeStyle='#9a7349';c.lineWidth=3;c.beginPath();c.moveTo(0,1);c.lineTo(0,-17);c.stroke();
      poly(c,[[-2,-18],[7,-22],[10,-17],[2,-13]],'#aebfc0');
      c.strokeStyle='#edf2de';c.lineWidth=1;c.beginPath();c.moveTo(7,-22);c.lineTo(10,-17);c.stroke();
    }else if(kind==='rock'){
      c.strokeStyle='#a27b4f';c.lineWidth=3;c.beginPath();c.moveTo(0,2);c.lineTo(0,-18);c.stroke();
      c.strokeStyle='#c3d1cb';c.lineWidth=4;c.beginPath();c.moveTo(-11,-18);c.quadraticCurveTo(0,-23,11,-17);c.stroke();
      c.strokeStyle='#e8eee2';c.lineWidth=1;c.beginPath();c.moveTo(-11,-18);c.lineTo(-7,-20);c.stroke();
    }else if(kind==='fish'){
      c.strokeStyle='#b78e60';c.lineWidth=2;c.beginPath();c.moveTo(0,3);c.lineTo(2,-27);c.stroke();
      c.strokeStyle='#dce9d8';c.lineWidth=1;c.beginPath();c.moveTo(2,-27);c.quadraticCurveTo(13,-24,14,-10);c.stroke();
      ellipse(c,14,-9,2,2,'#e6d47a');
    }else if(kind==='magic'){
      c.strokeStyle='#7b5b3a';c.lineWidth=3;c.beginPath();c.moveTo(0,4);c.lineTo(0,-19);c.stroke();
      const glow=c.createRadialGradient(0,-23,1,0,-23,8);glow.addColorStop(0,'#fff8dc');glow.addColorStop(.45,'#9de6ff');glow.addColorStop(1,'#9de6ff00');
      ellipse(c,0,-23,8,8,glow);ellipse(c,0,-23,3,3,'#e9fbff');
    }else{
      const blade=weapon==='iron'?'#dce9e9':weapon==='bronze'?'#ca9570':'#c1a276';
      c.strokeStyle='#795337';c.lineWidth=3;c.beginPath();c.moveTo(0,4);c.lineTo(0,-5);c.stroke();
      c.strokeStyle='#d8bb80';c.lineWidth=3;c.beginPath();c.moveTo(-5,-5);c.lineTo(5,-5);c.stroke();
      poly(c,[[-3,-6],[-3,-25],[0,-29],[3,-25],[3,-6]],blade);
      c.strokeStyle='#ffffff88';c.lineWidth=1;c.beginPath();c.moveTo(-1,-9);c.lineTo(-1,-25);c.stroke();
    }
  }
  function person(c,x,y,trader,now,pose={}){
    const walking=pose.moving&&!trader;
    const bob=trader?Math.sin(now/850)*.35:walking?Math.abs(Math.sin(now/95))*2:Math.sin(now/520)*.65;
    const step=walking?Math.sin(now/95)*3:0;
    ellipse(c,x+24,y+42,15,5,'#10251e99');
    c.fillStyle='#493929';c.fillRect(x+16+step,y+32+bob,7,10);c.fillRect(x+27-step,y+32+bob,7,10);
    c.fillStyle=trader?'#704a39':pose.remote?'#603d73':'#214e62';c.fillRect(x+13,y+19+bob,23,17);
    poly(c,[[x+16,y+20+bob],[x+31,y+20+bob],[x+35,y+34+bob],[x+14,y+34+bob]],trader?'#b08a56':pose.remote?'#9c72ad':'#41829a');
    c.fillStyle='#d4a778';c.fillRect(x+9-step*.5,y+23+bob,5,12);c.fillRect(x+36+step*.5,y+23+bob,5,12);
    ellipse(c,x+24,y+14+bob,10,10,'#e5b987');
    if(trader){poly(c,[[x+11,y+11],[x+38,y+11],[x+33,y+1],[x+17,y+1]],'#44382f');c.fillStyle='#dbb869';c.fillRect(x+16,y+8,18,2)}
    else{ellipse(c,x+24,y+8+bob,10,5,'#543a2c');poly(c,[[x+14,y+8+bob],[x+17,y+2+bob],[x+28,y+3+bob],[x+34,y+10+bob]],'#533a2c')}
    c.fillStyle='#2a2b27';c.fillRect(x+20,y+15+bob,2,2);c.fillRect(x+28,y+15+bob,2,2);
    c.fillStyle='#6e513c';c.fillRect(x+23,y+21+bob,4,1);
    if(!trader){
      const active=pose.action&&['tree','rock','fish','combat','magic'].includes(pose.action.kind)&&now-pose.action.at>=0&&now-pose.action.at<450;
      const kind=active?pose.action.kind:'combat';
      const p=active?(now-pose.action.at)/450:0;
      c.save();c.translate(x+37,y+27+bob);
      c.rotate(active?(kind==='fish'?-.4+p*.9:-1.1+p*2.2):.5);
      c.scale(active?1:.68,active?1:.68);
      handTool(c,kind,pose.weapon);c.restore();
    }
    if(!trader){c.strokeStyle='#f5d99a';c.lineWidth=1.5;c.beginPath();c.arc(x+24,y+24+bob,14,.1,3);c.stroke();c.fillStyle='#e9c879';c.beginPath();c.moveTo(x+24,y-13);c.lineTo(x+29,y-5);c.lineTo(x+24,y-8);c.lineTo(x+19,y-5);c.closePath();c.fill()}
    else{c.fillStyle='#f5dd9a';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText('TRADE',x+24,y-6);c.textAlign='start'}
  }
  function hpBar(c,x,y,e){
    if(e.hp>=e.max)return;
    c.fillStyle='#402c2a';c.fillRect(x+7,y+4,34,4);
    c.fillStyle='#e58878';c.fillRect(x+7,y+4,34*Math.max(0,e.hp)/e.max,4);
  }
  function slime(c,x,y,e,now){const bob=Math.sin(now/240+Number(String(e.id).split(':').pop()))*2;
    ellipse(c,x+24,y+41,19,5,'#173d3788');
    const grad=c.createLinearGradient(x,y+10,x,y+39);grad.addColorStop(0,'#b9eed1');grad.addColorStop(.35,'#6bc5a9');grad.addColorStop(1,'#348e87');
    c.fillStyle=grad;c.beginPath();c.moveTo(x+7,y+33);c.bezierCurveTo(x+3,y+20+bob,x+13,y+11+bob,x+24,y+11+bob);c.bezierCurveTo(x+35,y+11+bob,x+45,y+20+bob,x+41,y+33);c.quadraticCurveTo(x+24,y+45,x+7,y+33);c.fill();
    ellipse(c,x+16,y+20+bob,6,3,'#d5fff4a0');ellipse(c,x+32,y+31+bob,3,2,'#b5e9c888');
    c.fillStyle='#244c4a';c.fillRect(x+17,y+27+bob,3,4);c.fillRect(x+29,y+27+bob,3,4);
    hpBar(c,x,y,e);
  }
  function bat(c,x,y,e,now){const flap=Math.sin(now/150+Number(String(e.id).split(':').pop()))*7;
    ellipse(c,x+24,y+42,13,4,'#17202b88');
    poly(c,[[x+24,y+22],[x+14,y+14+flap],[x+3,y+20+flap],[x+9,y+30],[x+19,y+29]],'#4c3a63');
    poly(c,[[x+24,y+22],[x+34,y+14+flap],[x+45,y+20+flap],[x+39,y+30],[x+29,y+29]],'#4c3a63');
    poly(c,[[x+24,y+22],[x+15,y+18+flap],[x+9,y+24],[x+18,y+28]],'#6f538b');
    poly(c,[[x+24,y+22],[x+33,y+18+flap],[x+39,y+24],[x+30,y+28]],'#6f538b');
    ellipse(c,x+24,y+25,8,9,'#3e3052');
    poly(c,[[x+18,y+18],[x+20,y+11],[x+23,y+18]],'#3e3052');
    poly(c,[[x+30,y+18],[x+28,y+11],[x+25,y+18]],'#3e3052');
    ellipse(c,x+19,y+20,1.8,1.8,'#ff9b6d');ellipse(c,x+29,y+20,1.8,1.8,'#ff9b6d');
    poly(c,[[x+21,y+29],[x+23,y+33],[x+25,y+29]],'#f2e9d2');poly(c,[[x+26,y+29],[x+28,y+33],[x+30,y+29]],'#f2e9d2');
    hpBar(c,x,y,e);
  }
  function goblin(c,x,y,e,now){const bob=Math.sin(now/300+Number(String(e.id).split(':').pop()))*1.2;
    ellipse(c,x+24,y+42,16,5,'#1e312488');
    c.fillStyle='#5a3e2d';c.fillRect(x+16,y+32+bob,6,9);c.fillRect(x+27,y+32+bob,6,9);
    poly(c,[[x+14,y+20+bob],[x+34,y+20+bob],[x+36,y+34+bob],[x+13,y+34+bob]],'#7c4f38');
    c.strokeStyle='#a67c50';c.lineWidth=2;c.beginPath();c.moveTo(x+14,y+27+bob);c.lineTo(x+35,y+27+bob);c.stroke();
    poly(c,[[x+14,y+19+bob],[x+4,y+14+bob],[x+12,y+26+bob]],'#79a858');
    poly(c,[[x+34,y+19+bob],[x+44,y+14+bob],[x+36,y+26+bob]],'#79a858');
    ellipse(c,x+24,y+17+bob,11,10,'#89b965');
    ellipse(c,x+24,y+21+bob,7,4,'#9bc979');
    ellipse(c,x+20,y+16+bob,2.2,2,'#f4d97a');ellipse(c,x+28,y+16+bob,2.2,2,'#f4d97a');
    c.fillStyle='#243421';c.fillRect(x+19.5,y+16+bob,1.4,2);c.fillRect(x+27.5,y+16+bob,1.4,2);
    poly(c,[[x+20,y+24+bob],[x+22,y+21+bob],[x+24,y+24+bob],[x+26,y+21+bob],[x+28,y+24+bob]],'#f1ead2');
    c.strokeStyle='#6d4c31';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(x+38,y+33+bob);c.lineTo(x+42,y+14+bob);c.stroke();
    ellipse(c,x+42,y+13+bob,5,4,'#7b6a5a');
    hpBar(c,x,y,e);
  }
  function skeleton(c,x,y,e,now){const bob=Math.sin(now/420+Number(String(e.id).split(':').pop()))*1;
    ellipse(c,x+24,y+42,15,5,'#1a2b2688');
    c.strokeStyle='#d9d5c2';c.lineWidth=3.5;c.lineCap='round';
    c.beginPath();c.moveTo(x+19,y+31+bob);c.lineTo(x+18,y+41);c.moveTo(x+29,y+31+bob);c.lineTo(x+30,y+41);c.stroke();
    c.lineWidth=2.5;c.beginPath();c.moveTo(x+24,y+18+bob);c.lineTo(x+24,y+31+bob);
    for(let i=0;i<3;i++){const ry=y+21+bob+i*4;c.beginPath();c.moveTo(x+16,ry);c.quadraticCurveTo(x+24,ry+3,x+32,ry);c.stroke()}
    c.strokeStyle='#cbc7b4';c.lineWidth=3;c.beginPath();c.moveTo(x+15,y+21+bob);c.lineTo(x+33,y+21+bob);c.stroke();
    ellipse(c,x+24,y+13+bob,9,9,'#e6e2d0');
    c.fillStyle='#252a29';c.beginPath();c.arc(x+20,y+12+bob,2.6,0,7);c.arc(x+28,y+12+bob,2.6,0,7);c.fill();
    ellipse(c,x+20,y+12+bob,1,1,'#8ce3d4');ellipse(c,x+28,y+12+bob,1,1,'#8ce3d4');
    poly(c,[[x+24,y+16+bob],[x+22,y+20+bob],[x+26,y+20+bob]],'#252a29');
    c.fillStyle='#252a29';for(let i=0;i<3;i++)c.fillRect(x+21+i*2.5,y+20+bob,1,2);
    poly(c,[[x+11,y+11],[x+38,y+11],[x+33,y+1],[x+17,y+1]],'#5c4c42');
    c.strokeStyle='#9fa9a4';c.lineWidth=2;c.beginPath();c.moveTo(x+36,y+34+bob);c.lineTo(x+42,y+12+bob);c.stroke();
    c.strokeStyle='#d8bb80';c.lineWidth=2;c.beginPath();c.moveTo(x+33,y+24+bob);c.lineTo(x+41,y+24+bob);c.stroke();
    hpBar(c,x,y,e);
  }
  function monster(c,x,y,e,now){
    if(e.type==='bat')bat(c,x,y,e,now);
    else if(e.type==='goblin')goblin(c,x,y,e,now);
    else if(e.type==='skeleton')skeleton(c,x,y,e,now);
    else slime(c,x,y,e,now);
  }
  function fish(c,x,y,now){const bob=Math.sin(now/450+x)*2;ellipse(c,x+24,y+39,8,3,'#245c6b99');c.strokeStyle='#517a53';c.lineWidth=2;c.beginPath();c.moveTo(x+24,y+39);c.lineTo(x+23,y+17);c.stroke();ellipse(c,x+23,y+16+bob,4,3,'#d7bf76');ellipse(c,x+27,y+22+bob,3,2,'#b2cf89');c.strokeStyle='#a9ded1aa';c.beginPath();c.arc(x+25,y+30,10+Math.sin(now/450)*3,.2,2.2);c.stroke();}
  function dog(c,x,y,coat,now){
    const pal={
      white:{body:'#f2eee2',shade:'#d8d1bf',ear:'#e5dcc8',face:'#fbf8ef',nose:'#332b2a'},
      lightBlack:{body:'#5a6067',shade:'#3d4248',ear:'#41464c',face:'#7b8188',nose:'#1d2024'},
      black:{body:'#262b31',shade:'#161a1f',ear:'#1c2025',face:'#3a4148',nose:'#111417'}
    }[coat];
    const wag=Math.sin(now/260+(coat==='white'?0:coat==='lightBlack'?2:4))*4;
    ellipse(c,x+23,y+42,15,4,'#162b2566');
    c.strokeStyle=pal.body;c.lineWidth=5;c.lineCap='round';
    c.beginPath();c.moveTo(x+34,y+31);c.quadraticCurveTo(x+42+wag,y+24,x+40+wag,y+15);c.stroke();
    ellipse(c,x+23,y+31,13,10,pal.shade);
    for(let i=0;i<6;i++){const a=i*Math.PI/3;ellipse(c,x+23+Math.cos(a)*10,y+31+Math.sin(a)*7,6,6,pal.body)}
    ellipse(c,x+23,y+31,11,8,pal.body);
    ellipse(c,x+16,y+40,4,3,pal.face);ellipse(c,x+30,y+40,4,3,pal.face);
    ellipse(c,x+12,y+20,5,8,pal.ear);ellipse(c,x+36,y+20,5,8,pal.ear);
    ellipse(c,x+24,y+19,12,10,pal.shade);
    for(let i=0;i<7;i++){const a=-Math.PI+i*Math.PI/6;ellipse(c,x+24+Math.cos(a)*10,y+18+Math.sin(a)*7,5,5,pal.body)}
    ellipse(c,x+24,y+18,11,9,pal.body);ellipse(c,x+24,y+9,6,4,pal.body);
    ellipse(c,x+24,y+22,6,4,pal.face);ellipse(c,x+24,y+21,2.2,1.8,pal.nose);
    c.fillStyle='#1b1d1c';c.beginPath();c.arc(x+19,y+17,1.8,0,7);c.arc(x+29,y+17,1.8,0,7);c.fill();
    c.fillStyle='#ffffff';c.beginPath();c.arc(x+19.5,y+16.4,.6,0,7);c.arc(x+29.5,y+16.4,.6,0,7);c.fill();
    c.strokeStyle='#c8695b';c.lineWidth=2.5;c.beginPath();c.arc(x+24,y+28,8,.25,Math.PI-.25);c.stroke();
    ellipse(c,x+24,y+34,1.6,1.6,'#e7bd6c');
  }
  return {ground,tree,stump,rock,depletedRock,house,person,slime,bat,goblin,skeleton,monster,fish,dog};
})();
