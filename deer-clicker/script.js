// Simple Deer Clicker
const scoreEl = id('score'), cpcEl = id('cpc'), cpsEl = id('cps');
const clickUpgradesEl = id('click-upgrades'), autoUpgradesEl = id('auto-upgrades');
const deerBtn = id('deer'), resetBtn = id('reset');

let state = {
  score: 0,
  clickValueBase: 1,
  clickUpgrades: [
    {id:'hoof', name:'Hoof Training', baseCost:10, level:0, inc:1, costMult:1.15},
    {id:'antler', name:'Antler Sharpening', baseCost:100, level:0, inc:5, costMult:1.18},
    {id:'herd', name:'Herd Influence', baseCost:1000, level:0, inc:20, costMult:1.2},
    {id:'ranger', name:'Ranger Blessing', baseCost:10000, level:0, inc:100, costMult:1.22},
    {id:'legend', name:'Legendary Stag', baseCost:100000, level:0, inc:500, costMult:1.25},
  ],
  autoUpgrades: [
    {id:'fawn', name:'Fawn Helpers', baseCost:50, level:0, cps:0.1, costMult:1.15},
    {id:'doe', name:'Doe Workers', baseCost:500, level:0, cps:1, costMult:1.17},
    {id:'stag', name:'Stag Crew', baseCost:5000, level:0, cps:10, costMult:1.2},
  ],
  lastTime: Date.now()
};

function id(n){return document.getElementById(n)}
function format(n){ return Math.floor(n).toLocaleString() }

function upgradeCost(u){ return Math.floor(u.baseCost * Math.pow(u.costMult, u.level)) }

function calcClickValue(){
  return state.clickValueBase + state.clickUpgrades.reduce((s,u)=>s + u.level * u.inc,0)
}
function calcCps(){
  return state.autoUpgrades.reduce((s,u)=>s + u.level * u.cps,0)
}

function renderUpgrades(){
  clickUpgradesEl.innerHTML = '';
  state.clickUpgrades.forEach(u=>{
    const cost = upgradeCost(u);
    const div = document.createElement('div'); div.className='upgrade';
    div.innerHTML = `<div><strong>${u.name}</strong><div class="meta-small">Level ${u.level} · +${u.inc} per level</div></div>
      <div class="meta-small">Cost: ${format(cost)}</div>`;
    const btn = document.createElement('button');
    btn.textContent = `Buy (${format(cost)})`;
    btn.disabled = state.score < cost;
    btn.onclick = ()=>{ if(state.score>=cost){ state.score -= cost; u.level++; render(); } };
    div.appendChild(btn);
    clickUpgradesEl.appendChild(div);
  });

  autoUpgradesEl.innerHTML = '';
  state.autoUpgrades.forEach(u=>{
    const cost = upgradeCost(u);
    const div = document.createElement('div'); div.className='upgrade';
    div.innerHTML = `<div><strong>${u.name}</strong><div class="meta-small">Level ${u.level} · +${u.cps} CPS</div></div>
      <div class="meta-small">Cost: ${format(cost)}</div>`;
    const btn = document.createElement('button');
    btn.textContent = `Buy (${format(cost)})`;
    btn.disabled = state.score < cost;
    btn.onclick = ()=>{ if(state.score>=cost){ state.score -= cost; u.level++; render(); } };
    div.appendChild(btn);
    autoUpgradesEl.appendChild(div);
  });
}

function render(){
  scoreEl.textContent = format(state.score);
  cpcEl.textContent = calcClickValue();
  cpsEl.textContent = (Math.round(calcCps()*100)/100).toFixed(2);
  renderUpgrades();
  save();
}

deerBtn.addEventListener('click', ()=>{
  state.score += calcClickValue();
  animateClick();
  render();
});
document.addEventListener('keydown', e=>{ if(e.code==='Space'){ e.preventDefault(); deerBtn.click() } });

function animateClick(){
  deerBtn.style.transform='scale(0.95)';
  setTimeout(()=>deerBtn.style.transform='',80);
}

function gameTick(){
  const now = Date.now();
  const delta = (now - state.lastTime)/1000;
  state.lastTime = now;
  const gain = calcCps() * delta;
  state.score += gain;
  render();
}

let tick = setInterval(gameTick, 200);

resetBtn.onclick = ()=>{
  if(confirm('Reset progress?')){ localStorage.removeItem('deer_state'); location.reload(); }
};

function save(){ localStorage.setItem('deer_state', JSON.stringify({
  score: state.score,
  clickUpgrades: state.clickUpgrades.map(u=>u.level),
  autoUpgrades: state.autoUpgrades.map(u=>u.level)
}))}

function load(){
  const raw = localStorage.getItem('deer_state'); if(!raw) return;
  try{
    const s = JSON.parse(raw);
    state.score = s.score || 0;
    state.clickUpgrades.forEach((u,i)=>u.level = s.clickUpgrades?.[i] || 0);
    state.autoUpgrades.forEach((u,i)=>u.level = s.autoUpgrades?.[i] || 0);
  }catch(e){}
}

load(); render();