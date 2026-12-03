/* логика каталога. Состояние — в адресе страницы. Фильтры: категория, тип товара, бренд. Карточка — по артикулу. */
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const SYSN={split:'Спліт-системи',multi_split:'Мультиспліт',heat_pump_atw:'Теплові насоси Therma V',ventilation:'Вентиляція',vrf:'VRF-системи',semi_industrial:'Напівпромислові',accessories:'Аксесуари'};
  const UTO=['outdoor','indoor','hydro_unit','ventilation_unit','controller','accessory'];
  const MULTI=['sys','ut','st','b'];
  const PAGE=24;
  let ALL=[],LAB={},st={},shown=PAGE,curL=[],simpleNow=false;
  const labOf=(k,v)=>k==='sys'?(SYSN[v]||v):k==='ut'?(LAB.ut[v]||v):k==='st'?((ALL.find(p=>p.st===v&&p.ut==='accessory')||{}).stl||v):v;

  function readURL(){
    const u=new URLSearchParams(location.search); st={};
    for(const [k,v] of u){ if(MULTI.includes(k)) (st[k]=st[k]||[]).push(...v.split(',')); else if(k==='for'||k==='q'||k==='view') st[k]=v; }
  }
  function writeURL(){
    const u=new URLSearchParams();
    Object.entries(st).forEach(([k,v])=>{ if(v==null||v===''||(Array.isArray(v)&&!v.length))return; u.set(k,Array.isArray(v)?v.join(','):v)});
    history.replaceState(null,'',location.pathname+(u.toString()?'?'+u:''));
  }
  const CMP={};
  const ctx=()=>ALL.filter(p=>!p.hide&&(!st.for||!CMP[st.for]||CMP[st.for].has(p.id)));
  function pass(p,skip){
    for(const k of MULTI){ if(k===skip||!st[k]||!st[k].length)continue; if(!st[k].includes(String(p[k]??'')))return false; }
    if(st.q){const q=st.q.toLowerCase().replace(/\s+/g,''); if(!(p.n+p.sku+(p.ser||'')).toLowerCase().replace(/\s+/g,'').includes(q))return false;}
    return true;
  }
  const list=skip=>ctx().filter(p=>pass(p,skip));

  function renderSystems(){
    const vis=ctx(), items=Object.keys(SYSN).map(sy=>{const L=vis.filter(p=>p.sys===sy);return L.length?{sy,n:groupsOf(L).length,img:(L.find(p=>p.img&&p.ut==='outdoor')||L.find(p=>p.img)||{}).img}:null}).filter(Boolean);
    const cur=(st.sys||[]).length===1?st.sys[0]:'';
    $('[data-systems]').innerHTML=`<a href="#" class="sysc all ${!(st.sys||[]).length?'on':''}" data-sy=""><span class="im">${groupsOf(vis).length}</span><b>Усі товари</b></a>`+
      items.map(i=>`<a href="#" class="sysc ${cur===i.sy?'on':''}" data-sy="${i.sy}"><span class="im">${i.img?`<img src="${i.img}" alt="" loading="lazy">`:''}</span><b>${SYSN[i.sy]}</b><span class="c">${i.n} ${i.n%10===1&&i.n%100!==11?'товар':i.n%10>=2&&i.n%10<=4&&(i.n%100<10||i.n%100>=20)?'товари':'товарів'}</span></a>`).join('');
  }
  function renderHead(){
    renderSystems();
    const one=(st.sys||[]).length===1?st.sys[0]:null;
    const t=st.for?'Сумісні з '+st.for.replace(/^(LG|AUX)_/,''):one?SYSN[one]:'Каталог обладнання';
    $('[data-title]').textContent=t; document.title='Whisen — '+t+' · прототип';
    $('[data-crumbs]').innerHTML=`<a href="home.html">Головна</a><a href="${WH_url()}" ${!one?'aria-current="page"':''}>Каталог</a>`+(one?`<span>${SYSN[one]}</span>`:'');
    const brands=[...new Set(ctx().map(p=>p.b))];
    $('[data-meta]').textContent=`${brands.join(', ')} · дані з PDF-каталогів виробників`;
  }

  function facetOpts(k){
    const isA=k==='st', base=isA?list(k).filter(p=>p.ut==='accessory'):list(k), all=isA?ctx().filter(p=>p.ut==='accessory'):ctx();
    const vals=[...new Set(all.map(p=>p[k]).filter(v=>v!=null&&v!==''))].map(String);
    const ord=k==='ut'?UTO:k==='sys'?Object.keys(SYSN):null;
    return vals.map(v=>({v,l:labOf(k,v),n:groupsOf(base.filter(p=>String(p[k])===v)).length}))
      .sort((a,b)=>ord?ord.indexOf(a.v)-ord.indexOf(b.v):b.n-a.n||a.l.localeCompare(b.l));
  }
  function chkList(k,title){
    const o=facetOpts(k); if(o.length<2&&!(st[k]||[]).length)return '';
    const sel=st[k]||[];
    return `<details class="fc" open data-fc="${k}"><summary>${title}${sel.length?`<span class="n">${sel.length}</span>`:''}</summary><div class="opts all">${o.map(x=>`<label class="chk${x.n?'':' zero'}"><input type="checkbox" data-k="${k}" value="${esc(x.v)}" ${sel.includes(x.v)?'checked':''}> ${esc(x.l)} <span class="c">${x.n}</span></label>`).join('')}</div></details>`;
  }
  function renderFacets(){
    const n=activeChips().length;
    $('[data-facets]').innerHTML=`<div class="fh"><b>Фільтри</b>${n?'<button data-reset>Скинути</button>':''}</div>`+
      chkList('b','Бренд')+chkList('ut','Тип товару')+(((st.sys||[]).includes('accessories')||(st.ut||[]).includes('accessory'))?chkList('st','Вид аксесуара'):'');
    $('[data-fn]').textContent=n;
  }
  function activeChips(){
    const c=[];
    if(st.for)c.push(['for',st.for,'Сумісні з '+st.for.replace(/^(LG|AUX)_/,'')]);
    MULTI.forEach(k=>(st[k]||[]).forEach(v=>c.push([k,v,labOf(k,v)])));
    if(st.q)c.push(['q','','«'+st.q+'»']);
    return c;
  }
  function renderChips(){
    const c=activeChips();
    $('[data-chips]').innerHTML=c.map(([k,v,l])=>`<button data-ck="${k}" data-cv="${esc(v)}">${esc(l)}</button>`).join('')+(c.length>1?'<button class="reset" data-reset>Скинути все</button>':'');
  }

  const UTS={outdoor:'Зовнішній блок',indoor:'Внутрішній блок',hydro_unit:'Гідромодуль',ventilation_unit:'Вентиляційна установка',controller:'Пульт / контролер',accessory:'Аксесуар'};
  const num=(v,d=1)=>v==null?'—':(+v).toLocaleString('uk-UA',{maximumFractionDigits:d});
  function specs(p){
    const r=[];
    if(p.hp!=null)r.push(['Потужність',num(p.hp)+' к.с.']);
    if(r.length<2&&p.ecc)r.push(['Енергоклас',p.ecc]);
    if(r.length<2&&p.ref)r.push(['Холодоагент',p.ref]);
    return r.slice(0,2);
  }
  const capL=p=>p.kc!=null?num(p.kc)+' кВт':p.hp!=null?num(p.hp)+' к.с.':p.cap?p.cap+({HP:' к.с.',kW:' кВт',kBTU:'k'})[p.capu]:p.sku;
  /* підписи модифікацій: якщо потужність збігається (1Ø/3Ø) — уточнюємо фазою або артикулом */
  const capLs=vars=>{const L=vars.map(capL),d=L.map((l,i)=>L.indexOf(l)!==i||L.lastIndexOf(l)!==i);
    return vars.map((v,i)=>d[i]?(v.ph?L[i]+' · '+v.ph+'Ø':v.sku):L[i])};
  function groupsOf(L){const m=new Map();L.forEach(p=>{if(!m.has(p.mk))m.set(p.mk,[]);m.get(p.mk).push(p)});
    return [...m.values()].map(v=>v.sort((a,b)=>(a.kc??a.hp??0)-(b.kc??b.hp??0)||a.sku.localeCompare(b.sku)))}
  function caps(p,vars){
    if(!vars||vars.length<2)return '';
    const ls=capLs(vars),ix=vars.findIndex(x=>x.id===p.id),W=8,from=vars.length>W?Math.max(0,Math.min(ix-3,vars.length-W)):0;
    return `<div class="caps" role="group" aria-label="Модифікації">${vars.slice(from,from+W).map((v,i)=>`<button data-sw="${v.id}" class="${v.id===p.id?'on':''}" title="${esc(v.sku)}">${esc(ls[from+i])}</button>`).join('')}${vars.length>W?`<span class="more">${vars.length} мод.</span>`:''}</div>`;
  }
  function card(p,simple,vars){
    const e=[p.stl||UTS[p.ut]||'',p.b!=='LG'?p.b:''].filter(Boolean).join(' · ');
    const sp=[];
    return `<article class="mc" data-id="${p.id}">
      <a class="cover" href="${WH_purl(p.f)}" aria-label="${esc(p.n)}"></a>
      <div class="im">${p.img?`<img src="${p.img}" alt="" loading="lazy">`:'<span class="noimg">Фото — уточнюється</span>'}</div>
      <div class="bd"><div class="eb">${esc(e)}</div><div class="nm">${esc(p.n)}</div><div class="sku">${esc(p.sku)}</div>
      ${caps(p,vars)}
      ${sp.length?`<dl>${sp.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}
      ${simple?'':`<div class="act"><a class="link arrow" href="${WH_purl(p.f)}">Детальніше</a></div>`}</div></article>`;
  }
  const sortRec=(a,b)=>UTO.indexOf(a.ut)-UTO.indexOf(b.ut)||(a.b==='LG'?0:1)-(b.b==='LG'?0:1)||String(a.ser||a.n).localeCompare(String(b.ser||b.n))||(a.kc??a.hp??0)-(b.kc??b.hp??0);
  function updLoad(){
    const total=curL.length,n=Math.min(shown,total),m=$('[data-more]');
    $('[data-load]').hidden=false;
    $('[data-lt]').textContent=`Показано ${n} з ${total}`;$('[data-lb]').style.width=(n/total*100)+'%';
    m.hidden=n>=total;m.textContent=`Показати ще ${Math.min(PAGE,total-n)}`;
  }
  function renderGrid(){
    const L=groupsOf(list().sort(sortRec)); curL=L; const g=$('[data-grid]'); const simple=false;
    simpleNow=simple; g.classList.toggle('simple',simple); $$('[data-view] button').forEach(b=>b.classList.toggle('on',b.dataset.v===(simple?'simple':'cards')));
    const nm=L.length;
    $('[data-count]').innerHTML=`${nm} ${nm%10===1&&nm%100!==11?'товар':nm%10>=2&&nm%10<=4&&(nm%100<10||nm%100>=20)?'товари':'товарів'}`;
    if(!L.length){g.innerHTML=`<div class="empty" style="grid-column:1/-1"><b>Нічого не знайдено</b>Спробуйте прибрати частину фільтрів.<div style="margin-top:20px"><button class="btn ghost" data-reset>Скинути фільтри</button></div></div>`;$('[data-load]').hidden=true;return}
    g.innerHTML=L.slice(0,shown).map(v=>card(v[0],simple,v)).join('');
    updLoad();
    if(window.WH_rollButtons)WH_rollButtons(g);
  }
  function render(head=true){ writeURL(); if(head)renderHead(); renderFacets(); renderChips(); renderGrid(); }

  document.addEventListener('click',e=>{
    const t=e.target.closest('[data-sw],[data-view] button,[data-sy],[data-reset],[data-ck],[data-more],[data-ffab]');
    if(!t)return;
    if(t.matches('[data-sy]')){e.preventDefault();st.sys=t.dataset.sy?[t.dataset.sy]:[];shown=PAGE;return render()}
    if(t.matches('[data-view] button')){st.view=t.dataset.v==='simple'?'simple':undefined;shown=PAGE;return render(false)}
    if(t.matches('[data-reset]')){st={for:st.for,view:st.view};shown=PAGE;return render()}
    if(t.matches('[data-ck]')){const k=t.dataset.ck,v=t.dataset.cv;
      if(MULTI.includes(k))st[k]=(st[k]||[]).filter(x=>x!==v); else delete st[k];
      shown=PAGE;return render()}
    if(t.matches('[data-sw]')){e.preventDefault();const p=ALL.find(x=>x.id===t.dataset.sw),c=t.closest('.mc'),gr=curL.find(g=>g.some(x=>x.id===p.id));const n=document.createElement('div');n.innerHTML=card(p,simpleNow,gr);c.replaceWith(n.firstElementChild);return}
    if(t.matches('[data-more]')){const prev=shown;shown+=PAGE;$('[data-grid]').insertAdjacentHTML('beforeend',curL.slice(prev,shown).map(v=>card(v[0],simpleNow,v)).join(''));updLoad();return}
    if(t.matches('[data-ffab]')){$('[data-facets]').classList.toggle('open');return}
  });
  document.addEventListener('change',e=>{
    const t=e.target;
    if(t.matches('[data-k]')){const k=t.dataset.k;st[k]=st[k]||[];if(t.checked)st[k].push(t.value);else st[k]=st[k].filter(x=>x!==t.value);shown=PAGE;return render()}
  });

  WH_catalog.then(async d=>{ALL=d.products;LAB=d.labels;readURL();if(st.for){try{const r=await WH_json('assets/data/p/'+encodeURIComponent(st.for)+'.json');CMP[st.for]=new Set([...(r.rel.compatible||[]),...(r.rel.kit||[])].map(x=>x.id))}catch(e){}}render()}).catch(()=>{$('[data-grid]').innerHTML='<div class="empty"><b>Дані каталогу не завантажились</b>Відкрийте сторінку через сервер (не з файлу).</div>'});
})();
