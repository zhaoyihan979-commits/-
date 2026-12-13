'use strict';
const glowP=program(`attribute vec3 pos,normal,paint;
uniform mat4 vp;uniform vec3 right,up,eye;
varying vec2 uv; varying float fade;uniform float time;
void main(){uv=normal.xy;float w=paint.x;
float d=length(pos-eye);
vec3 a=pos+(right*uv.x+up*uv.y)*w+normalize(eye-pos)*w*.28;
fade=(1.-smoothstep(105.,270.,d))*(.87+.13*sin(pos.y+time*2.));
gl_Position=vp*vec4(a,1.);}`,
`varying vec2 uv;varying float fade;uniform float alpha;
void main(){float z=length(uv);float f=max(0.,exp(-3.9*z)-.021);
gl_FragColor=vec4(vec3(1.,.59,.18),alpha*fade*f);}`);
const lightMesh=build(()=>{
for(let [x,y,z,r] of lights)for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])geo.push(x,y,z,u,v,0,r,0,0)
});
const rays=program(`attribute vec3 pos,normal;uniform mat4 model,vp;varying float a;
void main(){a=normal.x;gl_Position=vp*model*vec4(pos,1.);}`,`
varying float a;uniform float strength;
void main(){gl_FragColor=vec4(1.,.82,.47,a*strength);}`);
const beam=build(()=>{for(let i=0;i<18;i++){
function v(t,a){let r=t?6:1.64;geo.push(r*C(a),r*S(a),t?62:3,t?0:.062,0,0,0,0,0)}
let a=i/18*T,b=(i+1)/18*T;v(0,a);v(1,a);v(1,b);v(0,a);v(1,b);v(0,b)}});
function drawGlow(cam,night,dusk,t){
gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
use(glowP);U('right',cam.r);U('up',cam.u);U('eye',cam.p);U('vp',cam.vp);U('time',t);U('alpha',.14+night*1.62+dusk*.66);draw(lightMesh);
if(night+dusk>.01){use(rays);U('vp',cam.vp);U('strength',night+.25*dusk);
for(let [x,y,z,r] of lights)if(r>10){let a=t*.44+z;draw(beam,pose([x,y,z],a,0,.055));draw(beam,pose([x,y,z],a+pi,0,.055))}}
}
