'use strict';
const $=id=>document.getElementById(id),cv=$('world'),gl=cv.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});
if(!gl){$('fail').hidden=false;throw Error('WebGL unavailable')}
const {sin:S,cos:C,sqrt,PI:pi,abs,min,max,floor,pow}=Math,T=2*pi;
let seed=3726;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),R=(a=0,b=1)=>a+rand()*(b-a),pick=a=>a[floor(R(0,a.length))],clamp=(v,a,b)=>max(a,min(v,b)),mix=(a,b,k)=>a+(b-a)*k;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(v,s)=>v.map(x=>x*s),dot=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],unit=a=>mul(a,1/(Math.hypot(...a)||1)),lerp=(a,b,t)=>add(a,mul(sub(b,a),t)),rgb=c=>typeof c==='number'?[c>>16,(c>>8)&255,c&255].map(x=>x/255):c;
let I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],O=[0,0,0];
function mm(a,b){let r=[];for(let i=0;i<16;i++){let j=i&3,k=i&12;r.push(a[j]*b[k]+a[j+4]*b[k+1]+a[j+8]*b[k+2]+a[j+12]*b[k+3])}return r}
function pose([x,y,z],yaw=0,roll=0,pitch=0,k=1){
let s=S(yaw),c=C(yaw),l=S(roll),d=C(roll),h=S(pitch),f=C(pitch);
return [k*(c*d-s*h*l),k*f*l,k*(s*d+c*h*l),0,k*(-c*l-s*h*d),k*f*d,k*(-s*l+c*h*d),0,-k*s*f,-k*h,k*c*f,0,x,y,z,1]}
function apply(m,[x,y,z]){return [0,1,2].map(i=>m[i]*x+m[4+i]*y+m[8+i]*z+m[i+12])}
function camera(p,yaw,pitch,aspect){
let a=pose(O,yaw,0,pitch),r=a.slice(0,3),u=a.slice(4,7),b=a.slice(8,11),f=1/Math.tan(.495);
let v=[r[0],u[0],b[0],0,r[1],u[1],b[1],0,r[2],u[2],b[2],0,-dot(p,r),-dot(p,u),-dot(p,b),1];
return {vp:mm([f/aspect,0,0,0,0,f,0,0,0,0,-1.0007,-1,0,0,-.3,0],v),r,u,b,p,aspect}}
function program(v,f){
let p=gl.createProgram();for(let [type,str] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
let sh=gl.createShader(type);gl.shaderSource(sh,'precision highp float;\n'+str);gl.compileShader(sh);
if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
gl.attachShader(p,sh)}
gl.bindAttribLocation(p,0,'pos');gl.bindAttribLocation(p,1,'normal');gl.bindAttribLocation(p,2,'paint');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
let cur;
function use(p){cur=p;gl.useProgram(p)}
function U(name,v){let l=gl.getUniformLocation(cur,name);if(v.length===16)gl.uniformMatrix4fv(l,false,v);else if(v.length===3)gl.uniform3fv(l,v);else gl.uniform1f(l,v)}
function tex(name,id,t){gl.activeTexture(gl.TEXTURE0+id);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(gl.getUniformLocation(cur,name),id)}
let sun=unit([-.65,.93,.45]),xr=unit(cross([0,1,0],sun)),yu=cross(sun,xr);
let lightM=[...O.map((_,i)=>[xr[i]/191,yu[i]/191,-sun[i]/240,0]).flat(),0,0,0,1];
const shade=program(`attribute vec3 pos;uniform mat4 light;void main(){gl_Position=light*vec4(pos,1.);}`,
`void main(){float z=gl_FragCoord.z*255.;gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);}`);
const meshP=program(`attribute vec3 pos,normal,paint;
uniform mat4 model,vp,light;uniform vec3 eye;uniform float time;
varying vec3 n,col,w,sh;varying float dist;
void main(){
w=(model*vec4(pos,1.)).xyz;col=paint;n=normalize(mat3(model)*normal);
if(col.b>2.5){w.x+=.32*sin(w.y*.25+time*2.5+w.z*.22);w.z+=.2*sin(w.y*.5+time*4.);}
sh=(light*vec4(w+n*.085,1.)).xyz*.5+.5;
dist=length(w-eye);gl_Position=vp*vec4(w,1.);
}`,
`uniform sampler2D sm;uniform vec3 eye,sun,fog,lightColor,ambient;uniform float night,time;
varying vec3 n,col,w,sh;varying float dist;
float shadeAt(vec2 v){
vec2 q=texture2D(sm,sh.xy+v/2048.).rg;return step(sh.z-.00042,q.x+q.y/255.);
}
void main(){
vec3 a=normalize(n),v=normalize(eye-w);
float l=max(0.,dot(a,sun));
float shadow=1.;
if(l>.01&&max(abs(sh.x-.5),abs(sh.y-.5))<.499){
vec2 f=fract(sh.xy*2048.-.5);
shadow=mix(mix(shadeAt(-f),shadeAt(vec2(1.,0.)-f),f.x),mix(shadeAt(vec2(0.,1.)-f),shadeAt(1.-f),f.x),f.y);
}
vec3 c=col;
float spec=pow(max(0.,dot(a,normalize(sun+v))),28.);
float hemi=.83+.17*a.y;
c=c*(ambient*hemi+lightColor*l*(.09+.91*shadow))+.08*lightColor*spec*shadow;
c+=vec3(.095,.055,.023)*max(0.,-a.y)*(1.-night);
if(col.r>1.5)c=vec3(1.,.79,.38)+vec3(.18,.15,.06)*sin(time*3.+w.y);
if(col.b>2.5){
float d=sin(time*5.+w.y*.5+sin(w.x*3.));
c=mix(vec3(.29,.74,.81),vec3(.97,1.,.96),.53+.17*d+.23*sin(w.z*10.+w.x*5.))*mix(vec3(1.),vec3(.37,.6,.8),night);}
float haze=1.-exp(-.0029*max(0.,dist-18.)-.000015*dist*dist);
if(abs(col.r-.08627)<.001&&abs(col.g-.20)<.001&&abs(col.b-.29)<.004&&abs(a.y)<.25&&w.y>1.&&abs(n.x)+abs(n.z)>.9){
float h=fract(sin(dot(floor(w.xz*.48+vec2(floor(w.y*.21))),vec2(33.81,12.3)))*184.521);
if(h>.39)c=mix(c,vec3(1.,.69,.29),night*.86);
}
haze=max(haze,smoothstep(20.,65.,-w.y));
gl_FragColor=vec4(mix(c,fog,haze),1.);}`);
const sky=program(`attribute vec3 pos;varying vec2 v;void main(){v=pos.xy;gl_Position=vec4(v,1.,1.);}`,
`varying vec2 v;uniform vec3 right,up,back,fog,zenith,orb;uniform float ratio,night,dusk;
float hash(vec2 p){return fract(sin(dot(p,vec2(76.71,51.37)))*41317.155);}
float noise(vec2 v){
vec2 z=floor(v);vec2 f=fract(v);f=f*f*(3.-2.*f);
return mix(mix(hash(z),hash(z+vec2(1.,0.)),f.x),mix(hash(z+vec2(0.,1.)),hash(z+1.),f.x),f.y);}
void main(){
vec3 rd=normalize((v.x*right*ratio+v.y*up)*.54-back);
float y=rd.y;
vec3 c=mix(fog,zenith,pow(clamp(y*1.66,0.,1.),.66));
vec2 q=rd.xz/(abs(y)+.09)*2.8;
float fb=.6*noise(q)+.25*noise(q*2.24)+.15*noise(q*5.1);
float a=length(rd-orb);
float cl=smoothstep(.51,.78,fb)*smoothstep(.0,.20,y);
c=mix(c,mix(vec3(1.,.98,.91),fog,dusk*.6+night*.93),cl*.46);
if(y<0.)c=mix(c,mix(vec3(.92,.96,.99),fog,night+dusk*.57),.73*smoothstep(.23,.74,fb)*smoothstep(.07,.32,-y));
c+=vec3(1.,.73,.36)*(exp(-a*6.)*.47+exp(-a*19.)*.31)*(1.-.65*night);
c=mix(c,vec3(1.,1.,.95),1.-smoothstep(.029,.031,a));
vec2 st=vec2(atan(rd.x,rd.z),asin(rd.y))*190.;
float h=hash(floor(st));
c+=night*step(.991,h)*(1.-smoothstep(.01,.19,length(fract(st)-.5)))*smoothstep(.01,.15,y);
c=mix(c,fog*vec3(.66,.84,.97),.45*smoothstep(.04,.58,-y));
gl_FragColor=vec4(c,1.);}`);
const cloudsP=program(`attribute vec3 pos,normal;attribute vec3 paint;uniform mat4 vp;uniform vec3 right,eye;uniform float time;varying vec2 uv;varying float d;
void main(){vec3 p=pos+vec3(time*.38,0.,time*.08);
p.x=mod(p.x-eye.x+460.,920.)-460.+eye.x;p.z=mod(p.z-eye.z+460.,920.)-460.+eye.z;
p+=right*normal.x;p.y+=normal.y;
uv=paint.xy;d=distance(eye,p);gl_Position=vp*vec4(p,1.);}`,
`varying vec2 uv;varying float d;uniform sampler2D cloud;uniform vec3 fog,tint;
void main(){vec4 t=texture2D(cloud,uv);float a=t.a*(1.-smoothstep(320.,455.,d))*smoothstep(10.,46.,d);
gl_FragColor=vec4(mix(t.rgb*tint,fog,.48*smoothstep(30.,350.,d)),a);}`);
function mesh(data){
let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
return {b,n:data.length/9}}
function draw(m,model=null){if(model)U('model',model);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);
for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i)}
gl.drawArrays(gl.TRIANGLES,0,m.n)}
let geo=[],M=I;
function local(matrix,fn){let prev=M;M=mm(M,matrix);fn();M=prev}
function build(fn){let old=geo;geo=[];fn();let m=mesh(geo);geo=old;return m}
function tri(a,b,c,col,hint){
if(M!==I){a=apply(M,a);b=apply(M,b);c=apply(M,c)}
let n=unit(cross(sub(b,a),sub(c,a)));if(hint&&dot(n,hint)<0)n=mul(n,-1);
let k=rgb(col);geo.push(...a,...n,...k,...b,...n,...k,...c,...n,...k)}
function quad(a,b,c,d,col,hint){tri(a,b,c,col,hint);tri(a,c,d,col,hint)}
function circle([x,y,z],r,t){return [x+r*C(t),y,z+r*S(t)]}
function cone(x,y,z,r,q,h,c,n=12,cap=true){
for(let i=0;i<n;i++){let a=T*i/n,b=T*(i+1)/n,A=circle([x,y,z],r,a),B=circle([x,y,z],r,b),D=circle([x,y+h,z],q,a),E=circle([x,y+h,z],q,b),k=typeof c==='function'?c(i):c;
quad(A,D,E,B,k);if(cap&&q)tri([x,y+h,z],E,D,k);if(cap&&r)tri([x,y,z],A,B,k)}}
function cyl(x,y,z,r,h,c,n){cone(x,y,z,r,r,h,c,n)}
function box(x,y,z,a,b,c,k){
let p=[];for(let i=0;i<8;i++)p.push([x+(i&1?.5:-.5)*a,y+(i&2?.5:-.5)*b,z+(i&4?.5:-.5)*c]);
for(let [i,j,l,h] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])quad(p[i],p[j],p[l],p[h],k)}
function rod(a,b,r,col,n=6,q=r){
let axis=unit(sub(b,a)),u=unit(cross(axis,abs(axis[1])>.97?[1,0,0]:[0,1,0])),v=cross(axis,u),p=(o,i,r)=>add(o,add(mul(u,C(i*T/n)*r),mul(v,S(i*T/n)*r)));
for(let i=0;i<n;i++){let A=p(a,i,r),B=p(a,i+1,r),D=p(b,i,q),E=p(b,i+1,q);
quad(A,B,E,D,col);tri(a,B,A,col);tri(b,D,E,col)}}
function ball(x,y,z,a,b,c,col,n=10,l=6){
let v=(i,j)=>{let t=(j/l-.5)*pi,u=T*i/n;return [x+a*C(t)*C(u),y+b*S(t),z+c*C(t)*S(u)]};
for(let j=0;j<l;j++)for(let i=0;i<n;i++)quad(v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j),typeof col==='function'?col(i,j):col)}
function bake(m){
let fb=gl.createFramebuffer(),ds=gl.createRenderbuffer(),t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,2048,2048,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
gl.bindRenderbuffer(gl.RENDERBUFFER,ds);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,2048,2048);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,ds);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
gl.viewport(0,0,2048,2048);gl.clearColor(1,1,1,1);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);use(shade);U('light',lightM);draw(m);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return t}
const bg=mesh([-1,-1,0,0,0,0,0,0,0,3,-1,0,0,0,0,0,0,0,-1,3,0,0,0,0,0,0,0]);
function cloudTexture(){
const c=document.createElement('canvas');c.width=512;c.height=256;
let g=c.getContext('2d');
function puff(x,y,r,a){
let d=g.createRadialGradient(x,y-r*.6,r*.04,x,y,r);
for(let [u,v] of [[0,'255,255,246'],[.5,'250,251,242'],[.82,'210,228,238'],[1,'180,203,230']])d.addColorStop(u,'rgba('+v+','+a*(u===1?0:1)+')');
g.fillStyle=d;g.fillRect(x-r,y-r*1.3,r*2,r*2.6)}
for(let i=0;i<63;i++){let x=R(-195,195),k=1-abs(x)/230;puff(256+x,176-k*R(20,93),k*55+R(16,38),.66)}
for(let i=0;i<80;i++){let x=R(-213,213);puff(256+x,173+R(-15,17),R(12,32),.37)}
let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);return t}
const cloudTex=cloudTexture(),cloudMesh=build(()=>{
for(let i=0;i<432;i++){
let w=R(74,198),p=[R(-460,460),i<305?R(-77,-40):R(-3,84),R(-460,460)];
if(i>=305){w*=.74;if(Math.hypot(p[0],p[2])<204)continue}
for(let [x,y] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])geo.push(...p,(x-.5)*w,(.5-y)*w*.42,0,x,y,0)
}});
const atmospheres=[
[0xa7dae9,0x0c6eb2,0xfffdf4,0xfad9ac,0x8d9fbb],
[0xffb081,0x654384,0xffc09a,0xff9755,0x796895],
[0x314979,0x07122e,0x546088,0x7894bc,0x474567]
].map(a=>a.map(rgb));
function paintWorld(cam,world,shadow,time,phase,actors){
let a=floor(phase)%3,b=(a+1)%3,t=phase%1,night=mix(+(a===2),+(b===2),t),dusk=mix(+(a===1),+(b===1),t);
let [fog,zenith,tint,l,amb]=atmospheres[a].map((c,i)=>lerp(c,atmospheres[b][i],t));
gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
use(sky);U('right',cam.r);U('up',cam.u);U('back',cam.b);U('ratio',cam.aspect);U('zenith',zenith);U('fog',fog);U('orb',unit([.11,.165-.094*dusk,-1]));U('night',night);U('dusk',dusk);draw(bg);
gl.enable(gl.DEPTH_TEST);use(meshP);U('vp',cam.vp);U('eye',cam.p);U('sun',sun);U('light',lightM);U('time',time);U('lightColor',l);U('ambient',amb);U('fog',fog);U('night',night);tex('sm',0,shadow);
draw(world,I);actors(time);
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);use(cloudsP);U('vp',cam.vp);U('eye',cam.p);U('time',time);U('right',cam.r);U('fog',fog);U('tint',tint);tex('cloud',1,cloudTex);draw(cloudMesh);drawGlow(cam,night,dusk,time);gl.depthMask(true);gl.disable(gl.BLEND);
}
