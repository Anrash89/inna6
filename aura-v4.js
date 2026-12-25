(() => {
  const less=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=!less.matches&&'IntersectionObserver' in window;
  const cards=[...document.querySelectorAll('.event')];
  const groups=[...document.querySelectorAll('.month-group')];
  const buttons=[...document.querySelectorAll('.months button')];
  const search=document.querySelector('#city-search');
  const empty=document.querySelector('#empty');
  const count=document.querySelector('.result-count');
  const nav=document.querySelector('#nav');
  const menu=document.querySelector('.menu-toggle');
  const header=document.querySelector('#header');
  const navLinks=[...nav.querySelectorAll('a')];
  const progress=document.querySelector('.scroll-progress');
  let chosen='all',observer;
  const normalize=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  document.querySelectorAll('.title-line').forEach(line=>[...line.children].forEach((letter,i)=>letter.style.setProperty('--i',i)));
  if(motion){
    observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target)}});
    },{rootMargin:'0px 0px -14px 0px',threshold:.04});
    document.querySelectorAll('.reveal,.image-reveal,.event').forEach((el,i)=>{
      el.style.setProperty('--delay',(i%3)*66+'ms');
      el.style.setProperty('--offset',i%2===0?'-25px':'25px');
      observer.observe(el);
    });
    document.documentElement.classList.add('motion');
  }
  function concertWord(n){return n%100>=11&&n%100<=14?'концертов':n%10===1?'концерт':n%10>=2&&n%10<=4?'концерта':'концертов'}
  function filter(){
    let total=0;
    const q=normalize(search.value);
    for(const card of cards){
      const match=(chosen==='all'||card.dataset.month===chosen)&&normalize(card.dataset.city).includes(q);
      card.hidden=!match;
      if(match){total++;card.classList.add('shown');observer?.unobserve(card)}
    }
    groups.forEach(g=>{g.hidden=!g.querySelector('.event:not([hidden])')});
    count.textContent=total+' '+concertWord(total);empty.hidden=total!==0;
  }
  buttons.forEach(b=>b.addEventListener('click',()=>{
    chosen=b.dataset.month;buttons.forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});filter();
  }));
  search.addEventListener('input',filter);
  const localToday=new Date();localToday.setHours(0,0,0,0);
  const next=cards.find(c=>new Date(c.dataset.date+'T00:00:00')>=localToday);
  const show=document.querySelector('#next-show');
  if(next){
    const date=new Date(next.dataset.date+'T00:00:00');
    show.href=next.querySelector('a').href;
    show.querySelector('.next-day').textContent=String(date.getDate()).padStart(2,'0');
    show.querySelector('.next-month').textContent=date.toLocaleDateString('ru-RU',{month:'long',day:'numeric'}).replace(/^\d+\s*/,'')+' '+date.getFullYear();
    show.querySelector('.next-city').textContent=next.dataset.city;show.querySelector('.next-venue').textContent=next.dataset.venue;
  }else{
    show.href='#tour';show.removeAttribute('target');
    show.querySelector('.next-day').textContent='2027';show.querySelector('.next-month').textContent='Концертный тур';
    show.querySelector('.next-label').textContent='Все даты';show.querySelector('.next-city').textContent='Афиша';show.querySelector('.next-venue').textContent='Смотреть концерты';
  }
  function setMenu(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')}
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  navLinks.forEach(link=>link.addEventListener('click',()=>setMenu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
  document.addEventListener('focusin',e=>{const el=e.target.closest('.reveal,.image-reveal,.event');if(el){el.classList.add('shown');observer?.unobserve(el)}});
  let pending=false;
  function paint(){
    pending=false;const max=document.documentElement.scrollHeight-innerHeight;
    progress.style.transform='scaleX('+Math.min(1,Math.max(0,max>0?scrollY/max:0))+')';
    header.classList.toggle('scrolled',scrollY>45);
    const current=[...document.querySelectorAll('main>section')].filter(s=>s.getBoundingClientRect().top<=header.offsetHeight+110).at(-1);
    navLinks.forEach(link=>{const active=link.hash==='#'+current?.id;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
  }
  function queue(){if(!pending){pending=true;requestAnimationFrame(paint)}}
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});paint();
  if(!motion)return;
  // Warm dust and small photographic flashes. All particles have independent timing.
  // The hero canvas is masked away from the face. No high-frequency strobe.
  const fields=[...document.querySelectorAll('canvas[data-sparks]')].map(canvas=>{
    const ctx=canvas.getContext('2d');if(!ctx)return null;
    const hero=canvas.dataset.sparks==='hero';
    const f={canvas,ctx,hero,w:0,h:0,active:false,dust:[],glints:[]};
    for(let i=0;i<(hero?118:65);i++){
      f.dust.push({
        x:hero?.01+Math.random()*.61:(i%2?.83+Math.random()*.17:Math.random()*.16),
        y:Math.random(),r:.45+Math.random()*1.75,phase:Math.random()*6.283,speed:.42+Math.random()*.85,drift:9+Math.random()*25,pace:.004+Math.random()*.009
      });
    }
    for(let i=0;i<(hero?14:10);i++){
      f.glints.push({x:hero?.02+Math.random()*.55:(i%2?.95:.05),y:.045+Math.random()*.91,r:15+Math.random()*29,phase:Math.random()*6.283,speed:.8+Math.random()*.65});
    }
    function resize(){const dpr=Math.min(devicePixelRatio||1,2);f.w=canvas.clientWidth;f.h=canvas.clientHeight;canvas.width=Math.max(1,Math.round(f.w*dpr));canvas.height=Math.max(1,Math.round(f.h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0)}
    resize();if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else addEventListener('resize',resize,{passive:true});
    return f;
  }).filter(Boolean);
  let frame=0;
  const io=new IntersectionObserver(entries=>{entries.forEach(e=>{const f=fields.find(x=>x.canvas===e.target);if(f)f.active=e.isIntersecting});schedule()});
  fields.forEach(f=>io.observe(f.canvas));
  function schedule(){if(!frame&&!document.hidden&&!less.matches&&fields.some(f=>f.active))frame=requestAnimationFrame(draw)}
  function draw(ms){
    frame=0;const t=ms/1000;
    for(const {ctx,w,h,active,dust,glints} of fields){
      if(!active||!w||!h)continue;ctx.clearRect(0,0,w,h);
      for(const p of dust){
        const x=p.x*w+Math.sin(t*.28+p.phase)*p.drift;
        const y=((p.y-t*p.pace%1+1)%1)*h+Math.cos(t*.32+p.phase)*p.drift*.32;
        const a=.1+.52*Math.pow((1+Math.sin(t*p.speed+p.phase))/2,2);
        ctx.beginPath();ctx.fillStyle='rgba(255,222,155,'+a+')';ctx.arc(x,y,p.r,0,6.283);ctx.fill();
        if(p.r>1.55){ctx.beginPath();ctx.fillStyle='rgba(255,217,139,'+(a*.13)+')';ctx.arc(x,y,p.r*2.7,0,6.283);ctx.fill()}
      }
      for(const p of glints){
        const pulse=Math.pow((1+Math.sin(t*p.speed+p.phase))/2,15);
        if(pulse<.018)continue;
        const x=p.x*w,y=p.y*h;
        const g=ctx.createRadialGradient(x,y,0,x,y,p.r);
        g.addColorStop(0,'rgba(255,247,218,'+(.87*pulse)+')');
        g.addColorStop(.12,'rgba(255,229,169,'+(.55*pulse)+')');
        g.addColorStop(.35,'rgba(255,211,129,'+(.19*pulse)+')');
        g.addColorStop(1,'rgba(255,210,120,0)');
        ctx.fillStyle=g;ctx.fillRect(x-p.r,y-p.r,p.r*2,p.r*2);
        const ray=ctx.createLinearGradient(x-p.r*1.3,y,x+p.r*1.3,y);
        ray.addColorStop(0,'rgba(255,228,167,0)');ray.addColorStop(.5,'rgba(255,243,210,'+(.5*pulse)+')');ray.addColorStop(1,'rgba(255,228,167,0)');
        ctx.fillStyle=ray;ctx.fillRect(x-p.r*1.3,y-.65,p.r*2.6,1.3);
      }
    }
    schedule();
  }
  document.addEventListener('visibilitychange',schedule);less.addEventListener('change',schedule);schedule();
})();

(()=>{
 const canvas=document.querySelector('#wave'),ctx=canvas.getContext('2d'),hero=canvas.parentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let w,h,small,frame=0,last=0,px=0,py=0,mx=0,my=0,active=true;
 function resize(){w=hero.clientWidth;h=hero.clientHeight;small=w<=800;const ratio=Math.min(devicePixelRatio,1.65);canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);draw(0)}
 function draw(ms){
 const t=reduced.matches?0:ms*.00058,scroll=reduced.matches?0:Math.min(1,scrollY/h);
 px+=(mx-px)*.07;py+=(my-py)*.07;
 ctx.clearRect(0,0,w,h);
 const N=small?85:150,M=small?24:35;
 const grad=ctx.createLinearGradient(0,0,w,0);
 ['#fff1c0','#b8863c','#ffeac1','#bc955f','#ffecae','#dba656','#fff6db'].forEach((c,i)=>grad.addColorStop(i/6,c));
 let points=[];
 for(let j=0;j<=N;j++){
  const u=j/N,angle=u*7.7+t*.62+scroll*4+px*.8;
  const x=(u*1.14-.07)*w;
  const y=h*(small?.435+.105*Math.sin(u*4.6-.4+t*.38)*.17-.135*Math.pow(u,4):.756+.048*Math.sin(u*9+t*.48)-.32*Math.pow(u,6)) +h*(.026*Math.sin(t+u*5)+py*.018-scroll*(small?.038:.09));
  const a=(small?23:58)*(1+.4*Math.sin(u*11+t))*(1+.18*Math.cos(angle));
  points.push([x,y,a*Math.cos(angle),a*Math.sin(angle)]);
 }
 for(let k=0;k<M;k++){
  const v=2*k/(M-1)-1;
  ctx.beginPath();
  for(let j=0;j<=N;j++){let [x,y,a,b]=points[j];let z=v*b;const f=750/(750-z);ctx.lineTo(w*.5+(x-w*.5)*f,h*.5+(y+v*a-h*.5)*f)}
  ctx.strokeStyle=grad;ctx.globalAlpha=k===0||k===M-1?.89:.14+.33*Math.pow(Math.sin(v*4+t),4);ctx.lineWidth=k===0||k===M-1?1.15:.72;ctx.stroke()
 }
 ctx.globalAlpha=1;
 for(let n=0;n<6;n++){const j=Math.floor(((t*.115+n*.178)%1)*N);let [x,y,a,b]=points[j],v=Math.sin(n*8),f=750/(750-v*b);x=w*.5+(x-w*.5)*f;y=h*.5+(y+v*a-h*.5)*f;
 const g=ctx.createRadialGradient(x,y,0,x,y,15);g.addColorStop(0,'#fffde5');g.addColorStop(.14,'#ffecaaac');g.addColorStop(1,'#e9b05d00');ctx.fillStyle=g;ctx.fillRect(x-15,y-15,30,30)}
 }
 function tick(ms){frame=0;if(!active||document.hidden||reduced.matches)return;if(ms-last>31){draw(ms);last=ms}start()}
 function start(){if(!frame&&active&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick)}
 hero.addEventListener('pointermove',e=>{mx=e.clientX/w-.5;my=e.clientY/h-.5});
 new ResizeObserver(resize).observe(hero);new IntersectionObserver(([e])=>{active=e.isIntersecting;start()}).observe(hero);
 document.addEventListener('visibilitychange',start);reduced.addEventListener('change',()=>{draw(0);start()});resize();start()
})();
