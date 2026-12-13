'use strict';
const brass=0xf8ac46,iron=0x294358,white=0xfff0cf,wall=0xeac79f,wood=0x95533b,red=0xdc4126,sea=0x17767c,blue=0x235577,glow=[2,.8,.1],dark=0x16334a;
const lights=[],rotors=[],land=[],gates=[],blocks=[];
function line(a,b,sag,flags=false){
let prev=a;for(let i=1;i<=18;i++){
let p=lerp(a,b,i/18);p[1]-=sag*S(i*pi/18);
rod(prev,p,.057,iron,3);
if(flags&&i%2){let t=lerp(prev,p,.5);t[1]-=1.6;t[0]+=.46;tri(prev,p,t,pick([red,white,brass,sea]))}prev=p}}
function rock(x,y,z,r,h,far=false){
let n=far?8:19,jitter=Array.from({length:n},()=>R(.91,1.06)),last;
for(let [size,depth] of [[.12,-1],[.49,-.65],[.83,-.31],[1,-.08],[1,.002],[.94,.035]]){
let row=jitter.map((k,i)=>circle([x,y+depth*h+(depth<-.1?R(-.09,.08)*h:0),z],r*k*size,i*T/n));
if(last)for(let i=0;i<n;i++){
let j=(i+1)%n,c=depth>=0?pick([0x4b8a61,0x6b9c58,0x92ac4a,0xa7b958]):pick([0x555267,0x876d6b,0xa38069,0x76646b,0x635c67]);
quad(last[i],row[i],row[j],last[j],c)}
last=row}
for(let i=0;i<n;i++)tri([x,y+.035*h,z],last[(i+1)%n],last[i],pick([0xabc969,0x96b954,0x9bbd5c]));
if(far)return;
for(let j=0;j<n;j++){let p=last[j],d=R(.07,.19)*r;
cone(p[0],y-h*R(.31,.68),p[2],.1,d,h*.38,pick([0x695763,0x94705f,0x564d5d]),5);
ball(p[0],p[1]-.5,p[2],d,d*.57,d,pick([0x4b9056,0x78ab4c,0x649749]),6,3)}
land.push([x,z,r,y+.035*h]);
}
function tree(x,y,z,h){
cyl(x,y,z,h*.063,h*.48,wood,5);
let color=pick([0x007e6a,0x257358,0x378757,0x67a142,0x388b60]);
if(rand()<.5)for(let i=0;i<2;i++)cone(x,y+h*(.22+i*.27),z,h*(.224-.052*i),.02,h*.56,color,7);
else ball(x,y+.62*h,z,.31*h,.47*h,.32*h,color,7,4)}
function banner(x,y,z,h){
cyl(x,y,z,.086,h,brass,6);ball(x,y+h,z,.19,.19,.19,glow,6,3);
quad([x,y+h-.26,z],[x,y+h-1.78,z],[x+2,y+h-2,z+.26],[x+2,y+h-.43,z+.26],red);
tri([x+2,y+h-.43,z+.26],[x+2,y+h-2,z+.26],[x+4.4,y+h-1,z-.14],white)}
function tower(x,y,z,r,h,roof,style=0){
blocks.push([x,z,r*1.15,y+h+r*1.6]);
let n=r>3?16:10;
cone(x,y,z,r*1.08,r*.93,h,style===1?white:wall,n);
for(let i=1;i<=h/4.3;i++){
let p=y+i*4.25-2.3,d=r*(1.086-.15*(p-y)/h);
if(style===1&&i%2===1)cyl(x,p-1.1,z,d*1.01,2.2,red,n);
if(style!==1||i%2===0){
for(let j=0;j<n;j+=r>3?1:2){
let a=T*(j+.5)/n,u=circle([x,p,z],d*C(pi/n),a);
local(pose(u,-a),()=>{box(0,0,0,.15,1.24,.66,rand()>.86?glow:dark);box(.055,-.66,0,.32,.16,.92,white)})}}
if(i%2===0)cyl(x,p+1.32,z,d*1.02,.24,white,n)}
let top=y+h;
cone(x,top-.88,z,.955*r,r*1.22,.85,white,n);cyl(x,top,z,r*1.23,.38,iron,n);
if(style===1){
lights.push([x,top+.42*r,z,r*3.2]);
cyl(x,top+.4,z,r*.76,r*.82,glow,n);
for(let j=0;j<n;j++){let a=T*j/n,p=circle([x,top+.36,z],r*.76,a);cyl(...p,.115,r*.88,iron,5)}
cyl(x,top+r*.86,z,r*.91,.3,iron,n);top+=r*.86;
}
if(style===2){
cyl(x,top+.38,z,r*1.05,.48,white,n);
ball(x,top+.8,z,r,r*.82,r,sea,n,8);top+=r*.86;
}else{
let a=style===1?.99:1.26;
cone(x,top+.35,z,r*a,r*.71,r*.32,roof,n);
cone(x,top+.35+r*.32,z,r*.71,.15,r*1.06,roof,n);
cyl(x,top+.35+r*.32,z,r*.729,.12,brass,n);top+=r*1.38}
lights.push([x,top+2.2,z,2.35]);cyl(x,top+.3,z,.125,1.84,brass,6);ball(x,top+2.2,z,.31,.51,.31,glow,7,4);
if(r>3.8)banner(x,top+1,z,4)
}
function house(x,y,z,w,h,a){
local(pose([x,y,z],a),()=>{
let b=w*.67,k=pick([red,sea,0xb24a30,blue]),d=w*.46;
box(0,h*.5,0,w,h,w*1.26,pick([white,wall,0xffdd9a]));
for(let i of [-1,1]){
quad([0,h+d,-b],[0,h+d,b],[i*w*.58,h-.1,b],[i*w*.58,h-.1,-b],k,[0,1,0]);
tri([-w*.5,h,i*b*.935],[w*.5,h,i*b*.935],[0,h+d,i*b*.935],white);
for(let j of [-1,1])box(j*w*.24,h*.6,i*w*.635,.62,1.32,.08,dark);
box(w*i*.506,h*.55,0,.06,1.35,.93,dark)}
box(.28*w,h+.21*w,-.24*w,.69,w*.6,.69,wood)
});blocks.push([x,z,w*.56,y+h+w*.37])}
function mill(x,y,z,k,a){
tower(x,y,z,2.57*k,11*k,red);
let p=add([x,y+10.4*k,z],mul([-S(a),0,C(a)],3.35*k));
rotors.push([p,a,k,R(0,6)]);
}
function island(x,y,z,r,h,type){
rock(x,y,z,r,h);y+=.035*h;
for(let i=0;i<r*1.33;i++){let p=circle([x,y,z],r*R(.69,.916),R(0,T));tree(...p,R(2.2,6.4))}
if(type===1){
cyl(x,y,z,r*.62,3,wall,32);cyl(x,y+3,z,r*.64,.46,white,32);
tower(x,y+3,z,5.8,32,red,1);
for(let j=0;j<7;j++){
let p=circle([x,y+3,z],r*.425,T*j/7);tower(...p,R(2.5,4.2),R(7,19),j%2?blue:sea,j%3===0?2:0)}
for(let j=0;j<17;j++){
let p=circle([x,y,z],r*.727,T*j/17);
house(...p,R(3.2,5.7),R(3.9,7.1),-T*j/17)}
for(let j of [0,1,2]){
let q=circle([x,y,z],r*.93,j*.7+.6);banner(...q,8)}
}else if(type===2){mill(x,y,z,1.36,-.29);house(x+5,y,z+1,4.6,4.8,.3);house(x-4,y,z-2,5,6,.2)}
else if(type===3){tower(x,y,z,3.6,18,sea,2);tower(x-5,y,z,2,10,red);house(x+4,y,z+3,4,4,0)}
else if(type===4){tower(x,y,z,3.4,15,red,1)}
else {for(let i=0;i<4;i++){let p=circle([x,y,z],r*.48,T*i/4);house(...p,R(3,5),R(4,8),.3*i)}}
}
function falls(x,y,z,w){
for(let i=0;i<11;i++){let dx=(i/10-.5)*w,x1=x+dx,z1=z+R(-.18,.18),y1=y+R(-.4,.4);
let a=[x1,y1,z1],b=[x1+w/9,y1,z1];
for(let j=1;j<=20;j++){
let c=[x1+.18*S(j),y1-j*j*.16,z1+1.84*(1-Math.exp(-j*.52))],d=add(c,[w/8.6,0,0]);
quad(a,c,d,b,[0,0,3]);a=c;b=d}}
}
function bridge(a,b){
let mid=lerp(a,b,.5),len=Math.hypot(a[0]-b[0],a[2]-b[2]),ang=Math.atan2(b[2]-a[2],b[0]-a[0]);
local(pose(mid,ang),()=>{
box(0,0,0,len,1.36,4.2,wall);box(0,.78,0,len,.27,4.5,white);
let count=Math.ceil(len/16),span=len/count;
for(let i=0;i<count;i++){
let x=-len/2+span*(i+.5);
for(let j=0;j<16;j++){let k=j*pi/16,o=k+pi/16;
let X=x+span*.5*C(k),Y=-span*.56+span*.54*S(k),V=x+span*.5*C(o),W=-span*.56+span*.54*S(o);
for(let side of [-1.7,1.7])quad([X,.05,side],[X,Y,side],[V,W,side],[V,.05,side],j%3===1?white:wall);
quad([X,Y,-1.7],[X,Y,1.7],[V,W,1.7],[V,W,-1.7],wall)}
let t=x-span*.5;
box(t,-5,0,2,11,4,wall);box(t,-10.66,0,2.5,.7,4.4,iron);box(t,-11.52,0,1.4,1.3,2,brass);
for(let d of [-1.85,1.85]){box(x,1.93,d,span,.13,.12,iron);
for(let j=0;j<6;j++)box(t+span*j/6,1.4,d,.15,1.13,.15,iron)}
cyl(t,1,1.88,.116,3,iron,6);ball(t,4,1.88,.32,.64,.32,glow,6,4)
}})
}
function gate(x,y,z,a){
gates.push([x,y,z,a]);local(pose([x,y,z],a),()=>{
for(let j=0;j<48;j++){
let f=(r,k,depth)=>[C(T*k/48)*r,S(T*k/48)*r,depth];
for(let [r,d,k] of [[10,.48,brass],[10.7,.64,iron],[11.25,.2,brass]]){
let p=f(r,j,d),q=f(r,j+1,d),m=f(r,j,-d),n=f(r,j+1,-d);
quad(p,q,n,m,k);for(let i of [d,-d])quad(f(r,j,i),f(r+.34,j,i),f(r+.34,j+1,i),f(r,j+1,i),j%3===0&&r===10?glow:k)}
if(j%6===0){let p=f(10.75,j,0);if(j%12===0)lights.push([...add([x,y,z],apply(pose(O,a),p)),3.6]);ball(...p,.85,.85,.85,j%12?red:glow,8,5)}
}
for(let t of [-1,1]){rod([t*7,-8,0],[t*7,-16,0],.12,iron);ball(t*7,-16,0,.54,1.13,.54,red);cone(t*7,-18,0,.12,.54,1.5,brass,8)}
})}
function makePort(){
island(-18,1,-40,24,38,1);island(-97,5,-22,14,31,2);island(-22,-3,24,13,31,3);
island(27,2,-34,13,33,3);island(0,4,65,14,26,2);island(96,9,18,19,31,1);
island(-99,-4,63,14,27,4);island(54,-3,104,15,39,0);island(-13,1,-118,12,39,4);
island(-60,2,-115,11,28,2);island(79,8,-81,13,31,3);island(4,-8,1,12,29,0);
bridge([-1,6,-37],[20,6,-37]);bridge([-20,2,-23],[-20,2,18]);bridge([-53,3,-116],[-22,3,-116]);
falls(-15,2.3,-16,4.1);falls(-94,5.8,-8,2.1);falls(95,10,37,3.1);
line([-98,17,-22],[-29,14,-35],18,true);line([98,14,19],[58,6,104],17,true);line([-18,20,-43],[-22,10,24],11,true);
for(let i=0;i<6;i++){
let a=i*T/6+.12;gate(-66*C(a),19+5*S(2*a),-76*S(a),Math.atan2(66*S(a),76*C(a)))}
for(let i=0;i<65;i++){
let a=i*2.4,p=circle([0,R(-38,21),0],R(184,375),a),r=R(5,26);rock(...p,r,r*2.6,true);
cone(p[0],p[1],p[2],r*.45,r*.21,r*.3,0x678264,7);
for(let j=0;j<3;j++)cone(p[0]+R(-r*.56,r*.56),p[1],p[2]+R(-3,3),r*.18,r*.106,R(4,21),pick([blue,white,sea]),6)
}
for(let i=0;i<43;i++){
let a=R(0,T),r=R(33,143);rock(C(a)*r,R(-37,-17),S(a)*r,R(1,4),R(4,12),true)}
}
seed=4421;
const vanes=build(()=>{
for(let j=0;j<4;j++)local(pose(O,0,j*pi*.5),()=>{
box(0,4.1,0,.19,8.2,.24,wood);
quad([0,1.66,.08],[1.35,2.35,-.25],[1.85,8,-.28],[0,8,.08],white);
quad([0,6.9,.13],[1.81,6.9,-.24],[1.82,7.38,-.24],[0,7.38,.13],red);
for(let i=1;i<6;i++)rod([0,2+i,0],[1.28+i*.09,2+i,-.32],.05,wood,4)
});ball(0,0,0,.7,.7,.7,red)});
const prop=build(()=>{ball(0,0,0,.18,.18,.23,brass);for(let i=0;i<3;i++)local(pose(O,0,i*T/3),()=>ball(0,.55,0,.135,.58,.06,wood,7,5))});
function ship(type=0){
const len=[5.25,5.05,5.97,5.36,5.74][type],r=[2.12,1.93,1.74,2.48,2.18][type];
const red=[0xdc4126,0x097f81,0x972346,0x2858ae,0x302758][type],hull=[0xffe3ab,0xc6f6e6,0xffb84c,0xaddefe,0xedbb5a][type];
let fn=(i,j,offset=0)=>{let t=pi*j/26,u=T*i/24,b=r*pow(max(0,S(t)),.85)*(1-.1*C(t))+offset;return [b*C(u),b*S(u),len*C(t)]};
for(let i=0;i<24;i++){
for(let j=0;j<26;j++){
let col=j<3||j>22?red:j===3||j===21?brass:j===6||j===7||j===18||j===19?red:j===8||j===17?0xee9024:((i===23||i===11||i===0||i===12)&&j>6&&j<20)?(type?red:0xe95223):hull;
if(type===2&&(i%6===0||i%6===1)&&j>3&&j<21)col=red;
if(type===4&&j>4&&j<21)col=(i%6===0||j===10||j===16)?brass:red;
if(type===3&&j>9&&j<17&&i%4===0)col=red;
let k=mul(rgb(col),i%2===0?1:.966);
quad(fn(i,j),fn(i,j+1),fn(i+1,j+1),fn(i+1,j),k);
if(i%3===0)rod(fn(i,j,.014),fn(i,j+1,.014),.017,wood,4)
}}
for(let j of [5,9,16,20]){
for(let i=0;i<24;i++)rod(fn(i,j,.025),fn(i+1,j,.025),.039,wood,4);
for(let side of [-1,1]){let p=fn(side===1?23:13,j,.01);rod(p,[side*.64,-3.17,p[2]*.43],.036,dark,5)}}
for(let i=0;i<4;i++)local(pose(O,0,i*pi/2),()=>{
for(let side of [-.06,.06]){
quad([side,.49,3.5],[side,1.55,2.75],[side,2.78,4.5],[side,2.65,5.34],red);
quad([side,2.2,3.69],[side,2.45,4.07],[side,2.4,5.11],[side,2.1,4.88],white);
}rod([0,1.54,2.74],[0,2.78,4.5],.062,brass)});
ball(0,-3.17,0,.87,.62,2.24,wood,12,7);
box(0,-3.05,0,1.51,.6,3.36,iron);box(0,-2.71,0,1.72,.15,3.54,brass);
for(let side of [-1,1]){
for(let i=-1;i<=1;i++)box(side*.765,-3,i,.035,.36,.63,glow);
rod([0,-3,.65],[side*1.69,-2.8,.68],.112,iron);
rod([side*1.69,-2.8,.38],[side*1.69,-2.8,1.28],.32,red,10,.29);
ball(side*1.69,-2.8,.36,.31,.31,.23,brass)}
rod([0,0,len-.25],[0,0,len+.27],.34,brass,10,.24);ball(0,0,len+.28,.18,.18,.16,glow);
if(type===1||type===2)for(let sign of [-1,1]){
  let w=type===1?3.5:4.35;
  tri([sign*1.25,-.15,-1.8],[sign*w,.2,3.6],[sign*1.1,-.55,2.7],red,[0,1,0]);
  rod([sign*1.25,-.15,-1.8],[sign*w,.2,3.6],.066,brass)
}
if(type===3)for(let sign of [-1,1]){
  ball(2.2*sign,-1.1,.5,.72,.72,3.8,red,14,11);
  rod([2.2*sign,-1.1,3.8],[2.2*sign,-1.1,4.4],.29,brass,8,.08)
}
if(type===4)for(let j=0;j<3;j++){
  let u=2.48+j*.13,z=-.8+j*1.05;
  for(let i=0;i<24;i++)rod([u*C(i*T/24),u*S(i*T/24),z],[u*C((i+1)*T/24),u*S((i+1)*T/24),z],.055,j===1?glow:brass,5)
}
}
const vessel=build(ship),world=build(makePort),shadow=bake(world);


const fleetMeshes=[vessel,...[1,2,3,4].map(i=>build(()=>ship(i)))];
