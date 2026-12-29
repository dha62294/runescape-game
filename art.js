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
  const ARMOR_LOOKS = {
    cloth:   {tunic:'#2c738b', tunicLight:'#4695ad', shade:'#1b4d60', trim:'#e6c47d', sleeve:'#286780', pants:'#3f3a32', boot:'#4d3727', bootLight:'#6b4c35', metal:false},
    leather: {tunic:'#8a5a35', tunicLight:'#b07a48', shade:'#5d3a22', trim:'#e0b97c', sleeve:'#79502f', pants:'#403a33', boot:'#4b3223', bootLight:'#6a4932', metal:false},
    iron:    {tunic:'#9fb0b5', tunicLight:'#d7e2e3', shade:'#5f7078', trim:'#e0bc6e', sleeve:'#75868d', pants:'#363e45', boot:'#4a555c', bootLight:'#849297', metal:true},
    steel:   {tunic:'#b9c9d8', tunicLight:'#eef5fb', shade:'#53687d', trim:'#d8bd76', sleeve:'#7d91a6', pants:'#333f4f', boot:'#46566a', bootLight:'#95a9bd', metal:true},
    antidragon:{tunic:'#8a2f29', tunicLight:'#c9583f', shade:'#42191f', trim:'#edbd68', sleeve:'#5d2428', pants:'#2c2328', boot:'#3e2c2b', bootLight:'#866249', metal:true}
  };
  function shadeColor(hex, amount) {
    const clean=String(hex||'#6a4229').replace('#','');
    const n=parseInt(clean.length===3?clean.split('').map(ch=>ch+ch).join(''):clean,16);
    const clamp=v=>Math.max(0,Math.min(255,v));
    return `rgb(${clamp((n>>16)+amount)},${clamp(((n>>8)&255)+amount)},${clamp((n&255)+amount)})`;
  }
  function person(c,x,y,trader,now,pose={}){
    const walking=pose.moving&&!trader;
    const bob=trader?Math.sin(now/850)*.35:walking?Math.abs(Math.sin(now/95))*2:Math.sin(now/520)*.65;
    const step=walking?Math.sin(now/95)*2.6:0;
    const skin='#e9bb8d', skinShade='#c89165', skinLight='#f8d5ac';
    const hairKey=pose.hairColor||'#6a4229';
    const hair=/^#[0-9a-f]{3,6}$/i.test(hairKey)?hairKey:'#6a4229';
    const hairDark=shadeColor(hair,-42), hairLight=shadeColor(hair,38);
    const hairStyle=pose.hairStyle||'short';
    const look=trader
      ? {tunic:'#8a5f42', tunicLight:'#a67a56', shade:'#60402d', trim:'#e8c987', sleeve:'#7d543a', pants:'#3c332b', boot:'#433026', bootLight:'#614737', metal:false}
      : (ARMOR_LOOKS[pose.armor]||ARMOR_LOOKS.cloth);
    const armor=trader?'cloth':(ARMOR_LOOKS[pose.armor]?pose.armor:'cloth');
    const active=!trader&&pose.action&&['tree','rock','fish','combat','magic'].includes(pose.action.kind)&&now-pose.action.at>=0&&now-pose.action.at<450;
    const kind=active?pose.action.kind:'combat';
    const actionP=active?(now-pose.action.at)/450:0;

    // Soft ground shadow.
    ellipse(c,x+24,y+42,15,5,'#0d211b99');

    // Hair behind the body.
    if(!trader){
      if(hairStyle==='long'){
        c.fillStyle=hairDark;
        c.beginPath();c.ellipse(x+24,y+20+bob,12.5,15,0,0,Math.PI*2);c.fill();
        c.beginPath();c.ellipse(x+24,y+30+bob,11,7,0,0,Math.PI*2);c.fill();
        ellipse(c,x+15,y+24+bob,3.5,9,hairDark);ellipse(c,x+33,y+24+bob,3.5,9,hairDark);
      }else if(hairStyle==='ponytail'){
        c.fillStyle=hairDark;
        c.beginPath();c.moveTo(x+33,y+8+bob);c.quadraticCurveTo(x+44,y+12+bob,x+40,y+28+bob);c.quadraticCurveTo(x+37,y+23+bob,x+35,y+16+bob);c.closePath();c.fill();
        ellipse(c,x+40,y+30+bob,3.6,4.5,hairDark);
      }else if(hairStyle==='bun'){
        ellipse(c,x+24,y+2.5+bob,6.2,5.2,hairDark);
        ellipse(c,x+24,y+2+bob,4.6,3.8,hair);
      }
    }

    // Legs and boots.
    const legBob=trader?0:bob*.25;
    c.fillStyle=look.pants;
    c.beginPath();c.ellipse(x+19+step,y+35-legBob,4.2,7.2,0,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(x+29-step,y+35-legBob,4.2,7.2,0,0,Math.PI*2);c.fill();
    c.fillStyle=look.boot;
    c.beginPath();c.ellipse(x+18.5+step,y+40,5.2,3.4,0,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(x+29.5-step,y+40,5.2,3.4,0,0,Math.PI*2);c.fill();
    c.fillStyle=look.bootLight;
    c.fillRect(x+15+step,y+37.5,7,1.5);c.fillRect(x+26-step,y+37.5,7,1.5);
    if(look.metal){ellipse(c,x+16.5+step,y+39,2,1.1,'#d6e2e4aa');ellipse(c,x+27.5-step,y+39,2,1.1,'#d6e2e4aa')}

    // Torso.
    c.fillStyle=look.shade;
    c.beginPath();c.moveTo(x+14,y+20+bob);c.quadraticCurveTo(x+24,y+16+bob,x+34,y+20+bob);c.lineTo(x+35.5,y+33+bob);c.quadraticCurveTo(x+24,y+37+bob,x+12.5,y+33+bob);c.closePath();c.fill();
    c.fillStyle=look.tunic;
    c.beginPath();c.moveTo(x+15.5,y+20+bob);c.quadraticCurveTo(x+24,y+17.5+bob,x+32.5,y+20+bob);c.lineTo(x+33.5,y+32+bob);c.quadraticCurveTo(x+24,y+35.5+bob,x+14.5,y+32+bob);c.closePath();c.fill();

    // Armor details.
    if(!trader&&armor==='leather'){
      poly(c,[[x+16,y+21+bob],[x+24,y+23+bob],[x+31.5,y+21+bob],[x+32,y+30+bob],[x+16,y+30+bob]],'#a06a3f');
      poly(c,[[x+24,y+23+bob],[x+31.5,y+21+bob],[x+32,y+30+bob],[x+24,y+30+bob]],'#8c5a36');
      c.strokeStyle='#5a3820';c.lineWidth=2.2;c.beginPath();c.moveTo(x+17,y+21+bob);c.lineTo(x+31,y+29+bob);c.stroke();
      c.strokeStyle='#e2bf85aa';c.lineWidth=1;c.setLineDash([2,2]);c.beginPath();c.moveTo(x+18,y+23+bob);c.lineTo(x+18,y+29+bob);c.moveTo(x+30,y+23+bob);c.lineTo(x+30,y+29+bob);c.stroke();c.setLineDash([]);
      ellipse(c,x+27,y+24+bob,1.8,1.8,'#e8c987');
    }else if(!trader&&armor==='iron'){
      const plate=c.createLinearGradient(x+14,y+19+bob,x+34,y+33+bob);
      plate.addColorStop(0,'#eef5f6');plate.addColorStop(.45,'#b6c6ca');plate.addColorStop(1,'#768990');
      c.fillStyle=plate;
      c.beginPath();c.moveTo(x+15.5,y+20+bob);c.quadraticCurveTo(x+24,y+18+bob,x+32.5,y+20+bob);c.lineTo(x+33.5,y+31+bob);c.quadraticCurveTo(x+24,y+34+bob,x+14.5,y+31+bob);c.closePath();c.fill();
      c.strokeStyle='#ffffff88';c.lineWidth=1.3;c.beginPath();c.moveTo(x+24,y+21+bob);c.lineTo(x+24,y+32+bob);c.stroke();
      c.strokeStyle=look.trim;c.lineWidth=1.8;c.beginPath();c.moveTo(x+15,y+30+bob);c.quadraticCurveTo(x+24,y+33.5+bob,x+33,y+30+bob);c.stroke();
      for(const rx of [18,30])ellipse(c,rx,y+23+bob,1.1,1.1,'#f3faf9');
      poly(c,[[x+14.5,y+32+bob],[x+21,y+33.5+bob],[x+20,y+37+bob],[x+13,y+35+bob]],'#7e9199');
      poly(c,[[x+33.5,y+32+bob],[x+27,y+33.5+bob],[x+28,y+37+bob],[x+35,y+35+bob]],'#7e9199');
      c.strokeStyle='#d5e2e4';c.lineWidth=1;c.beginPath();c.moveTo(x+14,y+34+bob);c.lineTo(x+20,y+35.5+bob);c.moveTo(x+34,y+34+bob);c.lineTo(x+28,y+35.5+bob);c.stroke();
    }else if(!trader&&armor==='steel'){
      const plate=c.createLinearGradient(x+14,y+19+bob,x+34,y+33+bob);
      plate.addColorStop(0,'#f8fcff');plate.addColorStop(.4,'#c3d4e2');plate.addColorStop(1,'#62788d');
      c.fillStyle=plate;
      c.beginPath();c.moveTo(x+15.5,y+20+bob);c.quadraticCurveTo(x+24,y+18+bob,x+32.5,y+20+bob);c.lineTo(x+33.5,y+31+bob);c.quadraticCurveTo(x+24,y+34+bob,x+14.5,y+31+bob);c.closePath();c.fill();
      c.strokeStyle='#eef6fbcc';c.lineWidth=1.1;c.beginPath();c.moveTo(x+18,y+22+bob);c.quadraticCurveTo(x+24,y+24+bob,x+30,y+22+bob);c.moveTo(x+16.5,y+27+bob);c.quadraticCurveTo(x+24,y+29+bob,x+31.5,y+27+bob);c.stroke();
      c.strokeStyle='#d6b96e';c.lineWidth=1.8;c.beginPath();c.moveTo(x+15,y+30+bob);c.quadraticCurveTo(x+24,y+33.5+bob,x+33,y+30+bob);c.stroke();
      poly(c,[[x+22.5,y+20.5+bob],[x+25.5,y+20.5+bob],[x+26.5,y+26+bob],[x+24,y+27.5+bob],[x+21.5,y+26+bob]],'#4f7fb5');
      ellipse(c,x+24,y+23.8+bob,1.4,1.7,'#a9d6ff');
      for(const rx of [18,30])ellipse(c,rx,y+23+bob,1.1,1.1,'#ffffff');
      poly(c,[[x+14.5,y+32+bob],[x+21,y+33.5+bob],[x+20,y+37+bob],[x+13,y+35+bob]],'#72889b');
      poly(c,[[x+33.5,y+32+bob],[x+27,y+33.5+bob],[x+28,y+37+bob],[x+35,y+35+bob]],'#72889b');
      c.strokeStyle='#c9dbe8';c.lineWidth=1;c.beginPath();c.moveTo(x+14,y+34+bob);c.lineTo(x+20,y+35.5+bob);c.moveTo(x+34,y+34+bob);c.lineTo(x+28,y+35.5+bob);c.stroke();
    }else if(!trader&&armor==='antidragon'){
      const plate=c.createLinearGradient(x+14,y+19+bob,x+34,y+33+bob);
      plate.addColorStop(0,'#c9583f');plate.addColorStop(.46,'#8a2f29');plate.addColorStop(1,'#44191f');
      c.fillStyle=plate;
      c.beginPath();c.moveTo(x+15.5,y+20+bob);c.quadraticCurveTo(x+24,y+18+bob,x+32.5,y+20+bob);c.lineTo(x+33.5,y+31+bob);c.quadraticCurveTo(x+24,y+34+bob,x+14.5,y+31+bob);c.closePath();c.fill();
      c.strokeStyle='#e7a85bcc';c.lineWidth=1.2;
      for(const [dy,hh] of [[22,4.4],[26,5.6],[29.5,6.2]]){c.beginPath();c.moveTo(x+24-hh,y+dy+bob);c.quadraticCurveTo(x+24,y+dy+2.2+bob,x+24+hh,y+dy+bob);c.stroke()}
      c.strokeStyle='#f0c36e';c.lineWidth=1.7;c.beginPath();c.moveTo(x+15,y+20.5+bob);c.quadraticCurveTo(x+24,y+18+bob,x+33,y+20.5+bob);c.stroke();
      poly(c,[[x+14.5,y+31+bob],[x+21,y+33+bob],[x+20,y+37+bob],[x+13,y+35+bob]],'#5a2326');
      poly(c,[[x+33.5,y+31+bob],[x+27,y+33+bob],[x+28,y+37+bob],[x+35,y+35+bob]],'#5a2326');
      c.fillStyle='#f1c56d';c.beginPath();c.moveTo(x+24,y+21+bob);c.lineTo(x+27.3,y+24.2+bob);c.lineTo(x+24,y+29+bob);c.lineTo(x+20.7,y+24.2+bob);c.closePath();c.fill();
      ellipse(c,x+24,y+24.6+bob,1.5,2.2,'#ff8b3d');
      c.strokeStyle='#f1c56d';c.lineWidth=.9;c.beginPath();c.moveTo(x+20.7,y+24.2+bob);c.lineTo(x+18.5,y+22.8+bob);c.moveTo(x+27.3,y+24.2+bob);c.lineTo(x+29.5,y+22.8+bob);c.stroke();
    }else{
      c.fillStyle=look.trim;
      c.beginPath();c.moveTo(x+19,y+19.5+bob);c.lineTo(x+24,y+25+bob);c.lineTo(x+29,y+19.5+bob);c.lineTo(x+27,y+19+bob);c.lineTo(x+24,y+22.5+bob);c.lineTo(x+21,y+19+bob);c.closePath();c.fill();
      c.strokeStyle=look.shade;c.lineWidth=1.2;c.beginPath();c.moveTo(x+24,y+24+bob);c.lineTo(x+24,y+30+bob);c.stroke();
    }

    // Belt and buckle.
    c.fillStyle=trader?'#4d3625':'#4a3323';c.fillRect(x+13.5,y+29+bob,21,3.6);
    c.fillStyle=look.trim;c.fillRect(x+22,y+28.5+bob,4,4.6);

    // Trader apron.
    if(trader){poly(c,[[x+18,y+20+bob],[x+30,y+20+bob],[x+32,y+36+bob],[x+16,y+36+bob]],'#d8bc88');c.strokeStyle='#b39261';c.lineWidth=1;c.beginPath();c.moveTo(x+24,y+22+bob);c.lineTo(x+24,y+34+bob);c.stroke()}

    // Arms and sleeves.
    const swing=walking?step*.7:0;
    c.fillStyle=look.sleeve;
    c.beginPath();c.ellipse(x+11.5-swing,y+26+bob,4.6,8,0.14,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(x+36.5+swing,y+26+bob,4.6,8,-0.14,0,Math.PI*2);c.fill();
    c.fillStyle=look.tunicLight;
    c.beginPath();c.ellipse(x+12-swing,y+22.5+bob,4.4,4.5,0.14,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(x+36+swing,y+22.5+bob,4.4,4.5,-0.14,0,Math.PI*2);c.fill();
    if(!trader&&armor==='iron'){
      ellipse(c,x+11.8-swing,y+31+bob,4.4,3.6,'#aebfc4');ellipse(c,x+36.2+swing,y+31+bob,4.4,3.6,'#aebfc4');
      ellipse(c,x+10.8-swing,y+30+bob,1.5,1.5,'#eff7f7');ellipse(c,x+35.2+swing,y+30+bob,1.5,1.5,'#eff7f7');
    }else if(!trader&&armor==='leather'){
      c.strokeStyle='#5d3a22';c.lineWidth=2;c.beginPath();c.moveTo(x+9.5-swing,y+31+bob);c.lineTo(x+14-swing,y+31+bob);c.moveTo(x+34+swing,y+31+bob);c.lineTo(x+38.5+swing,y+31+bob);c.stroke();
    }
    ellipse(c,x+10.5-swing,y+34.5+bob,3.1,3,'skin');
    ellipse(c,x+37.5+swing,y+34.5+bob,3.1,3,'skin');

    // Shoulder armor.
    if(!trader&&armor==='iron'){
      for(const sx of [13.5,34.5]){
        const pg=c.createLinearGradient(x+sx-4,y+17+bob,x+sx+4,y+26+bob);pg.addColorStop(0,'#e8f1f2');pg.addColorStop(1,'#81949b');
        ellipse(c,x+sx,y+21.5+bob,5.6,4.6,pg);
        ellipse(c,x+sx-1,y+20.2+bob,2.4,1.4,'#ffffff77');
        ellipse(c,x+sx,y+23.2+bob,1,1,'#f2faf9');
      }
    }else if(!trader&&armor==='leather'){
      ellipse(c,x+14,y+21.5+bob,5,4.2,'#7f5130');ellipse(c,x+34,y+21.5+bob,5,4.2,'#7f5130');
      ellipse(c,x+13,y+20.4+bob,2.4,1.2,'#c08a58aa');ellipse(c,x+33,y+20.4+bob,2.4,1.2,'#c08a58aa');
    }else if(!trader){
      ellipse(c,x+13.5,y+21.5+bob,4.6,3.8,look.tunicLight);ellipse(c,x+34.5,y+21.5+bob,4.6,3.8,look.tunicLight);
    }

    // Neck and head.
    c.fillStyle=skinShade;c.fillRect(x+21,y+19+bob,6,5);
    ellipse(c,x+14,y+14.5+bob,2.5,3.1,skin);ellipse(c,x+34,y+14.5+bob,2.5,3.1,skin);
    ellipse(c,x+14.2,y+14.8+bob,1.1,1.7,skinShade);ellipse(c,x+33.8,y+14.8+bob,1.1,1.7,skinShade);
    const face=c.createRadialGradient(x+20,y+9+bob,2,x+24,y+14+bob,13);
    face.addColorStop(0,skinLight);face.addColorStop(.65,skin);face.addColorStop(1,'#d39d70');
    ellipse(c,x+24,y+14+bob,10,10.4,face);
    ellipse(c,x+24,y+22+bob,6.2,2.4,'#c58f6588');

    // Face features.
    ellipse(c,x+17.8,y+18.2+bob,2.4,1.3,'#e58f7f66');ellipse(c,x+30.2,y+18.2+bob,2.4,1.3,'#e58f7f66');
    for(const dx of [-4.4,4.4]){
      ellipse(c,x+24+dx,y+14.4+bob,2.3,2.6,'#fff9ef');
      ellipse(c,x+24+dx,y+14.8+bob,1.5,1.9,'#3a4d42');
      ellipse(c,x+24+dx,y+14.8+bob,.8,1.2,'#1d2220');
      ellipse(c,x+24+dx-.5,y+14.1+bob,.55,.6,'#ffffff');
    }
    c.strokeStyle=trader?'#b9b0a0':hairDark;c.lineWidth=1.2;c.lineCap='round';
    c.beginPath();c.moveTo(x+17.5,y+10.8+bob);c.quadraticCurveTo(x+19.5,y+9.6+bob,x+21.5,y+10.6+bob);c.moveTo(x+26.5,y+10.6+bob);c.quadraticCurveTo(x+28.5,y+9.6+bob,x+30.5,y+10.8+bob);c.stroke();
    c.strokeStyle=skinShade;c.lineWidth=1;c.beginPath();c.moveTo(x+24,y+15.5+bob);c.lineTo(x+23.4,y+18+bob);c.lineTo(x+24.4,y+18.4+bob);c.stroke();
    c.strokeStyle='#9a5545';c.lineWidth=1.3;c.beginPath();c.moveTo(x+21.2,y+21+bob);c.quadraticCurveTo(x+24,y+22.8+bob,x+26.8,y+21+bob);c.stroke();

    // Hair for players, beard and hat for the trader.
    if(trader){
      ellipse(c,x+24,y+22.5+bob,6.4,4.8,'#d4cbb8');
      ellipse(c,x+24,y+21+bob,3,1.6,'#bdb39f');
      poly(c,[[x+11,y+11+bob],[x+37,y+11+bob],[x+32,y+1+bob],[x+16,y+1+bob]],'#463930');
      c.fillStyle='#463930';c.beginPath();c.ellipse(x+24,y+11+bob,13.5,3.2,0,0,Math.PI*2);c.fill();
      c.fillStyle='#e2bd6d';c.fillRect(x+16,y+9+bob,16,2.2);
    }else{
      const drawCap=()=>{
        c.fillStyle=hair;
        c.beginPath();c.moveTo(x+13.6,y+15+bob);c.quadraticCurveTo(x+12.4,y+2+bob,x+24,y+2+bob);c.quadraticCurveTo(x+35.6,y+2+bob,x+34.4,y+15+bob);c.quadraticCurveTo(x+32,y+10+bob,x+24,y+10+bob);c.quadraticCurveTo(x+16,y+10+bob,x+13.6,y+15+bob);c.closePath();c.fill();
      };
      if(hairStyle==='short'){
        drawCap();
        c.fillStyle=hair;c.beginPath();c.moveTo(x+17,y+9+bob);c.quadraticCurveTo(x+22,y+10+bob,x+24,y+13+bob);c.quadraticCurveTo(x+28,y+9+bob,x+31,y+10.5+bob);c.lineTo(x+31,y+8+bob);c.lineTo(x+17,y+8+bob);c.closePath();c.fill();
        poly(c,[[x+14.2,y+12+bob],[x+14.6,y+18+bob],[x+16.5,y+16+bob],[x+16.2,y+11+bob]],hair);
        poly(c,[[x+33.8,y+12+bob],[x+33.4,y+18+bob],[x+31.5,y+16+bob],[x+31.8,y+11+bob]],hair);
      }else if(hairStyle==='long'){
        drawCap();
        c.fillStyle=hair;
        c.beginPath();c.moveTo(x+14,y+10+bob);c.quadraticCurveTo(x+13,y+24+bob,x+15,y+31+bob);c.quadraticCurveTo(x+18,y+32+bob,x+19,y+28+bob);c.quadraticCurveTo(x+18,y+17+bob,x+18.5,y+9+bob);c.closePath();c.fill();
        c.beginPath();c.moveTo(x+34,y+10+bob);c.quadraticCurveTo(x+35,y+24+bob,x+33,y+31+bob);c.quadraticCurveTo(x+30,y+32+bob,x+29,y+28+bob);c.quadraticCurveTo(x+30,y+17+bob,x+29.5,y+9+bob);c.closePath();c.fill();
        c.beginPath();c.moveTo(x+16.5,y+10+bob);c.quadraticCurveTo(x+22,y+11+bob,x+24,y+14+bob);c.quadraticCurveTo(x+27,y+9.5+bob,x+31.5,y+10.5+bob);c.lineTo(x+30,y+7+bob);c.lineTo(x+17,y+7+bob);c.closePath();c.fill();
      }else if(hairStyle==='ponytail'){
        drawCap();
        c.fillStyle=hair;c.beginPath();c.moveTo(x+28,y+5+bob);c.quadraticCurveTo(x+35,y+4+bob,x+36,y+9+bob);c.quadraticCurveTo(x+31,y+8+bob,x+27,y+8+bob);c.closePath();c.fill();
        poly(c,[[x+14.2,y+12+bob],[x+14.6,y+17+bob],[x+16.4,y+15+bob],[x+16.2,y+11+bob]],hair);
        c.strokeStyle=hairLight;c.lineWidth=1.4;c.beginPath();c.moveTo(x+37,y+14+bob);c.quadraticCurveTo(x+39,y+20+bob,x+38,y+26+bob);c.stroke();
      }else if(hairStyle==='bun'){
        drawCap();
        c.fillStyle=hair;c.beginPath();c.moveTo(x+17,y+8+bob);c.quadraticCurveTo(x+24,y+3.5+bob,x+31,y+8+bob);c.quadraticCurveTo(x+24,y+9.5+bob,x+17,y+8+bob);c.closePath();c.fill();
        poly(c,[[x+14.2,y+12+bob],[x+14.5,y+17+bob],[x+16.2,y+15+bob],[x+16.2,y+11+bob]],hair);
        poly(c,[[x+33.8,y+12+bob],[x+33.5,y+17+bob],[x+31.8,y+15+bob],[x+31.8,y+11+bob]],hair);
        ellipse(c,x+24,y+3+bob,4.2,2.2,hairLight);
      }else if(hairStyle==='spiky'){
        c.fillStyle=hair;
        drawCap();
        poly(c,[[x+14,y+10+bob],[x+10,y+1+bob],[x+19.5,y+4.5+bob]],hair);
        poly(c,[[x+18,y+6.5+bob],[x+19,y-3+bob],[x+24,y+3+bob]],hair);
        poly(c,[[x+22.5,y+3+bob],[x+27,y-4+bob],[x+29,y+4+bob]],hair);
        poly(c,[[x+28,y+4+bob],[x+37,y+1+bob],[x+34,y+11+bob]],hair);
      }
      c.globalAlpha=.5;c.strokeStyle=hairLight;c.lineWidth=1.6;c.lineCap='round';
      c.beginPath();c.moveTo(x+17,y+6.5+bob);c.quadraticCurveTo(x+23,y+3.2+bob,x+29,y+6+bob);c.stroke();
      c.globalAlpha=1;
    }

    // Tool or weapon in the right hand.
    if(!trader){
      c.save();c.translate(x+37,y+28+bob);
      c.rotate(active?(kind==='fish'?-.4+actionP*.9:-1.1+actionP*2.2):.5);
      c.scale(active?1:.68,active?1:.68);
      handTool(c,kind,pose.weapon);c.restore();
    }
    if(!trader&&!pose.preview){c.strokeStyle='#f5d99a';c.lineWidth=1.5;c.beginPath();c.arc(x+24,y+24+bob,14,.1,3);c.stroke();c.fillStyle='#e9c879';c.beginPath();c.moveTo(x+24,y-13);c.lineTo(x+29,y-5);c.lineTo(x+24,y-8);c.lineTo(x+19,y-5);c.closePath();c.fill()}
    else if(trader){c.fillStyle='#f5dd9a';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText('TRADE',x+24,y-6);c.textAlign='start'}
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
  function barberShop(c,x,y){
    ellipse(c,x+48,y+105,57,12,'#1c2f2688');
    // Warm plaster wall and dark timber frame.
    c.fillStyle='#332d29';c.fillRect(x+4,y+29,88,76);
    c.fillStyle='#e3cda6';c.fillRect(x+7,y+32,82,70);
    c.fillStyle='#ccb086';c.fillRect(x+7,y+32,82,5);
    c.fillStyle='#82563a';c.fillRect(x+7,y+87,82,15);
    c.fillStyle='#a26d49';c.fillRect(x+7,y+87,82,4);
    for(let i=0;i<5;i++){c.strokeStyle='#603e2b88';c.lineWidth=1;c.beginPath();c.moveTo(x+11+i*18,y+88);c.lineTo(x+11+i*18,y+101);c.stroke()}
    // Teal shingled roof with deep eaves.
    poly(c,[[x-9,y+34],[x+48,y-22],[x+105,y+34]],'#382a29');
    poly(c,[[x-4,y+29],[x+48,y-17],[x+100,y+29]],'#42707a');
    for(let r=0;r<3;r++){c.strokeStyle='#7fb0b755';c.lineWidth=1.6;c.beginPath();c.moveTo(x+15+r*3,y+15+r*6);c.lineTo(x+81-r*3,y+15+r*6);c.stroke()}
    poly(c,[[x-3,y+28],[x+48,y-16],[x+55,y-8],[x+14,y+28]],'#6fa3ab66');
    // Striped barber awning.
    for(let i=0;i<10;i++){const ax=x+1+i*9.5;c.fillStyle=i%2?'#f4e5c6':'#c6665f';c.fillRect(ax,y+29,9.5,12);c.beginPath();c.arc(ax+4.75,y+41,4.75,0,Math.PI);c.fill()}
    c.strokeStyle='#3a2a2799';c.lineWidth=1;c.strokeRect(x+1,y+29,95,12);
    // Sign board.
    c.fillStyle='#293b3d';c.fillRect(x+23,y+47,50,15);
    c.strokeStyle='#d8bc7d';c.lineWidth=1;c.strokeRect(x+23.5,y+47.5,49,14);
    c.fillStyle='#f5e2b4';c.font='bold 8px Georgia';c.textAlign='center';c.fillText('BARBER',x+48,y+58);c.textAlign='start';
    // Door with mirror shine and scissors mark.
    c.fillStyle='#3b2c26';c.fillRect(x+33,y+63,30,39);
    c.fillStyle='#3d6f7b';c.fillRect(x+35,y+65,26,37);
    c.fillStyle='#2c535e';c.fillRect(x+38,y+68,20,14);
    c.fillStyle='rgba(255,232,174,.58)';c.fillRect(x+39,y+69,18,12);
    c.fillStyle='#ecd193';c.beginPath();c.arc(x+56,y+85,1.8,0,7);c.fill();
    c.strokeStyle='#fff3cf';c.lineWidth=1;c.beginPath();c.moveTo(x+44,y+71);c.lineTo(x+52,y+78);c.moveTo(x+52,y+71);c.lineTo(x+44,y+78);c.stroke();
    c.beginPath();c.arc(x+43,y+79,1.4,0,7);c.arc(x+53,y+79,1.4,0,7);c.stroke();
    // Side windows with warm glow.
    for(const wx of [x+11,x+68]){
      c.fillStyle='#4a352d';c.fillRect(wx-2,y+64,20,22);
      c.fillStyle='#f4d48b';c.fillRect(wx,y+66,16,18);
      c.fillStyle='rgba(255,248,220,.35)';c.fillRect(wx+2,y+68,5,14);
      c.strokeStyle='#76533d';c.lineWidth=1.4;c.strokeRect(wx,y+66,16,18);
      c.beginPath();c.moveTo(wx+8,y+66);c.lineTo(wx+8,y+84);c.moveTo(wx,y+75);c.lineTo(wx+16,y+75);c.stroke();
    }
    // Barber pole on the right corner.
    c.fillStyle='#e8dec6';c.fillRect(x+91,y+60,8,27);
    for(let i=0;i<7;i++){
      c.fillStyle=i%2?'#c85a5a':'#4a86a0';
      c.beginPath();c.moveTo(x+91,y+60+i*4);c.lineTo(x+99,y+58+i*4);c.lineTo(x+99,y+62+i*4);c.lineTo(x+91,y+64+i*4);c.closePath();c.fill();
    }
    c.strokeStyle='#6a533f';c.lineWidth=1;c.strokeRect(x+91,y+60,8,27);
    c.fillStyle='#d9b45e';c.fillRect(x+89,y+57,12,4);c.fillRect(x+89,y+86,12,4);
    c.beginPath();c.arc(x+95,y+91,3.2,0,7);c.fill();
    // Flower pot by the door.
    ellipse(c,x+20,y+98,7,3,'#35523a');
    poly(c,[[x+16,y+92],[x+24,y+92],[x+22,y+99],[x+18,y+99]],'#a36545');
    ellipse(c,x+20,y+89,4,4,'#5d8a4a');ellipse(c,x+17,y+91,3,3,'#4a7540');ellipse(c,x+23,y+91,3,3,'#6b9a55');ellipse(c,x+20,y+88,2.2,2.2,'#e5b0b0');
  }
  function shopBuilding(c,x,y,cfg){
    ellipse(c,x+48,y+105,57,12,'#1c2f2688');
    c.fillStyle='#332d29';c.fillRect(x+4,y+29,88,76);
    c.fillStyle=cfg.wall;c.fillRect(x+7,y+32,82,70);
    c.fillStyle=cfg.wallShade;c.fillRect(x+7,y+32,82,5);
    c.fillStyle=cfg.timber;c.fillRect(x+7,y+87,82,15);
    c.fillStyle=cfg.timberLight;c.fillRect(x+7,y+87,82,4);
    for(let i=0;i<5;i++){c.strokeStyle=cfg.timber+'88';c.lineWidth=1;c.beginPath();c.moveTo(x+11+i*18,y+88);c.lineTo(x+11+i*18,y+101);c.stroke()}
    // Roof, shingles, and eaves.
    poly(c,[[x-9,y+34],[x+48,y-22],[x+105,y+34]],'#382a29');
    poly(c,[[x-4,y+29],[x+48,y-17],[x+100,y+29]],cfg.roof);
    for(let r=0;r<3;r++){c.strokeStyle=cfg.roofLight+'66';c.lineWidth=1.6;c.beginPath();c.moveTo(x+15+r*3,y+15+r*6);c.lineTo(x+81-r*3,y+15+r*6);c.stroke()}
    poly(c,[[x-3,y+28],[x+48,y-16],[x+55,y-8],[x+14,y+28]],cfg.roofLight+'55');
    // Striped awning.
    for(let i=0;i<10;i++){const ax=x+1+i*9.5;c.fillStyle=i%2?cfg.awning[0]:cfg.awning[1];c.fillRect(ax,y+29,9.5,12);c.beginPath();c.arc(ax+4.75,y+41,4.75,0,Math.PI);c.fill()}
    c.strokeStyle='#3a2a2799';c.lineWidth=1;c.strokeRect(x+1,y+29,95,12);
    // Sign board.
    c.fillStyle='#293b3d';c.fillRect(x+21,y+47,54,15);
    c.strokeStyle='#d8bc7d';c.lineWidth=1;c.strokeRect(x+21.5,y+47.5,53,14);
    c.fillStyle='#f5e2b4';c.font='bold 8px Georgia';c.textAlign='center';c.fillText(cfg.sign,x+48,y+58);c.textAlign='start';
    // Emblem beside the sign.
    if(cfg.emblem==='shield'){poly(c,[[x+14,y+49],[x+20,y+51],[x+19,y+57],[x+14,y+60],[x+9,y+57],[x+8,y+51]],'#c7d7e4');c.strokeStyle='#d9b56c';c.lineWidth=1;c.stroke()}
    else if(cfg.emblem==='loaf'){ellipse(c,x+14,y+55,6,4,'#d99a4e');c.strokeStyle='#8c5b37';c.lineWidth=1;c.beginPath();c.moveTo(x+10,y+54);c.lineTo(x+13,y+52);c.moveTo(x+13,y+56);c.lineTo(x+17,y+54);c.stroke()}
    else{ellipse(c,x+14,y+55,5.5,5.5,'#dcb45e');c.strokeStyle='#8a6428';c.lineWidth=1;c.beginPath();c.arc(x+14,y+55,3.2,0,7);c.stroke()}
    // Door and windows.
    c.fillStyle='#3b2c26';c.fillRect(x+33,y+63,30,39);
    c.fillStyle=cfg.door;c.fillRect(x+35,y+65,26,37);
    c.fillStyle='#2d4a5a';c.fillRect(x+38,y+68,20,14);
    c.fillStyle='rgba(255,232,174,.58)';c.fillRect(x+39,y+69,18,12);
    c.fillStyle='#ecd193';c.beginPath();c.arc(x+56,y+85,1.8,0,7);c.fill();
    for(const wx of [x+11,x+68]){
      c.fillStyle='#4a352d';c.fillRect(wx-2,y+64,20,22);
      c.fillStyle='#f4d48b';c.fillRect(wx,y+66,16,18);
      c.fillStyle='rgba(255,248,220,.35)';c.fillRect(wx+2,y+68,5,14);
      c.strokeStyle='#76533d';c.lineWidth=1.4;c.strokeRect(wx,y+66,16,18);
      c.beginPath();c.moveTo(wx+8,y+66);c.lineTo(wx+8,y+84);c.moveTo(wx,y+75);c.lineTo(wx+16,y+75);c.stroke();
    }
    // Small display item by the door.
    if(cfg.emblem==='shield'){poly(c,[[x+20,y+90],[x+25,y+92],[x+24,y+97],[x+20,y+99],[x+16,y+97],[x+15,y+92]],cfg.awning[1]);c.strokeStyle='#e2cf96';c.lineWidth=1;c.stroke()}
    else if(cfg.emblem==='loaf'){ellipse(c,x+20,y+96,7,3,'#35523a');poly(c,[[x+16,y+89],[x+24,y+89],[x+22,y+97],[x+18,y+97]],'#b0723f')}
    else{poly(c,[[x+15,y+90],[x+27,y+90],[x+27,y+99],[x+15,y+99]],'#8f6b47');c.strokeStyle='#d9b56c';c.lineWidth=1;c.stroke();c.beginPath();c.moveTo(x+15,y+94);c.lineTo(x+27,y+94);c.stroke()}
  }
  function armorShop(c,x,y){shopBuilding(c,x,y,{roof:'#44556b',roofLight:'#7890a8',wall:'#d7dfe6',wallShade:'#b6c3ce',timber:'#343f4b',timberLight:'#586b80',awning:['#e7edf2','#456383'],sign:'ARMOR',emblem:'shield',door:'#3d6076'})}
  function foodShop(c,x,y){shopBuilding(c,x,y,{roof:'#6b4a2d',roofLight:'#a06e42',wall:'#f0dfbd',wallShade:'#d9bf95',timber:'#5a3a24',timberLight:'#8c5b37',awning:['#fff0cf','#d5803f'],sign:'FOOD',emblem:'loaf',door:'#7a4d32'})}
  function sellShop(c,x,y){shopBuilding(c,x,y,{roof:'#4a3a5e',roofLight:'#7b6396',wall:'#e5d6cd',wallShade:'#c8b3a6',timber:'#3f2f39',timberLight:'#725468',awning:['#f3e3d1','#8c5d8f'],sign:'SELL',emblem:'coin',door:'#5b3f63'})}
  function hero(c,x,y,trader,now,pose={}){
    const walking=pose.moving&&!trader;
    const bob=trader?Math.sin(now/850)*.35:walking?Math.abs(Math.sin(now/95))*2.1:Math.sin(now/560)*.7;
    const step=walking?Math.sin(now/95)*2.8:0;
    const skin='#edc093',skinShade='#c88f64',skinLight='#fbe0bc';
    const hairKey=pose.hairColor||'#6a4229';
    const hair=/^#[0-9a-f]{3,6}$/i.test(hairKey)?hairKey:'#6a4229';
    const hairDark=shadeColor(hair,-46),hairMid=shadeColor(hair,-18),hairLight=shadeColor(hair,44);
    const requestedStyle=pose.hairStyle||'short';
    const style=['short','long','ponytail','bun','spiky','bob','braids','mohawk','afro','twintails'].includes(requestedStyle)?requestedStyle:'short';
    const look=trader
      ? {tunic:'#8a5f42', tunicLight:'#a67a56', shade:'#60402d', trim:'#e8c987', sleeve:'#7d543a', pants:'#3c332b', boot:'#433026', bootLight:'#614737', metal:false}
      : (ARMOR_LOOKS[pose.armor]||ARMOR_LOOKS.cloth);
    const armor=trader?'cloth':(ARMOR_LOOKS[pose.armor]?pose.armor:'cloth');
    const active=!trader&&pose.action&&['tree','rock','fish','combat','magic'].includes(pose.action.kind)&&now-pose.action.at>=0&&now-pose.action.at<450;
    const kind=active?pose.action.kind:'combat';
    const actionP=active?(now-pose.action.at)/450:0;
    const blink=!trader&&!pose.preview&&(now%4600<110);

    // Soft layered ground shadow.
    ellipse(c,x+24,y+42.5,16.5,5.4,'#0b1e1888');
    ellipse(c,x+24,y+42,11,3.6,'#07151066');

    // Hair volume behind the body.
    if(!trader){
      if(style==='long'){
        c.fillStyle=hairDark;
        c.beginPath();c.ellipse(x+24,y+20+bob,12.6,15.5,0,0,Math.PI*2);c.fill();
        c.beginPath();c.ellipse(x+24,y+31+bob,11,7.2,0,0,Math.PI*2);c.fill();
        ellipse(c,x+14,y+25+bob,3.8,10.5,hairDark);ellipse(c,x+34,y+25+bob,3.8,10.5,hairDark);
        ellipse(c,x+22,y+19+bob,8,10,hairMid);
      }else if(style==='bob'){
        c.fillStyle=hairDark;c.beginPath();c.ellipse(x+24,y+15+bob,13.4,12.5,0,0,Math.PI*2);c.fill();
        c.beginPath();c.ellipse(x+24,y+23+bob,13,8.6,0,0,Math.PI*2);c.fill();
        ellipse(c,x+14.5,y+18+bob,4,8,hairDark);ellipse(c,x+33.5,y+18+bob,4,8,hairDark);
      }else if(style==='afro'){
        ellipse(c,x+24,y+9+bob,13.5,11.5,hairDark);
        for(const [ox,oy,r] of [[24,0,6.8],[14,4,7],[34,4,7],[8,12,6],[40,12,6],[11,19,5],[37,19,5]])ellipse(c,x+ox,y+oy+bob,r,r,ox<20?hairMid:hair);
        c.globalAlpha=.55;for(const [ox,oy,r] of [[19,2,3.2],[29,2,3.2],[10,10,2.6],[38,10,2.6]])ellipse(c,x+ox,y+oy+bob,r,r,hairLight);c.globalAlpha=1;
      }else if(style==='twintails'){
        for(const side of [-1,1]){
          const tx=x+24+side*15.5;
          c.fillStyle=hairDark;c.beginPath();c.ellipse(tx,y+22+bob,5.6,12.5,side*.24,0,Math.PI*2);c.fill();
          ellipse(c,tx+side*1.6,y+33+bob,4.4,5.2,hairDark);
          c.strokeStyle=hairLight;c.globalAlpha=.45;c.lineWidth=1.4;c.beginPath();c.moveTo(tx+side*1.6,y+16+bob);c.quadraticCurveTo(tx+side*4,y+25+bob,tx+side*2,y+32+bob);c.stroke();c.globalAlpha=1;
        }
      }else if(style==='ponytail'){
        c.fillStyle=hairDark;
        c.beginPath();c.moveTo(x+33,y+8+bob);c.quadraticCurveTo(x+45,y+12+bob,x+41,y+30+bob);c.quadraticCurveTo(x+37,y+24+bob,x+35,y+16+bob);c.closePath();c.fill();
        ellipse(c,x+41,y+32+bob,3.8,4.8,hairDark);
        c.strokeStyle=hairLight;c.globalAlpha=.45;c.lineWidth=1.5;c.beginPath();c.moveTo(x+37,y+14+bob);c.quadraticCurveTo(x+40,y+20+bob,x+39,y+27+bob);c.stroke();c.globalAlpha=1;
      }else if(style==='bun'){
        ellipse(c,x+24,y+2.5+bob,6.4,5.4,hairDark);
        ellipse(c,x+24,y+2+bob,4.8,4,hair);
        ellipse(c,x+22.8,y+1+bob,1.8,1,hairLight);
      }
    }

    // Legs, trousers, and boots.
    const legBob=trader?0:bob*.22;
    for(const [lx,st] of [[19,step],[29,-step]]){
      c.fillStyle=look.pants;c.beginPath();c.ellipse(x+lx+st,y+35-legBob,4.3,7.4,0,0,Math.PI*2);c.fill();
      c.fillStyle='rgba(0,0,0,.14)';c.beginPath();c.ellipse(x+lx+st+(lx<24?1.2:-1.2),y+35-legBob,2,6.2,0,0,Math.PI*2);c.fill();
      c.fillStyle=look.boot;c.beginPath();c.ellipse(x+lx-.5+st,y+40.2,5.3,3.4,0,0,Math.PI*2);c.fill();
      c.fillStyle=look.bootLight;c.fillRect(x+lx-4.5+st,y+37.4,7.6,1.7);
      c.fillStyle='#281e18';c.fillRect(x+lx-5+st,y+41.4,8.8,1.1);
      if(look.metal)ellipse(c,x+lx-1+st,y+39.5,2.2,1.1,'#d6e2e4aa');
    }

    // Torso base with ink outline.
    c.fillStyle=look.shade;
    c.beginPath();c.moveTo(x+14,y+20+bob);c.quadraticCurveTo(x+24,y+15.5+bob,x+34,y+20+bob);c.quadraticCurveTo(x+36,y+26+bob,x+34.5,y+33+bob);c.quadraticCurveTo(x+24,y+37+bob,x+13.5,y+33+bob);c.quadraticCurveTo(x+12,y+26+bob,x+14,y+20+bob);c.closePath();c.fill();
    c.fillStyle=look.tunic;
    c.beginPath();c.moveTo(x+15.5,y+20+bob);c.quadraticCurveTo(x+24,y+17+bob,x+32.5,y+20+bob);c.quadraticCurveTo(x+34.5,y+26+bob,x+33.2,y+32+bob);c.quadraticCurveTo(x+24,y+35.4+bob,x+14.8,y+32+bob);c.quadraticCurveTo(x+13.5,y+26+bob,x+15.5,y+20+bob);c.closePath();c.fill();
    c.strokeStyle='#2a2621aa';c.lineWidth=1;c.beginPath();c.moveTo(x+14,y+20+bob);c.quadraticCurveTo(x+24,y+15.5+bob,x+34,y+20+bob);c.quadraticCurveTo(x+36,y+26+bob,x+34.5,y+33+bob);c.quadraticCurveTo(x+24,y+37+bob,x+13.5,y+33+bob);c.quadraticCurveTo(x+12,y+26+bob,x+14,y+20+bob);c.closePath();c.stroke();

    // Armor details.
    if(!trader&&armor==='leather'){
      poly(c,[[x+16,y+21+bob],[x+24,y+23+bob],[x+31.5,y+21+bob],[x+32,y+30+bob],[x+16,y+30+bob]],'#a06a3f');
      poly(c,[[x+24,y+23+bob],[x+31.5,y+21+bob],[x+32,y+30+bob],[x+24,y+30+bob]],'#8c5a36');
      c.strokeStyle='#5a3820';c.lineWidth=2.2;c.beginPath();c.moveTo(x+17,y+21+bob);c.lineTo(x+31,y+29+bob);c.stroke();
      c.strokeStyle='#e2bf85aa';c.lineWidth=1;c.setLineDash([2,2]);c.beginPath();c.moveTo(x+18,y+23+bob);c.lineTo(x+18,y+29+bob);c.moveTo(x+30,y+23+bob);c.lineTo(x+30,y+29+bob);c.stroke();c.setLineDash([]);
      ellipse(c,x+27,y+24+bob,1.8,1.8,'#e8c987');
      ellipse(c,x+22,y+24+bob,1.6,1.6,'#e8c987');
    }else if(!trader&&armor==='iron'){
      const plate=c.createLinearGradient(x+14,y+19+bob,x+34,y+33+bob);
      plate.addColorStop(0,'#f2f8f9');plate.addColorStop(.42,'#b6c6ca');plate.addColorStop(1,'#6e828a');
      c.fillStyle=plate;
      c.beginPath();c.moveTo(x+15.5,y+20+bob);c.quadraticCurveTo(x+24,y+18+bob,x+32.5,y+20+bob);c.lineTo(x+33.5,y+31+bob);c.quadraticCurveTo(x+24,y+34+bob,x+14.5,y+31+bob);c.closePath();c.fill();
      c.strokeStyle='#ffffff99';c.lineWidth=1.3;c.beginPath();c.moveTo(x+24,y+21+bob);c.lineTo(x+24,y+32+bob);c.stroke();
      c.strokeStyle=look.trim;c.lineWidth=1.8;c.beginPath();c.moveTo(x+15,y+30+bob);c.quadraticCurveTo(x+24,y+33.5+bob,x+33,y+30+bob);c.stroke();
      for(const rx of [18,30])ellipse(c,rx,y+23+bob,1.1,1.1,'#f3faf9');
      poly(c,[[x+14.5,y+32+bob],[x+21,y+33.5+bob],[x+20,y+37+bob],[x+13,y+35+bob]],'#7e9199');
      poly(c,[[x+33.5,y+32+bob],[x+27,y+33.5+bob],[x+28,y+37+bob],[x+35,y+35+bob]],'#7e9199');
      c.strokeStyle='#d5e2e4';c.lineWidth=1;c.beginPath();c.moveTo(x+14,y+34+bob);c.lineTo(x+20,y+35.5+bob);c.moveTo(x+34,y+34+bob);c.lineTo(x+28,y+35.5+bob);c.stroke();
    }else if(!trader&&armor==='steel'){
      const plate=c.createLinearGradient(x+14,y+19+bob,x+34,y+33+bob);
      plate.addColorStop(0,'#f8fcff');plate.addColorStop(.4,'#c3d4e2');plate.addColorStop(1,'#62788d');
      c.fillStyle=plate;
      c.beginPath();c.moveTo(x+15.5,y+20+bob);c.quadraticCurveTo(x+24,y+18+bob,x+32.5,y+20+bob);c.lineTo(x+33.5,y+31+bob);c.quadraticCurveTo(x+24,y+34+bob,x+14.5,y+31+bob);c.closePath();c.fill();
      c.strokeStyle='#eef6fbcc';c.lineWidth=1.1;c.beginPath();c.moveTo(x+18,y+22+bob);c.quadraticCurveTo(x+24,y+24+bob,x+30,y+22+bob);c.moveTo(x+16.5,y+27+bob);c.quadraticCurveTo(x+24,y+29+bob,x+31.5,y+27+bob);c.stroke();
      c.strokeStyle='#d6b96e';c.lineWidth=1.8;c.beginPath();c.moveTo(x+15,y+30+bob);c.quadraticCurveTo(x+24,y+33.5+bob,x+33,y+30+bob);c.stroke();
      poly(c,[[x+22.5,y+20.5+bob],[x+25.5,y+20.5+bob],[x+26.5,y+26+bob],[x+24,y+27.5+bob],[x+21.5,y+26+bob]],'#4f7fb5');
      ellipse(c,x+24,y+23.8+bob,1.4,1.7,'#a9d6ff');
      for(const rx of [18,30])ellipse(c,rx,y+23+bob,1.1,1.1,'#ffffff');
      poly(c,[[x+14.5,y+32+bob],[x+21,y+33.5+bob],[x+20,y+37+bob],[x+13,y+35+bob]],'#72889b');
      poly(c,[[x+33.5,y+32+bob],[x+27,y+33.5+bob],[x+28,y+37+bob],[x+35,y+35+bob]],'#72889b');
      c.strokeStyle='#c9dbe8';c.lineWidth=1;c.beginPath();c.moveTo(x+14,y+34+bob);c.lineTo(x+20,y+35.5+bob);c.moveTo(x+34,y+34+bob);c.lineTo(x+28,y+35.5+bob);c.stroke();
    }else if(!trader&&armor==='antidragon'){
      const plate=c.createLinearGradient(x+14,y+19+bob,x+34,y+33+bob);
      plate.addColorStop(0,'#c9583f');plate.addColorStop(.46,'#8a2f29');plate.addColorStop(1,'#44191f');
      c.fillStyle=plate;
      c.beginPath();c.moveTo(x+15.5,y+20+bob);c.quadraticCurveTo(x+24,y+18+bob,x+32.5,y+20+bob);c.lineTo(x+33.5,y+31+bob);c.quadraticCurveTo(x+24,y+34+bob,x+14.5,y+31+bob);c.closePath();c.fill();
      c.strokeStyle='#e7a85bcc';c.lineWidth=1.2;
      for(const [dy,hh] of [[22,4.4],[26,5.6],[29.5,6.2]]){c.beginPath();c.moveTo(x+24-hh,y+dy+bob);c.quadraticCurveTo(x+24,y+dy+2.2+bob,x+24+hh,y+dy+bob);c.stroke()}
      c.strokeStyle='#f0c36e';c.lineWidth=1.7;c.beginPath();c.moveTo(x+15,y+20.5+bob);c.quadraticCurveTo(x+24,y+18+bob,x+33,y+20.5+bob);c.stroke();
      poly(c,[[x+14.5,y+31+bob],[x+21,y+33+bob],[x+20,y+37+bob],[x+13,y+35+bob]],'#5a2326');
      poly(c,[[x+33.5,y+31+bob],[x+27,y+33+bob],[x+28,y+37+bob],[x+35,y+35+bob]],'#5a2326');
      c.fillStyle='#f1c56d';c.beginPath();c.moveTo(x+24,y+21+bob);c.lineTo(x+27.3,y+24.2+bob);c.lineTo(x+24,y+29+bob);c.lineTo(x+20.7,y+24.2+bob);c.closePath();c.fill();
      ellipse(c,x+24,y+24.6+bob,1.5,2.2,'#ff8b3d');
      c.strokeStyle='#f1c56d';c.lineWidth=.9;c.beginPath();c.moveTo(x+20.7,y+24.2+bob);c.lineTo(x+18.5,y+22.8+bob);c.moveTo(x+27.3,y+24.2+bob);c.lineTo(x+29.5,y+22.8+bob);c.stroke();
    }else{
      c.fillStyle=look.trim;
      c.beginPath();c.moveTo(x+19,y+19.5+bob);c.lineTo(x+24,y+25+bob);c.lineTo(x+29,y+19.5+bob);c.lineTo(x+27,y+19+bob);c.lineTo(x+24,y+22.5+bob);c.lineTo(x+21,y+19+bob);c.closePath();c.fill();
      c.strokeStyle=look.shade;c.lineWidth=1.2;c.beginPath();c.moveTo(x+24,y+24+bob);c.lineTo(x+24,y+30+bob);c.stroke();
      c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=1;c.beginPath();c.moveTo(x+18,y+25+bob);c.quadraticCurveTo(x+17,y+28+bob,x+18,y+31+bob);c.moveTo(x+30,y+25+bob);c.quadraticCurveTo(x+31,y+28+bob,x+30,y+31+bob);c.stroke();
    }

    // Belt and buckle.
    c.fillStyle=trader?'#4d3625':'#463020';c.fillRect(x+13.5,y+29+bob,21,3.6);
    c.fillStyle=look.trim;c.fillRect(x+22,y+28.5+bob,4,4.6);
    ellipse(c,x+24,y+30.6+bob,1.2,1.2,look.shade);

    // Trader apron.
    if(trader){poly(c,[[x+18,y+20+bob],[x+30,y+20+bob],[x+32,y+36+bob],[x+16,y+36+bob]],'#d8bc88');c.strokeStyle='#b39261';c.lineWidth=1;c.beginPath();c.moveTo(x+24,y+22+bob);c.lineTo(x+24,y+34+bob);c.stroke()}

    // Arms, sleeves, cuffs, and hands.
    const swing=walking?step*.7:0;
    for(const side of [-1,1]){
      const ax=x+24+side*12.5, sx=ax+side*swing;
      c.fillStyle=look.sleeve;c.beginPath();c.ellipse(sx,y+26+bob,4.7,8.2,side*0.14,0,Math.PI*2);c.fill();
      c.strokeStyle='#2a262155';c.lineWidth=.8;c.beginPath();c.ellipse(sx,y+26+bob,4.7,8.2,side*0.14,0,Math.PI*2);c.stroke();
      c.fillStyle=look.tunicLight;c.beginPath();c.ellipse(ax+side*swing*.6,y+22.2+bob,4.5,4.5,side*0.14,0,Math.PI*2);c.fill();
      c.fillStyle=look.sleeve;c.fillRect(sx-3.4,y+29+bob,6.8,2.1);
      ellipse(c,x+24+side*13.5+side*swing,y+34.2+bob,3.1,3.1,skin);
      ellipse(c,x+24+side*13.5+side*swing-side*.8,y+33.3+bob,1,1.7,skinLight);
    }
    if(!trader&&armor==='iron'){
      for(const side of [-1,1]){const gx=x+24+side*13+side*swing;ellipse(c,gx,y+31+bob,4.4,3.7,'#aebfc4');ellipse(c,gx,y+31+bob,4.4,3.7,'#d7e3e5aa');ellipse(c,gx-1,y+29.8+bob,1.5,1.4,'#f3faf9')}
    }else if(!trader&&armor==='steel'){
      for(const side of [-1,1]){const gx=x+24+side*13+side*swing;const g=c.createLinearGradient(gx-4,y+27+bob,gx+4,y+34+bob);g.addColorStop(0,'#e9f2f8');g.addColorStop(1,'#6e8498');ellipse(c,gx,y+31+bob,4.5,3.8,g);c.strokeStyle='#3e5061aa';c.lineWidth=.8;c.beginPath();c.ellipse(gx,y+31+bob,4.5,3.8,0,0,Math.PI*2);c.stroke();ellipse(c,gx-1,y+29.8+bob,1.5,1.4,'#ffffff')}
    }else if(!trader&&armor==='antidragon'){
      for(const side of [-1,1]){const gx=x+24+side*13+side*swing;ellipse(c,gx,y+31+bob,4.6,3.9,'#5f2428');ellipse(c,gx,y+30+bob,4.2,3.3,'#8d332c');ellipse(c,gx,y+31.8+bob,4.6,1.2,'#e5ae59');ellipse(c,gx-1,y+29.8+bob,1.4,1.3,'#ffd58a')}
    }else if(!trader&&armor==='leather'){
      for(const side of [-1,1]){const gx=x+24+side*13+side*swing;c.strokeStyle='#5d3a22';c.lineWidth=2;c.beginPath();c.moveTo(gx-2.6,y+31+bob);c.lineTo(gx+2.6,y+31+bob);c.stroke()}
    }

    // Shoulder armor and collar.
    if(!trader&&armor==='iron'){
      for(const sx of [13.5,34.5]){
        const pg=c.createLinearGradient(x+sx-4,y+17+bob,x+sx+4,y+26+bob);pg.addColorStop(0,'#edf5f6');pg.addColorStop(1,'#7e9299');
        ellipse(c,x+sx,y+21.5+bob,5.7,4.7,pg);
        c.strokeStyle='#4d5f66aa';c.lineWidth=.8;c.beginPath();c.ellipse(x+sx,y+21.5+bob,5.7,4.7,0,0,Math.PI*2);c.stroke();
        ellipse(c,x+sx-1,y+20.2+bob,2.4,1.4,'#ffffff77');
        ellipse(c,x+sx,y+23.2+bob,1,1,'#f2faf9');
      }
    }else if(!trader&&armor==='steel'){
      for(const sx of [13.5,34.5]){
        const pg=c.createLinearGradient(x+sx-4,y+17+bob,x+sx+4,y+26+bob);pg.addColorStop(0,'#f6fbfe');pg.addColorStop(.5,'#b8cadb');pg.addColorStop(1,'#687e92');
        ellipse(c,x+sx,y+21.5+bob,6,5,pg);
        c.strokeStyle='#d8b970';c.lineWidth=1.1;c.beginPath();c.ellipse(x+sx,y+21.5+bob,6,5,0,0,Math.PI*2);c.stroke();
        ellipse(c,x+sx-1,y+20.2+bob,2.4,1.4,'#ffffff99');
        ellipse(c,x+sx,y+23.2+bob,1.1,1.1,'#4f7fb5');
      }
    }else if(!trader&&armor==='antidragon'){
      for(const sx of [13.5,34.5]){
        const side=sx<24?-1:1;
        poly(c,[[x+sx+side*1.5,y+19+bob],[x+sx+side*6.5,y+14+bob],[x+sx+side*4.8,y+21+bob]],'#e7b45c');
        const pg=c.createLinearGradient(x+sx-4,y+17+bob,x+sx+4,y+26+bob);pg.addColorStop(0,'#b34736');pg.addColorStop(1,'#4b1d22');
        ellipse(c,x+sx,y+21.8+bob,6,4.9,pg);
        c.strokeStyle='#f0c36e';c.lineWidth=1.1;c.beginPath();c.ellipse(x+sx,y+21.8+bob,6,4.9,0,0,Math.PI*2);c.stroke();
        ellipse(c,x+sx-1,y+20.4+bob,2.2,1.3,'#ffb18788');
        ellipse(c,x+sx,y+23.2+bob,1.1,1.1,'#ff983f');
      }
    }else if(!trader&&armor==='leather'){
      for(const sx of [14,34]){ellipse(c,x+sx,y+21.5+bob,5.1,4.3,'#7f5130');ellipse(c,x+sx-1,y+20.4+bob,2.4,1.2,'#c08a58aa');ellipse(c,x+sx,y+23+bob,.9,.9,'#e8c987')}
    }else if(!trader){
      for(const sx of [13.5,34.5]){ellipse(c,x+sx,y+21.5+bob,4.7,3.9,look.tunicLight);ellipse(c,x+sx-.8,y+20.5+bob,1.8,1,'#ffffff33')}
    }

    // Neck, ears, and head.
    c.fillStyle=skinShade;c.fillRect(x+21,y+18.5+bob,6,5.5);
    for(const ear of [14,34]){
      ellipse(c,x+ear,y+14.5+bob,2.6,3.2,skin);
      ellipse(c,x+ear+(ear<24?.5:-.5),y+14.8+bob,1.1,1.7,skinShade);
      ellipse(c,x+ear+(ear<24?-.5:.5),y+13.4+bob,.8,.7,skinLight);
    }
    const face=c.createRadialGradient(x+20,y+9+bob,2,x+24,y+14+bob,13);
    face.addColorStop(0,skinLight);face.addColorStop(.68,skin);face.addColorStop(1,'#d49b6d');
    ellipse(c,x+24,y+14+bob,10,10.4,face);
    c.strokeStyle='#4a342566';c.lineWidth=.9;c.beginPath();c.ellipse(x+24,y+14+bob,10,10.4,0,0,Math.PI*2);c.stroke();
    ellipse(c,x+24,y+22+bob,6.2,2.4,'#c58f6588');

    // Face features.
    ellipse(c,x+17.7,y+18.1+bob,2.5,1.4,'#e58f7f55');ellipse(c,x+30.3,y+18.1+bob,2.5,1.4,'#e58f7f55');
    for(const dx of [-4.4,4.4]){
      if(blink){c.strokeStyle='#3a2a22';c.lineWidth=1.2;c.lineCap='round';c.beginPath();c.moveTo(x+24+dx-1.8,y+14.8+bob);c.quadraticCurveTo(x+24+dx,y+15.8+bob,x+24+dx+1.8,y+14.8+bob);c.stroke()}
      else{
        ellipse(c,x+24+dx,y+14.4+bob,2.35,2.65,'#fffaf0');
        ellipse(c,x+24+dx,y+14.8+bob,1.55,1.95,'#3d6a60');
        ellipse(c,x+24+dx,y+14.9+bob,.85,1.3,'#1c2420');
        ellipse(c,x+24+dx-.55,y+14+bob,.6,.65,'#ffffff');
        c.strokeStyle='#4a342588';c.lineWidth=.8;c.beginPath();c.moveTo(x+24+dx-2.2,y+13.2+bob);c.quadraticCurveTo(x+24+dx,y+12.2+bob,x+24+dx+2.2,y+13.2+bob);c.stroke();
      }
    }
    c.strokeStyle=trader?'#b9b0a0':hairDark;c.lineWidth=1.2;c.lineCap='round';
    c.beginPath();c.moveTo(x+17.5,y+10.8+bob);c.quadraticCurveTo(x+19.5,y+9.6+bob,x+21.5,y+10.6+bob);c.moveTo(x+26.5,y+10.6+bob);c.quadraticCurveTo(x+28.5,y+9.6+bob,x+30.5,y+10.8+bob);c.stroke();
    c.strokeStyle=skinShade;c.lineWidth=1;c.beginPath();c.moveTo(x+24,y+15.5+bob);c.lineTo(x+23.4,y+18+bob);c.lineTo(x+24.4,y+18.4+bob);c.stroke();
    c.strokeStyle='#9a5545';c.lineWidth=1.3;c.beginPath();c.moveTo(x+21.2,y+21+bob);c.quadraticCurveTo(x+24,y+22.8+bob,x+26.8,y+21+bob);c.stroke();
    ellipse(c,x+24,y+22.4+bob,1.8,.6,'#d58f78aa');

    // Hair for players, beard and hat for the trader.
    if(trader){
      ellipse(c,x+24,y+22.5+bob,6.4,4.8,'#d4cbb8');
      ellipse(c,x+24,y+21+bob,3,1.6,'#bdb39f');
      poly(c,[[x+11,y+11+bob],[x+37,y+11+bob],[x+32,y+1+bob],[x+16,y+1+bob]],'#463930');
      c.fillStyle='#463930';c.beginPath();c.ellipse(x+24,y+11+bob,13.5,3.2,0,0,Math.PI*2);c.fill();
      c.fillStyle='#e2bd6d';c.fillRect(x+16,y+9+bob,16,2.2);
    }else{
      const drawCap=()=>{
        c.fillStyle=hair;
        c.beginPath();c.moveTo(x+13.6,y+15+bob);c.quadraticCurveTo(x+12.2,y+2+bob,x+24,y+2+bob);c.quadraticCurveTo(x+35.8,y+2+bob,x+34.4,y+15+bob);c.quadraticCurveTo(x+32,y+10+bob,x+24,y+10+bob);c.quadraticCurveTo(x+16,y+10+bob,x+13.6,y+15+bob);c.closePath();c.fill();
        c.strokeStyle=hairDark;c.lineWidth=.8;c.stroke();
      };
      const sideburn=(side)=>poly(c,[[x+24+side*9.8,y+12+bob],[x+24+side*9.4,y+18+bob],[x+24+side*7.5,y+16+bob],[x+24+side*7.8,y+11+bob]],hair);
      if(style==='short'){
        drawCap();
        c.fillStyle=hair;c.beginPath();c.moveTo(x+17,y+9+bob);c.quadraticCurveTo(x+22,y+10+bob,x+24,y+13+bob);c.quadraticCurveTo(x+28,y+9+bob,x+31,y+10.5+bob);c.lineTo(x+31,y+8+bob);c.lineTo(x+17,y+8+bob);c.closePath();c.fill();
        sideburn(-1);sideburn(1);
        c.strokeStyle=hairLight;c.globalAlpha=.45;c.lineWidth=1.4;c.beginPath();c.moveTo(x+17,y+6+bob);c.quadraticCurveTo(x+23,y+2.8+bob,x+29,y+5.8+bob);c.stroke();c.globalAlpha=1;
      }else if(style==='long'){
        drawCap();
        c.fillStyle=hair;
        c.beginPath();c.moveTo(x+14,y+10+bob);c.quadraticCurveTo(x+12.6,y+24+bob,x+14.8,y+32+bob);c.quadraticCurveTo(x+18.2,y+33+bob,x+19.2,y+29+bob);c.quadraticCurveTo(x+18.2,y+18+bob,x+18.6,y+9+bob);c.closePath();c.fill();
        c.beginPath();c.moveTo(x+34,y+10+bob);c.quadraticCurveTo(x+35.4,y+24+bob,x+33.2,y+32+bob);c.quadraticCurveTo(x+29.8,y+33+bob,x+28.8,y+29+bob);c.quadraticCurveTo(x+29.8,y+18+bob,x+29.4,y+9+bob);c.closePath();c.fill();
        c.beginPath();c.moveTo(x+16.5,y+10+bob);c.quadraticCurveTo(x+22,y+11+bob,x+24,y+14+bob);c.quadraticCurveTo(x+27,y+9.5+bob,x+31.5,y+10.5+bob);c.lineTo(x+30,y+7+bob);c.lineTo(x+17,y+7+bob);c.closePath();c.fill();
        c.strokeStyle=hairLight;c.globalAlpha=.4;c.lineWidth=1.3;c.beginPath();c.moveTo(x+15.4,y+15+bob);c.quadraticCurveTo(x+14.8,y+24+bob,x+16,y+29+bob);c.moveTo(x+32.6,y+15+bob);c.quadraticCurveTo(x+33.2,y+24+bob,x+32,y+29+bob);c.stroke();c.globalAlpha=1;
      }else if(style==='ponytail'){
        drawCap();
        c.fillStyle=hair;c.beginPath();c.moveTo(x+28,y+5+bob);c.quadraticCurveTo(x+35,y+4+bob,x+36,y+9+bob);c.quadraticCurveTo(x+31,y+8+bob,x+27,y+8+bob);c.closePath();c.fill();
        sideburn(-1);sideburn(1);
        ellipse(c,x+33,y+9+bob,2.2,2.2,look.trim);
      }else if(style==='bun'){
        drawCap();
        c.fillStyle=hair;c.beginPath();c.moveTo(x+17,y+8+bob);c.quadraticCurveTo(x+24,y+3.5+bob,x+31,y+8+bob);c.quadraticCurveTo(x+24,y+9.5+bob,x+17,y+8+bob);c.closePath();c.fill();
        sideburn(-1);sideburn(1);
        ellipse(c,x+24,y+3+bob,4.2,2.2,hairLight);
      }else if(style==='spiky'){
        c.fillStyle=hair;drawCap();
        poly(c,[[x+14,y+10+bob],[x+10,y+0.5+bob],[x+19.5,y+4.5+bob]],hair);
        poly(c,[[x+18,y+6.5+bob],[x+18.5,y-4+bob],[x+24,y+3+bob]],hair);
        poly(c,[[x+22.5,y+3+bob],[x+27,y-5+bob],[x+29.5,y+4+bob]],hair);
        poly(c,[[x+28,y+4+bob],[x+37.5,y+0.5+bob],[x+34,y+11+bob]],hair);
        c.strokeStyle=hairLight;c.globalAlpha=.5;c.lineWidth=1.4;c.beginPath();c.moveTo(x+17,y+6.5+bob);c.quadraticCurveTo(x+23,y+3.2+bob,x+29,y+6+bob);c.stroke();c.globalAlpha=1;
      }else if(style==='bob'){
        drawCap();
        c.fillStyle=hair;
        c.beginPath();c.moveTo(x+24,y+3+bob);c.quadraticCurveTo(x+35,y+3+bob,x+35.2,y+22+bob);c.quadraticCurveTo(x+33.5,y+25+bob,x+29.5,y+23.5+bob);c.quadraticCurveTo(x+30.5,y+14+bob,x+27,y+11+bob);c.quadraticCurveTo(x+22,y+9.8+bob,x+17,y+12+bob);c.quadraticCurveTo(x+17.5,y+16+bob,x+18.5,y+23.5+bob);c.quadraticCurveTo(x+14.5,y+25+bob,x+12.8,y+22+bob);c.quadraticCurveTo(x+13,y+3+bob,x+24,y+3+bob);c.closePath();c.fill();
        c.strokeStyle=hairLight;c.globalAlpha=.4;c.lineWidth=1.4;c.beginPath();c.moveTo(x+17,y+7+bob);c.quadraticCurveTo(x+24,y+4+bob,x+31,y+7+bob);c.stroke();c.globalAlpha=1;
      }else if(style==='braids'){
        drawCap();
        c.fillStyle=hair;c.beginPath();c.moveTo(x+17,y+8+bob);c.quadraticCurveTo(x+24,y+3.2+bob,x+31,y+8+bob);c.quadraticCurveTo(x+24,y+9.5+bob,x+17,y+8+bob);c.closePath();c.fill();
        for(const side of [-1,1]){
          const bx=x+24+side*9.2;
          for(let i=0;i<4;i++){const ox=side*(i%2?1.1:-.6);ellipse(c,bx+ox,y+15+i*4.5+bob,3.1-i*.22,3.4,hair);ellipse(c,bx+ox-.7,y+14.8+i*4.5+bob,1.1,.9,hairLight)}
          c.fillStyle=look.trim;c.fillRect(bx-2.2,y+30.5+bob,4.4,2);
          ellipse(c,bx,y+34+bob,2.3,2.7,hairDark);
        }
      }else if(style==='mohawk'){
        c.fillStyle='rgba(30,22,18,.18)';c.beginPath();c.ellipse(x+24,y+11+bob,9.8,5.8,0,0,Math.PI*2);c.fill();
        c.fillStyle=hair;
        c.beginPath();c.moveTo(x+20,y+11.5+bob);c.lineTo(x+18.5,y+2.5+bob);c.lineTo(x+22,y+4.5+bob);c.lineTo(x+24,y-3.5+bob);c.lineTo(x+26,y+4.5+bob);c.lineTo(x+29.5,y+2.5+bob);c.lineTo(x+28,y+11.5+bob);c.quadraticCurveTo(x+24,y+9+bob,x+20,y+11.5+bob);c.closePath();c.fill();
        c.strokeStyle=hairLight;c.globalAlpha=.6;c.lineWidth=1.4;c.beginPath();c.moveTo(x+23,y+2+bob);c.quadraticCurveTo(x+24,y+6+bob,x+24,y+10+bob);c.stroke();c.globalAlpha=1;
        c.fillStyle=hairDark;for(const [dx,dy] of [[-8,7],[-6.5,10],[8,7],[6.5,10]])ellipse(c,x+24+dx,y+dy+bob,.9,.7,hairDark);
      }else if(style==='afro'){
        c.fillStyle=hair;
        for(const [ox,oy,r] of [[16,7,4.3],[20,4.5,4.6],[24,3.6,4.8],[28,4.5,4.6],[32,7,4.3]])ellipse(c,x+ox,y+oy+bob,r,r,hair);
        c.beginPath();c.moveTo(x+14.5,y+15+bob);c.quadraticCurveTo(x+15,y+8+bob,x+24,y+7.5+bob);c.quadraticCurveTo(x+33,y+8+bob,x+33.5,y+15+bob);c.quadraticCurveTo(x+29,y+10.5+bob,x+24,y+10.5+bob);c.quadraticCurveTo(x+19,y+10.5+bob,x+14.5,y+15+bob);c.closePath();c.fill();
        c.strokeStyle=hairLight;c.globalAlpha=.4;c.lineWidth=1.3;c.beginPath();c.moveTo(x+17,y+5.5+bob);c.quadraticCurveTo(x+24,y+1.5+bob,x+31,y+5.5+bob);c.stroke();c.globalAlpha=1;
      }else if(style==='twintails'){
        drawCap();
        c.fillStyle=hair;c.beginPath();c.moveTo(x+17,y+8+bob);c.quadraticCurveTo(x+24,y+3.5+bob,x+31,y+8+bob);c.quadraticCurveTo(x+24,y+9.5+bob,x+17,y+8+bob);c.closePath();c.fill();
        for(const side of [-1,1]){
          const bx=x+24+side*14.5;
          ellipse(c,bx,y+13+bob,2.2,2.6,look.trim);
          ellipse(c,bx-side*1.5,y+12.4+bob,1.2,1.6,look.trim);
        }
      }
      if(style!=='mohawk'&&style!=='afro'&&style!=='braids'){
        c.globalAlpha=.45;c.strokeStyle=hairLight;c.lineWidth=1.4;c.lineCap='round';c.beginPath();c.moveTo(x+17.5,y+6.4+bob);c.quadraticCurveTo(x+23,y+3.4+bob,x+29,y+6+bob);c.stroke();c.globalAlpha=1;
      }
    }

    // Tool or weapon in the right hand.
    if(!trader){
      c.save();c.translate(x+37,y+28.5+bob);
      c.rotate(active?(kind==='fish'?-.4+actionP*.9:-1.1+actionP*2.2):.5);
      c.scale(active?1:.68,active?1:.68);
      handTool(c,kind,pose.weapon);c.restore();
    }
    if(!trader&&!pose.preview){c.strokeStyle='#f5d99a';c.lineWidth=1.5;c.beginPath();c.arc(x+24,y+24+bob,14,.1,3);c.stroke();c.fillStyle='#e9c879';c.beginPath();c.moveTo(x+24,y-13);c.lineTo(x+29,y-5);c.lineTo(x+24,y-8);c.lineTo(x+19,y-5);c.closePath();c.fill()}
    else if(trader){c.fillStyle='#f5dd9a';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText('TRADE',x+24,y-6);c.textAlign='start'}
  }
  function rsHero(c,x,y,trader,now,pose={}){
    const walking=pose.moving&&!trader;
    const bob=trader?0:walking?Math.abs(Math.sin(now/95))*1.8:Math.sin(now/560)*.55;
    const step=walking?Math.sin(now/95)*3:0;
    const swing=walking?Math.sin(now/95)*2.4:0;
    const skin='#dfa878',skinShade='#b87f53',skinLight='#f2c99e';
    const hairKey=pose.hairColor||'#6a4229';
    const hair=/^#[0-9a-f]{3,6}$/i.test(hairKey)?hairKey:'#6a4229';
    const hairDark=shadeColor(hair,-46),hairMid=shadeColor(hair,-16),hairLight=shadeColor(hair,38);
    const styles=['short','long','ponytail','bun','spiky','bob','braids','mohawk','afro','twintails'];
    const style=styles.includes(pose.hairStyle)?pose.hairStyle:'short';
    const look=trader
      ? {tunic:'#7a6247',tunicLight:'#987c5c',shade:'#4f3e2d',trim:'#d6b87a',sleeve:'#6c563f',pants:'#3b332b',boot:'#3c2c22',bootLight:'#5e4734',metal:false}
      : (ARMOR_LOOKS[pose.armor]||ARMOR_LOOKS.cloth);
    const armor=trader?'cloth':(ARMOR_LOOKS[pose.armor]?pose.armor:'cloth');
    const active=!trader&&pose.action&&['tree','rock','fish','combat','magic'].includes(pose.action.kind)&&now-pose.action.at>=0&&now-pose.action.at<450;
    const kind=active?pose.action.kind:'combat';
    const actionP=active?(now-pose.action.at)/450:0;
    const blink=!trader&&!pose.preview&&(now%4600<110);
    const metal=armor==='steel'
      ? {base:'#bfd0df',light:'#eef5fb',dark:'#5f7488',trim:'#d8bd76',accent:'#4f7fb5'}
      : armor==='antidragon'
        ? {base:'#8f322b',light:'#c9583f',dark:'#43191f',trim:'#edbd68',accent:'#ff983f'}
        : {base:'#a5b2b7',light:'#d9e3e4',dark:'#5b6c74',trim:'#e0bc6e',accent:'#eff6f6'};
    const isPlate=!trader&&(armor==='iron'||armor==='steel'||armor==='antidragon');

    // Flat ground shadow.
    ellipse(c,x+24,y+43.5,13,4.2,'#0c1f1988');
    ellipse(c,x+24,y+43,9.5,2.8,'#07151066');

    // Hair volume behind the body.
    if(!trader){
      if(style==='long'){
        ellipse(c,x+24,y+17+bob,9.2,14.2,hairDark);
        ellipse(c,x+16.2,y+19+bob,3.4,10,hairDark);ellipse(c,x+31.8,y+19+bob,3.4,10,hairDark);
        ellipse(c,x+22,y+14+bob,6.4,9,hairMid);
      }else if(style==='bob'){
        ellipse(c,x+24,y+12+bob,8.4,8.4,hairDark);
        ellipse(c,x+16.4,y+14+bob,2.8,5.2,hairDark);ellipse(c,x+31.6,y+14+bob,2.8,5.2,hairDark);
      }else if(style==='afro'){
        ellipse(c,x+24,y+8+bob,10.2,9.2,hairDark);
        for(const [ox,oy,r] of [[24,1,5.4],[16,5,5.2],[32,5,5.2],[12,12,4.6],[36,12,4.6]])ellipse(c,x+ox,y+oy+bob,r,r,hairMid);
      }else if(style==='twintails'){
        for(const side of [-1,1]){
          const tx=x+24+side*11.2;
          c.fillStyle=hairDark;c.beginPath();c.ellipse(tx,y+17+bob,3.3,9.4,side*.2,0,Math.PI*2);c.fill();
          ellipse(c,tx+side*1.4,y+26.5+bob,2.8,4, hairDark);
          c.strokeStyle=hairLight;c.globalAlpha=.4;c.lineWidth=1.1;c.beginPath();c.moveTo(tx,y+12+bob);c.quadraticCurveTo(tx+side*2.5,y+19+bob,tx+side*1.4,y+25+bob);c.stroke();c.globalAlpha=1;
        }
      }else if(style==='ponytail'){
        c.fillStyle=hairDark;c.beginPath();c.moveTo(x+30.5,y+7.5+bob);c.quadraticCurveTo(x+38.5,y+11+bob,x+35.8,y+23.5+bob);c.quadraticCurveTo(x+33,y+19+bob,x+31.2,y+12.5+bob);c.closePath();c.fill();
        ellipse(c,x+35.4,y+25+bob,2.8,3.6,hairDark);
        c.strokeStyle=hairLight;c.globalAlpha=.4;c.lineWidth=1.1;c.beginPath();c.moveTo(x+33,y+11.5+bob);c.quadraticCurveTo(x+35.5,y+16+bob,x+34.5,y+22+bob);c.stroke();c.globalAlpha=1;
      }
    }

    // Blocky legs and boots, with a simple walk cycle.
    const drawLeg=(lx,st,side)=>{
      const ly=y+28+bob*.15;
      const leg=[[lx-3.1+st,ly],[lx+3.1+st,ly],[lx+2.8+st,ly+10.6],[lx-2.8+st,ly+10.6]];
      poly(c,leg,look.pants);
      c.strokeStyle='#241c16aa';c.lineWidth=.8;c.beginPath();c.moveTo(...leg[0]);for(let i=1;i<leg.length;i++)c.lineTo(...leg[i]);c.closePath();c.stroke();
      c.fillStyle='rgba(0,0,0,.14)';c.fillRect(lx+(side<0?1.1:-2.5)+st,ly+1,1.5,9);
      if(isPlate){
        const g=armor==='steel'?{c:'#8ea3b8',l:'#dbe7f2'}:armor==='antidragon'?{c:'#5b2326',l:'#e5ae59'}:{c:'#7f8d93',l:'#bcc8cb'};
        c.fillStyle=g.c;c.fillRect(lx-2.6+st,ly+4.6,5.2,5.4);
        c.fillStyle=g.l;c.fillRect(lx+(side<0?-2.2:1)+st,ly+4.8,1.2,4.6);
      }else if(look.metal){c.fillStyle='rgba(255,255,255,.18)';c.fillRect(lx+(side<0?-2.5:1.2)+st,ly+4,1.2,5.5)}
      const foot=[[lx-3.6+st,ly+9.4],[lx+3.6+st,ly+9.4],[lx+4.3+st+side*.8,ly+11.8],[lx+4.1+st+side*1.2,ly+13.6],[lx-4+st+side*.5,ly+13.6],[lx-3.7+st,ly+11.4]];
      poly(c,foot,look.boot);
      c.strokeStyle='#1d1511cc';c.lineWidth=.8;c.beginPath();c.moveTo(...foot[0]);for(let i=1;i<foot.length;i++)c.lineTo(...foot[i]);c.closePath();c.stroke();
      c.fillStyle=look.bootLight;c.fillRect(lx-2.9+st,ly+9.6,5.8,1.4);
      c.fillStyle='#211815';c.fillRect(lx-4+st+side*.5,ly+12.7,8,1.1);
      if(look.metal)ellipse(c,lx+side*.6+st,ly+11.7,1.8,.9,'#e8f1f3aa');
    };
    drawLeg(18.8,step,-1);drawLeg(29.2,-step,1);

    // Broad-shouldered, tapered torso with flat low-poly shading.
    c.fillStyle=look.shade;
    c.beginPath();c.moveTo(x+14.4,y+17.2+bob);c.lineTo(x+24,y+15.4+bob);c.lineTo(x+33.6,y+17.2+bob);c.lineTo(x+32,y+30.6+bob);c.lineTo(x+24,y+32.2+bob);c.lineTo(x+16,y+30.6+bob);c.closePath();c.fill();
    poly(c,[[x+15.5,y+17.5+bob],[x+24,y+16.1+bob],[x+32.5,y+17.5+bob],[x+31.2,y+29.7+bob],[x+24,y+31.2+bob],[x+16.8,y+29.7+bob]],look.tunic);
    c.strokeStyle='#2a2019aa';c.lineWidth=1;c.beginPath();c.moveTo(x+14.4,y+17.2+bob);c.lineTo(x+24,y+15.4+bob);c.lineTo(x+33.6,y+17.2+bob);c.lineTo(x+32,y+30.6+bob);c.lineTo(x+24,y+32.2+bob);c.lineTo(x+16,y+30.6+bob);c.closePath();c.stroke();

    if(isPlate){
      poly(c,[[x+16.2,y+18.1+bob],[x+24,y+16.8+bob],[x+31.8,y+18.1+bob],[x+30.8,y+28.8+bob],[x+24,y+30.5+bob],[x+17.2,y+28.8+bob]],metal.base);
      poly(c,[[x+16.7,y+18.4+bob],[x+24,y+17.2+bob],[x+24,y+29.4+bob],[x+17.5,y+28.2+bob]],metal.light);
      c.strokeStyle=metal.dark;c.lineWidth=1;c.beginPath();c.moveTo(x+16.2,y+18.1+bob);c.lineTo(x+24,y+16.8+bob);c.lineTo(x+31.8,y+18.1+bob);c.lineTo(x+30.8,y+28.8+bob);c.lineTo(x+24,y+30.5+bob);c.lineTo(x+17.2,y+28.8+bob);c.closePath();c.stroke();
      c.strokeStyle=metal.accent;c.lineWidth=1.1;c.beginPath();c.moveTo(x+24,y+17.6+bob);c.lineTo(x+24,y+29.6+bob);c.stroke();
      c.strokeStyle=metal.dark+'99';c.lineWidth=.8;
      for(const ly of [23,26.1]){c.beginPath();c.moveTo(x+18.2,y+ly+bob);c.quadraticCurveTo(x+24,y+ly+1.4+bob,x+29.8,y+ly+bob);c.stroke()}
      c.strokeStyle=metal.trim;c.lineWidth=1.8;c.beginPath();c.moveTo(x+16.8,y+28.5+bob);c.quadraticCurveTo(x+24,y+31.2+bob,x+31.2,y+28.5+bob);c.stroke();
      for(const rx of [18.5,29.5])ellipse(c,rx,y+20.3+bob,.9,.9,metal.accent);
      if(armor==='steel'){
        poly(c,[[x+24,y+19.2+bob],[x+27,y+22.4+bob],[x+24,y+26.8+bob],[x+21,y+22.4+bob]],'#4f7fb5');
        ellipse(c,x+24,y+22.5+bob,1.2,1.7,'#b9ddff');
      }else if(armor==='antidragon'){
        c.strokeStyle='#f0b26688';c.lineWidth=.8;
        for(const [dy,hh] of [[21,4],[24.3,4.7],[27,5.2]]){c.beginPath();c.moveTo(x+24-hh,y+dy+bob);c.quadraticCurveTo(x+24,y+dy+1.7+bob,x+24+hh,y+dy+bob);c.stroke()}
        poly(c,[[x+24,y+19.2+bob],[x+27.2,y+22.2+bob],[x+24,y+27.3+bob],[x+20.8,y+22.2+bob]],'#f1c56d');
        ellipse(c,x+24,y+22.8+bob,1.2,1.9,'#ff8b3d');
        c.strokeStyle='#f1c56d';c.lineWidth=.8;c.beginPath();c.moveTo(x+20.8,y+22.2+bob);c.lineTo(x+18.8,y+20.8+bob);c.moveTo(x+27.2,y+22.2+bob);c.lineTo(x+29.2,y+20.8+bob);c.stroke();
      }
    }else if(!trader&&armor==='leather'){
      poly(c,[[x+16.6,y+18.2+bob],[x+24,y+16.8+bob],[x+31.4,y+18.2+bob],[x+30.6,y+28.8+bob],[x+24,y+30.4+bob],[x+17.4,y+28.8+bob]],'#9a6339');
      poly(c,[[x+24,y+17.4+bob],[x+31,y+18.6+bob],[x+30,y+28.4+bob],[x+24,y+29.8+bob]],'#84522f');
      c.strokeStyle='#5a3820';c.lineWidth=1.8;c.beginPath();c.moveTo(x+17.5,y+18.8+bob);c.lineTo(x+30.2,y+28+bob);c.stroke();
      c.strokeStyle='#e2bf85aa';c.lineWidth=.9;c.setLineDash([1.8,1.8]);c.beginPath();c.moveTo(x+18.4,y+21+bob);c.lineTo(x+18.4,y+28+bob);c.moveTo(x+29.4,y+21+bob);c.lineTo(x+29.4,y+28+bob);c.stroke();c.setLineDash([]);
      ellipse(c,x+26.6,y+21.6+bob,1.3,1.3,'#e8c987');ellipse(c,x+21.8,y+21.6+bob,1.3,1.3,'#e8c987');
      c.strokeStyle=look.trim;c.lineWidth=1.5;c.beginPath();c.moveTo(x+17,y+28.4+bob);c.quadraticCurveTo(x+24,y+30.8+bob,x+31,y+28.4+bob);c.stroke();
    }else{
      c.fillStyle=look.trim;
      c.beginPath();c.moveTo(x+20,y+16.8+bob);c.lineTo(x+24,y+21.4+bob);c.lineTo(x+28,y+16.8+bob);c.lineTo(x+26.2,y+16.8+bob);c.lineTo(x+24,y+19.4+bob);c.lineTo(x+21.8,y+16.8+bob);c.closePath();c.fill();
      c.strokeStyle=look.shade;c.lineWidth=1;c.beginPath();c.moveTo(x+24,y+20.8+bob);c.lineTo(x+24,y+28.6+bob);c.stroke();
      c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=.8;c.beginPath();c.moveTo(x+18.5,y+21+bob);c.lineTo(x+18.2,y+28+bob);c.moveTo(x+29.5,y+21+bob);c.lineTo(x+29.8,y+28+bob);c.stroke();
    }

    // Belt for cloth and leather; plate armor covers the waist.
    if(!isPlate){c.fillStyle=trader?'#4d3625':'#4a3323';c.fillRect(x+15.5,y+28.4+bob,17,3.4);c.fillStyle=look.trim;c.fillRect(x+22.4,y+28+bob,3.4,4.2);}

    // Straight, slightly blocky arms with large hands.
    for(const side of [-1,1]){
      const sw=side*swing;
      const sx=x+24+side*11.2+sw*.55,top=y+17.5+bob;
      poly(c,[[sx-side*2.7,top],[sx+side*2.9,top],[sx+side*3.2,top+12.8],[sx-side*2.5,top+12.8]],look.shade);
      const arm=[[sx-side*2.9+side*.5,top+.5],[sx+side*3.1-side*.5,top+.5],[sx+side*3.2-side*.4,top+12],[sx-side*2.4+side*.5,top+12]];
      poly(c,arm,look.sleeve);
      c.strokeStyle='#241c16aa';c.lineWidth=.8;c.beginPath();c.moveTo(...arm[0]);for(let i=1;i<arm.length;i++)c.lineTo(...arm[i]);c.closePath();c.stroke();
      if(isPlate){
        if(armor==='steel'){c.fillStyle='#8ea3b8';c.fillRect(sx-3,top+7.6,6,4.8);c.fillStyle='#e8f1f9';c.fillRect(sx+(side<0?-2.4:1.1),top+7.7,1.4,4.6);c.fillStyle='#4f7fb5';c.fillRect(sx-3,top+11.6,6,1)}
        else if(armor==='antidragon'){c.fillStyle='#5f2428';c.fillRect(sx-3,top+7.6,6,4.8);c.fillStyle='#e5ae59';c.fillRect(sx-3,top+11.4,6,1.2);c.fillStyle='#b34736';c.fillRect(sx-2.6,top+7.8,5.2,3.4)}
        else{c.fillStyle='#8c9aa0';c.fillRect(sx-3,top+7.6,6,4.8);c.fillStyle='#c7d4d7';c.fillRect(sx+(side<0?-2.4:1.1),top+7.7,1.4,4.6)}
      }else if(!trader&&armor==='leather'){
        c.strokeStyle='#5d3a22';c.lineWidth=1.4;c.beginPath();c.moveTo(sx-2.6,top+10.2);c.lineTo(sx+2.6,top+10.2);c.stroke();
      }
      const hx2=sx+side*.55,hy2=top+15.2;
      const hand=[[hx2-3,hy2-1.6],[hx2+3,hy2-1.6],[hx2+2.8,hy2+4.2],[hx2-2.8,hy2+4.2]];
      poly(c,hand,skin);
      c.strokeStyle='#3c2c22aa';c.lineWidth=.8;c.beginPath();c.moveTo(...hand[0]);for(let i=1;i<hand.length;i++)c.lineTo(...hand[i]);c.closePath();c.stroke();
      c.fillStyle=skinShade;c.fillRect(hx2+side*1.2,hy2-1.4,1.4,5.2);
      c.fillStyle='rgba(255,255,255,.16)';c.fillRect(hx2-2.4,hy2-1.3,1.6,2.2);
    }

    // Kite shield in the off-hand for armored outfits.
    if(!trader&&armor!=='cloth'){
      const sh=armor==='steel'?{outer:'#5f7488',face:'#c5d5e3',edge:'#d8bd76',boss:'#4f7fb5'}:armor==='antidragon'?{outer:'#43191f',face:'#8f322b',edge:'#edbd68',boss:'#ff983f'}:armor==='iron'?{outer:'#5b6c74',face:'#a5b2b7',edge:'#d6c08a',boss:'#e6eef0'}:{outer:'#5d3a22',face:'#8f5d36',edge:'#d9b77b',boss:'#e8c987'};
      const bx=x+11.4,by=y+26.6+bob;
      poly(c,[[bx-4.5,by-5.2],[bx+3.3,by-5.2],[bx+3.8,by+1.5],[bx-0.6,by+7.2],[bx-4.8,by+1.5]],sh.outer);
      poly(c,[[bx-3.6,by-4.4],[bx+2.6,by-4.4],[bx+3,by+1.1],[bx-0.6,by+5.9],[bx-4,by+1.1]],sh.face);
      c.strokeStyle=sh.edge;c.lineWidth=1;c.beginPath();c.moveTo(bx-3.6,by-4.4);c.lineTo(bx+2.6,by-4.4);c.lineTo(bx+3,by+1.1);c.lineTo(bx-0.6,by+5.9);c.lineTo(bx-4,by+1.1);c.closePath();c.stroke();
      ellipse(c,bx-.5,by+.1,1.4,1.7,sh.boss);
      c.strokeStyle=sh.edge;c.lineWidth=.8;c.beginPath();c.moveTo(bx-.5,by-4);c.lineTo(bx-.5,by+4.4);c.moveTo(bx-3,by+.1);c.lineTo(bx+2,by+.1);c.stroke();
    }

    // Flat shoulder pads.
    for(const sx of [13.5,34.5]){
      const side=sx<24?-1:1;
      if(isPlate){
        if(armor==='antidragon'){
          poly(c,[[x+sx+side*1.5,y+18+bob],[x+sx+side*6.5,y+12+bob],[x+sx+side*4.8,y+19.2+bob]],'#e7b45c');
          poly(c,[[x+sx-4.8,y+18+bob],[x+sx+4.8,y+18+bob],[x+sx+4,y+22.8+bob],[x+sx-4,y+22.8+bob]],'#7a2825');
          poly(c,[[x+sx-4.4,y+18.2+bob],[x+sx+4.4,y+18.2+bob],[x+sx+3.4,y+20.4+bob],[x+sx-3.4,y+20.4+bob]],'#b34736');
          c.strokeStyle='#f0c36e';c.lineWidth=1;c.beginPath();c.moveTo(x+sx-4,y+22.8+bob);c.lineTo(x+sx+4,y+22.8+bob);c.stroke();
          ellipse(c,x+sx,y+21+bob,1,1,'#ff983f');
        }else{
          const padBase=armor==='steel'?'#bfd0df':'#a5b2b7',padLight=armor==='steel'?'#eef5fb':'#d9e3e4';
          poly(c,[[x+sx-5.2,y+18+bob],[x+sx+5.2,y+18+bob],[x+sx+4.4,y+23.4+bob],[x+sx-4.4,y+23.4+bob]],armor==='steel'?'#5f7488':'#5b6c74');
          poly(c,[[x+sx-4.6,y+18.3+bob],[x+sx+4.6,y+18.3+bob],[x+sx+3.8,y+22.6+bob],[x+sx-3.8,y+22.6+bob]],padBase);
          poly(c,[[x+sx-3.8,y+18.6+bob],[x+sx+3.8,y+18.6+bob],[x+sx+3,y+20.6+bob],[x+sx-3,y+20.6+bob]],padLight);
          c.strokeStyle=metal.trim;c.lineWidth=1;c.beginPath();c.moveTo(x+sx-4,y+22.6+bob);c.lineTo(x+sx+4,y+22.6+bob);c.stroke();
          ellipse(c,x+sx,y+21.2+bob,1,1,metal.accent);
        }
      }else if(!trader&&armor==='leather'){
        poly(c,[[x+sx-4.4,y+18+bob],[x+sx+4.4,y+18+bob],[x+sx+3.8,y+22.2+bob],[x+sx-3.8,y+22.2+bob]],'#7f5130');
        c.fillStyle='#c08a58aa';c.fillRect(x+sx-3.2,y+18.4+bob,6.4,1.4);
        ellipse(c,x+sx,y+21.2+bob,.9,.9,'#e8c987');
      }
    }

    // Neck, blocky ears, and an angular RuneScape-style head.
    c.fillStyle=skinShade;c.fillRect(x+21.2,y+14.2+bob,5.6,4.3);
    c.fillStyle=skin;c.fillRect(x+17,y+9.8+bob,2.2,3.4);c.fillRect(x+28.8,y+9.8+bob,2.2,3.4);
    c.strokeStyle='#4a342566';c.lineWidth=.8;c.strokeRect(x+17,y+9.9+bob,2.1,3.2);c.strokeRect(x+28.9,y+9.9+bob,2.1,3.2);
    c.fillStyle=skinShade;c.fillRect(x+17.7,y+11+bob,.9,1.8);c.fillRect(x+29.4,y+11+bob,.9,1.8);
    const head=[[x+18.2,y+4.3+bob],[x+29.8,y+4.3+bob],[x+30.3,y+5.3+bob],[x+30.3,y+12+bob],[x+29.4,y+14+bob],[x+27.3,y+16.3+bob],[x+24,y+17.1+bob],[x+20.7,y+16.3+bob],[x+18.6,y+14+bob],[x+17.7,y+12+bob],[x+17.7,y+5.3+bob]];
    poly(c,head,skin);
    poly(c,[[x+28.4,y+5.4+bob],[x+29.4,y+5.4+bob],[x+29.4,y+11.8+bob],[x+28.5,y+13.8+bob],[x+26.9,y+15.6+bob],[x+26.6,y+13.6+bob],[x+27.8,y+11.6+bob]],'#d0976b');
    c.strokeStyle='#4a342566';c.lineWidth=.9;c.beginPath();c.moveTo(...head[0]);for(let i=1;i<head.length;i++)c.lineTo(...head[i]);c.closePath();c.stroke();
    ellipse(c,x+24,y+15.7+bob,4.1,.9,'#b87f5355');

    // Simple flat OSRS face: small dark eyes, short brows, strong nose, flat mouth.
    for(const dx of [-2.45,2.45]){
      if(blink){c.strokeStyle='#3a2a22';c.lineWidth=1;c.lineCap='round';c.beginPath();c.moveTo(x+24+dx-1.1,y+10.5+bob);c.lineTo(x+24+dx+1.1,y+10.5+bob);c.stroke()}
      else{
        ellipse(c,x+24+dx,y+10.4+bob,1.05,1.25,'#f7f0e2');
        ellipse(c,x+24+dx,y+10.5+bob,.72,.95,'#2e2a25');
        ellipse(c,x+24+dx-.3,y+10+bob,.26,.3,'#ffffff');
      }
      c.strokeStyle='#4a352b';c.lineWidth=.9;c.lineCap='round';c.beginPath();c.moveTo(x+24+dx-1.5,y+8.8+bob);c.lineTo(x+24+dx+1.5,y+8.8+bob);c.stroke();
    }
    // Prominent angular nose.
    poly(c,[[x+23.6,y+9.9+bob],[x+24.8,y+9.9+bob],[x+25.2,y+13.1+bob],[x+24.2,y+14+bob],[x+23.1,y+13.4+bob]],skin);
    c.strokeStyle=skinShade;c.lineWidth=.95;c.lineCap='round';c.beginPath();c.moveTo(x+24.8,y+10.3+bob);c.lineTo(x+25.1,y+13+bob);c.lineTo(x+24.2,y+13.9+bob);c.lineTo(x+23.2,y+13.3+bob);c.stroke();
    c.strokeStyle='#8f5343';c.lineWidth=1.1;c.beginPath();c.moveTo(x+22.2,y+15.25+bob);c.lineTo(x+25.8,y+15.25+bob);c.stroke();

    // Hair on the small head.
    if(trader){
      poly(c,[[x+17,y+7+bob],[x+31,y+7+bob],[x+29,y+2+bob],[x+19,y+2+bob]],'#463930');
      c.fillStyle='#e2bd6d';c.fillRect(x+19,y+6.5+bob,10,1.6);
    }else{
      const drawCap=()=>{
        c.fillStyle=hair;
        c.beginPath();c.moveTo(x+17.7,y+8.6+bob);c.lineTo(x+18.2,y+4.8+bob);c.lineTo(x+20.6,y+3.2+bob);c.lineTo(x+24,y+2.9+bob);c.lineTo(x+27.4,y+3.2+bob);c.lineTo(x+29.8,y+4.8+bob);c.lineTo(x+30.3,y+8.6+bob);c.lineTo(x+28.5,y+6.6+bob);c.lineTo(x+24,y+7+bob);c.lineTo(x+19.5,y+6.6+bob);c.closePath();c.fill();
        c.strokeStyle=hairDark;c.lineWidth=.75;c.stroke();
      };
      const sideburn=side=>poly(c,[[x+24+side*6.6,y+8.5+bob],[x+24+side*6.3,y+12+bob],[x+24+side*5.2,y+10.8+bob],[x+24+side*5.4,y+7.8+bob]],hair);
      if(style==='short'){
        drawCap();sideburn(-1);sideburn(1);
        c.strokeStyle=hairLight;c.globalAlpha=.45;c.lineWidth=1.1;c.beginPath();c.moveTo(x+18.8,y+5.8+bob);c.quadraticCurveTo(x+23,y+3.2+bob,x+28.4,y+5.4+bob);c.stroke();c.globalAlpha=1;
      }else if(style==='long'){
        drawCap();
        poly(c,[[x+17.6,y+8+bob],[x+16.8,y+20.5+bob],[x+19.4,y+22+bob],[x+20.2,y+9.4+bob]],hair);
        poly(c,[[x+30.4,y+8+bob],[x+31.2,y+20.5+bob],[x+28.6,y+22+bob],[x+27.8,y+9.4+bob]],hair);
        c.strokeStyle=hairLight;c.globalAlpha=.4;c.lineWidth=1;c.beginPath();c.moveTo(x+18.4,y+12+bob);c.lineTo(x+18.2,y+19+bob);c.moveTo(x+29.6,y+12+bob);c.lineTo(x+29.8,y+19+bob);c.stroke();c.globalAlpha=1;
      }else if(style==='ponytail'){
        drawCap();sideburn(-1);
        ellipse(c,x+31.2,y+8.2+bob,1.6,2.1,look.trim);
      }else if(style==='bun'){
        drawCap();
        ellipse(c,x+24,y+1.6+bob,4.2,3.6,hairDark);ellipse(c,x+24,y+1.4+bob,3.2,2.7,hair);ellipse(c,x+23,y+.7+bob,1.2,.7,hairLight);
      }else if(style==='spiky'){
        drawCap();
        for(const [px,py,tx,ty] of [[18.4,6.2,19.6,-1.2],[21,4.6,23.2,-3],[24,4.4,26.4,-2.6],[27,4.8,29.2,-.6],[29.4,6.4,30.4,.8]]){poly(c,[[x+px-1.5,y+py+bob],[x+tx,y+ty+bob],[x+px+1.5,y+py+bob]],hair);}
        c.strokeStyle=hairLight;c.globalAlpha=.45;c.lineWidth=.9;c.beginPath();c.moveTo(x+21,y+4+bob);c.lineTo(x+23,y+1+bob);c.stroke();c.globalAlpha=1;
      }else if(style==='bob'){
        drawCap();
        ellipse(c,x+17.5,y+11.6+bob,2.7,4.8,hair);ellipse(c,x+30.5,y+11.6+bob,2.7,4.8,hair);
        poly(c,[[x+18.6,y+6.6+bob],[x+24,y+8.8+bob],[x+29.4,y+6.6+bob],[x+29,y+5.2+bob],[x+19,y+5.2+bob]],hair);
      }else if(style==='braids'){
        drawCap();
        for(const side of [-1,1]){
          const bx=x+24+side*8.6;
          for(let i=0;i<4;i++){const ox=side*(i%2?.8:-.5);ellipse(c,bx+ox,y+11.5+i*3.7+bob,2,2.4,i%2?hairMid:hair)}
          c.fillStyle=look.trim;c.fillRect(bx-1.8,y+26+bob,3.6,1.7);
          ellipse(c,bx-0.6,y+28.5+bob,1.8,2,hairDark);
        }
        poly(c,[[x+19,y+6.5+bob],[x+24,y+8.8+bob],[x+29,y+6.5+bob],[x+28.6,y+5+bob],[x+19.4,y+5+bob]],hair);
      }else if(style==='mohawk'){
        // Bare scalp stubble under a clean, flat two-tone mohawk fin.
        c.fillStyle=hairDark;c.globalAlpha=.14;c.beginPath();c.moveTo(x+18.1,y+8.2+bob);c.lineTo(x+19,y+4.8+bob);c.lineTo(x+24,y+3.8+bob);c.lineTo(x+29,y+4.8+bob);c.lineTo(x+29.9,y+8.2+bob);c.lineTo(x+27,y+6.6+bob);c.lineTo(x+24,y+7+bob);c.lineTo(x+21,y+6.6+bob);c.closePath();c.fill();c.globalAlpha=1;
        const fin=[[x+21.4,y+7.8+bob],[x+21.2,y+2.4+bob],[x+22.8,y+3.5+bob],[x+24,y-3+bob],[x+25.2,y+3.5+bob],[x+26.8,y+2.4+bob],[x+26.6,y+7.8+bob]];
        poly(c,fin,hair);
        c.strokeStyle=hairDark;c.lineWidth=.85;c.beginPath();c.moveTo(...fin[0]);for(let i=1;i<fin.length;i++)c.lineTo(...fin[i]);c.closePath();c.stroke();
        poly(c,[[x+24.1,y-1.8+bob],[x+25.2,y+3.5+bob],[x+26.8,y+2.4+bob],[x+26.5,y+7+bob],[x+24.4,y+7.1+bob],[x+24.4,y+2.8+bob]],hairDark);
      }else if(style==='afro'){
        for(const [ox,oy,r] of [[17,5.4,4.2],[21,3,4.4],[24.5,2.4,4.6],[28.2,3.4,4.2],[31.2,6,3.8]])ellipse(c,x+ox,y+oy+bob,r,r,hair);
        c.fillStyle=hair;c.beginPath();c.moveTo(x+18.2,y+8.2+bob);c.quadraticCurveTo(x+19,y+5.4+bob,x+24,y+5.2+bob);c.quadraticCurveTo(x+29.2,y+5.4+bob,x+30,y+8.2+bob);c.quadraticCurveTo(x+27.5,y+6.8+bob,x+24,y+6.8+bob);c.quadraticCurveTo(x+20.5,y+6.8+bob,x+18.2,y+8.2+bob);c.closePath();c.fill();
        c.strokeStyle=hairLight;c.globalAlpha=.4;c.lineWidth=1;c.beginPath();c.moveTo(x+19.5,y+4+bob);c.quadraticCurveTo(x+24,y+.6+bob,x+29,y+4.4+bob);c.stroke();c.globalAlpha=1;
      }else if(style==='twintails'){
        drawCap();
        for(const side of [-1,1]){
          const bx=x+24+side*9.2;
          ellipse(c,bx,y+9.6+bob,1.6,2,hair);
          c.fillStyle=look.trim;c.fillRect(bx-1.5,y+10.8+bob,3,1.5);
          ellipse(c,bx+side*1.2,y+13+bob,2.2,3.4,hair);
        }
        poly(c,[[x+19,y+6.4+bob],[x+24,y+8.2+bob],[x+29,y+6.4+bob],[x+28.5,y+5+bob],[x+19.5,y+5+bob]],hair);
      }
    }

    // Sword or tool held in the right hand.
    if(!trader){
      c.save();c.translate(x+35.2+swing*.55,y+33.2+bob);
      c.rotate(active?(kind==='fish'?-.4+actionP*.9:-1.1+actionP*2.2):.35);
      c.scale(active?1:.7,active?1:.7);
      handTool(c,kind,pose.weapon);c.restore();
    }
    if(!trader&&!pose.preview){c.strokeStyle='#f5d99a';c.lineWidth=1.5;c.beginPath();c.arc(x+24,y+24+bob,14,.1,3);c.stroke();c.fillStyle='#e9c879';c.beginPath();c.moveTo(x+24,y-13);c.lineTo(x+29,y-5);c.lineTo(x+24,y-8);c.lineTo(x+19,y-5);c.closePath();c.fill()}
  }
  function classicHero(c,x,y,trader,now,pose={}){
    const walking=pose.moving&&!trader;
    const bob=trader?0:walking?Math.abs(Math.sin(now/105))*1.5:Math.sin(now/620)*.35;
    const step=walking?Math.sin(now/105)*3:0;
    const swing=walking?Math.sin(now/105)*2.6:0;
    const skin='#d9a273',skinShade='#b37b50',skinLight='#ebb98b';
    const hairKey=pose.hairColor||'#6a4229';
    const hair=/^#[0-9a-f]{3,6}$/i.test(hairKey)?hairKey:'#6a4229';
    const hairDark=shadeColor(hair,-46),hairMid=shadeColor(hair,-14),hairLight=shadeColor(hair,38);
    const styles=['short','long','ponytail','bun','spiky','bob','braids','mohawk','afro','twintails'];
    const style=styles.includes(pose.hairStyle)?pose.hairStyle:'short';
    const look=trader
      ? {tunic:'#7a6247',tunicLight:'#987c5c',shade:'#4f3e2d',trim:'#d6b87a',sleeve:'#6c563f',pants:'#3b332b',boot:'#3c2c22',bootLight:'#5e4734',metal:false}
      : (ARMOR_LOOKS[pose.armor]||ARMOR_LOOKS.cloth);
    const armor=trader?'cloth':(ARMOR_LOOKS[pose.armor]?pose.armor:'cloth');
    const isPlate=!trader&&(armor==='iron'||armor==='steel'||armor==='antidragon');
    const active=!trader&&pose.action&&['tree','rock','fish','combat','magic'].includes(pose.action.kind)&&now-pose.action.at>=0&&now-pose.action.at<450;
    const kind=active?pose.action.kind:'combat';
    const actionP=active?(now-pose.action.at)/450:0;
    const blink=!trader&&!pose.preview&&(now%4800<100);
    const m=armor==='steel'
      ? {base:'#b8c9d8',light:'#e4eef6',dark:'#5a6f83',trim:'#d3b66d',accent:'#4d79a8'}
      : armor==='antidragon'
        ? {base:'#7f2b27',light:'#a94637',dark:'#3d171d',trim:'#e3b35f',accent:'#f08b36'}
        : {base:'#99a6ab',light:'#c2ced1',dark:'#56666e',trim:'#d8b46a',accent:'#e9f1f1'};
    const outline='#231b16cc';
    const strokePoly=(pts,color,w=.9)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.stroke()};

    // Flat shadow.
    ellipse(c,x+24,y+45,12.5,3.7,'#0c1f1988');
    ellipse(c,x+24,y+44.6,9,2.5,'#07151066');

    // Hair behind the body.
    if(!trader){
      if(style==='long'){
        poly(c,[[x+16.2,y+6+bob],[x+31.8,y+6+bob],[x+32,y+26+bob],[x+28,y+27+bob],[x+27.4,y+11+bob],[x+20.6,y+11+bob],[x+20,y+27+bob],[x+16,y+26+bob]],hairDark);
        poly(c,[[x+21,y+8+bob],[x+27,y+8+bob],[x+27.2,y+24+bob],[x+20.8,y+24+bob]],hairMid);
      }else if(style==='bob'){
        poly(c,[[x+16.8,y+7+bob],[x+31.2,y+7+bob],[x+31.8,y+15+bob],[x+29,y+17+bob],[x+19,y+17+bob],[x+16.2,y+15+bob]],hairDark);
      }else if(style==='afro'){
        ellipse(c,x+24,y+8+bob,10.2,8.6,hairDark);
        ellipse(c,x+24,y+6.5+bob,9,6.6,hairMid);
      }else if(style==='twintails'){
        poly(c,[[x+14.5,y+8+bob],[x+18.5,y+8+bob],[x+17.4,y+25+bob],[x+13,y+27+bob],[x+11.8,y+24+bob]],hairDark);
        poly(c,[[x+29.5,y+8+bob],[x+33.5,y+8+bob],[x+36.2,y+24+bob],[x+35,y+27+bob],[x+30.6,y+25+bob]],hairDark);
        poly(c,[[x+14.8,y+10+bob],[x+16.8,y+10+bob],[x+16,y+23+bob],[x+13.8,y+24.5+bob]],hairMid);
        poly(c,[[x+31.2,y+10+bob],[x+33.2,y+10+bob],[x+34.4,y+24.5+bob],[x+32,y+23+bob]],hairMid);
      }else if(style==='ponytail'){
        poly(c,[[x+29.5,y+5.5+bob],[x+33,y+5.5+bob],[x+36.8,y+12+bob],[x+35.6,y+23+bob],[x+32.2,y+21+bob],[x+31.3,y+11+bob]],hairDark);
        poly(c,[[x+31.8,y+8+bob],[x+33.6,y+8+bob],[x+35.1,y+13+bob],[x+34.4,y+20+bob],[x+32.8,y+18+bob]],hairMid);
      }
    }

    // Long, straight blocky legs with angular boots.
    const drawLeg=(lx,st,side)=>{
      const ly=y+28.5+bob*.15;
      const leg=[[lx-3,ly],[lx+3,ly],[lx+2.8+st*.2,ly+14],[lx-2.8+st*.2,ly+14]];
      poly(c,leg,look.pants);strokePoly(leg,outline,.8);
      c.fillStyle='rgba(0,0,0,.14)';c.fillRect(lx+(side<0?1.2:-2.5)+st*.3,ly+1,1.5,12);
      if(isPlate){
        const g=armor==='steel'?{c:'#8fa4b8',l:'#d5e2ee'}:armor==='antidragon'?{c:'#5b2326',l:'#d9a654'}:{c:'#7f8d93',l:'#b8c4c7'};
        c.fillStyle=g.c;c.fillRect(lx-2.6+st*.4,ly+6,5.2,7);
        c.fillStyle=g.l;c.fillRect(lx+(side<0?-2.2:1)+st*.4,ly+6.2,1.3,6.4);
        if(armor==='antidragon'){c.fillStyle='#e3b35f';c.fillRect(lx-2.6+st*.4,ly+12.2,5.2,1)}
      }
      const foot=[[lx-3.6+st*.3+side*.5,ly+12.7],[lx+3.6+st*.3+side*.5,ly+12.7],[lx+4.6+st*.3+side*1.3,ly+15],[lx+4.3+st*.3+side*1.5,ly+16.5],[lx-4+st*.3+side*.5,ly+16.5],[lx-3.8+st*.3+side*.5,ly+14.3]];
      poly(c,foot,look.boot);strokePoly(foot,'#1d1511cc',.8);
      c.fillStyle=look.bootLight;c.fillRect(lx-2.8+st*.3+side*.5,ly+12.9,6,1.4);
      c.fillStyle='#211815';c.fillRect(lx-3.9+st*.3+side*.5,ly+15.6,8,1);
      if(isPlate)ellipse(c,lx+side*.5+st*.3,ly+14.2,1.6,.8,'#e8f1f3aa');
    };
    drawLeg(18.5,step,-1);drawLeg(29.5,-step,1);

    // Straight broad torso, tapered at the waist.
    c.fillStyle=look.shade;
    const torso=[[x+13.5,y+16.4+bob],[x+24,y+15.2+bob],[x+34.5,y+16.4+bob],[x+31.8,y+30.4+bob],[x+24,y+31.6+bob],[x+16.2,y+30.4+bob]];
    poly(c,torso,look.shade);
    poly(c,[[x+15,y+16.8+bob],[x+24,y+15.8+bob],[x+33,y+16.8+bob],[x+30.8,y+29.6+bob],[x+24,y+30.8+bob],[x+17.2,y+29.6+bob]],look.tunic);
    strokePoly(torso,outline,.9);

    if(isPlate){
      const chest=[[x+16,y+18+bob],[x+24,y+16.8+bob],[x+32,y+18+bob],[x+30.6,y+28.8+bob],[x+24,y+30.2+bob],[x+17.4,y+28.8+bob]];
      poly(c,chest,m.base);
      poly(c,[[x+16.4,y+18.3+bob],[x+24,y+17.2+bob],[x+24,y+29.4+bob],[x+17.8,y+28.2+bob]],m.light);
      strokePoly(chest,m.dark,1);
      c.strokeStyle=m.accent;c.lineWidth=1;c.beginPath();c.moveTo(x+24,y+17.6+bob);c.lineTo(x+24,y+29.5+bob);c.stroke();
      c.strokeStyle=m.dark;c.lineWidth=.8;c.beginPath();c.moveTo(x+18,y+23+bob);c.lineTo(x+30,y+23+bob);c.moveTo(x+18.3,y+26.2+bob);c.lineTo(x+29.7,y+26.2+bob);c.stroke();
      c.strokeStyle=m.trim;c.lineWidth=1.6;c.beginPath();c.moveTo(x+17.2,y+28.4+bob);c.lineTo(x+30.8,y+28.4+bob);c.stroke();
      for(const rx of [18.6,29.4])c.fillStyle=m.accent,c.fillRect(rx-.6,y+19.9+bob,1.2,1.2);
      if(armor==='steel'){
        poly(c,[[x+24,y+19.4+bob],[x+27,y+22.4+bob],[x+24,y+26.6+bob],[x+21,y+22.4+bob]],'#4d79a8');
        c.fillStyle='#a7d2f2';c.fillRect(x+23.4,y+21.6+bob,1.2,1.8);
      }else if(armor==='antidragon'){
        c.strokeStyle='#dda05b';c.lineWidth=.9;
        for(const [dy,hh] of [[21,4],[24.2,4.6],[27,5]]){c.beginPath();c.moveTo(x+24-hh,y+dy+bob);c.lineTo(x+24,y+dy+1.7+bob);c.lineTo(x+24+hh,y+dy+bob);c.stroke()}
        poly(c,[[x+24,y+19.3+bob],[x+27,y+22.2+bob],[x+24,y+27.2+bob],[x+21,y+22.2+bob]],'#e3b35f');
        poly(c,[[x+24,y+21+bob],[x+25.6,y+22.6+bob],[x+24,y+25.4+bob],[x+22.4,y+22.6+bob]],'#f08b36');
      }
    }else if(!trader&&armor==='leather'){
      poly(c,[[x+16.8,y+18+bob],[x+24,y+17+bob],[x+31.4,y+18+bob],[x+30.4,y+28.8+bob],[x+24,y+30+bob],[x+17.8,y+28.8+bob]],'#8f5b34');
      c.fillStyle='#7c4d2b';c.beginPath();c.moveTo(x+24,y+17+bob);c.lineTo(x+31.4,y+18+bob);c.lineTo(x+30.4,y+28.8+bob);c.lineTo(x+24,y+30+bob);c.closePath();c.fill();
      c.strokeStyle='#55341d';c.lineWidth=1.8;c.beginPath();c.moveTo(x+17.8,y+18.8+bob);c.lineTo(x+30,y+27.6+bob);c.stroke();
      c.strokeStyle='#d9b77b';c.lineWidth=.9;c.setLineDash([1.8,1.8]);c.beginPath();c.moveTo(x+18.4,y+21+bob);c.lineTo(x+18.4,y+28+bob);c.moveTo(x+29.4,y+21+bob);c.lineTo(x+29.4,y+28+bob);c.stroke();c.setLineDash([]);
      c.fillStyle='#e0bd7c';c.fillRect(x+21.2,y+20.8+bob,1.5,1.5);c.fillRect(x+27.3,y+20.8+bob,1.5,1.5);
      c.strokeStyle=look.trim;c.lineWidth=1.4;c.beginPath();c.moveTo(x+17.6,y+28.2+bob);c.lineTo(x+30.6,y+28.2+bob);c.stroke();
    }else{
      poly(c,[[x+20,y+16.5+bob],[x+28,y+16.5+bob],[x+24,y+21.8+bob]],look.trim);
      poly(c,[[x+24,y+19.6+bob],[x+22,y+17+bob],[x+24,y+17.8+bob],[x+26,y+17+bob]],look.tunicLight);
      c.strokeStyle=look.shade;c.lineWidth=.9;c.beginPath();c.moveTo(x+24,y+21.4+bob);c.lineTo(x+24,y+28.8+bob);c.stroke();
    }

    // Buckle belt on light outfits.
    if(!isPlate){c.fillStyle='#4a3323';c.fillRect(x+16,y+28.4+bob,16,3.2);c.fillStyle=look.trim;c.fillRect(x+22.6,y+28+bob,3,4);}

    // Long straight arms with large square hands.
    for(const side of [-1,1]){
      const sw=side*swing;
      const sx=x+24+side*11.5+sw*.55,top=y+17+bob;
      const arm=[[sx-3,top],[sx+3,top],[sx+3.2+sw*.15,top+17],[sx-2.8+sw*.15,top+17]];
      poly(c,arm,look.sleeve);strokePoly(arm,outline,.85);
      c.fillStyle='rgba(0,0,0,.1)';c.fillRect(sx+(side<0?1.2:-2.6)+sw*.1,top+1,1.4,14.8);
      if(isPlate){
        if(armor==='steel'){c.fillStyle='#8fa4b8';c.fillRect(sx-3.1,top+11.4,6.2,5.2);c.fillStyle='#e4eef6';c.fillRect(sx+(side<0?-2.5:1.2),top+11.6,1.4,4.8);c.fillStyle='#d3b66d';c.fillRect(sx-3.1,top+16,6.2,.9)}
        else if(armor==='antidragon'){c.fillStyle='#5b2326';c.fillRect(sx-3.1,top+11.4,6.2,5.2);c.fillStyle='#a94637';c.fillRect(sx-2.7,top+11.6,5.4,3.6);c.fillStyle='#e3b35f';c.fillRect(sx-3.1,top+15.7,6.2,1.1)}
        else{c.fillStyle='#7f8d93';c.fillRect(sx-3.1,top+11.4,6.2,5.2);c.fillStyle='#b8c4c7';c.fillRect(sx+(side<0?-2.5:1.2),top+11.6,1.4,4.8)}
      }else if(!trader&&armor==='leather'){
        c.fillStyle='#5d3a22';c.fillRect(sx-3,top+12.4,6,1.4);
      }
      const hx2=sx+side*.55+sw*.15,hy2=top+17.1;
      const hand=[[hx2-3.1,hy2],[hx2+3.1,hy2],[hx2+3.1,hy2+5.8],[hx2-3.1,hy2+5.8]];
      poly(c,hand,skin);strokePoly(hand,'#3c2c22aa',.85);
      c.fillStyle=skinShade;c.fillRect(hx2+side*1.2,hy2+.4,1.4,5);
      c.fillStyle=skinLight;c.fillRect(hx2+(side<0?-2.5:1.2),hy2+.4,1.3,2.2);
    }

    // Classic kite shield in the off-hand.
    if(!trader&&armor!=='cloth'){
      const sh=armor==='steel'?{outer:'#5a6f83',face:'#b8c9d8',edge:'#d3b66d',boss:'#4d79a8'}:armor==='antidragon'?{outer:'#3d171d',face:'#7f2b27',edge:'#e3b35f',boss:'#f08b36'}:armor==='iron'?{outer:'#56666e',face:'#99a6ab',edge:'#cdb783',boss:'#e4eded'}:{outer:'#55341d',face:'#84532f',edge:'#d3b176',boss:'#e0bd7c'};
      const bx=x+10.4,by=y+27+bob;
      const outer=[[bx-4.6,by-6],[bx+3.4,by-6],[bx+4,by+2],[bx-.4,by+9],[bx-5,by+2]];
      const inner=[[bx-3.7,by-5.2],[bx+2.6,by-5.2],[bx+3.1,by+1.7],[bx-.4,by+7.5],[bx-4.1,by+1.7]];
      poly(c,outer,sh.outer);poly(c,inner,sh.face);strokePoly(inner,sh.edge,1);
      c.fillStyle=sh.boss;c.fillRect(bx-1.4,by-.7,2.2,2.4);
      c.strokeStyle=sh.edge;c.lineWidth=.8;c.beginPath();c.moveTo(bx-.4,by-4.8);c.lineTo(bx-.4,by+6.4);c.moveTo(bx-3.4,by+.2);c.lineTo(bx+2.4,by+.2);c.stroke();
    }

    // Flat blocky shoulder pads.
    for(const sx of [13,35]){
      const side=sx<24?-1:1;
      if(isPlate){
        if(armor==='antidragon'){
          poly(c,[[x+sx+side*2,y+17.6+bob],[x+sx+side*7,y+12+bob],[x+sx+side*5.2,y+18.6+bob]],'#e3b35f');
          const pad=[[x+sx-5.2,y+16.8+bob],[x+sx+5.2,y+16.8+bob],[x+sx+4.2,y+22+bob],[x+sx-4.2,y+22+bob]];
          poly(c,pad,'#5b2326');strokePoly(pad,'#e3b35f',1);
          poly(c,[[x+sx-4.4,y+17.3+bob],[x+sx+4.4,y+17.3+bob],[x+sx+3.4,y+20+bob],[x+sx-3.4,y+20+bob]],'#a94637');
          c.fillStyle='#f08b36';c.fillRect(x+sx-.8,y+20+bob,1.6,1.6);
        }else{
          const pad=[[x+sx-5.4,y+16.8+bob],[x+sx+5.4,y+16.8+bob],[x+sx+4.3,y+22.2+bob],[x+sx-4.3,y+22.2+bob]];
          poly(c,pad,armor==='steel'?'#5a6f83':'#56666e');strokePoly(pad,outline,.8);
          poly(c,[[x+sx-4.7,y+17.2+bob],[x+sx+4.7,y+17.2+bob],[x+sx+3.7,y+21.6+bob],[x+sx-3.7,y+21.6+bob]],armor==='steel'?'#b8c9d8':'#99a6ab');
          poly(c,[[x+sx-4,y+17.5+bob],[x+sx+4,y+17.5+bob],[x+sx+3,y+19.6+bob],[x+sx-3,y+19.6+bob]],armor==='steel'?'#e4eef6':'#c2ced1');
          c.strokeStyle=m.trim;c.lineWidth=1;c.beginPath();c.moveTo(x+sx-3.8,y+21.6+bob);c.lineTo(x+sx+3.8,y+21.6+bob);c.stroke();
          c.fillStyle=m.accent;c.fillRect(x+sx-.6,y+20+bob,1.2,1.2);
        }
      }else if(!trader&&armor==='leather'){
        const pad=[[x+sx-4.4,y+16.8+bob],[x+sx+4.4,y+16.8+bob],[x+sx+3.8,y+21.4+bob],[x+sx-3.8,y+21.4+bob]];
        poly(c,pad,'#7a4b2b');strokePoly(pad,outline,.8);
        c.fillStyle='#b07b49';c.fillRect(x+sx-3.2,y+17.3+bob,6.4,1.5);
        c.fillStyle='#e0bd7c';c.fillRect(x+sx-.6,y+19.8+bob,1.2,1.2);
      }
    }

    // Neck, small blocky ears, and classic low-poly head.
    c.fillStyle=skinShade;c.fillRect(x+21.4,y+13.4+bob,5.2,4);
    c.fillStyle=skin;c.fillRect(x+16.7,y+9.8+bob,1.9,2.8);c.fillRect(x+29.4,y+9.8+bob,1.9,2.8);
    c.strokeStyle='#4a342566';c.lineWidth=.8;c.strokeRect(x+16.7,y+9.8+bob,1.9,2.8);c.strokeRect(x+29.4,y+9.8+bob,1.9,2.8);
    const head=[[x+19,y+3.6+bob],[x+29,y+3.6+bob],[x+30.2,y+5+bob],[x+30.4,y+10.4+bob],[x+29.4,y+13.3+bob],[x+27.4,y+15.4+bob],[x+24,y+16.2+bob],[x+20.6,y+15.4+bob],[x+18.6,y+13.3+bob],[x+17.6,y+10.4+bob],[x+17.8,y+5+bob]];
    poly(c,head,skin);
    poly(c,[[x+28.3,y+4.9+bob],[x+29.6,y+5.3+bob],[x+29.8,y+10.3+bob],[x+29,y+13.1+bob],[x+27.3,y+15.1+bob],[x+26.8,y+12.6+bob],[x+27.9,y+10+bob]],'#c68f63');
    poly(c,[[x+20,y+13.8+bob],[x+28,y+13.8+bob],[x+27,y+15.4+bob],[x+24,y+16+bob],[x+21,y+15.4+bob]],skinLight);
    strokePoly(head,'#4a342566',.9);

    // Simple OSRS face: small dark eyes, strong angular nose, flat mouth.
    for(const dx of [-2.4,2.4]){
      if(blink){c.fillStyle='#34271f';c.fillRect(x+24+dx-1.1,y+10.1+bob,2.2,.8)}
      else{
        c.fillStyle='#2b2520';c.fillRect(x+24+dx-.7,y+9.2+bob,1.4,2.4);
        c.fillStyle='#4b4036';c.fillRect(x+24+dx-.2,y+9.6+bob,.7,.7);
      }
      c.fillStyle='#4a352b';c.fillRect(x+24+dx-1.6,y+8.1+bob,3.2,.8);
    }
    poly(c,[[x+23.5,y+9.5+bob],[x+24.9,y+9.5+bob],[x+25.5,y+13.2+bob],[x+24.2,y+14.1+bob],[x+22.9,y+13.4+bob]],skin);
    c.strokeStyle=skinShade;c.lineWidth=.95;c.beginPath();c.moveTo(x+24.8,y+9.9+bob);c.lineTo(x+25.4,y+13.1+bob);c.lineTo(x+24.2,y+13.9+bob);c.stroke();
    c.fillStyle='#8d5342';c.fillRect(x+22.2,y+15+bob,3.6,.9);

    // Low-poly hair shapes.
    if(trader){
      poly(c,[[x+18.2,y+6.4+bob],[x+29.8,y+6.4+bob],[x+28.4,y+2+bob],[x+19.6,y+2+bob]],'#463930');
      c.fillStyle='#e2bd6d';c.fillRect(x+19.5,y+6+bob,9,1.5);
    }else{
      const drawCap=()=>{
        const cap=[[x+17.6,y+8.7+bob],[x+18.2,y+5+bob],[x+20.7,y+3.2+bob],[x+24,y+2.8+bob],[x+27.3,y+3.2+bob],[x+29.8,y+5+bob],[x+30.4,y+8.7+bob],[x+28.4,y+6.7+bob],[x+24,y+7.1+bob],[x+19.6,y+6.7+bob]];
        poly(c,cap,hair);strokePoly(cap,hairDark,.8);
      };
      const sideburn=side=>poly(c,[[x+24+side*6.5,y+8.6+bob],[x+24+side*6.3,y+12+bob],[x+24+side*5.3,y+10.8+bob],[x+24+side*5.4,y+8+bob]],hair);
      if(style==='short'){
        drawCap();sideburn(-1);sideburn(1);
        c.fillStyle=hairMid;c.fillRect(x+18.8,y+4.6+bob,2.2,1.2);c.fillRect(x+23.4,y+3.6+bob,3,1.1);
      }else if(style==='long'){
        drawCap();
        poly(c,[[x+17.5,y+8+bob],[x+16.8,y+21+bob],[x+19.2,y+22.4+bob],[x+20.1,y+9.4+bob]],hair);
        poly(c,[[x+30.5,y+8+bob],[x+31.2,y+21+bob],[x+28.8,y+22.4+bob],[x+27.9,y+9.4+bob]],hair);
        c.fillStyle=hairMid;c.fillRect(x+17.7,y+12+bob,1.2,8);c.fillRect(x+29.1,y+12+bob,1.2,8);
      }else if(style==='ponytail'){
        drawCap();sideburn(-1);
        c.fillStyle=look.trim;c.fillRect(x+29.4,y+6.8+bob,3.2,1.8);
      }else if(style==='bun'){
        drawCap();
        const bun=[[x+20.4,y+3+bob],[x+21.6,y+.4+bob],[x+26.4,y+.4+bob],[x+27.6,y+3+bob],[x+26.4,y+5.4+bob],[x+21.6,y+5.4+bob]];
        poly(c,bun,hair);strokePoly(bun,hairDark,.8);
        c.fillStyle=hairDark;c.fillRect(x+24,y+.6+bob,1.4,4.6);
      }else if(style==='spiky'){
        drawCap();
        for(const [px,py,tx,ty] of [[18.6,6.4,19.8,-1],[21,4.8,23,-3],[24,4.4,26,-2.4],[27,4.8,29,-.6],[29.4,6.4,30.2,.8]])poly(c,[[x+px-1.5,y+py+bob],[x+tx,y+ty+bob],[x+px+1.5,y+py+bob]],hair);
        c.fillStyle=hairMid;c.fillRect(x+21.2,y+4.4+bob,1.4,1.6);c.fillRect(x+25.4,y+4.2+bob,1.4,1.6);
      }else if(style==='bob'){
        drawCap();
        poly(c,[[x+17.2,y+8+bob],[x+16.4,y+15.4+bob],[x+19.4,y+16.4+bob],[x+19.8,y+9+bob]],hair);
        poly(c,[[x+30.8,y+8+bob],[x+31.6,y+15.4+bob],[x+28.6,y+16.4+bob],[x+28.2,y+9+bob]],hair);
        poly(c,[[x+19.2,y+6.8+bob],[x+24,y+9.2+bob],[x+28.8,y+6.8+bob],[x+28.4,y+5.2+bob],[x+19.6,y+5.2+bob]],hair);
        c.fillStyle=hairMid;c.fillRect(x+17.8,y+11+bob,1.2,3.4);c.fillRect(x+29,y+11+bob,1.2,3.4);
      }else if(style==='braids'){
        drawCap();
        for(const side of [-1,1]){
          const bx=x+24+side*8.6;
          for(let i=0;i<5;i++){const ox=side*(i%2?.7:-.5);c.fillStyle=i%2?hairMid:hair;c.fillRect(bx+ox-1.5,y+10.6+i*3+bob,3,2.6);c.fillStyle=hairDark;c.fillRect(bx+ox-1.5,y+12.5+i*3+bob,3,.6)}
          c.fillStyle=look.trim;c.fillRect(bx-1.8,y+25.6+bob,3.6,1.8);
          c.fillStyle=hairDark;c.fillRect(bx-1.4,y+27.4+bob,2.8,2.4);
        }
        poly(c,[[x+19.2,y+6.8+bob],[x+24,y+9.2+bob],[x+28.8,y+6.8+bob],[x+28.4,y+5.2+bob],[x+19.6,y+5.2+bob]],hair);
      }else if(style==='mohawk'){
        c.fillStyle=hairDark;c.globalAlpha=.14;c.beginPath();c.moveTo(x+18,y+8.4+bob);c.lineTo(x+19,y+4.8+bob);c.lineTo(x+24,y+3.8+bob);c.lineTo(x+29,y+4.8+bob);c.lineTo(x+30,y+8.4+bob);c.lineTo(x+27,y+6.7+bob);c.lineTo(x+24,y+7.1+bob);c.lineTo(x+21,y+6.7+bob);c.closePath();c.fill();c.globalAlpha=1;
        const fin=[[x+21.5,y+7.9+bob],[x+21.3,y+2.6+bob],[x+22.8,y+3.6+bob],[x+24,y-3.2+bob],[x+25.2,y+3.6+bob],[x+26.7,y+2.6+bob],[x+26.5,y+7.9+bob]];
        poly(c,fin,hair);strokePoly(fin,hairDark,.9);
        poly(c,[[x+24,y-2+bob],[x+25.2,y+3.6+bob],[x+26.7,y+2.6+bob],[x+26.4,y+7.2+bob],[x+24.4,y+7.3+bob],[x+24.4,y+3+bob]],hairDark);
      }else if(style==='afro'){
        for(const [ox,oy,r] of [[17.4,5.8,4],[21,3.2,4.2],[25,2.8,4.3],[28.8,4.4,4],[31,7,3.4]])ellipse(c,x+ox,y+oy+bob,r,r,hair);
        poly(c,[[x+18.2,y+8.4+bob],[x+19.4,y+5.8+bob],[x+24,y+5.4+bob],[x+28.6,y+5.8+bob],[x+29.8,y+8.4+bob],[x+27.4,y+6.9+bob],[x+24,y+7+bob],[x+20.6,y+6.9+bob]],hair);
        c.fillStyle=hairMid;c.fillRect(x+19.6,y+4.6+bob,2.2,1.5);c.fillRect(x+24.4,y+3.4+bob,2.8,1.5);c.fillRect(x+28.4,y+5+bob,1.4,1.5);
      }else if(style==='twintails'){
        drawCap();
        for(const side of [-1,1]){
          const bx=x+24+side*9.2;
          c.fillStyle=hair;c.fillRect(bx-1.5,y+8+bob,3,2.6);
          c.fillStyle=look.trim;c.fillRect(bx-1.7,y+10.2+bob,3.4,1.6);
        }
        poly(c,[[x+19.2,y+6.8+bob],[x+24,y+9.2+bob],[x+28.8,y+6.8+bob],[x+28.4,y+5.2+bob],[x+19.6,y+5.2+bob]],hair);
      }
    }

    // Sword or tool in the right hand.
    if(!trader){
      c.save();c.translate(x+35.6+swing*.55,y+35.6+bob);
      c.rotate(active?(kind==='fish'?-.4+actionP*.9:-1.1+actionP*2.2):.35);
      c.scale(active?1:.7,active?1:.7);
      handTool(c,kind,pose.weapon);c.restore();
    }
  }
  return {ground,tree,stump,rock,depletedRock,house,barberShop,armorShop,foodShop,sellShop,person:classicHero,slime,bat,goblin,skeleton,monster,fish,dog};
})();
