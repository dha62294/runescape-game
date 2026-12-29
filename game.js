(() => {
'use strict';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
const $=s=>document.querySelector(s);
const W=38,H=28,T=48;
const itemInfo={wood:['🪵','Oak log'],ore:['🪨','Iron ore'],fish:['🐟','Fresh fish'],potion:['🧪','Health potion']};
const skillNames={woodcutting:'Woodcutting',mining:'Mining',fishing:'Fishing',combat:'Combat'};
const weaponInfo={training:{name:'Training sword',icon:'🗡️',bonus:0,price:0},bronze:{name:'Bronze sword',icon:'⚔️',bonus:5,price:45},iron:{name:'Iron sword',icon:'⚔️',bonus:10,price:95}};
const quests=[{id:'wood',icon:'🪵',title:'The Lumberjack',desc:'Gather 5 oak logs from the grove.',need:5,reward:30},{id:'ore',icon:'⛏️',title:'Stone & Steel',desc:'Mine 4 iron ore from the eastern ridge.',need:4,reward:40},{id:'slime',icon:'⚔️',title:'A Slime Situation',desc:'Defeat 3 slimes in the wilds.',need:3,reward:55}];
const initial=()=>({x:9,y:13,hp:100,coins:20,inv:{wood:0,ore:0,fish:0,potion:2},xp:{woodcutting:0,mining:0,fishing:0,combat:0},progress:{wood:0,ore:0,slime:0},claimed:[],kills:0,nodes:{},weapons:['training'],weapon:'training'});
let state=initial();try{const s=JSON.parse(localStorage.getItem('embervale.save'));if(s&&s.inv&&s.xp)state={...initial(),...s,weapons:Array.isArray(s.weapons)?s.weapons:['training'],weapon:weaponInfo[s.weapon]?s.weapon:'training'}}catch{}
let tab='inventory',target=null,path=[],actionTick=0,toastTimer=0,hover=null,keys=new Set(),last=0;
const visual={x:state.x,y:state.y};
const effects=[];let activeAction=null,previousFrame=Date.now();
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function burst(kind,x,y,label='',showAction=true){effects.push({kind,x,y,label,at:Date.now(),life:kind==='combat'?660:900});if(effects.length>45)effects.shift();if(showAction&&['tree','rock','fish','combat'].includes(kind))activeAction={kind,at:Date.now()}}
const objects=[];const enemies=[];
const rand=(x,y)=>{let v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};
const road=(x,y)=>Math.abs(y-13)<=1||Math.abs(x-9)<=1&&y>=8&&y<=20;
const pond=(x,y)=>((x-5)**2/15+(y-21)**2/9)<1;
const mountain=(x,y)=>x>27&&y<12&&rand(x,y)>.19;
const blocked=(x,y)=>x<1||y<1||x>=W-1||y>=H-1||pond(x,y)||objects.some(o=>o.x===x&&o.y===y&&o.type!=='fish');
// Shared landmarks and resource clusters come from world-state.js so client and server agree.
const seedWorld=EmberWorldState.createWorld();
for(const n of seedWorld.nodes.values())objects.push({type:n.type,x:n.x,y:n.y,id:n.id,cool:state.nodes?.[n.id]||0});
for(const e of seedWorld.enemies)enemies.push({...e});
objects.push({type:'trader',x:10,y:11,id:'trader:10:11',cool:0});
const online=()=>EmberWorld.connected;
const gameNow=()=>online()?EmberWorld.serverNow():Date.now();
const findObject=id=>objects.find(o=>o.id===id);
const findEnemy=id=>enemies.find(e=>e.id===id);
const canvasPos=(ev)=>{const r=canvas.getBoundingClientRect();return {x:(ev.clientX-r.left)*canvas.width/r.width,y:(ev.clientY-r.top)*canvas.height/r.height}};
let dpr=1,cw=0,ch=0,lastSentX=state.x,lastSentY=state.y,lastSentAt=0;
function resize(){const r=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);cw=r.width;ch=r.height;canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
new ResizeObserver(resize).observe(canvas);
function camera(){return {x:Math.max(0,Math.min(W*T-cw,(visual.x+.5)*T-cw/2)),y:Math.max(0,Math.min(H*T-ch,(visual.y+.5)*T-ch/2))}}
const at=(x,y,c)=>({x:Math.floor((x+c.x)/T),y:Math.floor((y+c.y)/T)});
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function route(start,end,range=0){const q=[start],seen=new Set([`${start.x},${start.y}`]),prev=new Map();let found=null;for(let i=0;i<q.length;i++){const p=q[i];if(distance(p,end)<=range){found=p;break}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let n={x:p.x+dx,y:p.y+dy},k=`${n.x},${n.y}`;if(!seen.has(k)&&!blocked(n.x,n.y)){seen.add(k);prev.set(k,p);q.push(n)}}}if(!found)return [];const out=[];while(found.x!==start.x||found.y!==start.y){out.unshift(found);found=prev.get(`${found.x},${found.y}`)}return out}
function toast(s){const e=$('#toast');e.textContent=s;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),2600);$('#field-note').textContent=s}
function save(){localStorage.setItem('embervale.save',JSON.stringify(state))}
function level(xp){return 1+Math.floor(Math.sqrt(xp/45))}
function exp(skill,n){const before=level(state.xp[skill]);state.xp[skill]+=n;if(level(state.xp[skill])>before)toast(`${skillNames[skill]} reached level ${level(state.xp[skill])}!`)}
function updateUI(){let lvl=level(Object.values(state.xp).reduce((a,b)=>a+b,0));$('#level').textContent=lvl;$('#coins').textContent=state.coins;$('#health-text').textContent=`${state.hp} / 100`;$('#health-bar').style.width=state.hp+'%';$('#day').textContent=`Day ${1+Math.floor((Date.now()-started)/180000)}`;$('#location').textContent=state.x>27&&state.y<13?'Iron Ridge':state.y>17&&state.x<11?'Stillwater Pond':state.x<15?'Oakmeadow':'The Wildlands';renderPanel();save()}
const started=Date.now();
function renderPanel(){const p=$('#panel-content');if(tab==='inventory'){const slots=Object.entries(itemInfo).map(([id,[icon,name]])=>`<div class="slot ${state.inv[id]?'':'empty'}" title="${name}"><span class="slot-icon">${icon}</span><span class="slot-name">${name}</span>${state.inv[id]?`<span class="slot-count">${state.inv[id]}</span>`:''}</div>`).join('')+Array.from({length:8},()=>'<div class="slot empty"></div>').join('');p.innerHTML=`<div class="eyebrow">YOUR ADVENTURE</div><h2>Inventory</h2><p class="subtext">Everything you've collected on the road.</p><div class="inventory-grid">${slots}</div><div class="divider"></div><div class="section-label">EQUIPMENT</div><p class="subtext">Equipped: ${weaponInfo[state.weapon].name} · +${weaponInfo[state.weapon].bonus} damage</p>${state.weapons.map(id=>`<div class="shop"><span>${weaponInfo[id].icon} ${weaponInfo[id].name}<small>+${weaponInfo[id].bonus} combat damage</small></span><button data-equip="${id}" ${state.weapon===id?'disabled':''}>${state.weapon===id?'Equipped':'Equip'}</button></div>`).join('')}<div class="divider"></div><div class="section-label">ADVENTURER</div><div class="stat-row"><span>⚔ Creatures defeated</span><b>${state.kills}</b></div><div class="stat-row"><span>✦ Quests completed</span><b>${state.claimed.length} / ${quests.length}</b></div><div class="stat-row"><span>◈ Gold coins</span><b>${state.coins}</b></div><div class="divider"></div><p class="subtext">Tip: click a resource or creature on the map to walk there and interact.</p>`}
else if(tab==='quests'){p.innerHTML=`<div class="eyebrow">FOLLOW THE TRAIL</div><h2>Quests</h2><p class="subtext">Small deeds make a great adventurer.</p>`+quests.map(q=>{let n=Math.min(q.need,state.progress[q.id]||0),done=state.claimed.includes(q.id);return `<div class="quest"><div class="quest-head"><span class="quest-icon">${q.icon}</span><strong>${q.title}</strong></div><p>${q.desc}</p><div class="quest-progress"><div style="width:${n/q.need*100}%"></div></div><div class="quest-foot"><span>${done?'Completed':`${n} / ${q.need} · ◈ ${q.reward}`}</span><button data-claim="${q.id}" ${n<q.need||done?'disabled':''}>${done?'Done':'Claim'}</button></div></div>`}).join('')}
else{p.innerHTML=`<div class="eyebrow">LEARN BY DOING</div><h2>Skills</h2><p class="subtext">Each action makes you a little stronger.</p>`+Object.entries(skillNames).map(([id,name])=>{const xp=state.xp[id],l=level(xp),next=45*l*l,prev=45*(l-1)*(l-1);return `<div class="skill"><div class="skill-top"><span>${({woodcutting:'🪓',mining:'⛏️',fishing:'🎣',combat:'⚔️'})[id]} ${name}</span><b>Lv. ${l}</b></div><div class="skill-track"><div style="width:${Math.max(0,(xp-prev)/(next-prev)*100)}%"></div></div></div>`}).join('')+`<div class="divider"></div><p class="subtext">Gather from the forest, ridge, and pond. Fight slimes to train combat.</p>`}}
function gatherReward(o,cool){const cfg={tree:['wood','woodcutting',8,'Chopped an oak log.'],rock:['ore','mining',10,'Mined iron ore.'],fish:['fish','fishing',7,'Caught a fresh fish.']}[o.type];if(!cfg)return;state.inv[cfg[0]]++;exp(cfg[1],cfg[2]);if(state.progress[cfg[0]]!==undefined)state.progress[cfg[0]]++;o.cool=cool;state.nodes[o.id]=cool;burst(o.type,o.x,o.y,'+1 '+itemInfo[cfg[0]][1]);toast(cfg[3]);target=null;updateUI()}
function interact(o,now){if(o.type==='trader'){tab='inventory';document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));openShop();target=null;return}const t=gameNow();if(o.cool>t){toast(`${o.type==='tree'?'This tree':'This ore'} regrows in ${Math.ceil((o.cool-t)/1000)}s.`);target=null;return}if(online()){target=null;EmberWorld.gather(o.id);return}gatherReward(o,t+EmberWorldState.REGROW[o.type])}
function openShop(){renderPanel();const p=$('#panel-content');p.innerHTML=`<div class="eyebrow">OAKMEADOW VILLAGE</div><h2>The trader</h2><p class="subtext">A fair price for a brave explorer. Click the trader again to return here.</p>`+Object.entries(itemInfo).filter(([id])=>id!=='potion').map(([id,[icon,name]])=>`<div class="shop"><span>${icon} ${name}<small>Owned: ${state.inv[id]}</small></span><button data-sell="${id}">Sell · ◈ ${id==='ore'?12:id==='fish'?9:7}</button></div>`).join('')+`<div class="shop"><span>🧪 Health potion<small>Restores 40 health · Owned: ${state.inv.potion}</small></span><button data-buy="potion">Buy · ◈ 25</button></div>${['bronze','iron'].map(id=>`<div class="shop"><span>${weaponInfo[id].icon} ${weaponInfo[id].name}<small>+${weaponInfo[id].bonus} damage</small></span><button data-buyweapon="${id}" ${state.weapons.includes(id)?'disabled':''}>${state.weapons.includes(id)?'Owned':`Buy · ◈ ${weaponInfo[id].price}`}</button></div>`).join('')}<div class="shop"><span>♥ Drink potion<small>Use one from your bag</small></span><button data-use="potion">Drink</button></div><div class="divider"></div><button class="primary" data-close-shop="1">Back to bag</button>`}
function combatResult(e,damage,killed){burst('combat',e.x,e.y,'−'+damage);exp('combat',12);if(killed){state.kills++;state.progress.slime++;state.coins+=6;toast('Slime defeated! +6 coins');target=null}else{state.hp=Math.max(0,state.hp-7);toast(`You strike the slime! −7 health`);if(state.hp===0){state.hp=100;state.x=9;state.y=13;visual.x=9;visual.y=13;path=[];target=null;state.coins=Math.max(0,state.coins-10);toast('You fainted and woke up in Oakmeadow.')}}updateUI()}
function attack(e,now){const t=gameNow();if(e.deadUntil>t)return;if(now-actionTick<750)return;actionTick=now;const damage=14+level(state.xp.combat)*2+weaponInfo[state.weapon].bonus;if(online()){EmberWorld.attack(e.id,damage);return}e.hp=Math.max(0,e.hp-damage);const killed=e.hp<=0;if(killed)e.deadUntil=t+EmberWorldState.SLIME_RESPAWN;e.hitAt=t;combatResult(e,damage,killed)}
function clickWorld(ev){const pos=canvasPos(ev),tile=at(pos.x/dpr,pos.y/dpr,camera());if(tile.x<0||tile.y<0||tile.x>=W||tile.y>=H)return;const obj=objects.find(o=>o.x===tile.x&&o.y===tile.y),enemy=enemies.find(e=>e.x===tile.x&&e.y===tile.y&&e.deadUntil<gameNow());target=obj||enemy||null;path=route(state,tile,target?1:0);if(target&&!path.length&&distance(state,target)<=1)doTarget(Date.now());else if(!path.length)toast('That way is blocked.')}
function doTarget(now){if(!target)return;if('type'in target)interact(target,now);else attack(target,now)}
canvas.addEventListener('click',clickWorld);
canvas.addEventListener('mousemove',ev=>{const pos=canvasPos(ev),tile=at(pos.x/dpr,pos.y/dpr,camera());hover=objects.find(o=>o.x===tile.x&&o.y===tile.y)||enemies.find(e=>e.x===tile.x&&e.y===tile.y&&e.deadUntil<gameNow())||null});canvas.addEventListener('mouseleave',()=>hover=null);
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();keys.add(k);path=[];target=null}else if(k==='h'){if(state.inv.potion&&state.hp<100){state.inv.potion--;state.hp=Math.min(100,state.hp+40);burst('heal',state.x,state.y,'+40 HP');toast('Health restored.');updateUI()}}});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
document.querySelectorAll('[data-move]').forEach(b=>{const k={up:'w',left:'a',down:'s',right:'d'}[b.dataset.move];b.addEventListener('pointerdown',e=>{e.preventDefault();keys.add(k);path=[];target=null;b.setPointerCapture(e.pointerId)});b.addEventListener('pointerup',()=>keys.delete(k));b.addEventListener('pointercancel',()=>keys.delete(k))});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.tab;document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));renderPanel()}));
$('#panel-content').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.claim){const q=quests.find(q=>q.id===b.dataset.claim);if(q&&!state.claimed.includes(q.id)&&(state.progress[q.id]||0)>=q.need){state.claimed.push(q.id);state.coins+=q.reward;burst('reward',state.x,state.y,`+${q.reward} coins`);toast(`Quest complete! +${q.reward} coins`);updateUI()}}else if(b.dataset.sell){const id=b.dataset.sell;if(state.inv[id]){state.inv[id]--;state.coins+=id==='ore'?12:id==='fish'?9:7;toast('Sold '+itemInfo[id][1]+'.');openShop();save()}else toast('You have none to sell.')}else if(b.dataset.equip){const id=b.dataset.equip;if(state.weapons.includes(id)){state.weapon=id;toast(`Equipped ${weaponInfo[id].name}.`);renderPanel();save()}}else if(b.dataset.buyweapon){const id=b.dataset.buyweapon,w=weaponInfo[id];if(w&&!state.weapons.includes(id)){if(state.coins>=w.price){state.coins-=w.price;state.weapons.push(id);state.weapon=id;toast(`Bought and equipped ${w.name}.`);openShop();save()}else toast('Not enough coins.')}}else if(b.dataset.buy){if(state.coins>=25){state.coins-=25;state.inv.potion++;burst('reward',10,11,'Potion!');toast('Bought a health potion.');openShop();save()}else toast('Not enough coins.')}else if(b.dataset.use){if(state.inv.potion&&state.hp<100){state.inv.potion--;state.hp=Math.min(100,state.hp+40);burst('heal',state.x,state.y,'+40 HP');toast('Health restored.');openShop();save()}else toast(state.hp===100?'Already at full health.':'No potions left.')}else if(b.dataset.closeShop)renderPanel();$('#coins').textContent=state.coins;$('#health-text').textContent=`${state.hp} / 100`;$('#health-bar').style.width=state.hp+'%'});
$('#reset-button').addEventListener('click',()=>{if(confirm('Start a new adventure? This erases your saved progress.')){state=initial();visual.x=state.x;visual.y=state.y;effects.length=0;localStorage.removeItem('embervale.save');updateUI();toast('A new adventure begins.')}});
const help=$('#help');$('#help-button').onclick=()=>help.showModal();$('#close-help').onclick=()=>help.close();$('#start-button').onclick=()=>help.close();if(!localStorage.getItem('embervale.welcomed')){setTimeout(()=>help.showModal(),350);localStorage.setItem('embervale.welcomed','1')}
function render(now){
  if(!cw||!ch)return;
  const cam=camera(),worldNow=gameNow();
  EmberArt.ground(ctx,cam,cw,ch,reducedMotion.matches?0:now);
  EmberArt.house(ctx,8*T-cam.x,10*T-cam.y);
  for(const o of objects){
    if(o.type==='trader')continue;
    const x=o.x*T-cam.x,y=o.y*T-cam.y;
    if(x<-T||x>cw||y<-T||y>ch)continue;
    if(o.type==='tree'){
      if(o.cool>worldNow){
        EmberArt.stump(ctx,x,y);
        const fall=(worldNow-(o.cool-EmberWorldState.REGROW.tree))/550;
        if(fall>=0&&fall<1&&!reducedMotion.matches){
          ctx.save();ctx.globalAlpha=1-fall*.6;
          ctx.translate(x+24,y+42);ctx.rotate(-fall*1.45);
          EmberArt.tree(ctx,-24,-42,o.x*31+o.y,now);ctx.restore();
        }
      }else EmberArt.tree(ctx,x,y,o.x*31+o.y,now);
    }
    else if(o.type==='rock'){if(o.cool>worldNow)EmberArt.depletedRock(ctx,x,y,now);else EmberArt.rock(ctx,x,y)}
    else if(o.type==='fish')EmberArt.fish(ctx,x,y,now);
  }
  EmberArt.person(ctx,10*T-cam.x,11*T-cam.y,true,now);
  for(const e of enemies){
    if(e.deadUntil>worldNow)continue;
    const x=e.x*T-cam.x,y=e.y*T-cam.y;
    if(x>-T&&x<cw&&y>-T&&y<ch)EmberArt.slime(ctx,x,y,e,now);
  }
  for(const peer of EmberWorld.list()){
    peer.visualX+=(peer.x-peer.visualX)*.2;peer.visualY+=(peer.y-peer.visualY)*.2;
    const px=peer.visualX*T-cam.x,py=peer.visualY*T-cam.y;
    if(px<-T||px>cw||py<-T||py>ch)continue;
    ctx.fillStyle='#b8e3df';ctx.font='bold 11px DM Sans, sans-serif';ctx.textAlign='center';
    ctx.fillText(peer.name,px+24,py-17);ctx.textAlign='start';
    EmberArt.person(ctx,px,py,false,now,{remote:true,moving:Math.abs(peer.visualX-peer.x)+Math.abs(peer.visualY-peer.y)>.03});
  }
  EmberArt.person(ctx,visual.x*T-cam.x,visual.y*T-cam.y,false,now,{moving:Math.abs(visual.x-state.x)+Math.abs(visual.y-state.y)>.03,action:activeAction,weapon:state.weapon});
  drawEffects(now,cam);
  if(hover){
    const x=hover.x*T-cam.x,y=hover.y*T-cam.y;
    ctx.strokeStyle='#f1d88d';ctx.lineWidth=2;ctx.strokeRect(x+2,y+2,T-4,T-4);
    const label=hover.type?((hover.type==='rock'||hover.type==='tree')&&hover.cool>worldNow?`${hover.type==='tree'?'Tree':'Ore'} regrows in ${Math.ceil((hover.cool-worldNow)/1000)}s`:{tree:'Chop oak',rock:'Mine iron',fish:'Fish',trader:'Trade'}[hover.type]):'Fight slime';
    ctx.font='bold 12px DM Sans, sans-serif';const width=ctx.measureText(label).width+16;
    ctx.fillStyle='#14221eec';ctx.fillRect(x+24-width/2,y-23,width,20);
    ctx.fillStyle='#f6e6b7';ctx.fillText(label,x+32-width/2,y-9);
  }
  if(target){const pulse=reducedMotion.matches?0:Math.sin(now/170)*2;ctx.strokeStyle='#efcf79';ctx.lineWidth=2;ctx.beginPath();ctx.arc(target.x*T-cam.x+24,target.y*T-cam.y+24,21+pulse,0,7);ctx.stroke()}
}
function drawEffects(now,cam){
  for(let i=effects.length-1;i>=0;i--){
    const e=effects[i],p=(now-e.at)/e.life;
    if(p>=1){effects.splice(i,1);continue}
    const x=e.x*T+24-cam.x,y=e.y*T+22-cam.y;
    ctx.save();ctx.globalAlpha=1-p;
    if(e.kind==='combat'){
      ctx.strokeStyle='#fff3c2';ctx.lineWidth=4*(1-p)+1;ctx.beginPath();ctx.arc(x,y,6+p*25,-1.2,.7);ctx.stroke();
    }else if(e.kind==='fish'){
      ctx.strokeStyle='#c4f3e6';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+9,4+p*25,2+p*9,0,0,Math.PI*2);ctx.stroke();
    }else{
      const colors=e.kind==='tree'?['#b8d27e','#ddc38a','#78a663']:e.kind==='heal'?['#9ce7c0','#d8f7db','#6fc29e']:e.kind==='reward'?['#f6df8b','#fff1b9','#d5a95d']:['#e0c584','#b6cfca','#8bada9'];
      for(let j=0;j<8;j++){
        const angle=j*Math.PI/4,dist=5+p*(18+j%3*4);
        ctx.fillStyle=colors[j%colors.length];ctx.beginPath();ctx.arc(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist-p*12,2.5*(1-p)+.5,0,7);ctx.fill();
      }
    }
    if(e.label){ctx.fillStyle=e.kind==='combat'?'#ffe1a2':'#fff3c6';ctx.font='bold 12px DM Sans, sans-serif';ctx.textAlign='center';ctx.fillText(e.label,x,y-27-p*19);ctx.textAlign='start'}
    ctx.restore();
  }
}
function frame(){const now=Date.now();const dt=Math.min(60,now-previousFrame);previousFrame=now;const easing=reducedMotion.matches?1:1-Math.exp(-dt/55);visual.x+=(state.x-visual.x)*easing;visual.y+=(state.y-visual.y)*easing;if(now-last>90){const k=(...v)=>v.some(x=>keys.has(x));let dx=(k('d','arrowright')?1:0)-(k('a','arrowleft')?1:0),dy=(k('s','arrowdown')?1:0)-(k('w','arrowup')?1:0);if(dx||dy){if(!blocked(state.x+dx,state.y+dy)){state.x+=dx;state.y+=dy;save()}else if(dx&&dy&&!blocked(state.x+dx,state.y)){state.x+=dx}else if(dx&&dy&&!blocked(state.x,state.y+dy)){state.y+=dy}last=now}else if(path.length){const next=path.shift();state.x=next.x;state.y=next.y;last=now;save();if(!path.length&&target)doTarget(now)}else if(target&&distance(state,target)<=1&&!('type' in target)){doTarget(now)}}if((state.x!==lastSentX||state.y!==lastSentY)&&now-lastSentAt>90){lastSentAt=now;lastSentX=state.x;lastSentY=state.y;EmberWorld.move(state.x,state.y)}render(now);requestAnimationFrame(frame)}
const worldDialog=$('#world-dialog');
$('#world-button').addEventListener('click',()=>{$('#player-name').value=EmberWorld.name;$('#world-url').value=localStorage.getItem('embervale.worldUrl')||(!location.hostname.endsWith('github.io')?location.origin:'');$('#world-message').textContent=EmberWorld.status;worldDialog.showModal()});
$('#close-world').addEventListener('click',()=>worldDialog.close());
$('#connect-world').addEventListener('click',()=>{EmberWorld.name=$('#player-name').value;EmberWorld.connect($('#world-url').value.trim());$('#world-message').textContent=EmberWorld.status});
$('#disconnect-world').addEventListener('click',()=>{EmberWorld.disconnect();$('#world-message').textContent='Playing solo.'});
function applyWorldSnapshot(m){const t=EmberWorld.serverNow();for(const [id,cool] of Object.entries(m.nodes||{})){const o=findObject(id);if(o){o.cool=cool;state.nodes[id]=cool}}for(const se of m.enemies||[]){const e=findEnemy(se.id);if(e){e.hp=se.hp;e.deadUntil=se.deadUntil||0;e.hitAt=0}}}
function applyNodeUpdate(m){const o=findObject(m.id);if(!o)return;if(m.by===EmberWorld.selfId){gatherReward(o,m.cool)}else{o.cool=m.cool;state.nodes[m.id]=m.cool;burst(o.type,o.x,o.y,'',false)}}
function applyEnemyUpdate(m){const e=findEnemy(m.id);if(!e)return;e.hp=m.hp;e.deadUntil=m.deadUntil||0;if(m.by){e.hitAt=m.t;if(m.by===EmberWorld.selfId)combatResult(e,m.damage,Boolean(m.killed));else burst('combat',e.x,e.y,'',false)}}
EmberWorld.init({
  position:()=>({x:state.x,y:state.y}),
  onStatus:({status,count})=>{$('#online-status').textContent=status==='Online'?`${count} ONLINE`:status.toUpperCase();$('#world-button').classList.toggle('online',status==='Online');$('#world-message').textContent=status},
  onWorld:applyWorldSnapshot,
  onNode:applyNodeUpdate,
  onEnemy:applyEnemyUpdate,
  onReject:m=>{toast(m.message||'That action is not available.');target=null}
});
updateUI();requestAnimationFrame(frame);
})();
