/* картка товару (запис 36): дані assets/data/p/<id>.json + індекс каталогу для варіантів моделі. */
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const num=(v,d=1)=>v==null?'—':(+v).toLocaleString('uk-UA',{maximumFractionDigits:d});
  const SYSN={split:'Спліт-системи',multi_split:'Мультиспліт',heat_pump_atw:'Теплові насоси Therma V',ventilation:'Вентиляція',vrf:'VRF-системи',semi_industrial:'Напівпромислові',accessories:'Аксесуари'};
  const UTL={indoor:'Внутрішні блоки',outdoor:'Зовнішні блоки',hydro_unit:'Гідромодулі',ventilation_unit:'Вентиляційні установки',controller:'Пульти та контролери',accessory:'Аксесуари'};
  const UT1={indoor:'Внутрішній блок',outdoor:'Зовнішній блок',hydro_unit:'Гідромодуль',ventilation_unit:'Вентиляційна установка',controller:'Пульт / контролер',accessory:'Аксесуар'};
  const f=new URLSearchParams(location.search).get('p')||'LG_A09GA2-IN';
  const main=$('[data-pc]');
  try{history.scrollRestoration='manual'}catch(e){} window.scrollTo(0,0);

  Promise.all([WH_json('assets/data/p/'+encodeURIComponent(f)+'.json'),WH_catalog]).then(([d,cat])=>{
    const I=cat.products, me=I.find(x=>x.id===d.id)||{}, p=d.p;
    const kitIds=(d.rel.kit||[]).map(x=>x.id);
    const KIT=d.sale==='kit'||d.sale==='system';
    const KIND={outdoor:['зовнішніх блоків','зовнішній','Сумісні зовнішні блоки','зовнішнім'],indoor:['внутрішніх блоків','внутрішній','Сумісні внутрішні блоки','внутрішнім'],hydro_unit:['гідромодулів','гідромодуль','Сумісні гідромодулі','гідромодулем'],ventilation_unit:['вентиляційних установок','вентиляційна установка','Сумісні вентиляційні установки','вентиляційною установкою']};
    const kindOf=L=>{const u=[...new Set(L.map(x=>x.ut))];return u.length===1&&KIND[u[0]]?KIND[u[0]]:['моделей','блок','Сумісні моделі','блоком']};
    const pl=n=>n%10===1&&n%100!==11?'модель':n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'моделі':'моделей';
    const vars=I.filter(x=>x.mk===me.mk&&!x.hide).sort((a,b)=>(a.kc??a.hp??0)-(b.kc??b.hp??0)||a.sku.localeCompare(b.sku));
    const brief=id=>I.find(x=>x.id===id)||{};
    const capL=x=>x.kc!=null?num(x.kc)+' кВт':x.hp!=null?num(x.hp)+' к.с.':x.cap?x.cap+({HP:' к.с.',kW:' кВт',kBTU:'k'})[x.capu]:x.sku;
    const title=p.name;
    document.title='Whisen — '+title+' · прототип';

    /* баннер типу продажу */
    let sale='';
    const unit=(x,meFlag)=>`<a class="u${meFlag?' me':''}" href="${WH_purl(x.f)}">${x.img?`<img src="${x.img}" alt="">`:'<span style="width:52px"></span>'}<span><b>${esc(UT1[x.ut]||'')}</b><span>${esc(x.sku)}</span></span></a>`;
    let compat=[], ck=KIND.outdoor;
    const allOf=L=>{const u=[...new Set(L.map(x=>x.ut))];if(u.length!==1||!L.length)return false;const ids=new Set(L.map(x=>x.id));const pool=I.filter(x=>!x.hide&&x.ut===u[0]&&x.sys===me.sys&&x.b===me.b&&x.id!==me.id);return pool.length>0&&pool.every(x=>ids.has(x.id))};
    let ALLC=false;
    if(KIT){
      const seen=new Set(); const all=[...(d.rel.compatible||[]),...(d.rel.kit||[])].map(x=>brief(x.id)).filter(x=>x.id&&x.id!==me.id&&!seen.has(x.id)&&seen.add(x.id));
      compat=all.filter(x=>!x.hide); if(!compat.length)compat=all;
      ck=kindOf(compat);
      ALLC=allOf(compat);
      var cats=[...new Set(compat.map(x=>SYSN[x.sys]).filter(Boolean))];
      if(compat.length){
        const ex=(d.rel.kit||[]).length?(compat.find(x=>x.id===d.rel.kit[0].id)||compat[0]):compat[0];
        const many=compat.length>1, nm=d.reln.module||0, nmo=d.reln.module_of||0;
        const extra='';
        sale=`<div class="sale"><div class="h"><i>◎</i>${many?`Сумісний із такими моделями`:`Сумісний ${ck[1]}`}</div><p>${many?`Сумісні ${ck[0]} у ${cats.length>1?'категоріях':'категорії'}: ${cats.join(', ')}. Повний список моделей — нижче на сторінці.`:`Окремо цей виріб не використовується — він працює зі сумісним блоком нижче.`}${extra}</p><div class="units one"><a class="u cat" href="${WH_url({for:f})}">${ex.img?`<img src="${ex.img}" alt="">`:'<span style="width:52px"></span>'}<span><b>${ck[2]} · ${compat.length} ${pl(compat.length)}</b><span>Переглянути сумісні · наприклад, ${esc(ex.sku)} →</span></span></a></div></div>`;
      }
    }
    if(!sale&&d.sale==='system'){
      const nc=d.reln.compatible||0, nm=d.reln.module||0, nmo=d.reln.module_of||0;
      const aux=(d.groups.flatMap(g=>g[1]).find(r=>r.k==='compatible_with')||{}).v;
      const msg=p.unit_type==='outdoor'?(nc?`До нього підбираються внутрішні блоки: ${nc} сумісних моделей.`:'Основа системи — внутрішні блоки підбирає менеджер або проєктувальник.')
        :(nc?`Працює з сумісним зовнішнім блоком: ${nc} варіантів нижче.`:aux?`Сумісність: ${esc(aux)}.`:'Працює в системі з сумісним зовнішнім блоком.');
      sale=`<div class="sale"><div class="h"><i>◎</i>${p.unit_type==='outdoor'?'Основа системи':'Елемент системи'}</div><p>${msg}</p></div>`;
    }else if(d.sale==='accessory'){
      const n=d.reln.used_with||0;
      sale=`<div class="sale"><div class="h"><i>＋</i>Аксесуар · купується окремо</div><p>${n?`Сумісний з ${n} моделями — список нижче.`:'Сумісність уточнює менеджер.'}</p></div>`;
    }

    /* ключові характеристики */
    const keys=[];
    if(me.kc!=null)keys.push(['Холодопродуктивність',num(me.kc),'кВт']);
    if(me.kh!=null)keys.push(['Теплопродуктивність',num(me.kh),'кВт']);
    if(me.hp!=null)keys.push(['Потужність',num(me.hp),'к.с.']);
    if(me.seer)keys.push(['SEER',num(me.seer,2),'']); else if(p.eer)keys.push(['EER',num(p.eer,2),'']);
    if(me.scop)keys.push(['SCOP',num(me.scop,2),'']); else if(p.cop)keys.push(['COP',num(p.cop,2),'']);
    if(me.ecc)keys.push(['Енергоклас',me.ecc,'']);
    if(me.nmax!=null&&me.ut!=='outdoor')keys.push(['Шум',(me.nmin!=null?num(me.nmin,0)+'–':'')+num(me.nmax,0),'дБ(А)']);
    else if(me.nmax!=null)keys.push(['Шум',num(me.nmax,0),'дБ(А)']);
    if(me.ref)keys.push(['Холодоагент',me.ref,'']);
    if(me.ph)keys.push(['Живлення',me.ph+'Ø',p.power_voltage?p.power_voltage+' В':'']);
    if(me.sp!=null)keys.push(['Статичний тиск','до '+num(me.sp,0),'Па']);
    const K=keys.slice(0,4);

    /* галерея: для комплекту — обидва блоки */
    const gal=[me].filter(x=>x.img);
    const tags=[d.sale==='system'?'<span class="s">Система</span>':'',me.b==='AUX'?'<span>AUX</span>':''].join('');

    const pages=String(p.source_pages||'').split('|').filter(Boolean);
    const srcFile=(p.source_file||'').replace(/\.pdf$/,'').replace(/_/g,' ');
    const descOn=false;

    /* связи */
    const rc=x=>`<a class="rc" href="${WH_purl(x.f)}"><span class="i">${x.img?`<img src="${x.img}" alt="" loading="lazy">`:''}</span><span><b>${esc(x.sku)}</b><span>${esc((UT1[x.ut]||'')+(x.kc!=null?' · '+num(x.kc)+' кВт':''))}</span>${x.note&&!/^×?\d*$/.test(x.note)&&x.note.length<40?`<br><em>${esc(x.note)}</em>`:x.note&&/^×\d+$/.test(x.note)?`<br><em>${esc(x.note)}</em>`:''}</span></a>`;
    const grp=(items,limit=8)=>{const by={};items.forEach(x=>{(by[x.ut]=by[x.ut]||[]).push(x)});
      return Object.entries(by).map(([u,L])=>`<div class="rgrp"><h6>${UTL[u]||u} · ${L.length}</h6><div class="rcards">${L.slice(0,limit).map(rc).join('')}</div>${L.length>limit?`<button class="btn ghost sm rmore" data-rmore>Показати всі · ${L.length}</button><div class="rcards" hidden style="margin-top:10px">${L.slice(limit).map(rc).join('')}</div>`:''}</div>`).join('')};
    const blocks=[];
    {
      const cl=KIT?compat:(d.rel.compatible||[]).map(x=>brief(x.id)).filter(x=>x.id&&!x.hide);
      if(cl.length){
        
        const cs=[...cl].sort((a,b)=>(a.kc??a.hp??0)-(b.kc??b.hp??0)||a.sku.localeCompare(b.sku));
        const cats=[...new Set(cs.map(x=>SYSN[x.sys]).filter(Boolean))];
        const by={};cs.forEach(x=>{const k=x.ut+'|'+x.sys;(by[k]=by[k]||[]).push(x)});
        const body=`<p class="cmpall">Сумісний із такими моделями у ${cats.length>1?'категоріях':'категорії'}: ${esc(cats.join(', '))}.</p>`+Object.entries(by).map(([k,L])=>{const [u,sy]=k.split('|');return `<div class="rgrp"><h6>${UTL[u]||u} · ${esc(SYSN[sy]||'')}</h6><div class="cmpl">${L.map(x=>`<a href="${WH_purl(x.f)}"><b>${esc(x.sku)}</b>${x.kc!=null?`<small>${num(x.kc)} кВт</small>`:''}</a>`).join('')}</div></div>`}).join('');
        blocks.push(['sys','Сумісність','',body]);
      }
    }
    if(d.rel.used_with)blocks.push(['use','Сумісні моделі',`${d.reln.used_with}`,grp(d.rel.used_with.map(x=>brief(x.id)),8)]);
    const inc=d.rel.accessory_included||[], opt=d.rel.accessory_optional||[];
    if(inc.length||opt.length)blocks.push(['acc','Аксесуари',`${inc.length?inc.length+' у комплекті · ':''}${d.reln.accessory_optional||0} опційних`,
      (inc.length?`<div class="rgrp"><h6>У комплекті · ${inc.length}</h6><div class="rcards">${inc.map(x=>rc(Object.assign({},brief(x.id),{note:x.note}))).join('')}</div></div>`:'')+
      (opt.length?`<div class="rgrp"><h6>Опційно · купуються окремо · ${d.reln.accessory_optional}</h6><div class="rcards">${opt.slice(0,8).map(x=>rc(Object.assign({},brief(x.id),{note:x.note}))).join('')}</div>${opt.length>8?`<button class="btn ghost sm rmore" data-rmore>Показати всі · ${opt.length}</button><div class="rcards" hidden style="margin-top:10px">${opt.slice(8).map(x=>rc(Object.assign({},brief(x.id),{note:x.note}))).join('')}</div>`:''}</div>`:'')]);

    const sim=I.filter(x=>!x.hide&&x.ut===me.ut&&x.sys===me.sys&&x.mk!==me.mk).sort((a,b)=>(b.b===me.b)-(a.b===me.b)||(b.st===me.st)-(a.st===me.st)||Math.abs((a.kc??a.hp??0)-(me.kc??me.hp??0))-Math.abs((b.kc??b.hp??0)-(me.kc??me.hp??0))).slice(0,12);
    if(sim.length)blocks.push(['sim','Схожі товари',`${esc(UTL[me.ut]||'')}`,`<div class="simctl"><button class="simarr" data-sl="-1" aria-label="Назад">←</button><button class="simarr" data-sl="1" aria-label="Далі">→</button></div><div class="simgrid" data-simgrid>${sim.map(x=>`<a class="sc" href="${WH_purl(x.f)}"><span class="i">${x.img?`<img src="${x.img}" alt="" loading="lazy">`:''}</span><span class="t"><em>${esc(UT1[x.ut]||'')}</em><b>${esc(x.n)}</b><span>${esc(x.sku)}${x.kc!=null?' · '+num(x.kc)+' кВт':''}</span></span></a>`).join('')}</div>`]);
    const cond=c=>String(c||'').replace(/(;\s*)?система:.*$/,'').replace(/^\s*;\s*/,'').trim();
    const specs=d.groups.map(([g,rows])=>`<div class="sg" data-sg><h3>${esc(g)}</h3>${rows.filter(r=>r.k!=='compatible_with').map(r=>{const c=cond(r.c);const sub=[r.m,c].filter(Boolean).join(' · ');
      return `<div class="r"><span class="l">${esc(r.l)}${sub?`<small>${esc(sub)}</small>`:''}</span><span class="v">${esc(r.v)} <small>${esc(r.u||'')}</small></span></div>`}).join('')}</div>`).join('');
    const nspec=d.groups.reduce((a,g)=>a+g[1].length,0);

    blocks.splice(0,blocks.length,...blocks.filter(b=>b[0]==='sim'));
    const nav=[descOn?['desc','Опис']:null,...blocks.filter(b=>b[0]!=='sim').map(b=>[b[0],b[1]]),vars.length>1?['vars','Варіанти моделі']:null,['specs','Характеристики']].filter(Boolean);

    main.innerHTML=`
    <div class="crumbs"><a href="home.html">Головна</a><a href="${WH_url()}">Каталог</a><a href="${WH_url({seg:p.segment})}">${WH_seg_l(p.segment)}</a><a href="${WH_url({sys:p.system})}">${SYSN[p.system]}</a>${me.st?`<a href="${WH_url({seg:p.segment,sys:p.system,ut:p.unit_type,st:p.subtype})}">${esc(me.stl)}</a>`:`<a href="${WH_url({seg:p.segment,sys:p.system,ut:p.unit_type})}">${UTL[p.unit_type]}</a>`}</div>
    <section class="pc-top">
      <div class="gal"><div class="stage">${gal.length?`<img src="${gal[0].img}" alt="${esc(title)}" data-main>`:'<div class="noimg">Фото — уточнюється<br><span class="muted" style="text-transform:none;letter-spacing:0">немає в каталозі виробника</span></div>'}<div class="tagl">${tags}</div>${d.img&&d.img.assumed?'<span class="cap">Фото — припущення, уточнюється</span>':''}</div>
        ${gal.length>1?`<div class="thumbs">${gal.map((x,i)=>`<button data-th="${x.img}" class="${i?'':'on'}"><img src="${x.img}" alt=""><span>${UT1[x.ut]}</span></button>`).join('')}</div>`:''}</div>
      <div class="info">
        <div class="eb">${esc([me.stl||UT1[p.unit_type],p.brand,p.series].filter(Boolean).join(' · '))}</div>
        <h1 class="h-l">${esc(title)}</h1>
        <div class="skuln">Артикул <b>${esc(p.sku)}</b><button class="copy" data-copy="${esc(p.sku)}">Копіювати</button></div>
        ${sale}
        ${vars.length>1?`<div class="vars"><h6>${me.kc!=null?'Холодопродуктивність':'Варіант'} · ${vars.length} варіантів</h6><div class="vv">${(()=>{const ix=vars.findIndex(x=>x.id===me.id),from=vars.length>12?Math.max(0,Math.min(ix-5,vars.length-11)):0;return vars.slice(from,from+(vars.length>12?11:99))})().map(x=>`<a href="${WH_purl(x.f)}" class="${x.id===me.id?'on':''}" title="${esc(x.sku)}">${esc(capL(x))}${x.ph&&vars.filter(y=>capL(y)===capL(x)).length>1?`<small>${x.ph}Ø</small>`:''}</a>`).join('')}${vars.length>12?`<a href="#b-vars">Усі ${vars.length} →</a>`:''}</div></div>`:''}
        ${K.length?`<div class="keys"><h6>Головне</h6><dl>${K.map(([a,b,u])=>`<div><dt>${a}</dt><dd>${esc(b)}<small>${esc(u)}</small></dd></div>`).join('')}</dl></div>`:''}
        <div class="ctas"><a class="btn accent arrow" href="#zayavka" data-req="${esc(p.sku)}">Залишити заявку</a><a class="btn ghost arrow" href="catalogs.html">Документація</a></div>
        <div class="src">Дані: ${esc(srcFile)}${pages.length?', с. '+pages.slice(0,6).join(', ')+(pages.length>6?' та ще '+(pages.length-6):''):''}.</div>
      </div>
    </section>
    ${nav.length>1?`<nav class="snav" data-snav>${nav.map(([id,l])=>`<a href="#b-${id}">${l}</a>`).join('')}</nav>`:''}
    ${descOn?`<section class="blk desc" id="b-desc"><div><h2 class="h-l">Опис</h2>${d.desc?'':'<span class="draft-tag" style="margin:12px 0 0">демо: місце для опису, коли клієнт його передасть</span>'}</div><div class="txt">${d.desc||'<p>[Опис моделі від клієнта: для яких приміщень, головні переваги, особливості монтажу — 1–3 абзаци.]</p><p>[Блок необов\'язковий: у більшості товарів опису не буде, і тоді сторінка виглядає так само завершено, лише без цього розділу.]</p>'}</div></section>`:''}
    ${blocks.filter(b=>b[0]!=='sim').map(([id,t,m,body])=>`<section class="blk" id="b-${id}"><div class="hd"><h2 class="h-l">${t}</h2></div>${body}</section>`).join('')}
    ${vars.length>1?`<section class="blk" id="b-vars"><div class="hd"><h2 class="h-l">Варіанти моделі</h2><span class="muted">${esc(me.ser||'')}</span></div><div class="vtw"><table class="vt"><thead><tr><th>Артикул</th><th>Холод, кВт</th><th>Тепло, кВт</th>${vars.some(x=>x.hp)?'<th>к.с.</th>':''}<th>Шум, дБ(А)</th><th>Живлення</th><th>Холодоагент</th>${vars.some(x=>x.ecc)?'<th>Енергоклас</th>':''}</tr></thead><tbody>${vars.map(x=>`<tr class="${x.id===me.id?'on':''}"><td><a href="${WH_purl(x.f)}">${esc(x.sku)}</a></td><td>${num(x.kc)}</td><td>${num(x.kh)}</td>${vars.some(y=>y.hp)?`<td>${num(x.hp)}</td>`:''}<td>${x.nmax!=null?(x.nmin!=null?num(x.nmin,0)+'–':'')+num(x.nmax,0):'—'}</td><td>${x.ph?x.ph+'Ø':'—'}</td><td>${esc(x.ref||'—')}</td>${vars.some(y=>y.ecc)?`<td>${esc(x.ecc||'—')}</td>`:''}</tr>`).join('')}</tbody></table></div></section>`:''}
    <section class="blk" id="b-specs"><div class="hd"><h2 class="h-l">Характеристики</h2></div>
      <div class="sgrid">${specs||'<p class="muted">Характеристик у каталозі немає.</p>'}</div>
      ${d.oat_tables?`<p class="muted small" style="margin-top:20px">Таблиці продуктивності за температурами (OAT × LWT) — у PDF-каталозі виробника, с. ${pages.join(', ')}.</p>`:''}</section>
    ${blocks.filter(b=>b[0]==='sim').map(([id,t,m,body])=>`<section class="blk" id="b-${id}"><div class="hd"><h2 class="h-l">${t}</h2></div>${body}</section>`).join('')}`;
    window.scrollTo(0,0);
    const rs=$('[data-reqsku]'); if(rs)rs.value=p.sku;
    if(window.WH_rollButtons)WH_rollButtons(main);
    /* взаємодія */
    main.addEventListener('click',e=>{
      const t=e.target.closest('[data-th],[data-copy],[data-rmore],[data-sl]'); if(!t)return;
      if(t.dataset.sl){const g=$('[data-simgrid]');const w=g.querySelector('.sc').getBoundingClientRect().width+20;g.scrollBy({left:w*(+t.dataset.sl),behavior:'smooth'});return}
      if(t.dataset.th){$('[data-main]').src=t.dataset.th;$$('[data-th]').forEach(b=>b.classList.toggle('on',b===t))}
      if(t.dataset.copy){navigator.clipboard&&navigator.clipboard.writeText(t.dataset.copy);t.textContent='Скопійовано'}
      if(t.matches('[data-rmore]')){t.nextElementSibling.hidden=false;t.remove()}
    });
    const tabs=$$('[data-snav] a'),setOn=id=>tabs.forEach(a=>a.classList.toggle('on',a.dataset.t===id));
    const offY=()=>{const hh=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'))||72;return hh+((document.querySelector('.snav')||{}).offsetHeight||0)+16};
    const tgt=id=>{const el=document.getElementById(id);return el?Math.max(0,el.getBoundingClientRect().top+window.scrollY-offY()):null};
    let lock=0;
    tabs.forEach(a=>{a.dataset.t=a.getAttribute('href').slice(1);a.addEventListener('click',e=>{e.preventDefault();const id=a.dataset.t;if(tgt(id)==null)return;setOn(id);lock=Date.now()+1400;
      const y0=window.scrollY,t0=performance.now(),D=550;
      const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3),y1=tgt(id);window.scrollTo(0,y0+(y1-y0)*e);if(k<1)requestAnimationFrame(step);else{[200,600,1200].forEach(ms=>setTimeout(()=>{const y=tgt(id);if(y!=null&&Math.abs(window.scrollY-y)>2)window.scrollTo(0,y)},ms))}};
      requestAnimationFrame(step)})});
    const spy=()=>{if(Date.now()<lock)return;const ids=tabs.map(a=>a.dataset.t);let cur=ids[0];const o=offY()+24;
      for(const id of ids){const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=o)cur=id}
      if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4){const last=ids[ids.length-1],el=document.getElementById(last);if(el&&el.getBoundingClientRect().top<window.innerHeight*.6)cur=last}
      setOn(cur)};
    window.addEventListener('scroll',spy,{passive:true});spy();
    if(window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches){gsap.from('.gal .stage img',{scale:.92,duration:1.2,ease:'expo.out',delay:.3,clearProps:'transform'});gsap.from('.info>*',{y:20,opacity:0,duration:.9,stagger:.05,ease:'expo.out',delay:.35})}
    if(window.ScrollTrigger)ScrollTrigger.refresh();
  }).catch(err=>{main.innerHTML=`<div class="empty" style="padding:80px 0"><b>Товар не знайдено</b><a class="link arrow" href="${WH_url()}">До каталогу</a></div>`;console.error(err)});
})();
