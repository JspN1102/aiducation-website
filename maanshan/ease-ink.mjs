// Start the library's first layout on the still beat after the seal lands.
// The reverse wipe waits for the real library, independently of network speed.
const TAU=Math.PI*2;
const {min,max,hypot,sin,cos}=Math;
const unit = x=>min(1,max(0,x));
const ease = x=>1-(1-unit(x))**3;
const wash = x=>unit(x)**2*(3-2*unit(x));
const duration = 620, settle = 1030, revealAt = 1420;
function load(name) {
  const image=new Image();
  image.src=new URL('./ease-brand/'+name+'.webp',import.meta.url).href;
  return image;
}
let textures;
export function prepareInk() {
  return textures ||= {night:load('indigo'),gold:load('gilt'),blot:load('blot'),mist:load('mist')};
}

// Small satellite drops and a dry edge break up the main ink front.
function splash(ctx,img,x,y,r,angle) {
  if(r<=0) return;
  ctx.save();
  ctx.translate(x,y); ctx.rotate(angle);
  if(img.naturalWidth) ctx.drawImage(img,-r,-r,r*2,r*2);
  else { ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,r*.75,0,TAU);ctx.fill(); }
  ctx.restore();
}
function spread(ctx,art,w,h,x,y,t,opening) {
  if(t<=0) return;
  ctx.globalAlpha=1;
  if(t>=1) { ctx.fillStyle='#000';ctx.fillRect(0,0,w,h); return; }
  const size=hypot(w,h), scale=size*(opening?1.35:1.64);
  const dx=(w*.5-x),dy=(h*.5-y);
  const r=scale*(t*.27+.73*t*t);
  const cx=x+dx*t,cy=y+dy*t;
  splash(ctx,art,cx,cy,r,.32);
  splash(ctx,art,cx,cy,r*.78,-1.27);
  for(let i=0;i<13;i++) {
    const a=i*2.4, d=size*(.055+(i%5)*.058);
    const k=unit((t-.031*(i%7))*3.8);
    if(k<=0) continue;
    splash(ctx,art,cx+cos(a)*d*k,cy+sin(a)*d*k,r*(.04+.115*(i%4))*k,a);
  }
}
function moon(ctx,art,x,y,r,t) {
  const p=ease((t-250)/930), a0=-2.74, a1=a0+p*TAU;
  if(p<=0) return;
  ctx.save(); ctx.translate(x,y);ctx.rotate(-.12+min(1,t/2700)*.26);
  ctx.globalAlpha=.92;
  ctx.save();
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r*1.5,a0-.01,a1);ctx.closePath();ctx.clip();
  if(art.gold.naturalWidth) ctx.drawImage(art.gold,-r,-r,r*2,r*2);
  ctx.strokeStyle='#fbd38e';ctx.lineWidth=1.2;
  ctx.beginPath();ctx.arc(0,0,r*.936,a0+.01,a1);ctx.stroke();
  ctx.restore();
  for(let i=0;i<145;i++) {
    const a=a0+TAU*((i*.61803)%1);
    if(a>a1) continue;
    const fade=unit((a1-a)*.83);
    const d=r*(.866+.05*sin(i*172)+(i%9)*.044*fade*(1+.3*sin(i*3+t*.002)));
    const f=i%4===0?1.85:.93;
    ctx.globalAlpha=.42+.39*cos(i+t*.004);
    ctx.fillStyle='#ffdfa1';ctx.beginPath();ctx.ellipse(d*cos(a),d*sin(a),f,f*.72,a,0,TAU);ctx.fill();
  }
  if(p<.995) {
    const cx=r*.89*cos(a1),cy=r*.89*sin(a1);
    ctx.globalAlpha=1-p**9;
    const glint=ctx.createRadialGradient(cx,cy,0,cx,cy,r*.32);
    glint.addColorStop(0,'#fff8db');glint.addColorStop(.13,'#ffd27fb5');glint.addColorStop(1,'#edb66500');
    ctx.fillStyle=glint;ctx.fillRect(cx-r*.33,cy-r*.33,r*.66,r*.66);
  }
  ctx.restore();
}
// Use a single typeset strip. Changing the canvas font every frame forced
// layout of the new library while the brush was still drawing.
function lettering(r,scale) {
  const size=Math.ceil(r*.44*scale*1.16),cell=Math.ceil(size*1.5);
  const strip=document.createElement('canvas');
  strip.width=4*cell+size;strip.height=cell;
  const ctx=strip.getContext('2d');
  ctx.font='900 '+size+'px EaseSong,serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff4d8';
  ctx.shadowBlur=12*scale;ctx.shadowColor='#0c282a';
  [...'經典新生'].forEach((c,i)=>ctx.fillText(c,(i+.5)*cell,cell/2));
  ctx.translate(4*cell,0);
  ctx.shadowBlur=0;ctx.fillStyle='#b62e22';
  ctx.fillRect(0,0,size*.8,size*.5);
  ctx.strokeStyle='#f5d4ad';ctx.lineWidth=scale;
  ctx.strokeRect(size*.03,size*.033,size*.74,size*.434);
  ctx.fillStyle='#fff1d3';ctx.font='900 '+size*.29+'px EaseSong,serif';
  ctx.fillText('詩教',size*.4,size*.28);
  return {strip,cell,size};
}
function title(ctx,x,y,r,t,{strip,cell,size}) {
  const s=r*.44;
  ctx.save();ctx.translate(x,y);
  for(let i=0;i<4;i++) {
    const k=ease((t-330-i*73)/440);
    if(k<=0) break;
    ctx.globalAlpha=k;
    const d=cell/size*s*(1.34-.34*k);
    ctx.drawImage(strip,i*cell,0,cell,cell,(i-1.5)*s*1.24-d/2,s*(.47-.42*k)-d/2,d,d);
  }
  if(t>786) {
    const p=unit((t-786)/295), k=1+1.15*(1-p)**2-.2*sin(Math.PI*p);
    ctx.globalAlpha=unit(p*3); ctx.shadowBlur=0;
    ctx.translate(0,s*.96); ctx.rotate(-.065); ctx.scale(k,k);
    ctx.drawImage(strip,4*cell,0,size*.8,size*.5,-s*.4,-s*.25,s*.8,s*.5);
  }
  ctx.restore();
}
function nightScene(ctx,art,w,h,t,crane,type) {
  const s=max(w/1920,h/1080)*(1.08-.08*ease(t/1900));
  const x=w*.5,y=h*.47,r=min(h*.35,w*.29)*(1.12-.12*ease(t/1200));
  ctx.fillStyle='#16383b';ctx.fillRect(0,0,w,h);
  if(art.night.naturalWidth) ctx.drawImage(art.night,(w-1920*s)*.16,(h-1080*s)*.5,1920*s,1080*s);
  if(art.mist.naturalWidth) {
    ctx.globalAlpha=.14;ctx.drawImage(art.mist,-w*.52+w*.29*ease(t/2100),h*.54,w*1.28,h*.58);ctx.globalAlpha=1;
  }
  moon(ctx,art,x,y,r,t);
  const u=(t-100)/1000;
  for(let i=0;i<3;i++) {
    const v=u-i*.065;
    if(v<0||v>1) continue;
    ctx.globalAlpha=wash(v*4)*wash((1-v)*5)*(1-.66*wash((v-.28)*11)*wash((.56-v)*9));
    crane(ctx,w*(-.05+1.13*v),y+r*(1.03-3.2*v+.32*sin(TAU*v)+i*.14),r*(.0068-i*.00148),v*9+i*2,-.21);
  }
  ctx.globalAlpha=1;
  title(ctx,x,y,r,t,type);
}
function fanOut() {
  const cards=[...document.querySelectorAll('#app .poem-card')];
  if(!cards.length||!cards[0].animate) return;
  const boxes=cards.map(card=>card.getBoundingClientRect());
  const cols=boxes.filter(b=>Math.abs(b.top-boxes[0].top)<3).length;
  cards.forEach((card,i)=>{
    if(boxes[i].top>innerHeight+35) return;
    const row=Math.floor(i/cols),col=i%cols, side=(col-(cols-1)/2);
    card.animate([
      {opacity:0,transform:'perspective(880px) translate3d('+(-48+side*18)+'px,72px,-84px) rotateX(19deg) rotateZ(-5deg) scale(.91)'},
      {opacity:1,transform:'perspective(880px) translate3d(2px,-6px,0) rotateX(-3deg) rotateZ(.5deg) scale(1.018)',offset:.72},
      {opacity:1,transform:'none'}
    ],{duration:510,delay:min(490,143+col*42+row*79),easing:'cubic-bezier(.16,.72,.32,1)',fill:'backwards'});
  });
}
export function openScroll(button,point,onInvalid,crane) {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(motion.matches||document.hidden) return;
  const root=document.getElementById('app'), art=prepareInk(), rect=button.getBoundingClientRect();
  const w=innerWidth,h=innerHeight;
  const direct=point&&point.x>=rect.left&&point.x<=rect.right&&point.y>=rect.top&&point.y<=rect.bottom;
  const x=direct?point.x:rect.left+rect.width*.5,y=direct?point.y:rect.top+rect.height*.5;
  const stage=document.createElement('canvas'),mask=document.createElement('canvas');
  const ctx=stage.getContext('2d'), ink=mask.getContext('2d');
  if(!ctx||!ink) return;
  const resolution=min(devicePixelRatio,1.5,1720/max(w,h));
  stage.width=Math.round(w*resolution);stage.height=Math.round(h*resolution);
  mask.width=Math.ceil(stage.width*.5);mask.height=Math.ceil(stage.height*.5);
  ctx.scale(stage.width/w,stage.height/h);
  ink.scale(mask.width/w,mask.height/h);
  const type=lettering(min(h*.35,w*.29),resolution);
  stage.className='ease-ink-scroll';stage.setAttribute('role','status');
  stage.setAttribute('aria-label','登入成功，正在開啟篇目');
  stage.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:9900;pointer-events:auto';
  return new Promise(resolve=>{
    const start=performance.now();
    let frame=0, covered=false, done=false, reveal=0;
    function handoff() { if(!covered){covered=true;resolve();} }
    function finish() {
      if(done)return;
      done=true;cancelAnimationFrame(frame);clearTimeout(stop);clearTimeout(release);
      motion.removeEventListener('change',finish);document.removeEventListener('visibilitychange',finish);
      stage.remove();off();handoff();
    }
    const off=onInvalid(finish), release=setTimeout(handoff,settle+220), stop=setTimeout(finish,3600);
    function tick(now) {
      if(done) return;
      try {
        const t=now-start;
        if(t>=settle) handoff();
        if(!reveal && t>=revealAt && (root.querySelector('.library,.workspace,.loading-page button')||t>2350)) {
          reveal=now;
          fanOut();
        }
        const q=reveal?unit((now-reveal)/570):0;
        if(q===1) return finish();
        ctx.globalCompositeOperation='source-over';
        nightScene(ctx,art,w,h,t,crane,type);
        if(t<duration || reveal) {
          ink.clearRect(0,0,w,h);
          const p=reveal?q:unit(t/duration);
          spread(ink,art.blot,w,h,reveal?w*.43:x,reveal?h*.45:y,p,!!reveal);
          ctx.globalCompositeOperation=reveal?'destination-out':'destination-in';
          ctx.drawImage(mask,0,0,w,h);
        }
        frame=requestAnimationFrame(tick);
      } catch {finish();}
    }
    motion.addEventListener('change',finish);
    document.addEventListener('visibilitychange',finish);
    document.body.append(stage);
    frame=requestAnimationFrame(tick);
  });
}
