// Optional images (slots, logos, portraits): hide the <img> until its file exists so the fallback shows
const showSlots=/[?&]placeholders/.test(location.search);
document.querySelectorAll('.img-slot img,img.opt').forEach(img=>{
  const miss=()=>{img.classList.add('missing');const slot=img.closest('.img-slot');if(slot&&!showSlots)slot.classList.add('slot-hidden')};
  const ok=()=>img.classList.add('ok');
  if(img.complete)img.naturalWidth?ok():miss();else{img.addEventListener('error',miss);img.addEventListener('load',ok)}
});
const MARK=document.getElementById('mark').innerHTML;
document.querySelectorAll('[data-mark]').forEach(e=>e.outerHTML=MARK);
const DOC=document.getElementById('doc').innerHTML;
document.querySelectorAll('[data-doc]').forEach(e=>e.insertAdjacentHTML('afterbegin',DOC));

// Verification demo: selecting a figure swaps the source panel
const SOURCES=[
  {name:'Audited FS · FY26.pdf',page:'p.14',line:'Revenue from operations ........ 482.6'},
  {name:'Mgmt accounts · Q2.xlsx',page:'Tab 3',line:'EBITDA / Revenue ............... 18.4%'},
  {name:'BRSR · FY26.pdf',page:'Sec. C',line:'Total Scope 1 + 2 (tCO₂e) ...... 3,920'}
];
const figs=document.querySelectorAll('.fig');
function show(i){
  figs.forEach(f=>f.classList.toggle('on',f.dataset.k==i));
  const s=SOURCES[i];
  document.getElementById('srcname').textContent=s.name;
  document.getElementById('srcpage').textContent=s.page;
  document.getElementById('srcline').textContent=s.line;
}
// Auto-cycle the figures until the viewer takes over
let cyc=0,cycTimer=null;
const stopCycle=()=>{clearInterval(cycTimer);cycTimer=null};
figs.forEach(f=>{
  f.addEventListener('click',()=>{stopCycle();show(f.dataset.k)});
  f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stopCycle();show(f.dataset.k)}});
});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

// Header: shadow on scroll, mobile drawer, sticky mobile CTA
const header=document.querySelector('header'),menuBtn=document.getElementById('menuBtn'),mcta=document.getElementById('mcta');
const hero=document.querySelector('.hero'),demo=document.getElementById('demo');
addEventListener('scroll',()=>{
  header.classList.toggle('scrolled',scrollY>40);
  const pastHero=hero.getBoundingClientRect().bottom<0,atDemo=demo.getBoundingClientRect().top<innerHeight;
  mcta.classList.toggle('show',pastHero&&!atDemo);
},{passive:true});
dispatchEvent(new Event('scroll'));
const menuLabel=document.getElementById('menuLabel');
function setMenu(open){
  header.classList.toggle('open',open);
  menuBtn.setAttribute('aria-expanded',open);
  menuLabel.textContent=open?'Close':'Menu';
  document.body.style.overflow=open?'hidden':'';
}
menuBtn.addEventListener('click',()=>setMenu(!header.classList.contains('open')));
document.querySelectorAll('#drawer a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

// Active nav link
const navLinks=[...document.querySelectorAll('.links a')];
const navObs=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id));
}),{rootMargin:'-45% 0px -50% 0px'});
navLinks.forEach(a=>{const t=document.querySelector(a.getAttribute('href'));t&&navObs.observe(t)});

// Reveal on scroll
document.querySelectorAll('.person,.partner,.head,.card,.step,.callout,.cap,.join,.letter,.tenets,.sec .item,.founder,.board,.paper,.screen,.cta h2,.cta p').forEach(el=>el.classList.add('reveal'));
const revObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');revObs.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.reveal').forEach((el,i)=>{el.style.transitionDelay=(el.matches('.card,.step,.callout,.cap,.sec .item,.person,.partner')?(i%4)*80:0)+'ms';revObs.observe(el)});

// Steps progress line, and verification auto-cycle starting when in view
const steps=document.querySelector('.steps');
new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();
  steps.querySelectorAll('.step').forEach((s,i)=>setTimeout(()=>{s.classList.add('on');steps.style.setProperty('--prog',((i+1)*25)+'%')},reduce?0:i*350));
},{threshold:.4}).observe(steps);
new IntersectionObserver(([e])=>{
  if(e.isIntersecting&&!cycTimer&&!reduce&&cyc>=0)cycTimer=setInterval(()=>{cyc=(cyc+1)%3;show(cyc)},2600);
  else if(!e.isIntersecting)stopCycle();
},{threshold:.3}).observe(document.querySelector('.screen'));
figs.forEach(f=>f.addEventListener('click',()=>{cyc=-1}));

// Hero background: real video if present, otherwise slow silk-like light folds as a stand-in
const media=document.getElementById('heroMedia'),video=document.getElementById('heroVideo'),canvas=document.getElementById('heroCanvas');
const vidToggle=document.getElementById('vidToggle'),vidLabel=document.getElementById('vidLabel'),vidIcon=document.getElementById('vidIcon');
let playing=!reduce;
// Poster shows instantly; the canvas only takes over if the video can't load
let useVideo=true;
video.querySelector('source').addEventListener('error',()=>{useVideo=false;media.classList.add('no-video');size();if(playing)frame()});
if(playing)video.play().catch(()=>{});
const ctx=canvas.getContext('2d');let W,H,t=0;
// Each fold is a wide soft ribbon of light drifting on slow sine waves
const FOLDS=[
  {c:'95,128,166',a:.32,amp:.16,f:.9,sp:.0016,y:.30,w:.34},
  {c:'201,175,126',a:.22,amp:.12,f:1.3,sp:.0011,y:.58,w:.22},
  {c:'139,164,195',a:.20,amp:.20,f:.7,sp:.0009,y:.78,w:.40},
  {c:'61,97,137',a:.38,amp:.10,f:1.6,sp:.0014,y:.12,w:.30}
];
function size(){
  const dpr=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=canvas.clientHeight;
  canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
}
function frame(){
  ctx.fillStyle='#0C1B2D';ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';ctx.filter='blur(40px)';
  for(const s of FOLDS){
    const path=off=>{ctx.beginPath();for(let x=-80;x<=W+80;x+=24){
      const p=x/W,y=H*(s.y+off+s.amp*Math.sin(p*Math.PI*s.f*2+t*s.sp*60)+.05*Math.sin(p*9+t*s.sp*90));
      x<-70?ctx.moveTo(x,y):ctx.lineTo(x,y)}};
    const g=ctx.createLinearGradient(0,0,W,0);
    g.addColorStop(0,`rgba(${s.c},0)`);g.addColorStop(.5,`rgba(${s.c},${s.a})`);g.addColorStop(1,`rgba(${s.c},${s.a*.4})`);
    ctx.strokeStyle=g;ctx.lineWidth=H*s.w;path(0);ctx.stroke();
  }
  ctx.filter='none';ctx.globalCompositeOperation='source-over';
  if(playing&&!useVideo){t+=1;requestAnimationFrame(frame)}
}
addEventListener('resize',()=>{if(!useVideo){size();frame()}});
function setPlaying(p){
  playing=p;vidToggle.setAttribute('aria-pressed',!p);vidLabel.textContent=p?'Pause motion':'Play motion';
  vidIcon.innerHTML=p?'<rect x="1" y="1" width="3" height="8"/><rect x="6" y="1" width="3" height="8"/>':'<path d="M2 1l7 4-7 4z"/>';
  media.classList.toggle('paused',!p);
  if(useVideo)p?video.play().catch(()=>{}):video.pause();else if(p)frame();
}
setPlaying(playing);
vidToggle.addEventListener('click',()=>setPlaying(!playing));
