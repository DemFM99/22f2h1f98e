/* каталог на реальной базе — меню, поиск и подвал строятся из assets/data/catalog.json.
   Общие элементы: шапка X-01, мегаменю C-lg-02, поиск T-05, мобильное меню X-02, подвал X-03, твики,
   и движение: плавная прокрутка (Lenis), раскрытие заголовков по строкам (GSAP SplitText), заливка текста
   по прокрутке, раскрытие и параллакс фото, счётчики, ступенчатое появление списков, микро-анимации.
   Без библиотек (CDN недоступен) или при prefers-reduced-motion всё просто видно. */
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const page=document.body.dataset.page||'';
  const W=window.WIRE||{style:true,photos:true,motion:true};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||W.motion===false;  /* WIRE.motion=false → без анимаций (wire-config.js) */
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(!reduce) document.documentElement.classList.add('motion');
  const I={
    search:'<svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    menu:'<svg class="ico" viewBox="0 0 24 24"><path d="M4 9h16M4 15h16"/></svg>',
    close:'<svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  const nav=[['catalogs.html','Документація'],['projects.html','Наші проекти'],['about.html','Про нас'],['academy.html','Академія'],['contacts.html','Контакти']];
  /* данные: JSON из assets/data; в опубликованной сборке файл зашифрован ({enc,iv,ct}), ключ — в sessionStorage замка */
  const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  window.WH_json=async url=>{
    const pm=String(url).match(/assets\/data\/p\/([^/]+)\.json$/);
    if(pm){const all=await (window.__PALL||(window.__PALL=fetch('assets/data/p-all.json').then(r=>r.json())));const k=decodeURIComponent(pm[1]);if(all[k])return all[k]}
    const j=await (await fetch(url)).json();
    if(!j||!j.enc)return j;
    const raw=b64(sessionStorage.getItem('whisen-proto-key')||'');
    const k=await crypto.subtle.importKey('raw',raw,'AES-CBC',false,['decrypt']);
    const buf=await crypto.subtle.decrypt({name:'AES-CBC',iv:b64(j.iv)},k,b64(j.ct));
    /* enc:2 — данные сжаты до шифрования: зашифрованное почти не сжимается при передаче */
    if(j.enc===2)return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
    return JSON.parse(new TextDecoder().decode(buf));
  };
  window.WH_catalog=WH_json('assets/data/catalog.json');
  const SEG=[['residential','Побутові',['split','multi_split','heat_pump_atw','ventilation']],['commercial','Комерційні',['vrf','semi_industrial','ventilation','accessories']]];
  window.WH_SEG=SEG;
  window.WH_seg_l=k=>(SEG.find(x=>x[0]===k)||[,''])[1];
  window.WH_url=(o={})=>'catalog-category.html'+(Object.keys(o).length?'?'+new URLSearchParams(o):'');
  window.WH_purl=f=>'product-card.html?p='+encodeURIComponent(f);

  /* шапка */
  const hdr=document.createElement('header'); hdr.className='hdr';
  hdr.innerHTML=`<div class="wrap">
    <a class="logo" href="home.html" aria-label="Whisen — на головну">Whisen<small>Офіційний<br>дистриб'ютор</small></a>
    <nav class="nav" aria-label="Головне меню">
      <button type="button" data-mega aria-expanded="false" class="${['catalog-category','product-card','menu-filter'].includes(page)?'on':''}">Каталог</button>
      ${nav.map(([h,t])=>`<a href="${h}" class="${h.startsWith(page)&&page?'on':''}">${t}</a>`).join('')}
    </nav>
    <div class="hdr-r">
      <button class="icon-btn search-trigger" type="button" data-search>${I.search}<span>Назва або артикул товару</span><kbd>/</kbd></button>
      <a class="btn sm" href="#zayavka">Залишити заявку</a>
      <button class="icon-btn burger" type="button" data-burger aria-label="Меню">${I.menu}</button>
    </div><span class="prog"></span></div>`;
  document.body.prepend(hdr);

  /* мегаменю C-lg-02: сегмент → система → тип блока и исполнение; каждая ссылка — каталог с выбранными фильтрами */
  const mega=document.createElement('div'); mega.className='mega'; mega.id='mega'; mega.setAttribute('data-lenis-prevent','');
  mega.innerHTML=`<div class="mega-in"><div class="mega-col"><div class="eyebrow" style="padding:0 0 18px">Каталог обладнання</div><div class="muted small">Завантаження…</div></div><div class="mega-col"></div><div class="mega-col mega-filter"></div></div>`;
  hdr.after(mega);
  WH_catalog.then(({products,labels})=>{
    const vis=products.filter(p=>!p.hide);
    const cnt=f=>vis.filter(f).length;
    const keys=[];SEG.forEach(([sg,,ss])=>ss.forEach(sy=>{if(cnt(p=>p.seg===sg&&p.sys===sy))keys.push([sg,sy])}));
    const UT=['outdoor','indoor','hydro_unit','ventilation_unit','controller','accessory'];
    const sub=(sg,sy)=>{const L=vis.filter(p=>p.seg===sg&&p.sys===sy);
      return UT.filter(u=>L.some(p=>p.ut===u)).map(u=>{const M=L.filter(p=>p.ut===u);const st=[...new Set(M.map(p=>p.st).filter(Boolean))];
        /* индексные фото (запись 37): обложка колонки — самая частая серия с фото; у пунктов — миниатюра исполнения */
        const pic=A=>{const W=A.filter(p=>p.img);if(!W.length)return '';const c={};W.forEach(p=>c[p.ser||p.n]=(c[p.ser||p.n]||0)+1);const top=Object.keys(c).sort((x,y)=>c[y]-c[x])[0];return (W.find(p=>(p.ser||p.n)===top&&p.b==='LG')||W.find(p=>(p.ser||p.n)===top)).img};
        const cov=pic(M);
        return `<div class="mega-grp"><a class="mega-cov" href="${WH_url({seg:sg,sys:sy,ut:u})}">${cov?`<img src="${cov}" alt="" loading="lazy">`:''}</a><h6><a href="${WH_url({seg:sg,sys:sy,ut:u})}">${labels.ut[u]} <span class="c">${M.length}</span></a></h6>${st.map(x=>{const S=M.filter(p=>p.st===x),im=pic(S);return `<a class="mega-it" href="${WH_url({seg:sg,sys:sy,ut:u,st:x})}"><span class="mt">${im?`<img src="${im}" alt="" loading="lazy">`:''}</span>${S[0].stl||x}<span class="c">${S.length}</span></a>`}).join('')}</div>`}).join('')};
    const c0=mega.querySelectorAll('.mega-col');
    c0[0].innerHTML=`<div class="eyebrow" style="padding:0 0 14px">Каталог обладнання</div>`+SEG.map(([sg,sl,ss])=>`<div class="mega-seg"><a class="mega-sl" href="${WH_url({seg:sg})}">${sl}<span class="c">${cnt(p=>p.seg===sg)}</span></a>${ss.filter(sy=>keys.some(k=>k[0]===sg&&k[1]===sy)).map(sy=>`<button class="mega-cat" data-k="${sg}.${sy}" onclick="location.href='${WH_url({seg:sg,sys:sy})}'">${labels.sys[sy]}<span class="c">${cnt(p=>p.seg===sg&&p.sys===sy)}</span></button>`).join('')}</div>`).join('')+`<a class="link arrow" style="margin-top:22px" href="${WH_url()}">Усі товари · ${vis.length}</a>`;
    c0[1].innerHTML=keys.map(([sg,sy],i)=>`<div class="mega-sub ${i===0?'on':''}" data-k="${sg}.${sy}">${sub(sg,sy)}</div>`).join('');
    c0[2].innerHTML=`<h6>Бренд</h6>${['LG','AUX'].map(b=>`<a class="chk" href="${WH_url({b})}"><input type="checkbox" tabindex="-1"> ${b} <span class="c">${cnt(p=>p.b===b)}</span></a>`).join('')}
      <div class="small muted" style="margin-top:6px">AUX — лише VRF-системи.</div>
      <div class="mega-feature"><div class="eyebrow">Документація</div><a class="link arrow" href="catalogs.html" style="margin-top:10px">PDF-каталоги LG та AUX</a></div>`;
    const first=mega.querySelector('.mega-cat'); if(first)first.classList.add('on');
    $$('.mega-cat',mega).forEach(b=>b.addEventListener('mouseenter',()=>{
      $$('.mega-cat',mega).forEach(x=>x.classList.toggle('on',x===b));
      $$('.mega-sub',mega).forEach(x=>x.classList.toggle('on',x.dataset.k===b.dataset.k));
    }));
  }).catch(()=>{});
  const megaBtn=$('[data-mega]',hdr);
  let lenis=null;
  const lock=o=>{if(lenis)o?lenis.stop():lenis.start()};
  const setMega=o=>{mega.classList.toggle('open',o);megaBtn.setAttribute('aria-expanded',o)};
  /* клік по «Каталог» відкриває весь каталог; випадне меню — по наведенню */
  let mt; const mOpen=()=>{clearTimeout(mt);setMega(true)}, mClose=()=>{mt=setTimeout(()=>setMega(false),220)};
  megaBtn.addEventListener('click',()=>{location.href=WH_url()});
  megaBtn.addEventListener('mouseenter',mOpen); megaBtn.addEventListener('mouseleave',mClose);
  mega.addEventListener('mouseenter',()=>clearTimeout(mt)); mega.addEventListener('mouseleave',mClose);
  document.addEventListener('click',e=>{if(!mega.contains(e.target)&&e.target!==megaBtn)setMega(false)});
  if(page==='menu-filter') setMega(true);

  /* поиск */
  const sp=document.createElement('div'); sp.className='search-pop';
  sp.innerHTML=`<div class="search-box" role="dialog" aria-label="Пошук">
    <div class="row">${I.search}<input type="search" placeholder="Назва або артикул товару" aria-label="Пошук"><button class="icon-btn" data-close aria-label="Закрити">${I.close}</button></div>
    <div class="search-res" data-lenis-prevent></div></div>`;
  document.body.append(sp);
  const inp=$('input',sp), res=$('.search-res',sp);
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const hl=(t,q)=>q?t.replace(new RegExp('('+esc(q)+')','ig'),'<mark>$1</mark>'):t;
  let prods=[];WH_catalog.then(d=>{prods=d.products.filter(p=>!p.hide);if(sp.classList.contains('open'))render(inp.value)});
  function render(q){
    q=q.trim();
    const qq=q.toLowerCase().replace(/\s+/g,'');
    const list=q?prods.filter(p=>(p.n+' '+p.sku+' '+(p.ser||'')).toLowerCase().replace(/\s+/g,'').includes(qq)):prods.filter(p=>p.img&&p.ut==='indoor').slice(0,6);
    if(!list.length){res.innerHTML=`<div class="search-empty">Нічого не знайдено. Перевірте написання або спробуйте артикул.<span class="draft-tag">черновик A8</span></div>`;return}
    res.innerHTML=`<h6>${q?'Товари · '+list.length:'Популярні товари'}</h6>`+list.slice(0,10).map(p=>`<a href="${WH_purl(p.f)}"><span class="th">${p.img?`<img src="${p.img}" alt="">`:''}</span><span><span style="display:block">${hl(p.n,q)}</span><span class="sku">${hl(p.sku,q)} · ${p.b} · ${p.path.split(' / ').slice(1).join(' / ')}</span></span><span class="muted">↗</span></a>`).join('')+(list.length>10?`<a href="${WH_url({q})}"><span class="th"></span><span><span style="display:block">Усі результати в каталозі · ${list.length}</span></span><span class="muted">↗</span></a>`:'')+
      (q?`<h6>Сторінки</h6><a href="catalogs.html"><span class="th"></span><span><span style="display:block">Документація — PDF-каталоги</span></span><span class="muted">↗</span></a>`:'');
    if(window.gsap&&!reduce) gsap.from($$('a',res),{y:14,opacity:0,duration:.5,stagger:.03,ease:'power3.out'});
  }
  const openS=()=>{sp.classList.add('open');render(inp.value);lock(true);setTimeout(()=>inp.focus(),30)};
  const closeS=()=>{sp.classList.remove('open');lock(false)};
  $$('[data-search]').forEach(b=>b.addEventListener('click',openS));
  inp.addEventListener('input',()=>render(inp.value));
  $('[data-close]',sp).addEventListener('click',closeS);
  sp.addEventListener('click',e=>{if(e.target===sp)closeS()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeS();setMega(false)} if(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();openS()}});
  window.WH_openSearch=(q)=>{inp.value=q||'';openS()};

  /* мобильное меню */
  const mn=document.createElement('div'); mn.className='mnav'; mn.setAttribute('data-lenis-prevent','');
  mn.innerHTML=`<details open><summary>Каталог <span>+</span></summary>${SEG.map(([sg,sl,ss])=>`<a href="${WH_url({seg:sg})}">${sl}</a>`+ss.map(sy=>`<a href="${WH_url({seg:sg,sys:sy})}" style="padding-left:16px">${({split:'Спліт-системи',multi_split:'Мультиспліт',heat_pump_atw:'Теплові насоси Therma V',ventilation:'Вентиляція',vrf:'VRF-системи',semi_industrial:'Напівпромислові',accessories:'Аксесуари'})[sy]}</a>`).join('')).join('')}</details>${nav.map(([h,t])=>`<a href="${h}">${t}<span>↗</span></a>`).join('')}<a class="btn" href="#zayavka" style="margin-top:28px;justify-content:center;border-bottom:0">Залишити заявку</a>`;
  document.body.append(mn);
  const burger=$('[data-burger]',hdr);
  burger.addEventListener('click',()=>{const o=mn.classList.toggle('open');burger.innerHTML=o?I.close:I.menu;lock(o);
    if(o&&window.gsap&&!reduce) gsap.from($$(':scope>a,:scope>details>summary',mn),{yPercent:60,opacity:0,duration:.8,stagger:.05,delay:.25,ease:'expo.out'})});
  $$('a',mn).forEach(a=>a.addEventListener('click',()=>{mn.classList.remove('open');burger.innerHTML=I.menu;lock(false)}));

  /* подвал */
  const f=document.createElement('footer'); f.className='ftr';
  f.innerHTML=`<div class="wrap"><div class="top">
    <div><p class="big">Комерційні системи кондиціонування LG для бізнесу</p><a class="btn accent arrow" href="#zayavka">Залишити заявку</a></div>
    <div><h6>Каталог</h6><a href="${WH_url({seg:'residential'})}">Побутові</a><a href="${WH_url({seg:'commercial',sys:'vrf'})}">VRF-системи</a><a href="${WH_url({seg:'commercial',sys:'semi_industrial'})}">Напівпромислові</a><a href="${WH_url({seg:'residential',sys:'heat_pump_atw'})}">Теплові насоси Therma V</a><a href="${WH_url({seg:'commercial',sys:'ventilation'})}">Вентиляція</a><a href="${WH_url({sys:'accessories'})}">Аксесуари</a></div>
    <div><h6>Компанія</h6>${nav.map(([h,t])=>`<a href="${h}">${t}</a>`).join('')}</div>
    <div><h6>Контакти</h6><a href="tel:0800334444">0800 33 44 44</a><a href="mailto:info@whisen.com.ua">info@whisen.com.ua</a><span style="display:block;padding:12px 0 4px;color:var(--on-dark)">04080, Київ, вул. Костянтинівська, 66</span><span style="display:block;padding:4px 0;color:var(--on-dark-mute)">Пн — Пт, 9:00 — 18:00</span></div>
  </div><div class="wordmark" aria-hidden="true">${'Whisen'.split('').map(c=>`<span>${c}</span>`).join('')}</div>
  <div class="bottom"><span>© Whisen Україна</span><span><a href="text-page.html">Угода користувача</a> · <a href="text-page.html">Положення про обробку та захист персональних даних</a></span></div></div>`;
  document.body.append(f);

  /* кнопки: текст перекатывается при наведении */
  window.WH_rollButtons=(root=document)=>$$('.btn',root).forEach(b=>{
    if(b.children.length||!b.textContent.trim())return;
    const t=b.textContent.trim(); b.textContent=''; b.setAttribute('aria-label',t);
    b.innerHTML=`<span class="roll" aria-hidden="true"><span>${t}</span><span>${t}</span></span>`;
  });
  WH_rollButtons();

  /* панель твиков: варианты шаблона и страницы; служебные пометки на показе скрыты */
  document.body.classList.add('hide-drafts');
  const tw=document.createElement('details'); tw.className='tweaks';
  const pages=[['home','Головна'],['about','Про нас'],['projects','Проекти'],['project','Проєкт'],['catalog-category','Каталог'],['product-card','Картка товару'],['menu-filter','Меню каталогу'],['search-popup','Пошук'],['catalogs','Документація'],['academy','Академія'],['academy-event','Подія'],['contacts','Контакти'],['text-page','Текст. сторінка'],['404','404']];
  const cards=[['LG_A09GA2-IN','Комплект (спліт)'],['LG_HN091MR','Комплект (Therma V)'],['LG_ARUM280LTE6','Основа системи (VRF)'],['LG_ARNU24GTBB4','Елемент системи (VRF)'],['LG_MU2R15','Мультиспліт, зовн. блок'],['AUX_ARVCA-H15_NR1DYBA','Бренд AUX'],['LG_PQRCVCL0Q','Аксесуар / пульт']];
  tw.innerHTML=`<summary>Tweaks · прототип <span>⌄</span></summary><div class="tw">
    ${(window.WH_TWEAKS||[]).map(t=>`<div><label>${t.label}</label><div class="seg wrapseg" data-tw="${t.k}">${t.opts.map(([v,l])=>`<button data-v="${v}">${l}</button>`).join('')}</div></div>`).join('')}
    <div><label>Сторінки</label><div class="pages">${pages.map(([h,t])=>`<a href="${h}.html">${t}</a>`).join('')}</div></div>
    <div><label>Картки товару</label><div class="pages">${cards.map(([id,t])=>`<a href="${WH_purl(id)}">${t}</a>`).join('')}</div></div></div>`;
  document.body.append(tw);
  const store={get:k=>{try{return localStorage.getItem('wh4-'+page+k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem('wh4-'+page+k,v)}catch(e){}}};
  const def={};
  (window.WH_TWEAKS||[]).forEach(t=>def[t.k]=t.def);
  function apply(k,v){
    document.body.setAttribute('data-'+k,v);$$(`[data-${k}]`).forEach(el=>el.setAttribute('data-'+k,v));document.dispatchEvent(new CustomEvent('wh:tweak',{detail:{k,v}}));
    $$(`[data-tw="${k}"] button`,tw).forEach(b=>b.classList.toggle('on',b.dataset.v===v));
    if(window.ScrollTrigger)ScrollTrigger.refresh();
  }
  (window.WH_TWEAKS||[]).map(t=>t.k).forEach(k=>{apply(k,store.get(k)||def[k]);$$(`[data-tw="${k}"] button`,tw).forEach(b=>b.addEventListener('click',()=>{apply(k,b.dataset.v);store.set(k,b.dataset.v)}))});

  if(page==='search-popup') {inp.value='MU';openS()}

  /* ---------- движение ---------- */
  const curtain2=document.createElement('div'); curtain2.className='curtain c2'; const curtain=document.createElement('div'); curtain.className='curtain'; document.body.append(curtain2,curtain);
  const fail=()=>{document.documentElement.classList.remove('motion')};
  if(reduce)return;
  const libs=['https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js','https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js','https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js','https://unpkg.com/lenis@1.3.15/dist/lenis.min.js'];
  const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
  const guard=setTimeout(fail,4000);
  libs.reduce((p,s)=>p.then(()=>load(s)),Promise.resolve())
    .then(()=>document.fonts?document.fonts.ready:null)
    .then(()=>{clearTimeout(guard);motion()})
    .catch(()=>{clearTimeout(guard);fail()});

  function motion(){
    gsap.registerPlugin(ScrollTrigger,SplitText);
    /* плавная прокрутка */
    lenis=new Lenis({lerp:.09,wheelMultiplier:1});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');const t=id.length>1&&$(id);if(t){e.preventDefault();lenis.scrollTo(t,{offset:-90,duration:1.4})}}));

    /* шапка: прячется при прокрутке вниз, полоса прогресса */
    let last=0;
    lenis.on('scroll',({scroll})=>{hdr.classList.toggle('hide',scroll>last&&scroll>240&&!mega.classList.contains('open')&&!mn.classList.contains('open'));last=scroll});
    gsap.to($('.prog',hdr),{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});

    /* занавес: вход и переход между страницами */
    gsap.set([curtain,curtain2],{scaleY:1,transformOrigin:'top'});
    gsap.to(curtain,{scaleY:0,duration:.85,ease:'expo.inOut',delay:.05});
    gsap.to(curtain2,{scaleY:0,duration:.85,ease:'expo.inOut',delay:.2});
    document.addEventListener('click',e=>{
      const a=e.target.closest('a'); if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target)return;
      const h=a.getAttribute('href')||''; if(!/\.html(\?|$)/.test(h)||h.startsWith('http'))return;
      e.preventDefault(); gsap.set([curtain,curtain2],{transformOrigin:'bottom'});
      gsap.to(curtain2,{scaleY:1,duration:.6,ease:'expo.inOut'});
      gsap.to(curtain,{scaleY:1,duration:.6,ease:'expo.inOut',delay:.12,onComplete:()=>location.href=h});
    });
    addEventListener('pageshow',e=>{if(e.persisted)gsap.set([curtain,curtain2],{scaleY:0})});

    const D=1.2, E='expo.out';
    /* заголовки: строки выезжают из маски */
    $$('.h-xxl,.h-xl,.h-l,.ftr .big').forEach(el=>{
      if(el.closest('.mega,.search-pop,.tweaks')||el.querySelector('[data-rot]')||el.hasAttribute('data-scrub'))return;
      const st=new SplitText(el,{type:'lines',linesClass:'sl',mask:'lines'});
      const top=el.getBoundingClientRect().top<innerHeight;
      gsap.from(st.lines,{yPercent:110,duration:D+.2,ease:E,stagger:.09,delay:top?.55:0,scrollTrigger:top?null:{trigger:el,start:'top 90%',once:true}});
    });
    /* текст-заявление: слова «проявляются» по мере прокрутки */
    $$('[data-scrub]').forEach(el=>{
      const st=new SplitText(el,{type:'words'});
      gsap.fromTo(st.words,{opacity:.14},{opacity:1,stagger:.12,ease:'none',scrollTrigger:{trigger:el,start:'top 82%',end:'bottom 52%',scrub:true}});
    });
    /* подписи-капитель */
    $$('.eyebrow,.crumbs').forEach(el=>{
      if(el.closest('.mega,.search-pop,.tweaks,.hero,[data-noanim]'))return;
      gsap.from(el,{opacity:0,x:-14,duration:1,ease:E,scrollTrigger:{trigger:el,start:'top 92%',once:true}});
    });
    /* блоки .rv и элементы списков — ступенькой */
    const listSel='.dirs>*,.pgrid>*,.stats>*,.events>*,.acc>details,.ct-list>*,.ftr .top>div';
    $$(listSel).forEach(c=>{const p=c.parentElement; if(p.classList.contains('rv'))p.classList.remove('rv'); c.classList.add('rv')});
    $$('.rv').forEach(el=>{if(el.parentElement&&el.parentElement.closest('.rv'))el.classList.remove('rv')});
    ScrollTrigger.batch('.rv',{start:'top 92%',once:true,onEnter:b=>gsap.to(b,{opacity:1,y:0,duration:1.1,ease:E,stagger:.08,overwrite:true})});
    /* фото: раскрытие маской и параллакс у крупных */
    $$('.ph').forEach(ph=>{
      const img=$('img',ph); if(!img||ph.closest('.mega,.search-pop,.pcard,.th,.dir,[data-noclip]')||ph.classList.contains('contain'))return;
      const big=ph.offsetHeight>380;
      gsap.fromTo(ph,{clipPath:'inset(14% 8% 0% 8% round 16px)'},{clipPath:'inset(0% 0% 0% 0% round 16px)',duration:1.6,ease:E,scrollTrigger:{trigger:ph,start:'top 90%',once:true}});
      gsap.fromTo(img,{scale:1.25},{scale:big?1.12:1,duration:1.8,ease:E,scrollTrigger:{trigger:ph,start:'top 90%',once:true}});
      if(big)gsap.fromTo(img,{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:{trigger:ph,start:'top bottom',end:'bottom top',scrub:true}});
    });
    /* товары на белом: лёгкое всплытие */
    $$('.ph.contain img,.dir .ph img,[data-noclip] img').forEach(img=>gsap.from(img,{y:30,opacity:0,duration:1.4,ease:E,scrollTrigger:{trigger:img,start:'top 95%',once:true}}));
    /* счётчики */
    $$('.num').forEach(el=>{
      const n=el.firstChild; if(!n||n.nodeType!==3)return;
      const m=n.textContent.match(/^(\s*)(\d+)(.*)$/s); if(!m)return;
      const v=+m[2]; if(v>=1900&&v<=2100||v<2)return;
      const o={v:0};
      gsap.to(o,{v,duration:2,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 92%',once:true},onStart:()=>el.classList.add('counting'),onUpdate:()=>n.textContent=m[1]+Math.round(o.v)+m[3],onComplete:()=>setTimeout(()=>el.classList.remove('counting'),250)});
      n.textContent=m[1]+'0'+m[3];
    });
    /* тёмные секции: вплывают со скруглением */
    $$('.sec.dark,.sec.accent-bg').forEach(s=>gsap.fromTo(s,{borderRadius:W.style?'24px':'48px',scale:.97},{borderRadius:W.style?'8px':'20px',scale:1,ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'top 40%',scrub:true}}));
    /* подвал: буквы словесного знака */
    const wm=$$('.wordmark span',f);
    gsap.from(wm,{yPercent:100,opacity:0,duration:1.4,ease:E,stagger:.06,scrollTrigger:{trigger:$('.wordmark',f),start:'top 98%',once:true}});
    /* к концу страницы словесный знак заливается цветом по буквам */
    gsap.fromTo(wm,{color:W.style?'#ffffff':'#f5f4f0'},{color:W.style?'#d3d3d3':'#d3d3d3',stagger:.15,ease:'none',scrollTrigger:{trigger:f,start:'bottom 140%',end:'bottom bottom',scrub:true}});
    /* аккордеон: плавная высота */
    $$('.acc details').forEach(d=>{const s=$('summary',d),a=s.nextElementSibling;if(!a)return;
      s.addEventListener('click',e=>{e.preventDefault();
        if(d.open){gsap.to(a,{height:0,opacity:0,duration:.5,ease:'power3.inOut',onComplete:()=>{d.open=false;gsap.set(a,{clearProps:'all'})}})}
        else{d.open=true;gsap.from(a,{height:0,opacity:0,duration:.7,ease:E,clearProps:'all'})}});
    });
    /* микро: магнитные стрелки и иконки */
    if(fine){
      $$('.go,.icon-btn,.btn.arrow').forEach(el=>{
        const k=el.classList.contains('btn')?.18:.35;
        el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();gsap.to(el,{x:(e.clientX-r.left-r.width/2)*k,y:(e.clientY-r.top-r.height/2)*k,duration:.5,ease:'power3.out'})});
        el.addEventListener('mouseleave',()=>gsap.to(el,{x:0,y:0,duration:.8,ease:'elastic.out(1,.4)'}));
      });
      /* курсор «Дивитись» над проектами */
      const cur=document.createElement('div'); cur.className='cur'; cur.textContent='Дивитись'; document.body.append(cur);
      const qx=gsap.quickTo(cur,'x',{duration:.45,ease:'power3'}), qy=gsap.quickTo(cur,'y',{duration:.45,ease:'power3'});
      addEventListener('mousemove',e=>{qx(e.clientX);qy(e.clientY)});
      document.addEventListener('mouseover',e=>{const p=e.target.closest('.proj, .dir');cur.classList.toggle('on',!!p);if(p)cur.textContent=p.classList.contains('dir')?'Каталог':'Дивитись'});
    }
    ScrollTrigger.refresh();
    /* то, что уже в кадре при загрузке: запускаем сразу (once-триггеры не всегда получают onEnter на старте) */
    requestAnimationFrame(()=>ScrollTrigger.getAll().forEach(t=>{
      if(!t.vars.once||!t.isActive)return;
      if(t.vars.onEnter)t.vars.onEnter(t); else if(t.animation)t.animation.play();
    }));
    document.dispatchEvent(new CustomEvent('wh:motion'));
  }
})();

/* строка-пояснение (WIRE.style) и серые блоки вместо фото (WIRE.photos) — см. wire-config.js */
(function(){
  const W=window.WIRE||{};
  if(W.style){
    const strip=document.createElement('div');strip.className='wstrip';
    strip.innerHTML='<b>Прототип інтерфейсу</b>&nbsp;· показуємо структуру, логіку та сценарії — не фінальний дизайн · оновлено після зустрічі 3 листопада';
    document.body.prepend(strip);
  }
  if(!W.photos)return;
  /* фото каталога и товаров (страницы каталога/товара, анонсы направлений, меню, поиск) остаются настоящими */
  const real=['catalog-category','product-card','menu-filter','search-popup'].includes(document.body.dataset.page);
  const keep=i=>real||!!i.closest('.dir,.mega,.search-pop,.search-res,.mnav');
  const mark=()=>document.querySelectorAll('img').forEach(i=>{
    if(!keep(i)&&!i.parentElement.classList.contains('wph'))i.parentElement.classList.add('wph');
  });
  mark();
  let t=0;new MutationObserver(()=>{cancelAnimationFrame(t);t=requestAnimationFrame(mark)}).observe(document.body,{childList:true,subtree:true});
})();
