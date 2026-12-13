'use strict';
const V=Voyage;
let log=V.initial(), page=0, localOK=true, logTimer=0, notices=[], hideNotice, pinnedPort=0;
const journal=$('book'), body2=$('bookBody');
const portNames=V.ports.map(p=>p[0]);
const airship=()=>V.ships[log.ship];
const reward=t=>notices.push(t);
function announce(t){
  clearTimeout(hideNotice);
  $('notice2').textContent=t;$('notice2').style.opacity=1;
  hideNotice=setTimeout(()=>$('notice2').style.opacity=0,3200)
}
function snapshot(){
  const x={...log};
  x.position=[...p,yaw,phaseTarget%3];
  return JSON.stringify(x)
}
function saveNow(){
  try{
    localStorage.setItem(V.key,snapshot());
    localOK=true
  }catch{
    if(localOK)announce('浏览器未能存档，请在航行日志里导出备份');
    localOK=false
  }
  logTimer=0
}
function restore(x){
  log=x;keys={};reset();
  if(log.position){
    free=V.dist(p,log.position)>.0001||p[1]!==log.position[1]||log.position[3]!==0;
    p=log.position.slice(0,3);yaw=log.position[3];if(free)angle=yaw;phase=phaseTarget=log.position[4]
  }
  hit=new Set(log.rings);score();refreshNav()
}
function returnHome(){
  if(log.active===6){log.race=0;log.left=0}
  if(log.active===3)log.hold=0;
  restore({...log,position:null});saveNow()
}
function loadProgress(){
  try{
    const raw=localStorage.getItem(V.key);
    if(raw){
      try{restore(V.parse(raw));announce('已续航 · '+airship()[0]+'　'+log.done.length+'/8 任务')}
      catch{localStorage.setItem(V.key+'.recovery',raw);announce('旧存档无法读取，已在本机保留损坏副本')}
    }
  }catch{localOK=false;announce('本机存档不可用 · 可在日志中导出备份')}
  refreshNav()
}
function flush(){
  if(!notices.length)return;
  if(log.done.length===1&&log.owned.length===1&&notices.some(t=>t.includes('初次试航')))reward('机库已开放海燕号 · 按 G 换艇');
  announce(notices.join('\n'));notices=[];saveNow();bell();refreshNav()
}
function tickLog(dt){
  if(!auto)V.fly(log,p,Math.hypot(vel,lift),dt,reward);
  flush();
  if((logTimer+=dt)>=3)saveNow()
}
function currentGoal(){return V.target(log,p,gates)}
function aim(g){
  return short(Math.atan2(g.xyz[0]-p[0],p[2]-g.xyz[2])-yaw)
}
function describe(){
  let g=currentGoal();if(!g)return '选择要探索的信标';
  if(auto)return '观光巡航 · 手动接管后计入任务';
  let d=V.dist(p,g.xyz),a=Math.round(aim(g)*180/pi),h=Math.round(g.xyz[1]-p[1]);
  if(g.port!==undefined&&V.near(g.port,p)){
    if(log.active===4&&g.port===7)return phase%3===2?'按 P 或点相机拍照':'按 T 或点太阳切到夜间';
    if(log.active===3&&g.port===2&&log.hold>0)return '保持悬停 '+log.hold.toFixed(1)+' / 4 秒';
    return '按 X 或长按减速键悬停'
  }
  const turn=abs(a)<8?'直行':(a>0?'右转':'左转')+abs(a)+'°';
  const extra=abs(h)>6?(h>0?' 升':' 降')+abs(h)+'m':'';
  if(!free&&log.pin<0&&!log.rings.length&&log.active===0)return '按住 W 或 ＋ 直行 · 穿过金环';
  return turn+' · '+Math.round(d)+'m'+extra
}
function refreshNav(){
  const i=log.active,g=currentGoal(),job=V.jobs[i],timed=i===6&&log.race>0;
  const label=log.pin>=0?'地图标记':i===8?'循环货运':job[0];
  $('questTitle').textContent=label+' · '+(g?g.name:'');
  $('questTop').textContent=timed?'竞速倒计时 '+log.left.toFixed(1)+' s':'航行日志　'+log.done.length+' / 8';
  $('course').textContent=describe();$('funds').textContent='◈ '+V.funds(log);
  const m=$('mark');
  if(!g||auto||overview||!viewCam){m.hidden=true;return}
  const v=sub(g.xyz,viewCam.p),z=-dot(v,viewCam.b),up=g.port!==undefined?5:11.5;
  const x=.5+.5*dot(v,viewCam.r)/(z*.54*viewCam.aspect);
  const y=.5-.5*(dot(v,viewCam.u)+up)/(z*.54);
  m.hidden=z<2||x<.11||x>.89||y<.15||y>.76||(y<.31&&(x<.32||x>.81));
  if(!m.hidden){m.style.left=x*100+'%';m.style.top=y*100+'%';m.textContent=g.name+' · '+Math.round(V.dist(g.xyz,p))+'m'}
}
function annotate(g){
  let t=currentGoal();
  g.save();
  if(t){
    g.setLineDash([5,5]);g.beginPath();g.moveTo(p[0]*.92,p[2]*.92);g.lineTo(t.xyz[0]*.92,t.xyz[2]*.92);g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.setLineDash([])
  }
  V.ports.forEach((v,i)=>{g.fillStyle=log.seen.includes(i)?'#53e6bd':'#f5f5ed';g.fillRect(v[1][0]*.92-3,v[1][2]*.92-3,6,6)});
  if(t){
    let [x,,z]=t.xyz;g.translate(x*.92,z*.92);g.rotate(pi/4);g.strokeStyle='#ffeb90';g.lineWidth=3;g.strokeRect(-10,-10,20,20)
  }
  g.restore()
}
const buoy=build(()=>{
  for(let j=0;j<4;j++){
    let a=circle(O,1.55,j*pi/2),b=circle(O,1.55,(j+1)*pi/2);
    for(let k of [-1,1])rod(a,[0,2.7*k,0],.115,brass,5);
    rod(a,b,.12,glow,4)
  }
  ball(0,0,0,.84,1.21,.84,glow);
  for(let i=1;i<4;i++)ball(0,-3-i*.91,0,.21,.21,.21,glow,5,3)
});
function markers(t){
  const target=currentGoal();
  V.ports.forEach(([,xyz],i)=>{
    if(log.seen.includes(i)&&target?.port!==i)return;
    const d=V.dist(p,xyz);
    if(d<4&&abs(p[1]-xyz[1])<4)return;
    const k=target?.port===i?1:.54;
    draw(buoy,pose(add(xyz,[0,.38*S(t*1.6+i),0]),t*.78+i,0,0,k))
  })
}
function shipIcon(i){
  const [,name,,,,,,a,b]=V.ships[i],c='#'+a.toString(16).padStart(6,'0'),d='#'+b.toString(16).padStart(6,'0');
  return `<svg viewBox="0 0 226 96" role="img" aria-label="${name}">
  <ellipse cx="110" cy="88" rx="59" ry="4" fill="#051c292e"/>
  <path d="M52 44l27 30h59l24-30M78 44l8 31m59-31-15 30" fill="none" stroke="#c49c70" stroke-width="1.6"/>
  <path d="M45 37 18 5h22L78 32v18L36 73H18z" fill="${c}"/>
  <path d="M67 69h78q-8 17-32 17H87q-13-1-20-17" fill="#c88247"/>
  <rect x="77" y="68" width="65" height="8" rx="3" fill="#1e4352"/>
  <path stroke="#ffdb86" stroke-width="4" stroke-dasharray="7 4" d="M81 72h58"/>
  <g transform="translate(0 37) scale(1 ${[1,.91,.74,1.14,.97][i]})">
  <path d="M25 0Q67-37 149-30C230-22 230 24 149 30Q69 34 25 0Z" fill="${d}"/>
  <path d="M25 0Q80 5 206-1Q192 36 100 28Q54 22 25 0" fill="#081b3730"/>
  <path fill="${c}" d="M25 0Q45-17 68-21Q47 0 68 21Q45 17 25 0M90-27Q66 0 90 26L105 29Q80 0 105-29M150-30Q175 0 150 30L164 27Q189 0 164-27"/>
  <path d="M39-1h153" stroke="#fff4db" stroke-width="1.3" opacity=".6"/>
  <path d="M109-16Q146-27 179-16" stroke="#fff" opacity=".38" stroke-width="5" fill="none"/>
  <circle cx="129" cy="0" r="10" fill="${c}"/><path d="M129-8l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff3c2"/></g>
  ${i===3?'<path d="M30 44h105L78 60H45Z" fill="#608db3"/>':''}
  ${i===4?'<path d="M89 13L81 1l24 8 11-8 17 7 16-6-5 9" fill="#edbb5a"/>':''}</svg>`
}
const act=(id,label,cls='',disabled=false)=>`<button type="button" data-act="${id}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`;
const pct=(a,b)=>`<div class="meter2"><i style="width:${100*a/b}%"></i></div>`;
function jobPage(){
  const pr=V.progress(log),finished=log.done.length===8;
  const list=V.jobs.map(([name,desc,pay,total],i)=>{
    let done=log.done.includes(i),active=log.active===i;
    let track=active?(log.pin<0?'继续飞行':'恢复追踪'):'追踪任务';
    let info=i===3?pr[i].toFixed(1)+' / 4 秒':pr[i]+' / '+total;
    if(i===6&&log.best)info=log.best.toFixed(1)+' 秒';
    if(i===6&&active&&log.race)info+=' · 余 '+log.left.toFixed(1)+' 秒';
    let extra=active&&i===2&&log.cargo?' 信已装艇，送往灯塔邮局。':'';
    return `<div class="card ${active?'chosen':''}"><div class="row2"><h3>${name}</h3>
    <span class="tag">${done?'已获得':'奖励'} ◈ ${pay}</span></div>
    <div class="row2"><p>${desc+extra}</p></div>
    <div class="row2"><span class="${done?'done':'dim'}">${done?'✓ 已完成　':active?'追踪中　':''}${info}</span>${done?'':act('task'+i,track,active?'primary':'')}</div>
    ${done?'':pct(pr[i],total)}</div>`
  });
  const [a,b]=V.route(log);
  const freight=`<div class="card ${finished?'chosen':''}"><div class="row2"><h3>环岛货运 · ${log.orders} 单</h3><span class="tag">每单 ◈ 60</span></div>
  <div class="row2"><p>${finished?(log.loaded?'已装货，送往'+portNames[b]:'从'+portNames[a]+'取货，送往'+portNames[b])+'。在两端信标旁减速至 14 km/h 以下。':'完成全部 8 项任务后，解锁可反复承接的运单。'}</p>${finished?act('task8','继续飞行','primary'):''}</div></div>`;
  return `<div class="summary"><strong>港务委托　${log.done.length} / 8</strong><span class="dim">手动飞行结算奖励 · 打开日志即暂停</span></div>`+
  (finished?freight:'')+list.map((v,i)=>[i===log.active?-1:log.done.includes(i)?9:i,v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]).join('')+(finished?'':freight)
}
function hangarPage(){
  const locks=['','完成初次试航','初次试航 + 发现 3 处','初次试航 + 静止的风','完成全部 8 项任务'];
  return `<div class="summary"><strong>收藏　${log.owned.length} / 5</strong><span class="dim">机库换艇不改变航行位置</span></div><div class="fleet">`+
  V.ships.map(([name,role,cost,sp,turn,climb],i)=>{
    let have=log.owned.includes(i),active=i===log.ship,ok=V.eligible(log,i),money=V.funds(log)>=cost;
    return `<div class="card ${active?'chosen':''}"><div class="row2"><h3>${name}</h3><span class="tag">${role}</span></div>${shipIcon(i)}
    <p class="spec">极速 ${Math.round(sp*3.6)} km/h　转向 ${Math.round(turn*180/pi)}°/s　爬升 ${climb} m/s</p>
    <div class="row2"><span class="dim">${have?'已收藏':ok?(money?'可解锁':'还差 '+(cost-V.funds(log))+' 航币'):locks[i]}</span>
    ${act('ship'+i,active?'驾驶中':have?'换艇':'兑换 ◈ '+cost,(!have&&ok&&money)||have&&!active?'primary':'',active||!ok||!money&&!have)}</div></div>`
  }).join('')+'</div>'
}
function mapPage(){
  return `<div class="summary"><strong>航行图鉴　${log.seen.length} / 8</strong><span class="dim">靠近菱形信标 · 每处首次发现 +25 航币</span></div>
    <div class="region"><canvas width="580" height="580" id="atlas" aria-label="群岛地图"></canvas>
    <div><div class="portList">${portNames.map((n,i)=>act('port'+i,(i+1)+' '+n,(log.seen.includes(i)?'done ':'')+(i===pinnedPort?'pinned':''))).join('')}</div>
    <div id="portDetail" class="card"><div class="row2"><h3>${portNames[pinnedPort]}</h3><span class="tag">${log.seen.includes(pinnedPort)?'已发现':'未发现'}</span></div>
    <p style="margin-top:8px">${log.seen.includes(pinnedPort)?V.ports[pinnedPort][2]:'信标海拔 '+(800+V.ports[pinnedPort][1][1])+' m。手动飞至附近，解锁这座岛的见闻。'}</p>
    <div class="saveActions">${act('pin','设为航点','primary')}${log.pin>=0?act('unpin','取消标记'):''}</div></div></div></div>`
}
function chart(){
  let c=$('atlas'),g=c.getContext('2d');g.translate(290,290);
  const dot2=(x,z,r,c,fill=true)=>{g.beginPath();g.arc(x,z,r,0,T);g.fillStyle=g.strokeStyle=c;fill?g.fill():g.stroke()};
  for(let r=52;r<290;r+=52)dot2(0,0,r,'#ffffff30',false);
  for(let i=0;i<12;i++){g.rotate(T/12);g.fillStyle='#ffffff18';g.fillRect(0,0,1.5,290)}
  for(let [x,z,r] of land)dot2(x*1.8,z*1.8,r*1.8,'#408775');
  g.lineWidth=3;gates.forEach(([x,y,z],i)=>dot2(x*1.8,z*1.8,10,log.rings.includes(i)?'#57ffc8':'#ffce6a',false));
  g.font='bold 23px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('N',0,-255);
  V.ports.forEach(([,v],i)=>{let x=v[0]*1.8,z=v[2]*1.8;
    dot2(x,z,19,i===pinnedPort?'#ffdf8a':log.seen.includes(i)?'#78e6c2':'#d0e5eb');g.fillStyle='#112e3c';g.fillText(i+1,x,z+8)});
  g.translate(p[0]*1.8,p[2]*1.8);g.rotate(yaw);g.fillStyle='white';g.beginPath();g.moveTo(0,-21);g.lineTo(13,14);g.lineTo(0,7);g.lineTo(-13,14);g.fill();
  c.onclick=e=>{let b=c.getBoundingClientRect();let x=(e.clientX-b.left)*580/b.width-290,z=(e.clientY-b.top)*580/b.height-290;
    let i=V.ports.findIndex(([,v])=>Math.hypot(x-v[0]*1.8,z-v[2]*1.8)<31);
    if(i>=0){pinnedPort=i;showPage(1)}}
}
function savePage(){
  return `<div class="card"><h3>${localOK?'本机自动存档已开启':'本机存储不可用，请导出备份'}</h3>
  <p>每 3 秒、获得奖励、换艇和离开页面时保存。重开游戏从上次位置悬停起飞。不同浏览器之间请用 JSON 文件转移进度。</p>
  <div class="saveActions">${act('save','立即保存','primary')}${act('export','导出存档')}${act('import','导入存档')}</div><p id="bookStatus" role="status"></p></div>
  <div class="card"><h3>飞行记录</h3><p>驾驶 ${airship()[0]}　·　手动穿环 ${log.rings.length}/6　·　完成运单 ${log.orders}　·　竞速 ${log.best?log.best.toFixed(1)+' 秒':'暂无成绩'}</p>
  <div class="saveActions">${act('return','返回起点，保留进度')}${act('new','清空存档','warn')}</div></div>`
}
function showPage(i){
  page=i;$('balance').textContent='◈ '+V.funds(log)+' 航币';
  [...$('tabs').children].forEach((el,j)=>el.classList.toggle('chosen',i===j));
  body2.innerHTML=[jobPage,mapPage,hangarPage,savePage][i]();
  if(i===1)chart();journal.scrollTop=0
}
function openBook(i){
  keys={};pointers.clear();saveNow();
  pinnedPort=log.pin>=0?log.pin:currentGoal()?.port??0;
  showPage(i);journal.showModal()
}
journal.onclose=()=>{keys={};last=0;refreshNav();saveNow()};
$('quest').onclick=()=>openBook(0);$('locker').onclick=()=>openBook(2);$('mapWrap').onclick=()=>openBook(1);
$('leave').onclick=()=>journal.close();
$('tabs').onclick=e=>{let b=e.target.closest('button');if(b)showPage(+b.dataset.page)};
$('fileInput').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>16000)throw Error('文件过大');
    let data=V.parse(await file.text());
    if(!confirm('将用此存档替换当前进度，继续吗？'))return;
    restore(data);saveNow();showPage(3);$('bookStatus').textContent='导入成功'
  }catch{showPage(3);$('bookStatus').textContent='未导入。请选择有效的长风港 2.0 存档。'}
};
body2.onclick=e=>{
  const a=e.target.closest('button')?.dataset.act;if(!a)return;
  if(a.startsWith('port')){pinnedPort=+a.slice(4);showPage(1);return}
  if(a.startsWith('task')){V.track(log,+a.slice(4));if(auto)pilot(false);journal.close();return}
  if(a.startsWith('ship')){
    if(V.buy(log,+a.slice(4))){vel=min(vel,airship()[3]);saveNow();journal.close();announce('已换乘 · '+airship()[0]);bell()}return
  }
  if(a==='pin'||a==='unpin'){log.pin=a==='pin'?pinnedPort:-1;if(auto)pilot(false);journal.close()}
  if(a==='save'){saveNow();showPage(3);$('bookStatus').textContent=localOK?'当前进度已保存':'保存失败，请导出备份'}
  if(a==='export'){
    const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));
    l.download='Port-Zephyr-'+Date.now()+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),30000)
  }
  if(a==='import')$('fileInput').click();
  if(a==='return'){returnHome();journal.close()}
  if(a==='new'&&confirm('清空当前浏览器的全部任务、图鉴和飞艇？建议先导出备份。')){
    log=V.initial();phase=phaseTarget=0;restore(log);journal.close();announce('新航程已开始')
  }
};
window.addEventListener('pagehide',saveNow);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});

