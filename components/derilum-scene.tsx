"use client";
import { useEffect, useRef } from "react";

const vertex = `attribute vec2 position; void main(){gl_Position=vec4(position,0.,1.);}`;
const fragment = `precision highp float; uniform vec2 uResolution; uniform float uTime; uniform vec2 uPointer;
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+ p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sdf(vec3 p){return length(p)-(.76+noise(p*3.5+uTime*.12)*.035);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*uResolution)/uResolution.y;vec3 ro=vec3(0.,0.,3.1),rd=normalize(vec3(uv,-1.7));float a=uPointer.x*.28+sin(uTime*.18)*.12,b=uPointer.y*.2;mat2 ry=mat2(cos(a),-sin(a),sin(a),cos(a)),rx=mat2(cos(b),-sin(b),sin(b),cos(b));ro.xz=ry*ro.xz;rd.xz=ry*rd.xz;ro.yz=rx*ro.yz;rd.yz=rx*rd.yz;float t=0.,d=0.;vec3 p;for(int i=0;i<56;i++){p=ro+rd*t;d=sdf(p);if(d<.001||t>6.)break;t+=d*.78;}vec3 col=vec3(.018,.03,.026);if(t<6.){vec3 n=normalize(vec3(sdf(p+vec3(.001,0,0))-sdf(p-vec3(.001,0,0)),sdf(p+vec3(0,.001,0))-sdf(p-vec3(0,.001,0)),sdf(p+vec3(0,0,.001))-sdf(p-vec3(0,0,.001))));vec3 l=normalize(vec3(-.8,1.2,2.));float diff=max(dot(n,l),0.),fres=pow(1.-max(dot(-rd,n),0.),3.),bands=sin(p.y*18.+p.x*7.+uTime*.7)*.5+.5;vec3 deep=mix(vec3(.035,.12,.08),vec3(.16,.28,.12),bands);col=deep*(.22+diff*.9)+vec3(.55,.83,.31)*fres*.9;col+=vec3(.52,.42,.9)*pow(max(dot(reflect(-l,n),-rd),0.),18.)*.25;col+=vec3(.34,.62,.22)*pow(1.-max(dot(-rd,n),0.),5.)*.55;}col+=vec3(.28,.48,.16)*exp(-length(uv)*2.4)*.08;gl_FragColor=vec4(pow(col,vec3(.9)),1.);}`;

export function DerilumScene(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current;
  if(!canvas)return;
  const gl=canvas.getContext("webgl",{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:"low-power",preserveDrawingBuffer:false});
  if(!gl)return;
  const compile=(type:number,src:string)=>{
   const shader=gl.createShader(type);
   if(!shader)return null;
   gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}
   return shader;
  };
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
  if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return;}
  const program=gl.createProgram();
  if(!program){gl.deleteShader(vs);gl.deleteShader(fs);return;}
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return;}
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  if(!buffer){gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return;}
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,"position");
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const res=gl.getUniformLocation(program,"uResolution"),time=gl.getUniformLocation(program,"uTime"),pointer=gl.getUniformLocation(program,"uPointer");
  let x=0,y=0,tx=0,ty=0,raf=0,visible=false,disposed=false,contextLost=false;
  const motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced=()=>motionQuery.matches;
  const resize=()=>{
   const rect=canvas.getBoundingClientRect();
   const ratio=Math.min(window.devicePixelRatio||1,window.innerWidth<700?1:1.25);
   const width=Math.max(1,Math.round(rect.width*ratio)),height=Math.max(1,Math.round(rect.height*ratio));
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);gl.uniform2f(res,width,height);}
  };
  const draw=(now:number)=>{
   if(disposed||contextLost||!visible||document.hidden)return;
   x+=(tx-x)*.035;y+=(ty-y)*.035;
   gl.uniform1f(time,reduced()?0:now*.001);gl.uniform2f(pointer,x,y);gl.drawArrays(gl.TRIANGLES,0,6);
   if(!reduced())raf=requestAnimationFrame(draw);
  };
  const stop=()=>{if(raf)cancelAnimationFrame(raf);raf=0;};
  const start=()=>{
   stop();
   if(disposed||contextLost||!visible||document.hidden)return;
   if(reduced()){draw(0);return;}
   raf=requestAnimationFrame(draw);
  };
  const onPointerMove=(event:PointerEvent)=>{
   const rect=canvas.getBoundingClientRect();
   tx=((event.clientX-rect.left)/rect.width-.5)*2;
   ty=-((event.clientY-rect.top)/rect.height-.5)*2;
  };
  const onVisibility=()=>{if(document.hidden)stop();else start();};
  const onMotionChange=()=>start();
  const onContextLost=(event:Event)=>{event.preventDefault();contextLost=true;stop();};
  resize();
  const resizeObserver=new ResizeObserver(()=>{resize();if(reduced())start();});
  resizeObserver.observe(canvas);
  const intersectionObserver=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   if(visible){resize();start();}else stop();
  },{rootMargin:"100px",threshold:0.01});
  intersectionObserver.observe(canvas);
  canvas.addEventListener("pointermove",onPointerMove,{passive:true});
  canvas.addEventListener("webglcontextlost",onContextLost);
  document.addEventListener("visibilitychange",onVisibility);
  motionQuery.addEventListener("change",onMotionChange);
  return()=>{
   disposed=true;stop();resizeObserver.disconnect();intersectionObserver.disconnect();
   canvas.removeEventListener("pointermove",onPointerMove);
   canvas.removeEventListener("webglcontextlost",onContextLost);
   document.removeEventListener("visibilitychange",onVisibility);
   motionQuery.removeEventListener("change",onMotionChange);
   gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
  };
 },[]);
 return <canvas ref={ref} className="derilumWebGL" aria-label="Interactive real-time 3D scene" role="img"/>;
}
