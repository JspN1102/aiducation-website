import {prepareInk,openScroll as playInk} from './ease-ink.mjs?v=20261224ink1';
// The landscape, boat and reflection share the coordinates of the company's
// original ink painting. Only water pixels move. The bridge and banks stay put.
export const easeLoginScene = `<div class="ease-picture">
  <i class="ease-haze"></i><i class="ease-haze"></i><i class="ease-haze ease-haze-river"></i>
  <canvas></canvas><div class="ease-veil"></div></div>`;

const TAU = Math.PI*2;
const {sin,cos,abs,min,max} = Math;
const clamp = t => min(1,max(0,t));
const smooth = x => clamp(x)**2*(3-2*clamp(x));
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)');
function asset(name) {
  const img = new Image();
  img.src = new URL('./ease-brand/'+name+'.webp', import.meta.url).href;
  return img;
}

// Two articulated wings. The wrists trail the shoulders at each reversal.
// The long black primaries fan out on the power stroke and fold on recovery.
function crane(ctx,x,y,size,phase,tilt) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(tilt); ctx.scale(size,size);
  const fill = (p,color) => { ctx.fillStyle=color; ctx.fill(p); };
  function wing(back) {
    const up = sin(phase), wrist = sin(phase-.62);
    const dx = back ? 9 : -10, dy = back ? -3 : 2;
    const elbow = -6+dx*.7, ey = dy-10-15*up;
    const wx = dx-10+4*cos(phase), wy = ey-4-14*wrist;
    const tx = wx-10-6*up, ty = wy-4-10*sin(phase-1);
    const path = new Path2D();
    path.moveTo(1,1); path.quadraticCurveTo(elbow+8,ey,wx+5,wy);
    path.quadraticCurveTo(tx+7,ty+4,tx,ty);
    for(let k=0;k<6;k++) {
      path.lineTo(tx+5-k*1.4,ty+5+k*2.5);
      path.lineTo(tx-3-k*1.4,ty+3+k*3.3);
    }
    path.quadraticCurveTo(wx-5,wy+17,-9,4); path.closePath();
    const shade=ctx.createLinearGradient(0,1,tx,ty);
    shade.addColorStop(0,back?'#cbbfb1':'#eee7d8');
    shade.addColorStop(.63,back?'#fff8eb':'#fffefa');
    shade.addColorStop(.87,'#f5eedf'); shade.addColorStop(1,'#615c54');
    fill(path,shade);
    ctx.strokeStyle='#74553847'; ctx.lineWidth=.68; ctx.stroke(path);
  }
  wing(true);
  ctx.beginPath(); ctx.moveTo(-9,2); ctx.lineTo(-39,7); ctx.moveTo(-8,3); ctx.lineTo(-38,10);
  ctx.lineWidth=1.25; ctx.strokeStyle='#413e36'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-23,5); ctx.quadraticCurveTo(-7,-9,7,-3);
  ctx.bezierCurveTo(15,1,23,-10,29,-6); ctx.lineTo(41,-5); ctx.lineTo(29,-4);
  ctx.bezierCurveTo(21,-5,7,9,-9,5); ctx.closePath();
  ctx.fillStyle='#fffdf5'; ctx.fill(); ctx.lineWidth=.7; ctx.strokeStyle='#62472973'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22,-5); ctx.lineTo(29,-6); ctx.lineTo(41,-5); ctx.lineTo(28,-4); ctx.fillStyle='#4e4738';ctx.fill();
  ctx.beginPath(); ctx.ellipse(26,-6.4,2.9,1.35,-.1,0,TAU); ctx.fillStyle='#a63625'; ctx.fill();
  wing(false);
  ctx.restore();
}
const flock = [[0,0,1.16],[-128,66,.77],[-210,121,.91],[-273,80,.54],[-315,164,.64],[-391,184,1.02],[-72,-59,.52]];
function flying(ctx,t) {
  const progress = ((t+18)%34)/34;
  const front = progress*1630-85;
  const height = 341-132*progress+23*sin(TAU*progress);
  for (let i=flock.length-1; i>=0; i--) {
    const [x,y,s] = flock[i], beat = t*(2.9+.12*i)+i*2.72;
    const px=front+x+9*sin(t*.59+i), py=height+y+sin(beat-.6)*3+sin(t*.72+i)*9;
    ctx.globalAlpha = .97*smooth((1100-px)/185);
    crane(ctx,px,py,s*(1.1-progress*.16),beat,-.14+sin(t*.58+i)*.07);
  }
  ctx.globalAlpha=1;
}
function ripple(ctx,x,y,q,size) {
  ctx.save(); ctx.translate(x,y); ctx.scale(1,.215);
  ctx.globalAlpha=.82*(1-q); ctx.strokeStyle='#fffbde'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(0,0,3+q*size,0,TAU); ctx.stroke();
  ctx.strokeStyle='#4e6762'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(0,2,6+q*size,.3,2.5);ctx.stroke();
  ctx.restore();
}
let channel;
const channelShape = 'M665 813 L828 813 L914 890 L923 1030 L1265 1060 L1220 1350 L620 1350 L385 1130 L317 1092 L270 995 L582 882 Z';
function river(ctx,t,land,boat,mirror) {
  ctx.save(); ctx.clip(channel ||= new Path2D(channelShape));
  // Refraction increases towards the viewer. Keep the shoreline intact.
  if (land.naturalWidth) {
    for(let y=816;y<1350;y+=4) {
      const wobble = sin(y*.123+t*2.15)*2.4+sin(y*.308-t*1.38)*1.6+sin(t*1.18+y*.052)*3;
      const x = (y-810)/540*wobble;
      ctx.drawImage(land,237,y,1050,4,237+x,y,1050,4);
    }
  }
  for(let j=0;j<76;j++) {
    const life=t*1.6+j*4.03, x=225+((j*571)%883)+14*sin(life*.18), y=842+(j*347)%470;
    const l = 3+9*(1+sin(life));
    ctx.globalAlpha=.59*max(0,sin(life))**3;
    ctx.beginPath(); ctx.moveTo(x-l,y); ctx.quadraticCurveTo(x,y+1.6,x+l,y);
    ctx.strokeStyle='#fffae1';ctx.lineWidth=1.7;ctx.stroke();
  }
  ctx.restore();
  const dx=52*sin(t*.16-.42)+6*sin(t*.5),dy=-.24*dx+1.8*sin(t*1.9);
  ctx.save(); ctx.translate(dx,dy);
  if(mirror.naturalWidth) {
    for(let i=0;i<180;i+=3) {
      const d=(sin(i*.28+t*2)+sin(i*.54-t*2.7))*(.28+i*.028);
      ctx.drawImage(mirror,0,i,320,3,512+d,1020+i,320,3);
    }
  }
  ripple(ctx,533,1087,t%2.9/2.9,68);
  ripple(ctx,748,1031,(t+.7)%3.4/3.4,71);
  if(boat.naturalWidth) {
    ctx.translate(644,1070);ctx.rotate(.012*sin(t*1.91)+.004*sin(t*2.3));
    ctx.drawImage(boat,-124,-130);
  }
  ctx.restore();
}
function blossoms(ctx,t,breeze) {
  for(let j=0;j<34;j++) {
    const z=(j*17%37)/37, p=(t*(.035+z*.047)+j*.318)%1;
    const x=30+(j*427)%1140+(160+z*370)*p+sin(t*(.52+z*.3)+j)*71+breeze.x*z;
    const y=112+p*1250+22*cos(t+j*.7)+breeze.y*z;
    ctx.save();ctx.translate(x,y);ctx.rotate(j*2+t*1.4+sin(t+j));ctx.scale(.56+z*.92,(.19+.84*abs(cos(t*1.58+j)))*(.54+z));
    ctx.globalAlpha=(.41+.56*z)*smooth(p*6)*smooth((1-p)*8);
    ctx.beginPath();ctx.moveTo(-8,3);ctx.bezierCurveTo(-6,-6,4,-8,8,-4);
    ctx.lineTo(6,-1);ctx.quadraticCurveTo(9,-2,10,0);ctx.quadraticCurveTo(5,8,-8,3);
    ctx.fillStyle=j%3?'#f6b4aa':'#e58781';ctx.fill();
    ctx.strokeStyle='#ffede1';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
  }
}
export function mountRiver(login) {
  const canvas=login.querySelector('canvas'), ctx=canvas.getContext('2d');
  if(!ctx || !globalThis.Path2D) return ()=>{};
  if (!reduce().matches) prepareInk();
  const land=asset('river'), boat=asset('skiff'), reflection=asset('reflection');
  const motion=reduce(), controls=new AbortController(), {signal}=controls;
  let frame=0, last=0, time=0;
  const drops=[], wind={x:0,y:0}, aim={x:0,y:0};
  function paint() {
    ctx.setTransform(canvas.width/2400,0,0,canvas.height/1350,0,0);
    ctx.clearRect(0,0,2400,1350);
    river(ctx,time,land,boat,reflection);
    flying(ctx,time);
    wind.x+=(aim.x-wind.x)*.06;wind.y+=(aim.y-wind.y)*.06;
    blossoms(ctx,time,wind);
    while(drops.length && time-drops[0].start>1.45) drops.shift();
    for(const d of drops) ripple(ctx,d.x,d.y,(time-d.start)/1.45,158);
  }
  function loop(now) {
    if(signal.aborted||document.hidden||motion.matches) return;
    if(now-last>=31) {
      time+=min(.08,(now-last)/1000);last=now;
      try { paint(); } catch { controls.abort();return; }
    }
    frame=requestAnimationFrame(loop);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if(document.hidden||signal.aborted) return;
    const r=canvas.getBoundingClientRect(), w=min(2100,Math.round(r.width*min(1.5,devicePixelRatio)));
    if(w===0) return;
    if(canvas.width!==w){ canvas.width=w; canvas.height=Math.round(w*9/16); }
    paint();
    if(!motion.matches) {last=performance.now(); frame=requestAnimationFrame(loop);}
  }
  login.addEventListener('pointermove', e=>{
    aim.x=(e.clientX/innerWidth-.5)*112;aim.y=(e.clientY/innerHeight-.5)*42;
  },{signal,passive:true});
  login.addEventListener('pointerdown', e=>{
    if(motion.matches||e.target.closest('button,section')) return;
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*2400/box.width, y=(e.clientY-box.top)*1350/box.height;
    if(y>785 && x<1240 && x>256) { if(drops.length>6)drops.shift(); drops.push({x,y,start:time}); }
  },{signal,passive:true});
  for (const image of [land,boat,reflection]) image.addEventListener('load',refresh,{signal});
  motion.addEventListener('change',refresh,{signal});
  document.addEventListener('visibilitychange',refresh,{signal});
  window.addEventListener('resize',refresh,{signal,passive:true});
  try { refresh(); } catch { controls.abort(); }
  return ()=>{ controls.abort();cancelAnimationFrame(frame); };
}

export function openScroll(button,origin,onInvalid) {
  return playInk(button,origin,onInvalid,crane);
}
