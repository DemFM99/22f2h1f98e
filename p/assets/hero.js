/* S-home-01 — первый экран главной, 3 компоновки (записи 34–35). Контент один: заголовок со сменой отраслей,
   три роли, две кнопки. Фото — реальные объекты из базы проектов (whisen.com.ua), подпись и мощность — из той же базы.
   inline — фото внутри строки заголовка; mosaic — бегущие колонки объектов; brand — фирменная плоскость + фото;
   reveal — фото раскрывается на весь экран при прокрутке. Переключение — панель Tweaks. */
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const A='https://whisen.com.ua/content/announces/';
  /* отрасль в заголовке ↔ объект на фото */
  const OBJ=[
    ['бізнес-центрів','Бізнес-центр «Merx»','Київ · 1450 кВт',A+'lg_whisen_merx_s23_t101_i644_s2_t72_i139.jpg'],
    ['торговельних центрів','ТРЦ Fabrika','Херсон · 9700 кВт',A+'lg-whisen-fabrika_s2_t72_i138.jpg'],
    ['готелів','Готель «Ramada Encore»','Київ · 1484 кВт',A+'lg-whisen-ramada_s1_t13_i10_s2_t72_i137.jpg'],
    ['медицини','Медичний центр Добробут','Київ · 1068 кВт',A+'dobrobut-1_s37_t169_i903.jpg'],
    ['ресторанів','Ресторан Пузата Хата','Київ · 2019',A+'lg_whisen_puzata-hata_s56_t267_i711.jpg']];
  const hero=$('.hero'); if(!hero)return;
  const words=`<span class="rot" data-rot>${OBJ.map((o,i)=>`<span${i?'':' class="on"'}>${o[0]}</span>`).join('')}</span>`;
  const slides=(cls='')=>OBJ.map((o,i)=>`<div class="sl${i?'':' on'} ${cls}"><img src="${o[3]}" alt="${o[1]}"${i>1?' loading="lazy"':''}></div>`).join('');
  const cap=`<div class="obj" aria-live="polite"><span>Об'єкт</span><b>${OBJ[0][1]}</b><em>${OBJ[0][2]}</em></div>`;
  const roles=n=>`<ol class="roles${n?' num':''}" aria-label="Що ми робимо"><li><b>Імпортуємо</b><span>LG в Україну</span></li><li><b>Встановлюємо</b><span>системи для бізнесу</span></li><li><b>Постачаємо</b><span>у роздріб</span></li></ol>`;
  const ctas=`<div class="ctas"><a class="btn accent arrow" href="catalog-category.html">Перейти до каталогу</a><a class="btn ghost arrow" href="projects.html">Наші проекти</a></div>`;
  const draft=`<span class="draft-tag hd">черновик · заголовок — запись 19; «встановлюємо» — со слов PM, подтвердить у клиента (запись 33)</span>`;
  const T={
    inline:()=>`<div class="wrap">
        <div class="top">${cap}</div>
        <h1 class="h-xxl">Клімат LG для<br><span class="l2"><span class="pill">${slides()}</span>${words}</span></h1>
        <div class="bottom">${roles(1)}${ctas}</div>${draft}</div>`,
    brand:()=>`<div class="panes">
        <div class="pane-b">${slides()}${cap}</div>
        <div class="pane-a"><h1 class="h-xxl">Клімат LG для<br>${words}</h1><div>${roles(1)}${ctas}${draft}</div></div></div>`,
    reveal:()=>`<div class="stick"><div class="wrap">
        <h1 class="h-xxl">Клімат LG для<br>${words}</h1>${roles(0)}${ctas}${draft}</div>
        <div class="rcard">${slides()}${cap}</div></div>`
  };
  let timer=null, i=0, tweens=[];
  function render(v){
    if(!T[v])v='inline';
    tweens.forEach(t=>{t.scrollTrigger&&t.scrollTrigger.kill();t.kill()});tweens=[];
    hero.className='hero hv-'+v+(v==='brand'?'':''); hero.setAttribute('data-hv',v);
    hero.innerHTML=T[v](); i=0;
    if(window.WH_rollButtons)WH_rollButtons(hero);
    clearInterval(timer);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(window.WIRE&&WIRE.motion===false)) timer=setInterval(next,2800);
    if(window.gsap)intro(v);
  }
  function next(){
    const w=$$('[data-rot]>span',hero); if(!w.length)return;
    const p=w[i]; p.classList.remove('on'); p.classList.add('out'); setTimeout(()=>p.classList.remove('out'),900);
    i=(i+1)%w.length; w[i].classList.add('on');
    $$('.sl',hero).forEach((s,k)=>s.classList.toggle('on',k===i));
    const o=$('.obj',hero); if(o){o.classList.add('swap');setTimeout(()=>{$('b',o).textContent=OBJ[i][1];$('em',o).textContent=OBJ[i][2];o.classList.remove('swap')},350)}
  }
  function intro(v){
    const E='expo.out';
    tweens.push(gsap.from($$('h1',hero),{y:70,opacity:0,duration:1.5,ease:E,delay:.35}));
    tweens.push(gsap.from($$('.roles li,.ctas .btn',hero),{y:24,opacity:0,duration:1.1,ease:E,stagger:.07,delay:.7}));
    if(v==='inline'){tweens.push(gsap.from($('.pill',hero),{width:0,marginRight:0,duration:1.4,ease:E,delay:.9}))}
    if(v==='brand'){tweens.push(gsap.from($('.pane-a',hero),{scaleY:0,transformOrigin:'bottom',duration:1.2,ease:'expo.inOut'}));tweens.push(gsap.from($('.pane-b',hero),{clipPath:'inset(0 100% 0 0 round 20px)',duration:1.4,ease:'expo.inOut',delay:.15}))}
    if(v==='reveal'&&window.ScrollTrigger){
      const c=$('.rcard',hero), mob=innerWidth<700;
      tweens.push(gsap.fromTo(c,{width:mob?'78%':'36%',height:mob?'30%':'34%',bottom:mob?'3%':'4%',borderRadius:18},{width:'100%',height:'100%',bottom:'0%',borderRadius:20,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom bottom',scrub:true}}));
      tweens.push(gsap.to($('.stick .wrap',hero),{yPercent:-40,opacity:0,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'45% top',scrub:true}}));
      tweens.push(gsap.to($('.rcard .obj',hero),{opacity:1,ease:'none',scrollTrigger:{trigger:hero,start:'60% bottom',end:'bottom bottom',scrub:true}}));
    }
    if(window.ScrollTrigger)ScrollTrigger.refresh();
  }
  window.WH_hero=render;
  document.addEventListener('wh:tweak',e=>{if(e.detail.k==='hv')render(e.detail.v)});
  document.addEventListener('wh:motion',()=>render(hero.getAttribute('data-hv')));
  render(hero.getAttribute('data-hv'));
})();
