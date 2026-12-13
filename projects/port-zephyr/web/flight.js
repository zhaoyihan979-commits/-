'use strict';
let onboard=false;let time=0,phase=0,phaseTarget=0,auto=false,overview=false,wide=0,yaw=0,p,vel=0,bank=0,lift=0,steer=0,flight=-.34,angle=.39,pitch=-.19,dist=23,orbit=0,look=0,zoom=23,viewCam;
let hit=new Set(),keys={},last=0,msgTime=0,notification=0,free=false;
const pointOn=a=>[-66*C(a),19+5*S(2*a),-76*S(a)],heading=a=>Math.atan2(66*S(a),76*C(a)),short=a=>Math.atan2(S(a),C(a)),ease=(v,k,t)=>mix(v,k,1-Math.exp(-t));
function msg(text){$('message').textContent=text;$('message').style.opacity=1;clearTimeout(notification);notification=setTimeout(()=>$('message').style.opacity=0,2400)}
function score(){$('score').textContent=hit.size+' / 6';$('dots').innerHTML=gates.map((_,i)=>'<i class="'+(hit.has(i)?'hit':'')+'"></i>').join('')}
function pilot(v){
auto=v;$('auto').querySelector('span').textContent=auto?'退出巡航':'开启巡航';
if(v){
if(log.active===6){log.race=0;log.left=0}if(log.active===3)log.hold=0;
if(!free)p=pointOn(flight);
if(free){flight=Math.atan2(-p[2]/76,-p[0]/66);p=pointOn(flight);msg('已回到环港航线')}
yaw=heading(flight);free=false;orbit=look=0;zoom=23}
else {vel=0;lift=0}
}
function changeCam(){$('cam').querySelector('span').textContent=overview?'登艇视角':onboard?'跟随飞艇':'俯瞰全港'}
function reset(){
p=pointOn(-.42);p[1]=18;flight=-.42;pilot(false);onboard=free=overview=false;wide=0;bank=lift=steer=0;angle=.39;pitch=-.144;dist=zoom=23;yaw=0;orbit=look=0;hit.clear();score();changeCam()}
reset();
$('auto').onclick=()=>{pilot(!auto);if(!auto){free=true;lift=0}if(!auto)msg('悬停中 · 按 W 前进')};
$('cam').onclick=()=>{if(overview){overview=false;onboard=true;wide=0}else if(onboard){onboard=false;overview=false}else overview=true;orbit=look=0;zoom=23;changeCam()};
$('weather').onclick=()=>{phaseTarget++;msg(['晴空 · 午后','晚霞 · 黄昏','星光 · 入夜'][phaseTarget%3])};
$('help').onclick=()=>{$('guide').showModal();keys={}};
$('resume').onclick=()=>$('guide').close();$('home').onclick=()=>{returnHome();$('guide').close()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{msg('当前窗口不支持全屏')}};if(!document.fullscreenEnabled)$('full').hidden=true;
$('photo').onclick=()=>{const where=p.slice(),night=phase%3===2,manual=!auto,old=log;cv.toBlob(b=>{if(!b)return;
if(log===old&&manual&&V.photo(log,where,night,reward))flush();let l=document.createElement('a');l.href=URL.createObjectURL(b);l.download='长风港-'+Date.now()+'.png';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),30000);msg('已生成无界面照片')})};
let sound,soundOn=false,gain,motor;
function initSound(){
sound=new AudioContext();gain=sound.createGain();gain.gain.value=0;gain.connect(sound.destination);
let noise=sound.createBuffer(1,sound.sampleRate*5,sound.sampleRate),v=noise.getChannelData(0);
for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
let n=sound.createBufferSource(),filter=sound.createBiquadFilter();filter.frequency.value=520;n.buffer=noise;n.loop=true;n.connect(filter);filter.connect(gain);n.start();
motor=sound.createOscillator();let g=sound.createGain();g.gain.value=.14;motor.frequency.value=52;motor.connect(g);g.connect(gain);motor.start()}
$('sound').onclick=()=>{try{if(!sound)initSound();sound.resume();soundOn=!soundOn;gain.gain.setTargetAtTime(soundOn?.31:0,sound.currentTime,.13);$('sound').classList.toggle('active',soundOn);$('wave').setAttribute('d',soundOn?'M16 8q4 4 0 8m3-11q7 7 0 14':'M17 10l5 5m0-5-5 5');$('sound').title=soundOn?'关闭环境音':'开启环境音'}catch{msg('当前浏览器未能播放声音')}};
function bell(){if(!soundOn)return;for(let i=0;i<3;i++){let t=sound.currentTime+.11*i,o=sound.createOscillator(),g=sound.createGain();o.frequency.value=[523,659,784][i];g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+1.1);o.connect(g);g.connect(gain);o.start(t);o.stop(t+1.15)}}
function take(k){if(auto){auto=false;$('auto').querySelector('span').textContent='开启巡航'}if(!free||orbit||look){orbit=look=0;free=true}keys[k]=1}
const remap=k=>({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d',' ':'q',shift:'e'})[k]||k;
window.addEventListener('keydown',e=>{if(journal.open||$('guide').open||e.ctrlKey||e.metaKey||e.altKey)return;let k=remap(e.key.toLowerCase());
if(k==='enter'&&e.target===$('mapWrap')){e.preventDefault();openBook(1);return}
if(!e.repeat&&['m','g','b'].includes(k)){e.preventDefault();openBook(({m:0,b:1,g:2})[k]);return}
if(k==='x'){if(auto)pilot(false);keys={};free=true;vel=lift=steer=0;return}
if(['w','s','a','d','q','e'].includes(k)){e.preventDefault();take(k)}else if(!e.repeat){let id=({t:'weather',c:'cam',f:'auto',p:'photo',r:'home'})[k];if(id)$(id).click()}});
window.onkeyup=e=>keys[remap(e.key.toLowerCase())]=0;
window.onblur=()=>{keys={};pointers.clear()};
for(let b of document.querySelectorAll('[data-key]')){
b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);take(b.dataset.key);b.classList.add('active')};
b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys[b.dataset.key]=0;b.classList.remove('active')}}
let pointers=new Map();
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])};
cv.onpointermove=e=>{
let a=pointers.get(e.pointerId);if(!a)return;let b=[e.clientX,e.clientY];
if(pointers.size===1){orbit-=(b[0]-a[0])*.006;look=clamp(look+(b[1]-a[1])*.004,-.76,.54)}
else{let other=Array.from(pointers.entries()).find(k=>k[0]!==e.pointerId)[1];zoom=clamp(zoom*Math.hypot(...sub(a,other))/max(1,Math.hypot(...sub(b,other))),14,78)}
pointers.set(e.pointerId,b)};
cv.onpointercancel=cv.onpointerup=cv.onlostpointercapture=e=>pointers.delete(e.pointerId);
cv.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.001),14,78)};
cv.ondblclick=()=>{orbit=look=0;zoom=23;overview=onboard=false;changeCam()};
function checkGates(prev){
gates.forEach(([x,y,z,a],i)=>{
if(auto)return;
let norm=[S(a),0,-C(a)],A=sub(prev,[x,y,z]),B=sub(p,[x,y,z]),d=dot(A,norm),f=dot(B,norm);
if(d*f<=0&&abs(d-f)>.000001&&Math.hypot(...lerp(A,B,d/(d-f)))<9.8){
hit.add(i);score();V.pass(log,i,reward)}
})}
function step(dt){
time+=dt;phase=min(phaseTarget,phase+dt*.66);
let prev=p.slice();
if(auto){
let sp=13.6;flight+=dt*sp/Math.hypot(66*S(flight),76*C(flight));
p=pointOn(flight);vel=sp;yaw=heading(flight);bank=ease(bank,-.095,dt*2);lift=1.8*C(flight*2);
}else if(free){
let turn=(keys.d||0)-(keys.a||0);
steer=ease(steer,turn,dt*4);yaw+=steer*dt*airship()[4];bank=ease(bank,-steer*.32,dt*4);
lift=ease(lift,((keys.q||0)-(keys.e||0))*airship()[5],dt*4.5);
vel=clamp(vel+((keys.w||0)*airship()[6]-(keys.s||0)*27)*dt,0,airship()[3]);
p=add(p,[S(yaw)*vel*dt,lift*dt,-C(yaw)*vel*dt]);p[1]=clamp(p[1],-23,93);
for(let [x,z,r,h] of [...land,...blocks]){
let dx=p[0]-x,dz=p[2]-z,d=Math.hypot(dx,dz);
if(d<r+2&&p[1]<h+4){if(prev[1]>=h+4)p[1]=h+4;else{p[0]=x+dx*(r+2)/max(.001,d);p[2]=z+dz*(r+2)/max(.001,d);vel=max(0,vel-33*dt)}}}
if(Math.hypot(p[0],p[2])>155){p=prev;yaw+=pi;vel=5;msg('抵达港界 · 已调头')}
}else{bank=ease(bank,0,dt*2);lift*=.95}
if(!auto&&log.active===6&&log.race>0&&log.left<=dt){log.race=0;log.left=0;reward('时间到 · 再次穿过 1 号航门重试')}
checkGates(prev);tickLog(dt);if(soundOn)motor.frequency.setTargetAtTime(52+vel*2,sound.currentTime,.1);
let start=!free&&!auto,ratio=cv.width/cv.height,portrait=ratio<.87;
wide=ease(wide,+overview,dt*2.5);
let wish=yaw+orbit+(start?.39+.072*S(time*.18):auto?.13*S(time*.3):0);
angle+=short(wish-angle)*(1-Math.exp(-dt*4.6));pitch=ease(pitch,clamp(look+(start?-.144:-.132),-.94,.42),dt*5);
dist=ease(dist,zoom,dt*5);
let pp=add(p,[0,S(time*1.42)*.27,0]);
let distance=(portrait?1.56:1.07)*dist;
let camElev=pitch-(portrait?.082:.125),cp=add(pp,[-S(angle)*distance*C(camElev),-S(camElev)*distance,C(angle)*distance*C(camElev)]);
let yawView=angle+(start?(portrait?.035:.145):0),overviewYaw=angle,timePitch=clamp(-.845+look,-1.44,-.27);
let big=add(mul(p,.25),mul([-S(overviewYaw)*C(timePitch),-S(timePitch),C(overviewYaw)*C(timePitch)],(portrait?235:173)*clamp(zoom/23,.64,1.8)));
viewCam=onboard?camera(add(pp,[S(yaw)*5.3,-1.72,-C(yaw)*5.3]),yaw+clamp(orbit,-1.52,1.52),clamp(look-.06,-.82,.54),ratio):camera(lerp(cp,big,wide),mix(yawView,overviewYaw,wide),mix(pitch,timePitch,wide),ratio);
}
const bird=build(()=>{for(let q of [-1,1]){tri([0,0,-.27],[q*1,.24,-.06],[0,0,.16],iron);tri([q*1,.24,-.06],[q*1.67,.04,.26],[q*.56,.14,.17],iron)}});
function actors(t){
let model=pose(add(p,[0,S(t*1.42)*.27,0]),yaw,bank,lift*.015);
if(onboard){draw(bow,pose(add(p,[S(yaw)*5.3,-1.72+S(t*1.42)*.27,-C(yaw)*5.3]),yaw,bank*.54,0,1))}else draw(fleetMeshes[log.ship],model);
markers(t);
for(let k of [-1,1])draw(prop,mm(model,pose([k*1.69,-2.8,1.36],0,t*(7+vel*1.4)*k)));
for(let [v,a,k,off] of rotors)draw(vanes,pose(v,a,.43*t+off,0,k));
for(let i=0;i<5;i++){let a=t*.034+i*1.256;draw(vessel,pose([106*C(a),32+S(a*2)*10,122*S(a)],a+pi,0,0,1.13))}
for(let i=0;i<13;i++){let a=t*.125+i*.081;draw(bird,pose([-28+53*C(a),25+4*S(a*2)+2*S(17*i),-43+45*S(a)+3*S(i*5)],a+pi,.16*S(t*2+i),.05,.66))}
}
for(let id of ['velocity','altimeter'])$(id).innerHTML='<i></i>'.repeat(16);
const map=$('map').getContext('2d'),comp=$('compass').getContext('2d');
function hud(){
refreshNav();
$('speed').textContent=Math.round(vel*3.6);$('alt').textContent=Math.round(800+p[1]);
for(let [id,n] of [['velocity',vel/airship()[3]],['altimeter',(p[1]+23)/116]])Array.from($(id).children).forEach((k,i)=>k.classList.toggle('lit',i<n*16));
$('location').textContent=p[2]<-55?'北境风廊':p[2]>52?'南湾群岛':p[0]<-41?'西风水道':p[0]>46?'东侧空域':'灯塔港区';
let g=map;g.clearRect(0,0,320,320);g.save();g.translate(160,160);
function disc(x,z,r,c,stroke=false){g.beginPath();g.arc(x,z,r,0,T);g.fillStyle=g.strokeStyle=c;stroke?g.stroke():g.fill()}
g.lineWidth=1.6;for(let k of [55,106,151])disc(0,0,k,'#ffffff4a',true);
g.setLineDash([5,6]);g.beginPath();g.ellipse(0,0,60.72,69.92,0,0,T);g.strokeStyle='#fff9';g.stroke();g.setLineDash([]);
for(let [x,z,r] of land)disc(x*.92,z*.92,.92*r,'#b3dca59e');
g.lineWidth=4;gates.forEach(([x,y,z],i)=>disc(x*.92,z*.92,7,hit.has(i)?'#57ffc8':'#ffce6a',true));
g.fillStyle='white';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText('N',0,-123);
annotate(g);g.translate(p[0]*.92,p[2]*.92);g.rotate(yaw);g.beginPath();g.moveTo(0,-18);g.lineTo(12,13);g.lineTo(0,8);g.lineTo(-12,13);g.closePath();g.fill();g.restore();
let c=comp;c.clearRect(0,0,760,128);c.fillStyle='#fff';c.textAlign='center';c.font='bold 25px sans-serif';
let deg=yaw*180/pi;
for(let i=Math.round(deg/5)-18;i<Math.round(deg/5)+19;i++){let x=380+(i*5-deg)*4.4;c.fillRect(x,58,2,i%3===0?21:10);if(i%9===0)c.fillText(['N','NE','E','SE','S','SW','W','NW'][((i/9)%8+8)%8],x,39)}
c.fillStyle='#ffdd91';c.beginPath();c.moveTo(380,78);c.lineTo(370,96);c.lineTo(390,96);c.fill();
}
function resize(){let k=min(1.65,devicePixelRatio,Math.sqrt(2400000/(innerWidth*innerHeight)));cv.width=Math.round(innerWidth*k);cv.height=Math.round(innerHeight*k)}
window.onresize=resize;resize();
const bow=build(()=>{
for(let side of [-1,1]){
let prev=[0,-1.12,-3.65],low=[0,-1.92,-3.65];
for(let i=1;i<=12;i++){
let a=i*pi/24,P=[side*3*S(a),-1.12-.13*S(a),-3.65*C(a)],L=add(P,[0,-.8,0]);
rod(prev,P,.066,brass,8);rod(low,L,.13,wood,6);
if(i%2===0)rod(P,L,.045,iron,5);
quad(low,L,[L[0],-1.95,0],[low[0],-1.95,0],wood,[0,1,0]);
prev=P;low=L}
rod([1.8*side,-1.35,-3.05],[4*side,4.2,1.9],.043,wood,7);
rod([1.8*side,-1.35,-3.05],[1.76*side,4.2,-2.33],.025,iron,7);
cyl(1.8*side,-1.36,-3.05,.084,.5,brass,8);
ball(1.8*side,-.83,-3.05,.127,.17,.127,glow,8,5)
}
cyl(0,-1.9,-3.64,.086,1.17,brass,8);ball(0,-.74,-3.64,.135,.135,.135,brass,9,6)
});
let uiTime=-1;
let slow=0;function tick(t){
let dt=last?min(.17,(t-last)*.001):.016;last=t;if(time<6&&dt>.046&&++slow===14){let k=min(1,Math.sqrt(920000/(innerWidth*innerHeight)));cv.width=Math.round(innerWidth*k);cv.height=Math.round(innerHeight*k)}
if(!journal.open&&!$('guide').open&&!document.hidden){step(dt);paintWorld(viewCam,world,shadow,time,phase,actors);if(time-uiTime>.065){hud();uiTime=time}}
requestAnimationFrame(tick)}
loadProgress();
requestAnimationFrame(tick);

