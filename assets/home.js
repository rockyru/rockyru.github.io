// Homepage motion: the products open as one frame, move in on nostd, then pull back until all of them are in view.
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,seg=(v,a,b)=>clamp((v-a)/(b-a)),io=t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2,out=t=>1-(1-t)**3;

$('#yr').textContent=new Date().getFullYear();

// Rate calculator, same sum as the one on dxlab.cloud
const hrs=$('#hrs'),calc=()=>{$('#ho').textContent=hrs.value;$('#rate').textContent='$'+Math.round(72000/48/hrs.value);hrs.style.setProperty('--f',(hrs.value-10)/35*100+'%')};hrs.addEventListener('input',calc);calc();

const head=$('.bar');

const root=document.documentElement;
if(!root.classList.contains('live')||!window.gsap||!window.ScrollTrigger)root.classList.remove('live');
else{
  gsap.registerPlugin(ScrollTrigger);
  const run=$('.run'),stage=$('.stage'),hero=$('.hero'),panel=$('.panel'),st=$$('.st'),tiles=$$('.tile'),dots=$$('.dot'),calcB=$('.calc'),ph=$('.ph');
  // Steps: 0 all together, 1 to N one product each, END all together again. Adding a product needs a TINT, a DOT row and an open[] spot.
  const TINT=['#dce8ff','#e1f3ea','#ffe9e1','#dce8ff','#ece8fb','#fff1cc','#eef2f8'],N=tiles.length,END=N+1,MOVE=1.15,HOLD=.8,LEN=END*MOVE+N*HOLD+.45,at=k=>k*(MOVE+HOLD);
  const DOT=[[[.03,.88,.15],[.95,.72,.13],[.84,1.08,.12]],[[-.03,1.08,.14],[1.02,.14,.11],[.6,1.16,.13]],[[-.06,1.08,.14],[1.03,.2,.13],[.66,1.14,.11]],[[-.04,1.09,.16],[1.01,.12,.12],[.72,1.17,.14]],[[-.06,1.07,.14],[1.03,.16,.13],[.58,1.16,.12]],[[-.05,1.1,.15],[1.04,.18,.14],[.64,1.15,.12]],[[-.04,1.03,.16],[1.02,.12,.12],[.68,1.17,.13]]];
  let W,H,S=[],TW,pan0,pan1,p=0,small;
  const measure=()=>{W=stage.clientWidth;H=stage.clientHeight;small=W<861;const nav=small?64:72,top=nav+hero.offsetHeight;
    pan0=small?[top,12,-60,12,28]:[top,Math.max(40,(W-1320)/2),-60,Math.max(40,(W-1320)/2),36];pan1=small?[nav,8,8,8,26]:[nav+4,14,14,14,32];
    const G=parseFloat(getComputedStyle(head).paddingLeft),box=(x,y,w,o=1)=>({x,y,w,o});
    TW=small?W-40:Math.min(W*.54,(H-nav-150)*1.6);
    // On phones the picture starts below the longest text, and shrinks if the screen is short
    const under=Math.max(...st.slice(0,N).map(s=>s.offsetTop+s.offsetHeight))+18,my=Math.max(under,H-Math.min(TW/1.6+185,H*.54)),mw=Math.min(TW,(H-72-my)*1.6);
    const main=small?box(28,my,mw):box(W-G-TW+8,nav+(H-nav-TW/1.6)/2-6,TW);
    const tw=small?52:Math.max(84,W*.068),ty=H-(small?26:48)-tw/1.6,thumb=i=>box((small?28:G+4)+i*(tw+(small?8:12)),ty,tw);
    // The last view: two across the top, the rest in a row below
    const gap=small?10:22,full=small?W-56:Math.min(W*.55,(H-nav-170)*1.6/(1/2+1/(N-2))),g1=(full-gap)/2,g2=(full-gap*(N-3))/(N-2),gx=small?28:W-G-full,gy=small?Math.max(H*.44,st[N].offsetTop+st[N].offsetHeight+18):nav+(H-nav-(g1+g2)/1.6-gap)/2;
    const grid=i=>i<2?box(gx+i*(g1+gap),gy,g1):box(gx+(i-2)*(g2+gap),gy+g1/1.6+gap,g2);
    const cw=small?W*.62:Math.min(W*.36,500),cy=top+(small?26:44),c=W/2;
    const open=small?[box(c-cw*.76,cy+cw*.42,cw),box(c+cw*.2,cy+cw*1.02,cw),box(c-cw*.26,cy,cw),box(c-cw*.84,cy+cw*1.14,cw),box(c-cw*.22,cy+cw*.76,cw)]:[box(c-cw*1.27,cy+38,cw*1.02),box(c+cw*.42,cy+cw*.74,cw),box(c-cw*.62,cy,cw*1.24),box(c-cw*1.42,cy+cw*.74,cw),box(c+cw*.27,cy+38,cw*1.02)];
    S=tiles.map((_,i)=>Array.from({length:END+1},(_,k)=>k===0?open[i]:k===END?grid(i):k===i+1?main:k>i+1?thumb(i):box(main.x-main.w*.12,H+60,main.w*1.24,0)));
    tiles.forEach(t=>t.style.width=TW+'px')};
  let shown=-1;
  const draw=()=>{const k=Math.min(N,Math.floor(p/(MOVE+HOLD))),l=p-at(k),t=clamp(l/MOVE),e=io(t),n=k+1,settled=t>=1?n:t<=0?k:-1;
    const q=k===0?io(seg(t,0,.7)):1,I=pan0.map((v,i)=>mix(v,pan1[i],q));
    panel.style.clipPath=`inset(${I[0]}px ${I[1]}px ${I[2]}px ${I[3]}px round ${I[4]}px)`;panel.style.backgroundColor=gsap.utils.interpolate(TINT[k],TINT[n],e);
    hero.style.transform=`translate3d(0,${-q*H*.5}px,0)`;hero.style.opacity=k===0?1-seg(t,.08,.36):0;hero.style.visibility=k===0&&t<.4?'visible':'hidden';
    const M=Math.max(W,small?H*.7:0);dots.forEach((d,i)=>{const a=DOT[k][i],b=DOT[n][i];d.style.transform=`translate3d(${mix(a[0],b[0],e)*W}px,${(mix(a[1],b[1],e)-(small&&i===1?.17*(k?1:e):0))*H}px,0) scale(${mix(a[2],b[2],e)*M/50})`});
    tiles.forEach((el,i)=>{const a=S[i][k],b=S[i][n];let f=e,o=1;
      if(b.o&&!a.o)f=out(seg(t,.06,.94));else if(a.o&&!b.o)f=io(seg(t,0,.72));else if(k&&i+1===k)f=io(seg(t,0,.7));else if(!a.o&&!b.o)o=0;
      const w=mix(a.w,b.w,f);el.style.transform=`translate3d(${mix(a.x,b.x,f)}px,${mix(a.y,b.y,f)}px,0) scale(${w/TW})`;el.style.opacity=o;el.style.visibility=o>0?'visible':'hidden';
      el.style.zIndex=k===0?[t>.12?6:3,1,5,2,4][i]:i+1===k?6:i+1===n&&k<N?5:3});
    // The calculator and phone belong to their product's own moment
    const near=i=>i===k?1-seg(t,0,.2):i===n?seg(t,.72,.95):0,pop=(el,v)=>{el.style.opacity=v;el.style.visibility=v>0?'visible':'hidden';el.style.transform=`translateY(${(1-v)*34}px)`};
    pop(calcB,near(2));pop(ph,k===0?Math.max(0,1-seg(t,0,.3)):near(3));
    st.forEach((s,i)=>{const j=i+1,inn=j===n?1:0,v=j===n?1:j===k?1-seg(t,0,.22):0;s.style.visibility=v>0&&(j!==n||t>(k&&k<N?.42:.6))?'visible':'hidden';s.style.zIndex=7;
      [...s.children].forEach((c,m)=>{const g=inn?out(seg(t,(k&&k<N?.44:.62)+m*.05,(k&&k<N?.74:.84)+m*.05)):v;c.style.opacity=g;c.style.transform=`translate3d(0,${inn?(1-g)*46:-(1-g)*26}px,0)`})});
    if(settled!==shown){shown=settled;tiles.forEach((el,i)=>el.firstElementChild.tabIndex=settled===END||settled>i+1||settled===0?0:-1)}
  };
  measure();ScrollTrigger.config({ignoreMobileResize:true});
  const set=s=>{p=s.progress*LEN;draw()};
  ScrollTrigger.create({trigger:run,start:'top top',end:'bottom bottom',onUpdate:set,onRefresh:set});
  const again=()=>{measure();draw()};new ResizeObserver(again).observe(stage);document.fonts.ready.then(()=>{again();ScrollTrigger.refresh()});
  const lenis=window.Lenis?new Lenis({lerp:.1}):null;if(lenis){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
  // Layout position, ignoring any reveal animation still in progress
  const topOf=el=>{let y=0;for(;el;el=el.offsetParent)y+=el.offsetTop;return y};
  const to=y=>lenis?lenis.scrollTo(y,{duration:1.5}):scrollTo({top:y,behavior:'smooth'}),go=k=>to(k?(at(k-1)+MOVE+HOLD*.3)/LEN*(run.offsetHeight-H):0);
  tiles.forEach((el,i)=>{const b=el.firstElementChild;b.disabled=false;b.setAttribute('aria-label','Go to '+b.dataset.name);b.addEventListener('click',()=>go(i+1))});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]:not([href="#ask"])');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();const id=a.hash.slice(1);history.replaceState(null,'',id==='top'?location.pathname:a.hash);id==='top'?go(0):id==='products'?go(1):to(topOf($('#'+id))-(id==='talk'?head.offsetHeight:64));
    const el=id!=='top'&&document.getElementById(id);if(el){if(el.tabIndex<0)el.tabIndex=-1;el.focus({preventScroll:true})}});

  root.classList.add('ready');
  // Arriving from another page at /#work, /#talk and so on. /#ask opens the chat, in rubot.js
  const jump=()=>{const id=location.hash.slice(1),el=id&&document.getElementById(id);if(!el||id==='top'||id==='ask')return;ScrollTrigger.refresh();const y=id==='products'?(at(0)+MOVE+HOLD*.3)/LEN*(run.offsetHeight-H):topOf(el)-(id==='talk'?head.offsetHeight:64);lenis?lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)};
  addEventListener('load',jump);addEventListener('hashchange',jump);

  // First view: the headline settles, then the products rise into the panel
  gsap.from('.hero>*',{y:14,duration:.9,stagger:.06,ease:'power3.out'});
  gsap.from('.tile>*',{y:120,duration:1.2,stagger:.07,delay:.1,ease:'power3.out',clearProps:'transform',onComplete:draw});
  $$('.hd,.big,.cards a,.nums div,.exp li,.end .in>*').forEach(c=>{c.style.transition='none';gsap.from(c,{y:44,duration:.9,ease:'power3.out',onComplete:()=>{c.style.transition=c.style.transform=''},scrollTrigger:{trigger:c,start:'top 96%'}})});
  gsap.from('.shot',{y:90,ease:'none',scrollTrigger:{trigger:'.big',start:'top bottom',end:'center center',scrub:.5}});
  // The opening circles come back in as the closing panel arrives
  gsap.from('.end>i',{y:i=>[260,-200,320][i],x:i=>[-160,180,60][i],ease:'none',scrollTrigger:{trigger:'.end',start:'top bottom',end:'top 15%',scrub:.6}});
  const wink=()=>{gsap.to('.ru g',{scaleY:.1,duration:.08,yoyo:true,repeat:1});gsap.delayedCall(gsap.utils.random(3,6),wink)};gsap.delayedCall(3,wink);
}
}
