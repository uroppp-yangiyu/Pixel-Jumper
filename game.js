const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const W=800,H=500;

// ── FULLSCREEN SCALE ───────────────────────────────
let _cvScale=1,_cvOx=0,_cvOy=0;
function fitCanvas(){
  const scaleX=window.innerWidth/W;
  const scaleY=window.innerHeight/H;
  _cvScale=Math.min(scaleX,scaleY);
  _cvOx=(window.innerWidth -W*_cvScale)/2;
  _cvOy=(window.innerHeight-H*_cvScale)/2;
  cv.style.transform=`translate(${_cvOx}px,${_cvOy}px) scale(${_cvScale})`;
}
fitCanvas();
window.addEventListener('resize',fitCanvas);

// ── CONSTANTS ──────────────────────────────────────
const G=0.5, JF=-12, DJF=-10.5, SPD=2.2, BOOST=1.5;
const INV_DUR=300, BOOST_DUR=400, STOMP_B=-8;
const S_PTS=100, STOMP_PTS=50, NODMG_BONUS=500;

// ── LEVEL DATA ─────────────────────────────────────
// P=platform {x,y,w,h,mv?,ax?,rng?,spd?}
// E=enemy {x,y,l,r}  (y=platform.y-30)
// C=collectible {x,y}
// U=powerup {x,y,t:'dj'|'inv'|'boost'}
// X=exit {x,y}
const LEVELS=[
 { // LEVEL 1 – Learning the ropes (extended)
  W:4200,sx:60,sy:390,bg:'#0d1b2a',
  P:[
    // === ZONE 1: intro ground ===
    {x:0,   y:430,w:750,h:70},
    {x:340, y:340,w:120,h:20},
    {x:510, y:280,w:100,h:20},
    {x:660, y:340,w:120,h:20},
    {x:830, y:430,w:500,h:70},
    // === ZONE 2: stepping platforms ===
    {x:1090,y:350,w:110,h:20},
    {x:1250,y:290,w:110,h:20},
    {x:1410,y:230,w:100,h:20},
    {x:1560,y:290,w:110,h:20},
    {x:1560,y:430,w:300,h:70},
    // === ZONE 3: first moving platform ===
    {x:1740,y:320,w:130,h:20,mv:true,ax:'x',rng:120,spd:1.4},
    {x:1940,y:430,w:400,h:70},
    {x:2000,y:310,w:100,h:20},
    {x:2160,y:240,w:100,h:20},
    // === ZONE 4: gap gauntlet ===
    {x:2330,y:350,w:90, h:20},
    {x:2480,y:280,w:90, h:20},
    {x:2630,y:350,w:90, h:20},
    {x:2630,y:430,w:300, h:70},
    {x:2780,y:280,w:100,h:20},
    {x:2940,y:350,w:90, h:20},
    // === ZONE 5: mixed moving + ground ===
    {x:3100,y:430,w:500,h:70},
    {x:3100,y:310,w:90, h:20},
    {x:3260,y:230,w:100,h:20,mv:true,ax:'y',rng:100,spd:1.6},
    {x:3420,y:310,w:90, h:20},
    // === ZONE 6: long final stretch ===
    {x:3580,y:430,w:1550,h:70},
    {x:3640,y:310,w:100,h:20},
    {x:3820,y:230,w:100,h:20},
    {x:4000,y:310,w:100,h:20},
  ],
  E:[
    {x:860, y:400,l:830, r:1020},
    {x:1280,y:260,l:1250,r:1360},
    {x:1600,y:400,l:1560,r:1670},
    {x:1970,y:400,l:1940,r:2090},
    {x:2510,y:250,l:2480,r:2560},
    {x:2660,y:400,l:2630,r:2710},
    {x:2820,y:250,l:2780,r:2870},
    {x:3130,y:400,l:3100,r:3290},
    {x:3840,y:200,l:3820,r:3910},
  ],
  C:[
    {x:370,y:280},{x:540,y:220},{x:700,y:280},
    {x:1100,y:290},{x:1270,y:230},{x:1430,y:170},
    {x:1580,y:230},{x:2020,y:250},{x:2180,y:180},
    {x:2360,y:290},{x:2500,y:220},{x:2650,y:290},
    {x:2800,y:220},{x:2960,y:290},{x:3130,y:250},
    {x:3280,y:170},{x:3440,y:250},{x:3660,y:250},
    {x:3840,y:170},{x:4020,y:250},
  ],
  U:[
    {x:510, y:280,t:'dj'},
    {x:1410,y:170,t:'boost'},
    {x:2160,y:180,t:'inv'},
    {x:3260,y:170,t:'dj'},
    {x:3820,y:170,t:'boost'},
  ],
  OB:[],
  X:{x:4140,y:360},
 },
 { // LEVEL 2 – Rising challenge (extended)
  W:5000,sx:60,sy:390,bg:'#1a0d2a',
  P:[
    // === ZONE 1 ===
    {x:0,   y:430,w:500,h:70},
    {x:250, y:340,w:100,h:20},
    {x:400, y:270,w:100,h:20},
    {x:550, y:340,w:100,h:20},
    {x:700, y:430,w:350,h:70},
    // === ZONE 2: moving stairs ===
    {x:900, y:320,w:90, h:20,mv:true,ax:'x',rng:100,spd:1.8},
    {x:1060,y:240,w:90, h:20},
    {x:1200,y:320,w:90, h:20},
    {x:1200,y:430,w:300,h:70},
    // === ZONE 3: narrow hops ===
    {x:1360,y:350,w:75, h:20},
    {x:1490,y:280,w:75, h:20},
    {x:1620,y:210,w:80, h:20},
    {x:1760,y:280,w:75, h:20},
    {x:1900,y:350,w:75, h:20},
    {x:1900,y:430,w:300, h:70},
    // === ZONE 4: vertical moving gauntlet ===
    {x:2040,y:310,w:85, h:20,mv:true,ax:'y',rng:140,spd:2.2},
    {x:2190,y:230,w:85, h:20,mv:true,ax:'y',rng:120,spd:2.0},
    {x:2340,y:310,w:85, h:20,mv:true,ax:'y',rng:140,spd:2.4},
    {x:2490,y:430,w:300,h:70},
    // === ZONE 5: wide ground + upper path ===
    {x:2680,y:430,w:450,h:70},
    {x:2700,y:310,w:80, h:20},
    {x:2860,y:230,w:90, h:20},
    {x:3020,y:310,w:80, h:20},
    // === ZONE 6: moving x + narrow ===
    {x:3180,y:350,w:80, h:20},
    {x:3330,y:270,w:80, h:20,mv:true,ax:'x',rng:130,spd:2.5},
    {x:3500,y:350,w:80, h:20},
    {x:3500,y:430,w:300,h:70},
    // === ZONE 7: high altitude run ===
    {x:3670,y:280,w:80, h:20},
    {x:3820,y:200,w:90, h:20},
    {x:3980,y:280,w:80, h:20},
    {x:4130,y:200,w:90, h:20,mv:true,ax:'x',rng:100,spd:2.0},
    {x:4290,y:280,w:80, h:20},
    // === ZONE 8: long final ===
    {x:4450,y:430,w:1375,h:70},
    {x:4510,y:310,w:90, h:20},
    {x:4680,y:225,w:90, h:20},
    {x:4860,y:310,w:90, h:20},
  ],
  E:[
    {x:730, y:400,l:700, r:830},
    {x:1080,y:210,l:1060,r:1140},
    {x:1230,y:400,l:1200,r:1290},
    {x:1520,y:250,l:1490,r:1560},
    {x:1630,y:180,l:1620,r:1660},
    {x:1790,y:250,l:1760,r:1830},
    {x:1930,y:400,l:1900,r:1975},
    {x:2510,y:400,l:2490,r:2595},
    {x:2710,y:400,l:2680,r:2850},
    {x:2880,y:200,l:2860,r:2945},
    {x:3210,y:320,l:3180,r:3255},
    {x:3700,y:250,l:3670,r:3745},
    {x:3840,y:170,l:3820,r:3915},
    {x:4460,y:400,l:4450,r:4990},
    {x:4690,y:195,l:4680,r:4760},
    {x:4875,y:280,l:4860,r:4935},
  ],
  C:[
    {x:280,y:280},{x:430,y:210},{x:580,y:280},
    {x:930,y:260},{x:1080,y:180},{x:1220,y:260},
    {x:1380,y:290},{x:1510,y:220},{x:1640,y:150},
    {x:1780,y:220},{x:1920,y:290},{x:2060,y:250},
    {x:2210,y:170},{x:2360,y:250},{x:2530,y:340},
    {x:2720,y:250},{x:2880,y:170},{x:3040,y:250},
    {x:3200,y:290},{x:3350,y:210},{x:3520,y:290},
    {x:3690,y:220},{x:3840,y:140},{x:4000,y:220},
    {x:4150,y:140},{x:4310,y:220},{x:4530,y:250},
    {x:4700,y:165},{x:4880,y:250},
  ],
  U:[
    {x:400, y:270,t:'dj'},
    {x:1620,y:150,t:'inv'},
    {x:2860,y:170,t:'boost'},
    {x:4130,y:140,t:'dj'},
    {x:4680,y:165,t:'inv'},
  ],
  OB:[],
  X:{x:4930,y:330},
 },
 { // LEVEL 3 – Master's Trial (extended & brutal)
  W:6000,sx:60,sy:390,bg:'#0f1a0a',
  P:[
    // === ZONE 1: tight staircase ===
    {x:0,   y:430,w:400,h:70},
    {x:210, y:340,w:80, h:20},
    {x:345, y:265,w:80, h:20},
    {x:480, y:340,w:80, h:20,mv:true,ax:'y',rng:110,spd:2.2},
    {x:610, y:430,w:300,h:70},
    // === ZONE 2: moving x platforms ===
    {x:770, y:315,w:75, h:20,mv:true,ax:'x',rng:120,spd:2.8},
    {x:930, y:235,w:80, h:20},
    {x:1070,y:315,w:75, h:20,mv:true,ax:'x',rng:100,spd:3.0},
    {x:1230,y:430,w:300,h:70},
    // === ZONE 3: vertical moving gauntlet ===
    {x:1390,y:330,w:75, h:20,mv:true,ax:'y',rng:140,spd:2.4},
    {x:1540,y:250,w:80, h:20},
    {x:1680,y:330,w:75, h:20,mv:true,ax:'y',rng:150,spd:2.6},
    {x:1830,y:430,w:300,h:70},
    // === ZONE 4: narrow + enemies ===
    {x:2000,y:325,w:75, h:20},
    {x:2140,y:245,w:80, h:20},
    {x:2285,y:325,w:75, h:20},
    {x:2285,y:430,w:300, h:70},
    // === ZONE 5: triple moving chaos ===
    {x:2440,y:300,w:70, h:20,mv:true,ax:'x',rng:130,spd:3.2},
    {x:2600,y:220,w:70, h:20,mv:true,ax:'y',rng:130,spd:2.8},
    {x:2760,y:300,w:70, h:20,mv:true,ax:'x',rng:110,spd:3.5},
    {x:2920,y:430,w:300,h:70},
    // === ZONE 6: long high run ===
    {x:3110,y:310,w:80, h:20},
    {x:3260,y:230,w:85, h:20},
    {x:3420,y:310,w:80, h:20},
    {x:3580,y:230,w:85, h:20,mv:true,ax:'x',rng:120,spd:2.6},
    {x:3750,y:310,w:80, h:20},
    {x:3750,y:430,w:300,h:70},
    // === ZONE 7: precision jumps ===
    {x:3920,y:330,w:65, h:20},
    {x:4050,y:250,w:65, h:20},
    {x:4180,y:330,w:65, h:20,mv:true,ax:'y',rng:140,spd:3.0},
    {x:4310,y:250,w:65, h:20},
    {x:4440,y:330,w:65, h:20},
    {x:4440,y:430,w:300, h:70},
    // === ZONE 8: mixed nightmare ===
    {x:4600,y:290,w:70, h:20,mv:true,ax:'x',rng:140,spd:3.6},
    {x:4770,y:210,w:75, h:20,mv:true,ax:'y',rng:150,spd:3.2},
    {x:4940,y:290,w:70, h:20,mv:true,ax:'x',rng:120,spd:3.8},
    {x:5110,y:430,w:325,h:70},
    // === ZONE 9: final boss stretch ===
    {x:5310,y:320,w:80, h:20},
    {x:5470,y:240,w:85, h:20},
    {x:5470,y:430,w:300,h:70},
    {x:5640,y:320,w:80, h:20,mv:true,ax:'y',rng:130,spd:2.4},
    {x:5800,y:430,w:500,h:70},
    {x:5830,y:315,w:75, h:20},
    {x:5920,y:230,w:80, h:20},
  ],
  E:[
    {x:230, y:310,l:210, r:280},
    {x:635, y:400,l:610, r:700},
    {x:960, y:205,l:930, r:1005},
    {x:1260,y:400,l:1230,r:1320},
    {x:1570,y:220,l:1540,r:1615},
    {x:1865,y:400,l:1830,r:1930},
    {x:2025,y:295,l:2000,r:2070},
    {x:2165,y:215,l:2140,r:2215},
    {x:2315,y:400,l:2285,r:2370},
    {x:2955,y:400,l:2920,r:3030},
    {x:3145,y:280,l:3110,r:3185},
    {x:3300,y:200,l:3260,r:3340},
    {x:3790,y:400,l:3750,r:3845},
    {x:3960,y:300,l:3920,r:3980},
    {x:4090,y:220,l:4050,r:4115},
    {x:4475,y:400,l:4440,r:4525},
    {x:5145,y:400,l:5110,r:5235},
    {x:5345,y:290,l:5310,r:5385},
    {x:5510,y:210,l:5470,r:5550},
    {x:5835,y:285,l:5800,r:5995},
    {x:5955,y:200,l:5920,r:5995},
  ],
  C:[
    {x:230,y:280},{x:365,y:205},{x:500,y:280},
    {x:800,y:255},{x:950,y:175},{x:1100,y:255},
    {x:1420,y:270},{x:1560,y:190},{x:1700,y:270},
    {x:2020,y:265},{x:2160,y:185},{x:2305,y:265},
    {x:2470,y:240},{x:2630,y:160},{x:2790,y:240},
    {x:2960,y:340},{x:3140,y:250},{x:3280,y:170},
    {x:3440,y:250},{x:3600,y:170},{x:3760,y:250},
    {x:3940,y:270},{x:4070,y:190},{x:4200,y:270},
    {x:4330,y:190},{x:4460,y:270},{x:4630,y:230},
    {x:4800,y:150},{x:4970,y:230},{x:5140,y:340},
    {x:5340,y:260},{x:5490,y:180},{x:5660,y:260},
    {x:5850,y:255},{x:5940,y:170},
  ],
  U:[
    {x:345, y:265,t:'dj'},
    {x:930, y:235,t:'boost'},
    {x:1540,y:190,t:'inv'},
    {x:2140,y:185,t:'dj'},
    {x:2600,y:160,t:'boost'},
    {x:3580,y:170,t:'inv'},
    {x:4310,y:190,t:'dj'},
    {x:4770,y:150,t:'boost'},
    {x:5470,y:180,t:'inv'},
  ],
  OB:[],
  X:{x:5960,y:155},
 }
];

// ── STATE ──────────────────────────────────────────
let gs='menu',lv=0,totScore=0,lives=3,fc=0,lt=0,noDmg=true;
let cam={x:0},plat=[],ens=[],cols=[],pups=[],ext={},obs=[],WW=0;
let P={},shakeX=0,shakeY=0,shakeDur=0;
let particles=[];
let boss=null; // knight boss (level 3 only)

// ── NEW SYSTEMS ────────────────────────────────────
let combo=0, comboTimer=0, comboMult=1;   // combo tracker
let dashCD=0, dashTrail=[];               // dash ability
let floatTexts=[];                        // floating score pop-ups

// MENU & LEADERBOARD STATE
let menuSel=0;
const MENU_ITEMS=['PLAY','LEADERBOARD','QUIT'];
let nameInput='';
let pendingScore=0;

function loadBoard(){
  try{return JSON.parse(localStorage.getItem('pj_board')||'[]');}catch(e){return [];}
}
function saveBoard(b){
  try{localStorage.setItem('pj_board',JSON.stringify(b));}catch(e){}
}
function submitScore(name,score){
  const b=loadBoard();
  b.push({name:(name.trim().toUpperCase()||'???').slice(0,10),score});
  b.sort((a,z)=>z.score-a.score);
  b.splice(3);
  saveBoard(b);
}
function qualifies(score){
  const b=loadBoard();
  return b.length<3||score>b[b.length-1].score;
}

// ── AUDIO ENGINE ──────────────────────────────────
const AC=new(window.AudioContext||window.webkitAudioContext)();
function beep(freq,dur,type='square',vol=0.18,slide=0){
  try{
    const g=AC.createGain(),o=AC.createOscillator();
    o.connect(g);g.connect(AC.destination);
    o.type=type;o.frequency.setValueAtTime(freq,AC.currentTime);
    if(slide)o.frequency.linearRampToValueAtTime(slide,AC.currentTime+dur);
    g.gain.setValueAtTime(vol,AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+dur);
    o.start(AC.currentTime);o.stop(AC.currentTime+dur);
  }catch(e){}
}
function sfxJump(){beep(320,.12,'square',.15,520);}
function sfxDJump(){beep(480,.10,'square',.13,700);setTimeout(()=>beep(600,.08,'square',.10),60);}
function sfxCoin(){beep(880,.07,'sine',.18);setTimeout(()=>beep(1100,.08,'sine',.18),70);}
function sfxStomp(){beep(180,.15,'square',.22,80);}
function sfxHurt(){beep(160,.18,'sawtooth',.25,100);}
function sfxPowerup(){[440,550,660,880].forEach((f,i)=>setTimeout(()=>beep(f,.1,'sine',.16),i*60));}
function sfxClear(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.14,'sine',.2),i*90));}
function sfxGameover(){[300,240,180,120].forEach((f,i)=>setTimeout(()=>beep(f,.18,'sawtooth',.22),i*100));}

// ── CLOUD DATA ────────────────────────────────────
const CLOUDS=Array.from({length:18},(_,i)=>({
  x:Math.random()*(W*4),
  y:30+Math.random()*160,
  w:60+Math.random()*110,
  h:28+Math.random()*30,
  spd:0.08+Math.random()*0.14,
  bumps:Array.from({length:3+Math.floor(Math.random()*3)},()=>({
    ox:Math.random(),ow:.3+Math.random()*.4,oh:.6+Math.random()*.5
  }))
}));

// ── INIT ───────────────────────────────────────────
function initLevel(i){
  const d=LEVELS[i]; WW=d.W;
  plat=d.P.map(p=>({...p,ox:p.x,oy:p.y,t:Math.random()*Math.PI*2}));
  ens=d.E.map(e=>({...e,w:30,h:30,vx:0.6,alive:true,at:Math.random()*Math.PI*2}));
  cols=d.C.map(c=>({...c,done:false,at:Math.random()*Math.PI*2}));
  pups=d.U.map(u=>({...u,done:false,at:Math.random()*Math.PI*2}));
  obs=(d.OB||[]).map(o=>({...o,
    w:o.t==='tube'?44:22,
    h:o.t==='tube'?(o.h||70):22,
  }));
  ext={...d.X};
  // Knight boss — only on level 3, placed just before the exit
  boss = (i===2) ? {
    x:5720, y:390, w:50, h:70,
    hp:8, maxHp:8,
    vx:1.8, face:-1,
    at:0, bt:0,
    state:'patrol',   // patrol | charge | hurt | dead
    hurtTimer:0,
    chargeTimer:0,
    chargeCD:0,
    alive:true,
    // patrol bounds over the final ground (x:5800 w:500)
    l:5810, r:6250,
  } : null;
  P={
    x:d.sx,y:d.sy,w:28,h:40,vx:0,vy:0,
    gnd:false,cr:false,face:1,at:0,bt:0,
    dj:false,djd:false,inv:0,spd:0,
    score:0,hits:0,
  };
  cam.x=0; lt=0; noDmg=true; particles=[];
  combo=0; comboTimer=0; comboMult=1;
  dashCD=0; dashTrail=[]; floatTexts=[];
}

// ── INPUT ──────────────────────────────────────────
const K={},JP={};
document.addEventListener('keydown',e=>{
  if(AC.state==='suspended')AC.resume();
  // Name input handling
  if(gs==='nameinput'){
    e.preventDefault();
    if(e.key==='Enter'){
      if(nameInput.trim().length>0){
        submitScore(nameInput.trim(),pendingScore);
        gs='leaderboard';
      }
    } else if(e.key==='Backspace'){
      nameInput=nameInput.slice(0,-1);
    } else if(e.key.length===1&&nameInput.length<10){
      nameInput+=e.key.toUpperCase();
    }
    return;
  }
  if(!K[e.code])JP[e.code]=true;
  K[e.code]=true;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
});
document.addEventListener('keyup',e=>K[e.code]=false);
function clrJP(){for(const k in JP)delete JP[k];}

// ── PARTICLES ─────────────────────────────────────
function spawnParticles(x,y,color,n=8){
  for(let i=0;i<n;i++){
    const ang=Math.random()*Math.PI*2,spd=Math.random()*4+1;
    particles.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-2,
      life:1,decay:.04+Math.random()*.03,color,r:Math.random()*4+2});
  }
}
function updateParticles(){
  particles=particles.filter(p=>{
    p.x+=p.vx; p.y+=p.vy; p.vy+=.15;
    p.life-=p.decay;
    return p.life>0;
  });
}

// ── PHYSICS ───────────────────────────────────────
function rectOv(ax,ay,aw,ah,bx,by,bw,bh){
  return ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;
}

// ── UPDATE ─────────────────────────────────────────
function update(){
  if(gs!=='playing')return;
  lt++;
  // moving platforms
  plat.forEach(p=>{
    if(!p.mv)return;
    p.t+=.028;
    if(p.ax==='x') p.x=p.ox+Math.sin(p.t)*p.rng*.5;
    else p.y=p.oy+Math.sin(p.t)*p.rng*.5;
  });

  const sp=SPD*(P.spd>0?BOOST:1);
  const lf=K['ArrowLeft']||K['KeyA'];
  const rt=K['ArrowRight']||K['KeyD'];
  const jmp=JP['ArrowUp']||JP['KeyW']||JP['Space'];
  const cr=K['ArrowDown']||K['KeyS'];

  if(lf){P.vx=-sp;P.face=-1;}
  else if(rt){P.vx=sp;P.face=1;}
  else P.vx*=.80;

  // ── DASH (Shift) ──────────────────────────────────
  const dsh=JP['ShiftLeft']||JP['ShiftRight'];
  if(dsh && dashCD<=0){
    P.vx=P.face*15;
    dashCD=50;
    // spawn a burst of trail particles
    spawnParticles(P.x+P.w/2, P.y+P.h/2, P.spd>0?'#34d399':'#60a5fa', 10);
    beep(360,.07,'square',.13,620);
  }
  if(dashCD>0) dashCD--;
  // record trail ghosts during active dash frames
  if(dashCD>36) dashTrail.push({x:P.x,y:P.y,w:P.w,h:P.h,life:1,face:P.face});
  dashTrail=dashTrail.filter(t=>{t.life-=.1;return t.life>0;});

  // crouch – enter only when grounded, exit when key released
  if(cr && P.gnd){
    if(!P.cr){ P.cr=true; P.h=22; P.y+=18; }  // shift down so feet stay on ground
    P.vx*=.45;
  } else if(cr && !P.gnd && P.cr){
    // already falling through — release crouch lock so landing works normally
    P.cr=false; P.h=40;
  } else if(!cr && P.cr){
    P.cr=false; P.h=40; P.y-=18;               // restore y when standing up
  }

  // jump
  if(jmp){
    if(P.gnd){P.vy=JF;P.gnd=false;P.djd=false;sfxJump();}
    else if(P.dj&&!P.djd){P.vy=DJF;P.djd=true;sfxDJump();spawnParticles(P.x+P.w/2,P.y+P.h,'#c084fc',6);}
  }

  P.vy=Math.min(P.vy+G,18);
  const prevPy=P.y;
  P.x+=P.vx; P.y+=P.vy;
  if(P.x<0)P.x=0;
  if(P.x+P.w>WW)P.x=WW-P.w;

  // platform collision
  P.gnd=false;
  const ph=P.h;
  for(const p of plat){
    // drop-through: skip thin floating platforms when player presses down
    if(p.h<=20 && cr) continue;
    const prev=prevPy+ph-P.vy;
    if(P.x+P.w>p.x+2&&P.x<p.x+p.w-2&&P.vy>=0&&prev<=p.y+3&&P.y+ph>=p.y){
      P.y=p.y-ph; P.vy=0; P.gnd=true; P.djd=false;
      if(p.mv&&p.ax==='x'){const ox=p.ox+Math.sin(p.t-.028)*p.rng*.5;P.x+=p.x-ox;}
    }
  }

  // obstacle collision (tubes block, stones damage)
  for(const o of obs){
    if(!rectOv(P.x,P.y,P.w,P.h,o.x,o.y,o.w,o.h))continue;
    if(o.t==='stone'){
      // stones removed
    }else{
      // tube – resolve from whichever side has least overlap
      const ol=P.x+P.w-o.x, or2=o.x+o.w-P.x;
      const ot=P.y+P.h-o.y, ob2=o.y+o.h-P.y;
      const minH=Math.min(ol,or2), minV=Math.min(ot,ob2);
      if(minV<minH){
        if(ot<ob2){P.y=o.y-P.h;P.vy=0;P.gnd=true;P.djd=false;}
        else{P.y=o.y+o.h;P.vy=Math.max(0,P.vy);}
      }else{
        if(ol<or2){P.x=o.x-P.w;P.vx=0;}
        else{P.x=o.x+o.w;P.vx=0;}
      }
    }
  }

  // fall
  if(P.y>H+120){damage(true);return;}

  // timers
  if(P.inv>0)P.inv--;
  if(P.spd>0)P.spd--;
  // combo countdown
  if(comboTimer>0){comboTimer--;if(comboTimer===0){combo=0;comboMult=1;}}
  // float texts
  floatTexts=floatTexts.filter(t=>{t.y+=t.vy;t.vy*=.94;t.life-=.02;return t.life>0;});
  // walk cycle only ticks when moving on ground, airborne keeps last frame
  if(Math.abs(P.vx)>0.5) P.at+=.14;
  P.bt++;
  updateParticles();

  // enemies
  ens.forEach(e=>{
    if(!e.alive)return;
    e.at+=.11;
    e.x+=e.vx;
    if(e.x<=e.l){e.x=e.l;e.vx=Math.abs(e.vx);}
    if(e.x+e.w>=e.r){e.x=e.r-e.w;e.vx=-Math.abs(e.vx);}
    if(rectOv(P.x,P.y,P.w,P.h,e.x,e.y,e.w,e.h)){
      if(P.y+P.h/2<e.y+10&&P.vy>0){
        e.alive=false; P.vy=STOMP_B;
        combo++; comboTimer=180;
        comboMult=Math.min(1+Math.floor(combo/2)*.5,4);
        const stompBonus=Math.round(STOMP_PTS*comboMult);
        P.score+=stompBonus; sfxStomp();
        spawnParticles(e.x+15,e.y,'#ef4444',12);
        floatTexts.push({text:(comboMult>1?'×'+comboMult.toFixed(1)+' ':'')+'STOMP +'+stompBonus,
          x:e.x+15,y:e.y-10,vy:-2,life:1,color:comboMult>1?'#f87171':'#fca5a5'});
      }else if(P.inv<=0){damage(false);}
    }
  });

  // collectibles
  cols.forEach(c=>{
    if(c.done)return;
    c.at+=.09;
    if(rectOv(P.x,P.y,P.w,P.h,c.x-11,c.y-11,22,22)){
      c.done=true;
      combo++; comboTimer=200;
      comboMult=Math.min(1+Math.floor(combo/3)*.25,3);
      const coinBonus=Math.round(S_PTS*comboMult);
      P.score+=coinBonus; sfxCoin();
      spawnParticles(c.x,c.y,'#fbbf24',10);
      floatTexts.push({text:(comboMult>1?'×'+comboMult.toFixed(2)+' ':'')+'+'+coinBonus,
        x:c.x,y:c.y-10,vy:-1.8,life:1,color:comboMult>1?'#fde68a':'#fbbf24'});
    }
  });

  // powerups
  pups.forEach(u=>{
    if(u.done)return;
    u.at+=.06;
    if(rectOv(P.x,P.y,P.w,P.h,u.x-14,u.y-14,28,28)){
      u.done=true; sfxPowerup();
      if(u.t==='dj')P.dj=true;
      if(u.t==='inv'){P.inv=INV_DUR;spawnParticles(u.x,u.y,'#fbbf24',14);}
      if(u.t==='boost'){P.spd=BOOST_DUR;spawnParticles(u.x,u.y,'#10b981',14);}
    }
  });

  // exit — blocked on lv3 until boss is dead
  const bossBlocking = lv===2 && boss && boss.alive;
  if(!bossBlocking && rectOv(P.x,P.y,P.w,P.h,ext.x,ext.y,40,70))lvlDone();

  // ── BOSS UPDATE ──────────────────────────────────
  if(boss && boss.alive){
    const b=boss;
    b.at+=.10; b.bt++;
    if(b.chargeCD>0)b.chargeCD--;
    if(b.hurtTimer>0)b.hurtTimer--;

    if(b.state==='patrol'){
      b.x+=b.vx;
      if(b.x<=b.l){b.x=b.l;b.vx=Math.abs(b.vx);b.face=1;}
      if(b.x+b.w>=b.r){b.x=b.r-b.w;b.vx=-Math.abs(b.vx);b.face=-1;}
      // charge if player is close
      const dist=Math.abs((P.x+P.w/2)-(b.x+b.w/2));
      if(dist<280&&b.chargeCD<=0){
        b.state='charge';
        b.vx=(P.x>b.x?1:-1)*5.5;
        b.face=b.vx>0?1:-1;
        b.chargeTimer=55;
        beep(140,.25,'sawtooth',.28);
      }
    }else if(b.state==='charge'){
      b.x+=b.vx;
      b.chargeTimer--;
      if(b.chargeTimer<=0||b.x<b.l-50||b.x>b.r+50){
        b.state='patrol';
        b.vx=1.8*(b.face);
        b.chargeCD=120;
      }
      if(b.x<b.l){b.x=b.l;b.state='patrol';b.vx=1.8;b.chargeCD=90;}
      if(b.x+b.w>b.r+100){b.x=b.r+100-b.w;b.state='patrol';b.vx=-1.8;b.chargeCD=90;}
    }else if(b.state==='hurt'){
      b.hurtTimer--;
      if(b.hurtTimer<=0)b.state=b.hp>0?'patrol':'dead';
    }

    // boss-player collision
    if(b.state!=='dead'&&rectOv(P.x,P.y,P.w,P.h,b.x,b.y,b.w,b.h)){
      // stomp from above
      if(P.vy>0 && P.y+P.h < b.y+b.h*0.45){
        b.hp--;
        b.state='hurt'; b.hurtTimer=35;
        b.vx=-b.vx;
        P.vy=STOMP_B;
        P.score+=200;
        shakeDur=8;
        spawnParticles(b.x+b.w/2,b.y,'#f59e0b',14);
        beep(b.hp>0?200:80, .3,'sawtooth',.3);
        if(b.hp<=0){b.alive=false;b.state='dead';P.score+=1000;sfxClear();}
      }else if(P.inv<=0){
        damage(false);
      }
    }
  }

  // camera – dead-zone so player can move freely in center third
  const px=P.x-cam.x;
  const deadL=W*0.3, deadR=W*0.62;
  if(px<deadL) cam.x+=px-deadL;
  else if(px+P.w>deadR) cam.x+=px+P.w-deadR;
  cam.x=Math.max(0,Math.min(cam.x,WW-W));

  // screen shake
  if(shakeDur>0){shakeX=(Math.random()-.5)*8;shakeY=(Math.random()-.5)*8;shakeDur--;}
  else{shakeX=0;shakeY=0;}

  clrJP();
}

function damage(fall){
  if(P.inv>0&&!fall)return;
  noDmg=false; lives--;
  shakeDur=10; sfxHurt();
  spawnParticles(P.x+P.w/2,P.y+P.h/2,'#ef4444',16);
  if(lives<=0){pendingScore=totScore;nameInput='';gs=qualifies(totScore)?'nameinput':'over';sfxGameover();clrJP();return;}
  const d=LEVELS[lv];
  P.x=d.sx;P.y=d.sy;P.vx=0;P.vy=0;P.dj=false;P.inv=110;clrJP();
}

function lvlDone(){
  const tb=Math.max(0,1000-Math.floor(lt/60)*18);
  const nb=noDmg?NODMG_BONUS:0;
  P.score+=tb+nb; totScore+=P.score;
  sfxClear(); gs='clear'; clrJP();
}

// ── DRAW HELPERS ──────────────────────────────────
function txt(s,x,y,sz=16,col='#fff',al='left'){
  ctx.font=`${sz}px 'Press Start 2P',monospace`;
  ctx.fillStyle=col;ctx.textAlign=al;
  ctx.fillText(s,x,y);
}
function txts(s,x,y,sz=16,col='#fff',sh='#000',al='left'){
  ctx.font=`${sz}px 'Press Start 2P',monospace`;
  ctx.textAlign=al;
  ctx.fillStyle=sh;ctx.fillText(s,x+2,y+2);
  ctx.fillStyle=col;ctx.fillText(s,x,y);
}

// ── RENDER GAME WORLD ─────────────────────────────
function drawPixelCloud(cx,cy,w,h){
  // Draw a chunky pixel-art cloud using rectangles
  const u=Math.max(2,Math.floor(w/16)); // pixel unit size
  ctx.fillStyle='rgba(255,255,255,0.95)';
  // base wide rectangle
  ctx.fillRect(cx-w/2, cy-h*0.3, w, h*0.6);
  // bumps on top
  ctx.fillRect(cx-w*0.35, cy-h*0.75, w*0.28, h*0.55);
  ctx.fillRect(cx-w*0.05, cy-h*0.95, w*0.32, h*0.75);
  ctx.fillRect(cx+w*0.18, cy-h*0.7,  w*0.26, h*0.5);
  // soft inner highlight
  ctx.fillStyle='rgba(255,255,255,1)';
  ctx.fillRect(cx-w*0.25, cy-h*0.55, w*0.18, h*0.3);
  ctx.fillRect(cx+w*0.02, cy-h*0.75, w*0.14, h*0.3);
  // subtle shadow on bottom
  ctx.fillStyle='rgba(180,210,240,0.5)';
  ctx.fillRect(cx-w/2+u, cy+h*0.1, w-u*2, h*0.2);
}

function drawBG(){
  // Deep space gradient
  const bg=ctx.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,'#04040f');
  bg.addColorStop(0.5,'#0d0520');
  bg.addColorStop(1,'#1a0408');
  ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);

  // Parallax star layers
  // Far stars (slow)
  for(let i=0;i<120;i++){
    const sx=((i*137+i*i*3 - cam.x*0.02)%W+W)%W;
    const sy=(i*91+i*i)%H;
    const br=0.12+((i*17)%7)*0.09;
    ctx.globalAlpha=br+Math.sin(fc*0.04+i)*0.06;
    ctx.fillStyle='#ffffff';
    ctx.fillRect(sx,sy,i%9===0?2:1,i%9===0?2:1);
  }
  // Mid stars
  for(let i=0;i<80;i++){
    const sx=((i*211+i*i*7 - cam.x*0.06)%W+W)%W;
    const sy=(i*113+i*3)%H;
    const br=0.15+((i*13)%5)*0.1;
    ctx.globalAlpha=br+Math.sin(fc*0.06+i*1.3)*0.08;
    ctx.fillStyle='#d0d8ff';
    ctx.fillRect(sx,sy,1,1);
  }
  ctx.globalAlpha=1;

  // Nebula clouds (static, no parallax)
  const neb=ctx.createRadialGradient(W*0.72,H*0.28,10,W*0.72,H*0.28,220);
  neb.addColorStop(0,'rgba(80,20,120,0.16)');
  neb.addColorStop(1,'rgba(80,20,120,0)');
  ctx.fillStyle=neb; ctx.fillRect(0,0,W,H);
  const neb2=ctx.createRadialGradient(W*0.18,H*0.55,10,W*0.18,H*0.55,180);
  neb2.addColorStop(0,'rgba(120,10,60,0.13)');
  neb2.addColorStop(1,'rgba(120,10,60,0)');
  ctx.fillStyle=neb2; ctx.fillRect(0,0,W,H);

  // Distant purple/blue nebula wisps (parallax)
  const wispOff=(cam.x*0.08)%W;
  ctx.globalAlpha=0.06;
  ctx.fillStyle='#8040ff';
  ctx.beginPath();
  ctx.ellipse(((200-wispOff+W*4)%W),160,180,55,0.2,0,Math.PI*2);ctx.fill();
  ctx.beginPath();
  ctx.ellipse(((550-wispOff*1.2+W*4)%W),220,140,40,-.15,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=1;

  // Silhouette mountains (parallax, dark purple-black)
  // Far mountains
  const mOff1=(cam.x*0.12)%900;
  ctx.fillStyle='#0e0820';
  const farMtns=[
    {x:0,pk:290},{x:220,pk:260},{x:450,pk:275},{x:680,pk:248},{x:900,pk:268}
  ];
  farMtns.forEach(m=>{
    const mx=((m.x-mOff1+1800)%1800)-100;
    ctx.beginPath();ctx.moveTo(mx-200,H);ctx.lineTo(mx,m.pk);ctx.lineTo(mx+200,H);ctx.fill();
  });
  // Mid mountains
  const mOff2=(cam.x*0.22)%1000;
  ctx.fillStyle='#090614';
  const midMtns=[
    {x:80,pk:315},{x:340,pk:290},{x:620,pk:308},{x:900,pk:295}
  ];
  midMtns.forEach(m=>{
    const mx=((m.x-mOff2+2000)%2000)-140;
    ctx.beginPath();ctx.moveTo(mx-240,H);ctx.lineTo(mx,m.pk);ctx.lineTo(mx+240,H);ctx.fill();
    // faint glow on peaks
    ctx.globalAlpha=0.08;
    ctx.fillStyle='#a060ff';
    ctx.beginPath();ctx.moveTo(mx-30,m.pk+40);ctx.lineTo(mx,m.pk);ctx.lineTo(mx+30,m.pk+40);ctx.fill();
    ctx.globalAlpha=1;
    ctx.fillStyle='#090614';
  });
  // Near mountains
  const mOff3=(cam.x*0.34)%1100;
  ctx.fillStyle='#060410';
  const nearMtns=[
    {x:0,pk:335},{x:360,pk:312},{x:730,pk:328},{x:1080,pk:318}
  ];
  nearMtns.forEach(m=>{
    const mx=((m.x-mOff3+2200)%2200)-180;
    ctx.beginPath();ctx.moveTo(mx-280,H);ctx.lineTo(mx,m.pk);ctx.lineTo(mx+280,H);ctx.fill();
  });
}

function drawPlats(){
  plat.forEach(p=>{
    const rx=p.x-cam.x;
    if(rx>W+10||rx+p.w<-10)return;
    const mv=p.mv;
    const top=mv?'#38bdf8':p.h>30?'#4ade80':'#22c55e';
    const bod=mv?'#0c4a6e':p.h>30?'#14532d':'#166534';
    const hi=mv?'#7dd3fc':'#86efac';
    ctx.fillStyle=bod;ctx.fillRect(rx,p.y+7,p.w,p.h-7);
    ctx.fillStyle=top;ctx.fillRect(rx,p.y,p.w,7);
    ctx.fillStyle=hi;ctx.fillRect(rx,p.y,3,7);ctx.fillRect(rx+p.w-3,p.y,3,7);
    // pixel details
    ctx.fillStyle=bod;
    for(let px=rx+8;px<rx+p.w-4;px+=16)ctx.fillRect(px,p.y+1,4,4);
    if(mv){
      // arrow indicators
      ctx.fillStyle='rgba(56,189,248,0.5)';
      if(p.ax==='x'){
        ctx.fillRect(rx+p.w/2-12,p.y-10,8,5);
        ctx.fillRect(rx+p.w/2+4,p.y-10,8,5);
      }else{
        ctx.fillRect(rx+4,p.y+3,p.w-8,3);
      }
    }
  });
}

function drawObs(){
  obs.forEach(o=>{
    const rx=o.x-cam.x;
    if(rx>W+60||rx+o.w<-60)return;

    if(o.t==='stone'){
      const sw=o.w, sh=o.h, sy=o.y;
      // base shadow
      ctx.fillStyle='rgba(0,0,0,0.3)';ctx.fillRect(rx+3,sy+sh-4,sw,6);
      // main body – layered grey pixel rock
      ctx.fillStyle='#6b7280';ctx.fillRect(rx,sy+4,sw,sh-4);
      ctx.fillStyle='#9ca3af';ctx.fillRect(rx,sy,sw-4,sh-8);
      ctx.fillStyle='#4b5563';ctx.fillRect(rx+sw-6,sy+6,6,sh-6);
      ctx.fillStyle='#374151';ctx.fillRect(rx+2,sy+sh-8,sw-4,8);
      // cracks
      ctx.fillStyle='#1f2937';
      ctx.fillRect(rx+6,sy+4,2,8);
      ctx.fillRect(rx+12,sy+10,2,5);
      ctx.fillRect(rx+4,sy+14,6,2);
      // highlight chips
      ctx.fillStyle='#d1d5db';
      ctx.fillRect(rx+2,sy+2,4,3);
      ctx.fillRect(rx+10,sy+1,3,2);
      // danger tip – red glint
      ctx.fillStyle='#ef444466';
      ctx.fillRect(rx+sw/2-2,sy,4,4);
    }

    if(o.t==='tube'){
      const tw=o.w, th=o.h, ty=o.y;
      // shadow
      ctx.fillStyle='rgba(0,0,0,0.25)';ctx.fillRect(rx+5,ty+th-4,tw+4,8);
      // tube body
      ctx.fillStyle='#15803d';ctx.fillRect(rx+4,ty+14,tw-8,th-14);
      // left shade strip
      ctx.fillStyle='#14532d';ctx.fillRect(rx+4,ty+14,6,th-14);
      // right highlight strip
      ctx.fillStyle='#4ade80';ctx.fillRect(rx+tw-12,ty+14,4,th-14);
      // inner dark center
      ctx.fillStyle='#166534';ctx.fillRect(rx+12,ty+14,tw-24,th-14);
      // rim box (top hat of tube)
      ctx.fillStyle='#16a34a';ctx.fillRect(rx,ty,tw,18);
      ctx.fillStyle='#14532d';ctx.fillRect(rx,ty,5,18);
      ctx.fillStyle='#4ade80';ctx.fillRect(rx+tw-7,ty,4,18);
      ctx.fillStyle='#15803d';ctx.fillRect(rx+6,ty+2,tw-12,6);
      // rim top highlight
      ctx.fillStyle='#86efac';ctx.fillRect(rx+2,ty,tw-4,4);
      ctx.fillStyle='#166534';ctx.fillRect(rx+2,ty+4,tw-4,3);
      // opening shadow inside rim
      ctx.fillStyle='rgba(0,0,0,0.4)';ctx.fillRect(rx+8,ty+8,tw-16,8);
      // pixel rivets on body
      ctx.fillStyle='#14532d';
      for(let ry2=ty+22;ry2<ty+th-8;ry2+=18){
        ctx.fillRect(rx+6,ry2,3,3);
        ctx.fillRect(rx+tw-9,ry2,3,3);
      }
    }
  });
}


function drawBoss(){
  const b=boss;
  const rx=b.x-cam.x;
  if(rx>W+80||rx+b.w<-80)return;

  const flash=b.state==='hurt'&&Math.floor(b.bt/3)%2===0;
  if(flash)return;

  ctx.save();
  ctx.translate(rx+b.w/2,b.y);
  if(b.face<0){ctx.scale(-1,1);}
  ctx.translate(-b.w/2,0);

  const bw=b.w, bh=b.h;
  const charging=b.state==='charge';

  // ── BOOTS ──────────────────────────────────────
  ctx.fillStyle='#2a2a2a'; ctx.fillRect(4,bh-14,16,14); ctx.fillRect(bw-20,bh-14,16,14);
  ctx.fillStyle='#444';    ctx.fillRect(4,bh-16,16,4);  ctx.fillRect(bw-20,bh-16,16,4);
  ctx.fillStyle='#666';    ctx.fillRect(6,bh-14,4,8);   ctx.fillRect(bw-18,bh-14,4,8);

  // ── ARMORED LEGS ───────────────────────────────
  const la=charging?0:Math.sin(b.at*3)*6;
  ctx.fillStyle='#5a6e7f'; ctx.fillRect(5,bh-30+la,14,16); ctx.fillRect(bw-19,bh-30-la,14,16);
  ctx.fillStyle='#7a9ab0'; ctx.fillRect(6,bh-30+la,4,14);  ctx.fillRect(bw-18,bh-30-la,4,14);
  ctx.fillStyle='#3a4e5f'; ctx.fillRect(7,bh-18+la,10,4);  ctx.fillRect(bw-17,bh-18-la,10,4);

  // ── BODY PLATE ─────────────────────────────────
  ctx.fillStyle='#5a6e7f'; ctx.fillRect(3,bh-52,bw-6,24);
  // chest plate highlight
  ctx.fillStyle='#8aafc8'; ctx.fillRect(5,bh-52,bw-10,6);
  ctx.fillStyle='#4a5e6f'; ctx.fillRect(5,bh-34,bw-10,6);
  // cross engraving
  ctx.fillStyle='#3a4e5f';
  ctx.fillRect(bw/2-2,bh-52,4,24);
  ctx.fillRect(3,bh-44,bw-6,4);
  // shoulder pauldrons
  ctx.fillStyle='#7a9ab0';
  ctx.fillRect(-4,bh-52,10,14); ctx.fillRect(bw-6,bh-52,10,14);
  ctx.fillStyle='#4a5e6f';
  ctx.fillRect(-4,bh-40,10,4); ctx.fillRect(bw-6,bh-40,10,4);

  // ── ARMS / SWORD ───────────────────────────────
  const aa=charging?0:Math.sin(b.at*3+Math.PI)*5;
  // shield arm (left when facing right)
  ctx.fillStyle='#5a6e7f'; ctx.fillRect(-8,bh-52+aa,10,20);
  ctx.fillStyle='#c8a04a'; ctx.fillRect(-14,bh-56+aa,12,28); // shield
  ctx.fillStyle='#e8c060'; ctx.fillRect(-13,bh-55+aa,4,26);  // shield highlight
  ctx.fillStyle='#c8a04a'; ctx.fillRect(-14,bh-44+aa,12,5);  // shield band
  ctx.fillStyle='#ffd700'; ctx.fillRect(-11,bh-50+aa,6,6);   // shield emblem
  ctx.fillStyle='#b8241a'; ctx.fillRect(-10,bh-49+aa,4,4);   // red cross on emblem
  // sword arm (right side)
  ctx.fillStyle='#5a6e7f'; ctx.fillRect(bw-2,bh-52-aa,10,20);
  // sword
  const swingY=charging?-16:aa*1.5;
  ctx.fillStyle='#888'; ctx.fillRect(bw+6,bh-70+swingY,5,36);  // blade
  ctx.fillStyle='#ccc'; ctx.fillRect(bw+7,bh-70+swingY,2,30);  // blade shine
  ctx.fillStyle='#c8a04a'; ctx.fillRect(bw+3,bh-36+swingY,11,5); // crossguard
  ctx.fillStyle='#8b6914'; ctx.fillRect(bw+8,bh-34+swingY,4,14); // handle
  ctx.fillStyle='#ffd700'; ctx.fillRect(bw+8,bh-22+swingY,4,6);  // pommel

  // ── HELMET ─────────────────────────────────────
  // back of helmet
  ctx.fillStyle='#4a5e6f'; ctx.fillRect(3,bh-68,bw-6,18);
  // main helmet
  ctx.fillStyle='#5a6e7f'; ctx.fillRect(5,bh-70,bw-10,22);
  ctx.fillStyle='#7a9ab0'; ctx.fillRect(5,bh-70,bw-10,6);
  // visor (dark slit)
  ctx.fillStyle='#1a2530'; ctx.fillRect(8,bh-60,bw-16,10);
  // glowing eyes through visor
  ctx.fillStyle='#ff4400'; ctx.fillRect(10,bh-58,6,6);
  ctx.fillStyle='#ff8800'; ctx.fillRect(11,bh-57,4,4);
  ctx.fillStyle='#ff4400'; ctx.fillRect(bw-16,bh-58,6,6);
  ctx.fillStyle='#ff8800'; ctx.fillRect(bw-15,bh-57,4,4);
  // plume on top
  const plumeWave=Math.sin(b.at*2)*3;
  ctx.fillStyle='#cc0000';
  for(let pi=0;pi<5;pi++){
    ctx.fillRect(bw/2-6+pi*3, bh-72-pi*3+plumeWave, 4, 8+pi*2);
  }
  ctx.fillStyle='#ff3333';
  for(let pi=0;pi<5;pi++){
    ctx.fillRect(bw/2-5+pi*3, bh-73-pi*3+plumeWave, 2, 4+pi);
  }
  // helmet chin guard
  ctx.fillStyle='#4a5e6f'; ctx.fillRect(6,bh-52,bw-12,6);
  ctx.fillStyle='#3a4e5f'; ctx.fillRect(8,bh-50,bw-16,3);

  // charge glow
  if(charging){
    ctx.globalAlpha=0.18+Math.sin(b.bt*.25)*.1;
    ctx.fillStyle='#ff6600';
    ctx.fillRect(-8,-10,bw+16,bh+10);
    ctx.globalAlpha=1;
  }

  ctx.restore();

  // ── BOSS HEALTH BAR ────────────────────────────
  const barW=200, barH=18, barX=W/2-barW/2, barY=H-55;
  // label
  ctx.font="8px 'Press Start 2P',monospace";
  ctx.textAlign='center';
  ctx.fillStyle='#ff4400'; ctx.fillText('KNIGHT BOSS',W/2,barY-6);
  // bg
  ctx.fillStyle='#1a0000'; ctx.fillRect(barX-2,barY-2,barW+4,barH+4);
  ctx.fillStyle='#3a0000'; ctx.fillRect(barX,barY,barW,barH);
  // fill
  const pct=b.hp/b.maxHp;
  const hpColor=pct>.5?'#dc2626':pct>.25?'#f59e0b':'#ff0000';
  ctx.fillStyle=hpColor;
  ctx.fillRect(barX,barY,barW*pct,barH);
  // shine
  ctx.fillStyle='rgba(255,255,255,0.15)';
  ctx.fillRect(barX,barY,barW*pct,barH/3);
  // segments
  ctx.fillStyle='#1a0000';
  for(let i=1;i<b.maxHp;i++) ctx.fillRect(barX+i*(barW/b.maxHp)-1,barY,2,barH);
  // border
  ctx.strokeStyle='#ff4400'; ctx.lineWidth=2;
  ctx.strokeRect(barX-2,barY-2,barW+4,barH+4);
  // skull icons for remaining HP
  for(let i=0;i<b.hp;i++){
    ctx.fillStyle='#ff4400';
    ctx.font='10px sans-serif'; ctx.textAlign='left';
    ctx.fillText('💀',barX+i*22,barY-8);
  }
}

function drawEnemies(){
  ens.forEach(e=>{
    if(!e.alive)return;
    const rx=e.x-cam.x;
    if(rx>W+60||rx<-60)return;
    const bob=Math.sin(e.at)*2;
    const dir=e.vx>0?1:-1;
    const ey=e.y+bob;

    ctx.save();
    // flip horizontally based on direction
    ctx.translate(rx+e.w/2, 0);
    if(dir<0) ctx.scale(-1,1);
    ctx.translate(-e.w/2, 0);

    const s=1; // scale factor — snake fits in ~44×44

    // ── COILED BODY ──────────────────────────────
    // outer coil (dark green outline)
    ctx.fillStyle='#1a5c1a';
    ctx.fillRect(0, ey+22, 40, 14);
    ctx.fillRect(4, ey+18, 36, 4);
    ctx.fillRect(4, ey+36, 32, 4);
    // main body green
    ctx.fillStyle='#22a822';
    ctx.fillRect(2, ey+24, 36, 10);
    ctx.fillRect(6, ey+20, 30, 4);
    ctx.fillRect(6, ey+34, 28, 4);
    // belly yellow stripe
    ctx.fillStyle='#d4b800';
    ctx.fillRect(8, ey+26, 22, 6);
    // scale dots
    ctx.fillStyle='#1a5c1a';
    for(let sx2=8;sx2<36;sx2+=8) ctx.fillRect(sx2,ey+24,3,3);
    for(let sx2=10;sx2<34;sx2+=8) ctx.fillRect(sx2,ey+30,3,3);

    // ── NECK / RAISED BODY ───────────────────────
    ctx.fillStyle='#1a5c1a';
    ctx.fillRect(10, ey+10, 14, 14);
    ctx.fillStyle='#22a822';
    ctx.fillRect(12, ey+10, 10, 14);
    ctx.fillStyle='#d4b800';
    ctx.fillRect(13, ey+14, 8, 8);

    // ── HEAD ─────────────────────────────────────
    // outline
    ctx.fillStyle='#1a5c1a';
    ctx.fillRect(8, ey+2, 20, 12);
    // main head
    ctx.fillStyle='#22a822';
    ctx.fillRect(10, ey+3, 16, 10);
    // snout darker
    ctx.fillStyle='#1a8c1a';
    ctx.fillRect(22, ey+5, 6, 6);
    // eye white
    ctx.fillStyle='#f0e020';
    ctx.fillRect(12, ey+4, 7, 7);
    // pupil
    ctx.fillStyle='#1a1a00';
    ctx.fillRect(15, ey+6, 3, 4);
    // eye shine
    ctx.fillStyle='#ffffff';
    ctx.fillRect(13, ey+5, 2, 2);
    // nostril
    ctx.fillStyle='#0a3a0a';
    ctx.fillRect(24, ey+6, 2, 2);

    // ── FORKED TONGUE ────────────────────────────
    const tongueWag=Math.sin(e.at*4)*3;
    ctx.fillStyle='#dc2626';
    ctx.fillRect(27, ey+6+1, 6, 2);           // base
    ctx.fillRect(32, ey+4+tongueWag, 3, 2);    // top fork
    ctx.fillRect(32, ey+8-tongueWag, 3, 2);    // bottom fork

    // ── TAIL CURL ────────────────────────────────
    ctx.fillStyle='#22a822';
    ctx.fillRect(32, ey+26, 8, 6);
    ctx.fillStyle='#1a5c1a';
    ctx.fillRect(36, ey+30, 4, 4);
    ctx.fillRect(38, ey+26, 2, 4);

    // invincibility flash tint
    if(P.inv>0&&Math.floor(P.bt/4)%2===0){
      ctx.globalAlpha=0; // enemies don't flash, player does
    }

    ctx.restore();
  });
}

function drawPlayer(){
  // ── DASH TRAIL ───────────────────────────────────
  dashTrail.forEach(t=>{
    const rx=t.x-cam.x, oy2=t.y+(40-t.h);
    ctx.save();
    ctx.globalAlpha=t.life*0.35;
    ctx.fillStyle='#60a5fa';
    ctx.translate(rx,oy2);
    if(t.face<0){ctx.translate(t.w/2,0);ctx.scale(-1,1);ctx.translate(-t.w/2,0);}
    // simplified silhouette
    ctx.fillRect(2,16,24,24); // body
    ctx.fillRect(5,3,18,14);  // head
    ctx.restore();
  });
  if(P.inv>0&&Math.floor(P.bt/4)%2===0)return;
  const rx = P.x - cam.x;
  const oy = P.y + (40 - P.h); // feet always at P.y+40 screen pos

  ctx.save();
  ctx.translate(rx, oy);
  if(P.face<0){ ctx.translate(P.w/2,0); ctx.scale(-1,1); ctx.translate(-P.w/2,0); }

  // auras
  if(P.spd>0){
    ctx.globalAlpha=.25; ctx.fillStyle='#34d399';
    for(let i=1;i<=3;i++){ctx.fillRect(-3-i*6,0,P.w,40);ctx.globalAlpha-=.07;}
    ctx.globalAlpha=1;
  }
  if(P.dj&&!P.djd){
    ctx.globalAlpha=.2+Math.sin(P.at*4)*.1; ctx.fillStyle='#c084fc';
    ctx.fillRect(-4,-10,P.w+8,54); ctx.globalAlpha=1;
  }

  const la = (P.gnd&&!P.cr) ? Math.sin(P.at*3.5)*5 : 0;
  const aa = (P.gnd&&!P.cr) ? Math.sin(P.at*3.5+Math.PI)*5 : 0;

  if(!P.cr){
    // STANDING
    ctx.fillStyle='#5c3317';ctx.fillRect(2,36+la,10,5);ctx.fillRect(16,36-la,10,5);
    ctx.fillStyle='#7a4522';ctx.fillRect(2,33+la,10,4);ctx.fillRect(16,33-la,10,4);
    ctx.fillStyle='#2563eb';ctx.fillRect(3,23,9,12+la);ctx.fillRect(16,23,9,12-la);
    ctx.fillStyle='#1d4ed8';ctx.fillRect(3,23,3,12+la);ctx.fillRect(16,23,3,12-la);
    ctx.fillStyle='#2563eb';ctx.fillRect(2,16,24,12);
    ctx.fillStyle='#3b82f6';ctx.fillRect(6,17,10,7);
    ctx.fillStyle='#1d4ed8';ctx.fillRect(5,12,4,7);ctx.fillRect(19,12,4,7);
    ctx.fillStyle='#f0f0f0';ctx.fillRect(2,16,3,8);ctx.fillRect(23,16,3,8);
    ctx.fillStyle='#f0f0f0';ctx.fillRect(-4,16+aa,6,9);ctx.fillRect(26,16-aa,6,9);
    ctx.fillStyle='#e8955a';ctx.fillRect(-4,24+aa,6,5);ctx.fillRect(26,24-aa,6,5);
    ctx.fillStyle='#e8955a';ctx.fillRect(10,11,8,5);
    ctx.fillStyle='#e8955a';ctx.fillRect(5,3,18,14);
    ctx.fillStyle='#5c2d0a';ctx.fillRect(5,3,4,8);ctx.fillRect(19,3,4,8);ctx.fillRect(5,9,3,4);
    ctx.fillStyle='#d4844a';ctx.fillRect(4,7,3,4);ctx.fillRect(21,7,3,4);
    ctx.fillStyle='#2d1a00';ctx.fillRect(9,7,4,4);ctx.fillRect(15,7,4,4);
    ctx.fillStyle='#fff';ctx.fillRect(9,7,2,2);ctx.fillRect(15,7,2,2);
    ctx.fillStyle='#a0522d';ctx.fillRect(10,13,8,2);ctx.fillRect(10,12,2,2);ctx.fillRect(16,12,2,2);
    ctx.fillStyle='rgba(220,100,80,0.35)';ctx.fillRect(7,11,3,3);ctx.fillRect(18,11,3,3);
    ctx.fillStyle='#c8960a';ctx.fillRect(0,2,28,4);
    ctx.fillStyle='#e6b020';ctx.fillRect(1,1,26,3);
    ctx.fillStyle='#d4a010';ctx.fillRect(5,-7,18,10);
    ctx.fillStyle='#e6b820';ctx.fillRect(6,-8,16,8);
    ctx.fillStyle='#f0cc40';ctx.fillRect(7,-7,6,3);
    ctx.fillStyle='#8b6914';ctx.fillRect(5,1,18,2);
    ctx.fillStyle='#5c2d0a';ctx.fillRect(6,3,16,4);
    ctx.fillStyle='#7a3c10';ctx.fillRect(7,2,14,3);
  } else {
    // CROUCHING — body squashed down, knees bent wide, hat slightly forward
    ctx.fillStyle='#5c3317';ctx.fillRect(0,32,11,6);ctx.fillRect(17,32,11,6);
    ctx.fillStyle='#7a4522';ctx.fillRect(0,29,11,4);ctx.fillRect(17,29,11,4);
    ctx.fillStyle='#2563eb';ctx.fillRect(1,22,11,9);ctx.fillRect(16,22,11,9);
    ctx.fillStyle='#1d4ed8';ctx.fillRect(1,22,3,9);ctx.fillRect(16,22,3,9);
    ctx.fillStyle='#2563eb';ctx.fillRect(3,14,22,11);
    ctx.fillStyle='#3b82f6';ctx.fillRect(7,15,9,7);
    ctx.fillStyle='#1d4ed8';ctx.fillRect(5,12,3,5);ctx.fillRect(20,12,3,5);
    ctx.fillStyle='#f0f0f0';ctx.fillRect(3,14,3,9);ctx.fillRect(22,14,3,9);
    ctx.fillStyle='#f0f0f0';ctx.fillRect(-3,16,6,8);ctx.fillRect(25,16,6,8);
    ctx.fillStyle='#e8955a';ctx.fillRect(-3,23,6,4);ctx.fillRect(25,23,6,4);
    ctx.fillStyle='#e8955a';ctx.fillRect(11,10,6,5);
    ctx.fillStyle='#e8955a';ctx.fillRect(5,2,18,11);
    ctx.fillStyle='#5c2d0a';ctx.fillRect(5,2,4,7);ctx.fillRect(19,2,4,7);
    ctx.fillStyle='#d4844a';ctx.fillRect(4,5,3,3);ctx.fillRect(21,5,3,3);
    // squinting eyes (effort)
    ctx.fillStyle='#2d1a00';ctx.fillRect(9,5,4,2);ctx.fillRect(15,5,4,2);
    ctx.fillStyle='#fff';ctx.fillRect(9,5,2,1);ctx.fillRect(15,5,2,1);
    ctx.fillStyle='#a0522d';ctx.fillRect(10,10,8,2);
    ctx.fillStyle='rgba(220,100,80,0.35)';ctx.fillRect(7,8,3,3);ctx.fillRect(18,8,3,3);
    // hat tilted forward
    ctx.fillStyle='#c8960a';ctx.fillRect(-1,1,30,4);
    ctx.fillStyle='#e6b020';ctx.fillRect(0,0,28,3);
    ctx.fillStyle='#d4a010';ctx.fillRect(4,-8,20,10);
    ctx.fillStyle='#e6b820';ctx.fillRect(5,-9,18,8);
    ctx.fillStyle='#f0cc40';ctx.fillRect(6,-8,7,3);
    ctx.fillStyle='#8b6914';ctx.fillRect(4,0,20,2);
    ctx.fillStyle='#5c2d0a';ctx.fillRect(5,2,18,3);
  }

  ctx.restore();
}

function drawCols(){
  cols.forEach(c=>{
    if(c.done)return;
    const rx=c.x-cam.x;
    if(rx>W+20||rx<-20)return;
    const bob=Math.sin(c.at)*4;
    ctx.save();ctx.translate(rx,c.y+bob);ctx.rotate(c.at*.6);
    // glow
    const g=ctx.createRadialGradient(0,0,2,0,0,15);
    g.addColorStop(0,'rgba(255,240,100,0.9)');
    g.addColorStop(1,'rgba(251,191,36,0)');
    ctx.fillStyle=g;ctx.fillRect(-15,-15,30,30);
    // star
    ctx.fillStyle='#fbbf24';
    ctx.beginPath();
    for(let i=0;i<5;i++){
      const a1=(i*2*Math.PI/5)-Math.PI/2;
      const a2=((i+.5)*2*Math.PI/5)-Math.PI/2;
      if(i===0)ctx.moveTo(Math.cos(a1)*10,Math.sin(a1)*10);
      else ctx.lineTo(Math.cos(a1)*10,Math.sin(a1)*10);
      ctx.lineTo(Math.cos(a2)*4,Math.sin(a2)*4);
    }
    ctx.closePath();ctx.fill();
    ctx.fillStyle='#fef08a';ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();
    ctx.restore();
  });
}

function drawPups(){
  const cfg={
    dj:{c:'#7c3aed',l:'#c4b5fd',lbl:'2×'},
    inv:{c:'#b45309',l:'#fde68a',lbl:'☆'},
    boost:{c:'#065f46',l:'#6ee7b7',lbl:'⚡'},
  };
  pups.forEach(u=>{
    if(u.done)return;
    const rx=u.x-cam.x;
    if(rx>W+20||rx<-20)return;
    const bob=Math.sin(u.at)*5;
    const cf=cfg[u.t];
    ctx.save();ctx.translate(rx,u.y+bob);
    // glow halo
    const g=ctx.createRadialGradient(0,0,4,0,0,22);
    g.addColorStop(0,cf.l+'66');g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(-22,-22,44,44);
    // box
    ctx.fillStyle=cf.c;ctx.fillRect(-13,-13,26,26);
    // shine
    ctx.fillStyle=cf.l;ctx.fillRect(-13,-13,26,5);ctx.fillRect(-13,-13,5,26);
    // label
    ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(cf.lbl,0,1);
    ctx.restore();
  });
}

function drawExit(){
  const rx=ext.x-cam.x;
  if(rx>W+60||rx<-60)return;
  const dy=ext.y,dw=40,dh=70;
  const bossBlocking=lv===2&&boss&&boss.alive;

  // pillar glow
  const pulse=.5+Math.sin(fc*.08)*.5;
  ctx.shadowBlur=20*pulse;
  ctx.shadowColor=bossBlocking?'#ef4444':'#fbbf24';
  // frame
  ctx.fillStyle=bossBlocking?'#4a0a0a':'#78350f';
  ctx.fillRect(rx-5,dy-5,dw+10,dh+5);
  // door body
  if(bossBlocking){
    ctx.fillStyle='#1a0000'; ctx.fillRect(rx,dy,dw,dh);
    // chains
    ctx.fillStyle='#888';
    for(let cy=dy+8;cy<dy+dh-8;cy+=12){ctx.fillRect(rx+8,cy,6,4);ctx.fillRect(rx+26,cy,6,4);}
    ctx.fillStyle='#555';
    ctx.fillRect(rx+10,dy+4,2,dh-8); ctx.fillRect(rx+28,dy+4,2,dh-8);
    // lock icon
    ctx.fillStyle='#888'; ctx.fillRect(rx+14,dy+30,12,10);
    ctx.strokeStyle='#888'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(rx+20,dy+30,5,Math.PI,0); ctx.stroke();
    ctx.fillStyle='#555'; ctx.fillRect(rx+18,dy+33,4,4);
  }else{
    const g=ctx.createLinearGradient(rx,dy,rx+dw,dy);
    g.addColorStop(0,'#fbbf24');g.addColorStop(.5,'#f59e0b');g.addColorStop(1,'#d97706');
    ctx.fillStyle=g;ctx.fillRect(rx,dy,dw,dh);
    ctx.fillStyle='rgba(0,0,0,0.2)';
    ctx.fillRect(rx+4,dy+4,dw-8,dh/2-8);
    ctx.fillRect(rx+4,dy+dh/2+4,dw-8,dh/2-14);
    ctx.fillStyle='#78350f';ctx.beginPath();ctx.arc(rx+28,dy+dh/2,4,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=`rgba(255,240,100,${pulse*0.12})`;ctx.fillRect(rx,dy,dw,dh);
  }
  ctx.shadowBlur=0;
  ctx.fillStyle=bossBlocking?'#ef4444':'#fef3c7';
  ctx.font="bold 7px 'Press Start 2P',monospace";
  ctx.textAlign='center';
  ctx.fillText(bossBlocking?'LOCKED':'EXIT',rx+dw/2,dy-8);
}

function drawParticles(){
  particles.forEach(p=>{
    const rx=p.x-cam.x;
    ctx.globalAlpha=p.life;
    ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(rx,p.y,p.r,0,Math.PI*2);ctx.fill();
  });
  ctx.globalAlpha=1;
}

function drawFloatTexts(){
  floatTexts.forEach(t=>{
    const rx=t.x-cam.x;
    ctx.globalAlpha=t.life;
    ctx.font="bold 9px 'Press Start 2P',monospace";
    ctx.textAlign='center';
    ctx.fillStyle='#000';ctx.fillText(t.text,rx+2,t.y+2);
    ctx.fillStyle=t.color;ctx.fillText(t.text,rx,t.y);
  });
  ctx.globalAlpha=1;
  ctx.textAlign='left';
}

function drawHUD(){
  ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(0,0,W,46);
  // top divider
  ctx.fillStyle='#00e5cc33';ctx.fillRect(0,46,W,1);

  txts(`SCORE:${totScore+P.score}`,12,31,10,'#fbbf24','#3b1600');
  txts(`LVL ${lv+1}/3`,W/2,31,10,'#60a5fa','#1e3a8a','center');

  // lives (mini players)
  for(let i=0;i<lives;i++){
    const hx=W-22-i*26,hy=6;
    // mini boy
    ctx.fillStyle='#e8955a'; ctx.fillRect(hx-6,hy+4,12,8);  // head
    ctx.fillStyle='#5c2d0a'; ctx.fillRect(hx-6,hy+4,3,5); ctx.fillRect(hx+3,hy+4,3,5); // hair
    ctx.fillStyle='#c8960a'; ctx.fillRect(hx-8,hy+3,16,3); // hat brim
    ctx.fillStyle='#d4a010'; ctx.fillRect(hx-5,hy-1,10,5); // hat crown
    ctx.fillStyle='#2563eb'; ctx.fillRect(hx-5,hy+11,10,7); // body
  }

  // timer
  const s=Math.floor(lt/60);
  txts(`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`,
       W-170,31,10,'#a3e635','#1a2e05');

  // stars counter
  const sc=cols.filter(c=>c.done).length;
  txts(`★${sc}/${cols.length}`,12,H-10,8,'#fbbf24','#451a03');

  // power-up tags
  let px=W-8;
  if(P.spd>0){
    const sw=52;px-=sw+4;
    ctx.fillStyle='#065f46';ctx.fillRect(px,H-32,sw,24);
    ctx.fillStyle='#6ee7b7';ctx.fillRect(px,H-32,sw,4);
    ctx.fillStyle='#fff';ctx.font="8px sans-serif";ctx.textAlign='center';
    ctx.fillText('⚡'+Math.ceil(P.spd/60)+'s',px+sw/2,H-16);
  }
  if(P.inv>0){
    const sw=52;px-=sw+4;
    ctx.fillStyle='#b45309';ctx.fillRect(px,H-32,sw,24);
    ctx.fillStyle='#fde68a';ctx.fillRect(px,H-32,sw,4);
    ctx.fillStyle='#fff';ctx.font="8px sans-serif";ctx.textAlign='center';
    ctx.fillText('★'+Math.ceil(P.inv/60)+'s',px+sw/2,H-16);
  }
  if(P.dj){
    const sw=52;px-=sw+4;
    ctx.fillStyle='#7c3aed';ctx.fillRect(px,H-32,sw,24);
    ctx.fillStyle='#c4b5fd';ctx.fillRect(px,H-32,sw,4);
    ctx.fillStyle='#fff';ctx.font="8px sans-serif";ctx.textAlign='center';
    ctx.fillText(P.djd?'2×USE':'2×RDY',px+sw/2,H-16);
  }

  // ── DASH COOLDOWN INDICATOR ───────────────────────
  if(dashCD>0){
    const dw=42,dh=6,dx=W/2-dw/2,dy=H-8;
    ctx.fillStyle='#1a2a3a';ctx.fillRect(dx,dy,dw,dh);
    ctx.fillStyle='#60a5fa';ctx.fillRect(dx,dy,dw*(1-dashCD/50),dh);
    ctx.strokeStyle='#3b82f6';ctx.lineWidth=1;ctx.strokeRect(dx,dy,dw,dh);
  }else{
    ctx.font="7px 'Press Start 2P',monospace";ctx.textAlign='center';
    ctx.fillStyle='#1e3a5f';ctx.fillText('SHIFT=DASH',W/2,H-4);
  }

  // ── COMBO DISPLAY ─────────────────────────────────
  if(combo>1){
    const pulse=.85+Math.sin(fc*.3)*.15;
    ctx.save();ctx.translate(12,H-50);ctx.scale(pulse,pulse);
    const cw=90,ch=28;
    ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(0,0,cw,ch);
    const col=comboMult>=3?'#f87171':comboMult>=2?'#fb923c':'#fbbf24';
    ctx.fillStyle=col;ctx.fillRect(0,0,cw,3);
    ctx.font="7px 'Press Start 2P',monospace";ctx.textAlign='left';
    ctx.fillStyle='#94a3b8';ctx.fillText('COMBO',4,13);
    ctx.font="10px 'Press Start 2P',monospace";
    ctx.fillStyle=col;ctx.fillText('×'+combo+' ('+comboMult.toFixed(2)+'x)',4,26);
    ctx.restore();
  }

  // ── MINIMAP ───────────────────────────────────────
  const mmW=180,mmH=36,mmX=W/2-mmW/2,mmY=H-46;
  ctx.fillStyle='rgba(0,0,0,.70)';ctx.fillRect(mmX-1,mmY-1,mmW+2,mmH+2);
  ctx.strokeStyle='#00e5cc44';ctx.lineWidth=1;ctx.strokeRect(mmX-1,mmY-1,mmW+2,mmH+2);
  const msx=mmW/WW, msy=mmH/H;
  // platforms
  plat.forEach(p=>{
    const mx=mmX+p.x*msx,my=mmY+p.y*msy,mw=Math.max(2,p.w*msx),mh=2;
    ctx.fillStyle=p.mv?'#38bdf8':'#22c55e';
    ctx.fillRect(mx,my,mw,mh);
  });
  // enemies
  ens.forEach(e=>{
    if(!e.alive)return;
    ctx.fillStyle='#ef4444';
    ctx.fillRect(mmX+e.x*msx,mmY+e.y*msy,3,3);
  });
  // collectibles
  cols.forEach(c=>{
    if(c.done)return;
    ctx.fillStyle='#fbbf24';
    ctx.fillRect(mmX+c.x*msx-1,mmY+c.y*msy-1,2,2);
  });
  // exit
  ctx.fillStyle='#fbbf24';
  ctx.fillRect(mmX+ext.x*msx-1,mmY+ext.y*msy,4,6);
  // player
  ctx.fillStyle='#fff';
  ctx.fillRect(mmX+P.x*msx-1,mmY+P.y*msy-1,3,4);
  // camera view rect
  ctx.strokeStyle='rgba(255,255,255,0.25)';ctx.lineWidth=1;
  ctx.strokeRect(mmX+cam.x*msx,mmY,W*msx,mmH);
}

// ── SCREENS ──────────────────────────────────────
function drawStars(){
  CLOUDS.forEach((c,i)=>{
    const sx=(c.x+i*37)%W, sy=(c.y*.6+i*29)%H;
    ctx.fillStyle=`rgba(255,255,255,${0.2+((i*17)%5)*.12})`;
    ctx.fillRect(sx,sy,i%3===0?2:1,i%3===0?2:1);
  });
  // extra sprinkle
  for(let i=0;i<80;i++){
    ctx.fillStyle=`rgba(255,255,255,${.1+((i*13)%7)*.06})`;
    ctx.fillRect((i*137)%W,(i*91+i*i)%H,1,1);
  }
}
function drawVillageBG(){
  // Sky gradient – warm daytime
  const skyG=ctx.createLinearGradient(0,0,0,H);
  skyG.addColorStop(0,'#5ab0f0');
  skyG.addColorStop(0.5,'#87ceeb');
  skyG.addColorStop(1,'#b8e4f9');
  ctx.fillStyle=skyG; ctx.fillRect(0,0,W,H);

  // Sun
  const sunX=W*0.82, sunY=70;
  const sunGlow=ctx.createRadialGradient(sunX,sunY,10,sunX,sunY,80);
  sunGlow.addColorStop(0,'rgba(255,240,100,0.5)');
  sunGlow.addColorStop(1,'rgba(255,240,100,0)');
  ctx.fillStyle=sunGlow; ctx.beginPath(); ctx.arc(sunX,sunY,80,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fde96a'; ctx.beginPath(); ctx.arc(sunX,sunY,28,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fff9d0'; ctx.fillRect(sunX-10,sunY-16,8,8); ctx.fillRect(sunX-14,sunY-8,6,6);

  // Far hills
  ctx.fillStyle='#7abf6a';
  ctx.beginPath(); ctx.moveTo(0,H);
  ctx.lineTo(0,320); ctx.lineTo(80,270); ctx.lineTo(200,300); ctx.lineTo(340,250);
  ctx.lineTo(480,280); ctx.lineTo(580,255); ctx.lineTo(700,275); ctx.lineTo(800,H);
  ctx.fill();

  // Clouds
  function cloud(x,y,w){
    ctx.fillStyle='rgba(255,255,255,0.92)';
    ctx.fillRect(x,y,w,18); ctx.fillRect(x+8,y-10,w-16,14);
    ctx.fillRect(x+w*0.3,y-18,w*0.4,12);
    ctx.fillStyle='rgba(200,228,242,0.4)';
    ctx.fillRect(x+4,y+10,w-8,6);
  }
  const co=(fc*0.18)%900;
  cloud((80-co+900)%900, 55, 130);
  cloud((300-co+900)%900, 38, 100);
  cloud((560-co+900)%900, 62, 150);
  cloud((740-co+900)%900, 44, 110);

  // Ground grass base
  ctx.fillStyle='#5ab045'; ctx.fillRect(0,360,W,H-360);
  ctx.fillStyle='#6ecf55'; ctx.fillRect(0,360,W,12);
  // grass tufts
  ctx.fillStyle='#4a9835';
  for(let gx=0;gx<W;gx+=18){ ctx.fillRect(gx,358,4,6); ctx.fillRect(gx+9,356,3,8); }

  // Dirt path down center
  ctx.fillStyle='#c8a06a'; ctx.fillRect(W/2-40,370,80,H-370);
  ctx.fillStyle='#b8904a'; ctx.fillRect(W/2-40,370,8,H-370); ctx.fillRect(W/2+32,370,8,H-370);
  // path stones
  ctx.fillStyle='#a07840';
  for(let py=380;py<H;py+=30){ ctx.fillRect(W/2-12,py,10,8); ctx.fillRect(W/2+4,py+14,9,7); }

  // HOUSE LEFT
  function drawHouse(hx, hy, w, h, roofH, wallC, roofC, darkC){
    ctx.fillStyle=wallC; ctx.fillRect(hx,hy,w,h);
    ctx.fillStyle=darkC; ctx.fillRect(hx,hy,4,h); ctx.fillRect(hx+w-4,hy,4,h);
    ctx.fillStyle=darkC;
    for(let py=hy+12;py<hy+h;py+=18) ctx.fillRect(hx+4,py,w-8,2);
    ctx.fillStyle=roofC;
    ctx.beginPath(); ctx.moveTo(hx-8,hy); ctx.lineTo(hx+w/2,hy-roofH); ctx.lineTo(hx+w+8,hy); ctx.fill();
    ctx.fillStyle=darkC;
    for(let ri=1;ri<4;ri++){
      const frac=ri/4, ry=hy-roofH*(1-frac);
      ctx.beginPath(); ctx.moveTo(hx-8+frac*(w/2+8),ry); ctx.lineTo(hx+w+8-frac*(w/2+8),ry);
      ctx.lineWidth=2; ctx.strokeStyle=darkC; ctx.stroke();
    }
    ctx.fillStyle='#a8d8f4'; ctx.fillRect(hx+w/2-10,hy+10,20,16);
    ctx.fillStyle=darkC; ctx.fillRect(hx+w/2-10,hy+10,2,16); ctx.fillRect(hx+w/2+8,hy+10,2,16);
    ctx.fillRect(hx+w/2-10,hy+18,20,2);
    ctx.fillStyle=darkC; ctx.strokeStyle=darkC; ctx.lineWidth=2;
    ctx.strokeRect(hx+w/2-11,hy+9,22,18);
    ctx.fillStyle='#7a4520'; ctx.fillRect(hx+w/2-7,hy+h-30,14,30);
    ctx.fillStyle='#5a3010'; ctx.fillRect(hx+w/2-7,hy+h-30,3,30);
    ctx.fillStyle='#c8a04a'; ctx.beginPath(); ctx.arc(hx+w/2+4,hy+h-16,2,0,Math.PI*2); ctx.fill();
  }

  drawHouse(60, 285, 90, 90, 55, '#e8c880', '#b85c28', '#8b4010');
  drawHouse(180, 300, 75, 75, 48, '#d4a060', '#994420', '#7a3010');
  drawHouse(560, 290, 95, 85, 58, '#e0b870', '#aa5020', '#884010');
  drawHouse(680, 305, 70, 70, 44, '#f0d090', '#c06030', '#8b5020');

  // WELL
  const wx=W/2-95, wy=348;
  ctx.fillStyle='#888'; ctx.fillRect(wx-20,wy,40,22);
  ctx.fillStyle='#aaa'; ctx.fillRect(wx-18,wy,36,8);
  ctx.fillStyle='#555'; ctx.fillRect(wx-20,wy,4,22); ctx.fillRect(wx+16,wy,4,22);
  ctx.fillStyle='#7a4520'; ctx.fillRect(wx-16,wy-26,5,28); ctx.fillRect(wx+11,wy-26,5,28);
  ctx.fillStyle='#5a3010'; ctx.fillRect(wx-18,wy-28,40,5);
  ctx.fillStyle='#b85c28'; ctx.fillRect(wx-18,wy-30,40,4);
  ctx.strokeStyle='#888'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(wx,wy-24); ctx.lineTo(wx,wy); ctx.stroke();
  ctx.fillStyle='#666'; ctx.fillRect(wx-5,wy-10,10,8);

  // MARKET STALL
  const sx=W/2+60, sy=340;
  ctx.fillStyle='#d4602a';
  ctx.beginPath(); ctx.moveTo(sx-5,sy-10); ctx.lineTo(sx+70,sy-10); ctx.lineTo(sx+75,sy+8); ctx.lineTo(sx-10,sy+8); ctx.fill();
  ctx.fillStyle='#ff8844';
  for(let si=0;si<6;si++) ctx.fillRect(sx+si*12-2,sy-10,6,18);
  ctx.fillStyle='#8b6020'; ctx.fillRect(sx,sy+8,65,8); ctx.fillRect(sx+5,sy+16,55,28);
  const goods=[
    {c:'#e83030',x:sx+8, y:sy+4, r:6},{c:'#e83030',x:sx+20,y:sy+4, r:6},
    {c:'#f5a020',x:sx+34,y:sy+5, r:5},{c:'#f5e030',x:sx+48,y:sy+4, r:6},
    {c:'#40c020',x:sx+56,y:sy+4, r:5},
  ];
  goods.forEach(function(g){ ctx.fillStyle=g.c; ctx.beginPath(); ctx.arc(g.x,g.y,g.r,0,Math.PI*2); ctx.fill(); });
  ctx.fillStyle='#5a3a10'; ctx.fillRect(sx+2,sy+16,6,28); ctx.fillRect(sx+57,sy+16,6,28);

  // TREES
  function tree(tx,ty,tr){
    ctx.fillStyle='#4a2a0a'; ctx.fillRect(tx-4,ty,8,tr*0.7);
    ctx.fillStyle='#2a7a20'; ctx.beginPath(); ctx.arc(tx,ty,tr,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#3a9a2a'; ctx.beginPath(); ctx.arc(tx-tr*0.2,ty-tr*0.2,tr*0.55,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#1a5a10'; ctx.beginPath(); ctx.arc(tx+tr*0.2,ty+tr*0.1,tr*0.4,0,Math.PI*2); ctx.fill();
  }
  tree(38, 298, 28); tree(500, 285, 32); tree(775, 302, 26); tree(158, 308, 22);

  // FENCE
  ctx.fillStyle='#c8a46a';
  for(let fx=0;fx<W/2-50;fx+=22){
    ctx.fillRect(fx,368,5,20);
    if(fx+22<W/2-50) ctx.fillRect(fx+5,372,17,4);
  }
  for(let fx=W/2+50;fx<W;fx+=22){
    ctx.fillRect(fx,368,5,20);
    if(fx+22<W) ctx.fillRect(fx+5,372,17,4);
  }

  // Overlay gradient to darken bottom
  const fade=ctx.createLinearGradient(0,H*0.62,0,H);
  fade.addColorStop(0,'rgba(6,6,16,0)');
  fade.addColorStop(1,'rgba(6,6,16,0.92)');
  ctx.fillStyle=fade; ctx.fillRect(0,H*0.62,W,H);
}

function drawSpaceBG(){
  // Deep space gradient
  const bg=ctx.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,'#04040f');
  bg.addColorStop(0.5,'#0d0520');
  bg.addColorStop(1,'#1a0408');
  ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
  // Stars
  for(let i=0;i<160;i++){
    const sx=(i*137+i*i*3)%W, sy=(i*91+fc*0.02*(i%5==0?1:-1))%H;
    const br=0.15+((i*17)%7)*0.1;
    ctx.globalAlpha=br+Math.sin(fc*0.05+i)*0.08;
    ctx.fillStyle='#ffffff';
    ctx.fillRect(sx,sy,i%7===0?2:1,i%7===0?2:1);
  }
  ctx.globalAlpha=1;
  // Nebula clouds
  const neb=ctx.createRadialGradient(W*0.7,H*0.3,10,W*0.7,H*0.3,220);
  neb.addColorStop(0,'rgba(80,20,120,0.18)');
  neb.addColorStop(1,'rgba(80,20,120,0)');
  ctx.fillStyle=neb; ctx.fillRect(0,0,W,H);
  const neb2=ctx.createRadialGradient(W*0.15,H*0.6,10,W*0.15,H*0.6,180);
  neb2.addColorStop(0,'rgba(120,10,60,0.15)');
  neb2.addColorStop(1,'rgba(120,10,60,0)');
  ctx.fillStyle=neb2; ctx.fillRect(0,0,W,H);
  // Silhouette ground
  ctx.fillStyle='#08050f';
  ctx.beginPath();
  ctx.moveTo(0,H);
  ctx.lineTo(0,H*0.82);
  ctx.lineTo(60,H*0.75);ctx.lineTo(140,H*0.78);ctx.lineTo(200,H*0.72);
  ctx.lineTo(280,H*0.80);ctx.lineTo(360,H*0.74);ctx.lineTo(440,H*0.79);
  ctx.lineTo(520,H*0.73);ctx.lineTo(600,H*0.77);ctx.lineTo(680,H*0.71);
  ctx.lineTo(760,H*0.76);ctx.lineTo(W,H*0.80);
  ctx.lineTo(W,H);
  ctx.fill();
}

function drawMagicCircle(cx,cy,r,alpha){
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.translate(cx,cy);
  const rot=fc*0.004;
  ctx.rotate(rot);
  // outer ring
  ctx.strokeStyle='#6060c0';
  ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,r*0.88,0,Math.PI*2);ctx.stroke();
  // hexagram
  ctx.strokeStyle='#5050b0';
  ctx.lineWidth=1;
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const a2=a+Math.PI;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a)*r*0.78,Math.sin(a)*r*0.78);
    ctx.lineTo(Math.cos(a2)*r*0.78,Math.sin(a2)*r*0.78);
    ctx.stroke();
  }
  // inner triangle
  ctx.strokeStyle='#8060d0';
  ctx.beginPath();
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3-Math.PI/2;
    if(i===0)ctx.moveTo(Math.cos(a)*r*0.6,Math.sin(a)*r*0.6);
    else ctx.lineTo(Math.cos(a)*r*0.6,Math.sin(a)*r*0.6);
  }
  ctx.closePath();ctx.stroke();
  ctx.rotate(Math.PI);
  ctx.beginPath();
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3-Math.PI/2;
    if(i===0)ctx.moveTo(Math.cos(a)*r*0.6,Math.sin(a)*r*0.6);
    else ctx.lineTo(Math.cos(a)*r*0.6,Math.sin(a)*r*0.6);
  }
  ctx.closePath();ctx.stroke();
  // rune dots
  ctx.fillStyle='#9080e0';
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    ctx.beginPath();ctx.arc(Math.cos(a)*r*0.93,Math.sin(a)*r*0.93,2,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

function drawMenu(){
  drawSpaceBG();

  // Animated magic circle behind menu
  const circX=W/2, circY=H/2+30;
  drawMagicCircle(circX,circY,195,0.45+Math.sin(fc*0.03)*0.08);
  drawMagicCircle(circX,circY,130,0.3+Math.sin(fc*0.04+1)*0.07);

  // Title
  ctx.save();
  ctx.shadowBlur=40;ctx.shadowColor='#00e5cc';
  txts('PIXEL',W/2,72,44,'#00e5cc','#001a18','center');
  ctx.shadowColor='#fbbf24';
  txts('JUMPER',W/2,125,44,'#fbbf24','#3a1a00','center');
  ctx.restore();
  txts('University of Manila · CS Thesis',W/2,148,6,'#44475a','#04040f','center');

  // Divider lines above/below selected item (like Skorecery)
  const itemY=[225,295,360];
  const selY=itemY[menuSel];

  // Gold divider lines
  ctx.strokeStyle='#c8a020';
  ctx.lineWidth=1.5;
  ctx.globalAlpha=0.8;
  ctx.beginPath();ctx.moveTo(W/2-160,selY-26);ctx.lineTo(W/2+160,selY-26);ctx.stroke();
  ctx.beginPath();ctx.moveTo(W/2-160,selY+8);ctx.lineTo(W/2+160,selY+8);ctx.stroke();
  ctx.globalAlpha=1;

  // Menu items
  MENU_ITEMS.forEach((item,i)=>{
    const y=itemY[i];
    const isSel=i===menuSel;
    if(isSel){
      ctx.save();
      ctx.shadowBlur=22;ctx.shadowColor='#fbbf24';
      txts(item,W/2,y,20,'#fbbf24','#2a1a00','center');
      ctx.restore();
      // selector icon (like Skorecery X button)
      ctx.strokeStyle='#00aaff';
      ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(W/2+130,y-8,10,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='#00aaff';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(W/2+125,y-13);ctx.lineTo(W/2+135,y-3);ctx.stroke();
      ctx.beginPath();ctx.moveTo(W/2+135,y-13);ctx.lineTo(W/2+125,y-3);ctx.stroke();
    } else {
      txts(item,W/2,y,16,'#c8cce0','#04040f','center');
    }
  });

  // Version
  txts('v1.0.0',W-60,18,6,'#2a2a4a','#04040f','center');

  // Bottom hint
  txts('↑ ↓ SELECT    ENTER CONFIRM',W/2,H-16,7,'#44475a','#04040f','center');
}

function drawNameInput(){
  ctx.fillStyle='rgba(4,4,15,0.92)';ctx.fillRect(0,0,W,H);
  drawMagicCircle(W/2,H/2,180,0.25);
  const pw=480,ph=260,px2=W/2-pw/2,py2=H/2-ph/2;
  ctx.fillStyle='#0a0a20';ctx.fillRect(px2,py2,pw,ph);
  ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;ctx.strokeRect(px2,py2,pw,ph);
  ctx.strokeStyle='rgba(251,191,36,0.3)';ctx.lineWidth=1;ctx.strokeRect(px2+4,py2+4,pw-8,ph-8);
  ctx.save();ctx.shadowBlur=20;ctx.shadowColor='#fbbf24';
  txts('NEW HIGH SCORE!',W/2,py2+44,13,'#fbbf24','#0a0a20','center');
  ctx.restore();
  txts('SCORE: '+pendingScore,W/2,py2+78,10,'#00e5cc','#0a0a20','center');
  txts('ENTER YOUR NAME:',W/2,py2+118,8,'#c8cce0','#0a0a20','center');
  const bw=280,bh=36,bx=W/2-bw/2,by=py2+134;
  ctx.fillStyle='#111130';ctx.fillRect(bx,by,bw,bh);
  ctx.strokeStyle='#00e5cc';ctx.lineWidth=2;ctx.strokeRect(bx,by,bw,bh);
  const displayName=nameInput+(Math.floor(fc/20)%2===0?'_':'');
  txts(displayName,W/2,by+25,12,'#ffffff','#111130','center');
  txts('PRESS ENTER TO CONFIRM',W/2,py2+200,7,'#44475a','#0a0a20','center');
  txts('(MAX 10 CHARACTERS)',W/2,py2+220,6,'#2a2a4a','#0a0a20','center');
}

function drawLeaderboard(){
  drawSpaceBG();
  drawMagicCircle(W/2,H/2+20,200,0.3);
  const bw=360,bx=W/2-bw/2;
  ctx.fillStyle='#8b0000';
  ctx.beginPath();ctx.moveTo(bx-20,52);ctx.lineTo(bx,30);ctx.lineTo(bx,72);ctx.lineTo(bx-20,82);ctx.fill();
  ctx.beginPath();ctx.moveTo(bx+bw+20,52);ctx.lineTo(bx+bw,30);ctx.lineTo(bx+bw,72);ctx.lineTo(bx+bw+20,82);ctx.fill();
  ctx.fillStyle='#cc0000';ctx.fillRect(bx,28,bw,52);
  ctx.fillStyle='#ff2222';ctx.fillRect(bx,28,bw,14);
  ctx.fillStyle='#aa0000';ctx.fillRect(bx,66,bw,14);
  ctx.save();ctx.shadowBlur=12;ctx.shadowColor='#fff';
  txts('LEADERBOARD',W/2,62,12,'#ffffff','#8b0000','center');
  ctx.restore();
  for(let i=0;i<3;i++){
    const sx=W/2-40+i*40,sy=102;
    ctx.fillStyle='#fbbf24';
    ctx.save();ctx.shadowBlur=10;ctx.shadowColor='#fbbf24';
    ctx.beginPath();
    for(let j=0;j<5;j++){
      const a1=(j*2*Math.PI/5)-Math.PI/2,a2=((j+0.5)*2*Math.PI/5)-Math.PI/2;
      if(j===0)ctx.moveTo(sx+Math.cos(a1)*16,sy+Math.sin(a1)*16);
      else ctx.lineTo(sx+Math.cos(a1)*16,sy+Math.sin(a1)*16);
      ctx.lineTo(sx+Math.cos(a2)*7,sy+Math.sin(a2)*7);
    }
    ctx.closePath();ctx.fill();
    ctx.restore();
  }
  const board=loadBoard();
  const brd_x=W/2-250,brd_y=128,brd_w=500,brd_h=220;
  ctx.fillStyle='#111108';ctx.fillRect(brd_x,brd_y,brd_w,brd_h);
  ctx.strokeStyle='#cc0000';ctx.lineWidth=3;ctx.strokeRect(brd_x,brd_y,brd_w,brd_h);
  ctx.strokeStyle='#ff4444';ctx.lineWidth=1;ctx.strokeRect(brd_x+4,brd_y+4,brd_w-8,brd_h-8);
  const rankColors=['#fbbf24','#94a3b8','#b45309'];
  if(board.length===0){
    txts('NO SCORES YET!',W/2,brd_y+110,10,'#44475a','#111108','center');
    txts('BE THE FIRST TO PLAY!',W/2,brd_y+142,7,'#2a2a3a','#111108','center');
  } else {
    board.forEach(function(entry,i){
      const ry=brd_y+50+i*60;
      txts((i+1)+'.',brd_x+30,ry,11,rankColors[i]||'#ffffff','#111108');
      txts(entry.name,brd_x+80,ry,10,'#ffffff','#111108');
      ctx.fillStyle='#fbbf24';
      ctx.beginPath();ctx.arc(brd_x+360,ry-8,9,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#f59e0b';ctx.fillRect(brd_x+355,ry-13,4,10);
      ctx.fillStyle='#fde68a';ctx.fillRect(brd_x+356,ry-12,2,3);
      txts(String(entry.score),brd_x+378,ry,10,'#ffffff','#111108');
    });
    for(let i=board.length;i<3;i++){
      const ry=brd_y+50+i*60;
      txts((i+1)+'.',brd_x+30,ry,11,'#222233','#111108');
      txts('- - - - -',brd_x+80,ry,10,'#222233','#111108');
    }
  }
  if(Math.floor(fc/30)%2===0)
    txts('PRESS ENTER OR ESC TO GO BACK',W/2,H-22,7,'#44475a','#04040f','center');
}

function drawClear(){
  ctx.fillStyle='rgba(0,0,0,.78)';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.shadowBlur=30;ctx.shadowColor='#fbbf24';
  txts('LEVEL CLEAR!',W/2,135,26,'#fbbf24','#451a03','center');
  ctx.restore();
  const starsGot=cols.filter(c=>c.done).length;
  const tb=Math.max(0,1000-Math.floor(lt/60)*18);
  const nb=noDmg?NODMG_BONUS:0;
  const rows=[
    [`STARS  ${starsGot}/${cols.length}  ×${S_PTS}`,'#fbbf24'],
    [`STOMPS  +${ens.filter(e=>!e.alive).length*STOMP_PTS}`,'#f87171'],
    [`TIME BONUS  +${tb}`,'#a3e635'],
    [`NO DAMAGE  +${nb}`,noDmg?'#00e5cc':'#475569'],
  ];
  rows.forEach((r,i)=>txts(r[0],W/2,205+i*33,10,r[1],'#000','center'));
  ctx.fillStyle='#1e293b';ctx.fillRect(W/2-200,330,400,2);
  txts(`LEVEL SCORE: ${P.score}`,W/2,360,12,'#fff','#000','center');
  txts(`TOTAL: ${totScore}`,W/2,390,13,'#fbbf24','#000','center');
  if(Math.floor(fc/30)%2===0){
    const m=lv<LEVELS.length-1?'ENTER → NEXT LEVEL':'ENTER → FINISH';
    txts(m,W/2,448,9,'#94a3b8','#000','center');
  }
}

function drawOver(){
  ctx.fillStyle='rgba(0,0,0,.88)';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.shadowBlur=35;ctx.shadowColor='#ef4444';
  txts('GAME OVER',W/2,190,34,'#ef4444','#7f1d1d','center');
  ctx.restore();
  txts(`FINAL SCORE: ${totScore}`,W/2,270,14,'#fff','#111','center');
  txts(`REACHED LEVEL ${lv+1}`,W/2,305,9,'#94a3b8','#111','center');
  if(Math.floor(fc/30)%2===0)
    txts('ENTER TO TRY AGAIN',W/2,390,10,'#94a3b8','#111','center');
}

function drawWin(){
  ctx.fillStyle='#060610';ctx.fillRect(0,0,W,H);
  drawStars();
  ctx.save();ctx.shadowBlur=50;ctx.shadowColor='#fbbf24';
  txts('YOU WIN!',W/2,145,40,'#fbbf24','#451a03','center');
  ctx.restore();
  txts('CONGRATULATIONS!',W/2,205,12,'#00e5cc','#002820','center');
  txts(`FINAL SCORE: ${totScore}`,W/2,260,17,'#fff','#1e1e3a','center');
  // star rating
  const mx=LEVELS.length*(cols.length*S_PTS+1000+NODMG_BONUS);
  const pct=totScore/mx;
  const sr=pct>.75?3:pct>.4?2:1;
  for(let i=0;i<3;i++){
    const sx=W/2-60+i*60,sy=330;
    if(i<sr){
      ctx.fillStyle='#fbbf24';
      ctx.beginPath();
      for(let j=0;j<5;j++){
        const a1=(j*2*Math.PI/5)-Math.PI/2,a2=((j+.5)*2*Math.PI/5)-Math.PI/2;
        if(j===0)ctx.moveTo(sx+Math.cos(a1)*24,sy+Math.sin(a1)*24);
        else ctx.lineTo(sx+Math.cos(a1)*24,sy+Math.sin(a1)*24);
        ctx.lineTo(sx+Math.cos(a2)*10,sy+Math.sin(a2)*10);
      }
      ctx.closePath();ctx.fill();
    }else{
      ctx.strokeStyle='#334155';ctx.lineWidth=2;
      ctx.beginPath();
      for(let j=0;j<5;j++){
        const a1=(j*2*Math.PI/5)-Math.PI/2,a2=((j+.5)*2*Math.PI/5)-Math.PI/2;
        if(j===0)ctx.moveTo(sx+Math.cos(a1)*24,sy+Math.sin(a1)*24);
        else ctx.lineTo(sx+Math.cos(a1)*24,sy+Math.sin(a1)*24);
        ctx.lineTo(sx+Math.cos(a2)*10,sy+Math.sin(a2)*10);
      }
      ctx.closePath();ctx.stroke();
    }
  }
  if(Math.floor(fc/30)%2===0)
    txts('ENTER TO PLAY AGAIN',W/2,430,9,'#94a3b8','#111','center');
}

function drawPaused(){
  ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(0,0,W,H);
  txts('PAUSED',W/2,H/2-20,28,'#fff','#111','center');
  if(Math.floor(fc/30)%2===0)
    txts('P / ESC  TO RESUME',W/2,H/2+30,10,'#94a3b8','#111','center');
}

// scanlines overlay
function drawScanlines(){
  ctx.fillStyle='rgba(0,0,0,0.04)';
  for(let y=0;y<H;y+=2)ctx.fillRect(0,y,W,1);
}

// ── MAIN RENDER ───────────────────────────────────
function render(){
  ctx.save();
  ctx.translate(shakeX,shakeY);
  ctx.clearRect(-10,-10,W+20,H+20);

  if(gs==='menu'){drawMenu();}
  else if(gs==='over'){drawOver();}
  else if(gs==='nameinput'){drawNameInput();}
  else if(gs==='leaderboard'){drawLeaderboard();}
  else if(gs==='win'){drawWin();}
  else{
    drawBG();
    drawPlats();
    drawExit();
    drawCols();
    drawPups();
    drawObs();
    drawEnemies();
    if(boss && boss.alive) drawBoss();
    drawParticles();
    drawPlayer();
    drawFloatTexts();
    drawHUD();
    if(gs==='clear')drawClear();
    if(gs==='paused')drawPaused();
  }

  drawScanlines();
  ctx.restore();
}

// ── GAME LOOP ─────────────────────────────────────
function loop(){
  fc++;

  // pause toggle
  if((JP['KeyP']||JP['Escape'])&&(gs==='playing'||gs==='paused')){
    gs=gs==='playing'?'paused':'playing';
    P.bt=0;clrJP();
  }

  if(gs==='menu'){
    if(JP['ArrowUp']||JP['KeyW']){menuSel=(menuSel+2)%3;clrJP();}
    if(JP['ArrowDown']||JP['KeyS']){menuSel=(menuSel+1)%3;clrJP();}
    if(JP['Enter']||JP['Space']){
      if(menuSel===0){lv=0;totScore=0;lives=3;initLevel(0);gs='playing';}
      else if(menuSel===1){gs='leaderboard';}
      else if(menuSel===2){try{window.close();}catch(e){}}
      clrJP();
    }
  }else if(gs==='leaderboard'){
    if(JP['Enter']||JP['Escape']){gs='menu';clrJP();}
  }else if(gs==='nameinput'){
    // handled by keydown listener
  }else if(gs==='clear'){
    if(JP['Enter']||JP['Space']){
      lv++;
      if(lv>=LEVELS.length){gs='win';}
      else{noDmg=true;initLevel(lv);gs='playing';}
      clrJP();
    }
  }else if(gs==='over'){
    if(JP['Enter']||JP['Space']){lv=0;totScore=0;lives=3;initLevel(0);gs='playing';clrJP();}
  }else if(gs==='win'){
    if(JP['Enter']||JP['Space']){gs='menu';clrJP();}
  }else if(gs==='playing'){
    update();
  }

  render();
  requestAnimationFrame(loop);
}

// ── START ─────────────────────────────────────────
initLevel(0);
requestAnimationFrame(loop);
// ── MENU CLICK / TOUCH SUPPORT ────────────────────
// Converts a screen-space point to canvas-space coordinates,
// accounting for the CSS translate+scale applied by fitCanvas().
function screenToCanvas(sx, sy){
  return { x:(sx-_cvOx)/_cvScale, y:(sy-_cvOy)/_cvScale };
}

function handleMenuPointer(screenX, screenY){
  if(AC.state==='suspended') AC.resume();
  const {x, y} = screenToCanvas(screenX, screenY);

  if(gs==='menu'){
    const itemY=[225,295,360];
    const hitW=320, hitH=34;
    for(let i=0;i<MENU_ITEMS.length;i++){
      if(x>=W/2-hitW/2 && x<=W/2+hitW/2 &&
         y>=itemY[i]-hitH && y<=itemY[i]+8){
        menuSel=i;
        // fire the selection
        if(i===0){lv=0;totScore=0;lives=3;initLevel(0);gs='playing';}
        else if(i===1){gs='leaderboard';}
        else if(i===2){try{window.close();}catch(e){}}
        clrJP();
        return;
      }
    }
  } else if(gs==='leaderboard'){
    gs='menu'; clrJP();
  } else if(gs==='clear'){
    lv++;
    if(lv>=LEVELS.length){gs='win';}
    else{noDmg=true;initLevel(lv);gs='playing';}
    clrJP();
  } else if(gs==='over'){
    lv=0;totScore=0;lives=3;initLevel(0);gs='playing';clrJP();
  } else if(gs==='win'){
    gs='menu';clrJP();
  }
}

// Also wire up hover so mouse-over highlights the item
function handleMenuHover(screenX, screenY){
  if(gs!=='menu') return;
  const {x, y} = screenToCanvas(screenX, screenY);
  const itemY=[225,295,360];
  const hitW=320, hitH=34;
  for(let i=0;i<MENU_ITEMS.length;i++){
    if(x>=W/2-hitW/2 && x<=W/2+hitW/2 &&
       y>=itemY[i]-hitH && y<=itemY[i]+8){
      menuSel=i; return;
    }
  }
}

cv.addEventListener('click', e=>{
  handleMenuPointer(e.clientX, e.clientY);
});
cv.addEventListener('mousemove', e=>{
  handleMenuHover(e.clientX, e.clientY);
});
// Touch tap on the canvas (menu screens)
cv.addEventListener('touchend', e=>{
  e.preventDefault();
  const t=e.changedTouches[0];
  handleMenuPointer(t.clientX, t.clientY);
}, {passive:false});