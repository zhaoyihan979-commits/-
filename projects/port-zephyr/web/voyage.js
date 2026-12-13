/* Port Zephyr 2.0 · save format and flight rules. No DOM dependencies. */
'use strict';
const Voyage = (() => {
  const ports = [
    ['西风磨坊', [-81,20,-23], '风车把云层里的水汽送进山脚的蓄水池。'],
    ['灯塔邮局', [-44,24,-40], '红顶塔每晚亮灯，最后一班空邮在这里交接。'],
    ['北境观测台', [-28,29,-114], '低头能看见连接两座浮岛的白石拱廊。'],
    ['青穹钟楼', [61,28,-79], '铜钟向东海岸报时，云层低时能听到三次回声。'],
    ['东港船厂', [71,32,17], '长风港最快的竞速艇在这里完成第一次试飞。'],
    ['琥珀集市', [51,18,82], '空运的小麦在集市换成蜂蜜和琥珀色的灯油。'],
    ['南湾花田', [-21,21,65], '旋转的风叶把花粉送到南湾上空。'],
    ['落霞灯站', [-78,16,62], '向西看，夕阳从灯站的尖顶缓慢落下。']
  ];
  // name, type, cost, speed, turn rate, climb, acceleration, livery
  const ships = [
    ['晨风号','通用艇',0,26,1.14,10,9,0xdc4126,0xffe3ab],
    ['海燕号','灵巧艇',80,23,1.82,12,13,0x097f81,0xc6f6e6],
    ['赤隼号','竞速艇',180,39,1.06,10,16,0x972346,0xffb84c],
    ['云鲸号','勘探艇',260,29,1.32,19,11,0x2858ae,0xaddefe],
    ['星冕号','远航艇',360,36,1.56,16,14,0x302758,0xedbb5a]
  ];
  const jobs = [
    ['初次试航','手动穿过任意一道金色航门。从起点按住 W 直行即可，穿过后按 X 悬停。',100,1],
    ['云端测绘','手动靠近 3 个不同的信标，水平距离 12 米以内、高度差不超过 10 米。',100,3],
    ['西风来信','先到西风磨坊取信，再将它送到灯塔邮局。低速靠近信标即可交接。',140,2],
    ['静止的风','在北境观测台信标旁保持低速 4 秒。按 X 刹停，离开区域需重新计时。',160,4],
    ['夜航明信片','到落霞灯站信标附近，按 T 切到夜晚，再按 P 拍一张夜航照片。',120,1],
    ['环港执照','手动通过全部 6 道不同的航门，顺序不限。自动巡航不计入任务。',180,6],
    ['逆风竞速','手动依次穿过 1、2、3 号航门。穿过 1 号门开始计时，须在 35 秒内完成。',220,3],
    ['群岛志','点亮 8 座浮岛的信标，在图鉴中收集所有航行见闻。',240,8]
  ];
  const key='port-zephyr.v2';
  const initial=()=>({version:2,ship:0,owned:[0],seen:[],rings:[],done:[],active:0,pin:-1,cargo:0,hold:0,race:0,left:0,best:0,orders:0,loaded:false,position:null});
  const routes=[[5,3],[2,6],[4,0],[1,7],[6,4],[3,1],[7,2],[0,5]];
  const route=s=>routes[s.orders%routes.length];
  const funds=s=>s.seen.length*25+s.done.reduce((v,i)=>v+jobs[i][2],0)+s.orders*60-s.owned.reduce((v,i)=>v+ships[i][2],0);
  const eligible=(s,i)=>i===0||s.done.includes(0)&& (i===1||i===2&&s.seen.length>=3||i===3&&s.done.includes(3)||i===4&&s.done.length===8);
  const progress=s=>[s.rings.length?1:0,Math.min(s.seen.length,3),s.cargo,s.hold,Number(s.done.includes(4)),s.rings.length,s.race,s.seen.length];
  const valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
  const inRange=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
  function parse(str){
    const d=JSON.parse(str);
    if(!d||d.version!==2)throw Error('存档版本不匹配');
    let s=initial();
    for(let k of Object.keys(s))s[k]=d[k];
    const check=b=>{if(!b)throw Error('存档数据不完整或格式错误')};
    for(let [key,n] of [['owned',5],['seen',8],['rings',6],['done',8]]){
      const a=s[key];check(Array.isArray(a)&&new Set(a).size===a.length&&a.every(i=>valid(i,n)))}
    check(s.owned.includes(0)&&s.owned.includes(s.ship)&&s.owned.every(i=>eligible(s,i)));
    check(valid(s.active,9)&&(s.pin===-1||valid(s.pin,8))&&valid(s.cargo,3)&&valid(s.race,4)&&inRange(s.hold,0,4)&&inRange(s.left,0,35));
    check(inRange(s.best,0,35)&&valid(s.orders,1000000)&&typeof s.loaded==='boolean'&&funds(s)>=0);
    check(s.active===8?s.done.length===8:!s.done.includes(s.active));
    const amounts=progress(s);
    check(jobs.every((j,i)=>s.done.includes(i)===(amounts[i]===j[3])));
    check((s.race===1||s.race===2)?s.active===6&&s.left>0:s.left===0);
    check(s.done.includes(6)||s.best===0);
    check(s.active===8||(!s.loaded&&s.orders===0));
    check(!s.hold||s.active===3||s.done.includes(3));
    if(s.position!==null){
      let v=s.position;
      check(Array.isArray(v)&&v.length===5&&v.every(Number.isFinite)&&Math.hypot(v[0],v[2])<=156&&inRange(v[1],-23,93)&&valid(v[4],3))}
    return s
  }
  function target(s,p,gates){
    const nearest=arr=>arr.sort((a,b)=>dist(a.xyz,p)-dist(b.xyz,p))[0];
    const place=i=>({name:ports[i][0],xyz:ports[i][1],port:i});
    const gate=i=>({name:(i+1)+' 号航门',xyz:gates[i].slice(0,3),gate:i});
    if(s.pin>=0)return place(s.pin);
    switch(s.active){
      case 0:return gate(0);
      case 5:return nearest(gates.map((_,i)=>gate(i)).filter(g=>!s.rings.includes(g.gate)));
      case 1:case 7:return nearest(ports.map((_,i)=>place(i)).filter(g=>!s.seen.includes(g.port)));
      case 2:return place(s.cargo?1:0);
      case 3:return place(2);
      case 4:return place(7);
      case 6:return gate(s.race%3);
      case 8:return place(route(s)[+s.loaded]);
    }
  }
  function dist(a,b){return Math.hypot(a[0]-b[0],a[2]-b[2])}
  function near(i,p){let x=ports[i][1];return dist(x,p)<=12&&Math.abs(x[1]-p[1])<=10}
  function buy(s,id){
    if(!valid(id,ships.length))return false;
    if(!s.owned.includes(id)){
      if(!eligible(s,id)||funds(s)<ships[id][2])return false;
      s.owned.push(id)
    }
    s.ship=id;return true
  }
  function track(s,i){
    if(!valid(i,9)||s.done.includes(i)||(i===8&&s.done.length!==8))return false;
    if(s.active===6&&i!==6){s.race=0;s.left=0}
    if(s.active===3&&i!==3)s.hold=0;
    s.active=i;s.pin=-1;return true
  }
  function finish(s,notify){
    const amounts=progress(s);
    for(let i of [0,1,2,3,5,6,7]){
      if(!s.done.includes(i)&&amounts[i]>=jobs[i][3]){
        s.done.push(i);notify('完成「'+jobs[i][0]+'」 · +'+jobs[i][2]+' 航币');
      }
    }
    if(s.done.includes(s.active)){
      s.active=jobs.findIndex((_,i)=>!s.done.includes(i));
      if(s.active<0){s.active=8;notify('全任务达成 · 星冕号与循环货运已开放')}
      s.pin=-1
    }
  }
  function pass(s,i,notify){
    if(!s.rings.includes(i)){s.rings.push(i);if(s.rings.length>1&&s.rings.length<6)notify('手动穿环 · '+s.rings.length+' / 6')}
    if(s.active===6&&i===s.race){
      if(!s.race)s.left=35;
      s.race++;
      if(s.race===3){s.best=35-s.left;s.left=0}
      else notify('限时飞行 · 下一道 '+(s.race+1)+' 号航门')
    }
    finish(s,notify)
  }
  function photo(s,p,night,notify){
    if(s.active!==4||!near(7,p)||!night)return false;
    s.done.push(4);notify('完成「夜航明信片」 · +120 航币');finish(s,notify);return true
  }
  function fly(s,p,speed,dt,notify){
    if(s.active===6&&s.race>0){
      s.left=Math.max(0,s.left-dt);
      if(!s.left){s.race=0;notify('时间到 · 再穿过 1 号航门即可重试')}
    }
    for(let i=0;i<ports.length;i++){
      if(!near(i,p))continue;
      if(s.pin===i){s.pin=-1;notify('已抵达'+ports[i][0])}
      if(!s.seen.includes(i)){s.seen.push(i);notify('发现'+ports[i][0]+' · +25 航币')}
      if(speed>4)continue;
      if(s.active===2&&i===s.cargo){
        s.cargo++;if(s.cargo===1)notify('信件已装载 · 前往灯塔邮局')
      }else if(s.active===8&&route(s)[+s.loaded]===i){
        if(s.loaded){s.orders++;notify('运单完成 · +60 航币')}else notify('货箱已装载 · 前往目的地');
        s.loaded=!s.loaded
      }
    }
    if(s.active===3)s.hold=near(2,p)&&speed<=2?Math.min(4,s.hold+dt):0;
    finish(s,notify)
  }
  return {initial,key,ships,ports,jobs,route,funds,eligible,progress,parse,target,dist,near,buy,track,pass,photo,fly}
})();
if(typeof module!=='undefined')module.exports=Voyage;

