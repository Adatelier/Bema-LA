
/* BEMA /ekodesign — EKO-KOM 2026 calculator and lazy product enhancement */
(() => {
 const calculate=function calculate(rows,qty,beverage,volume,colour,recycled){
 const rates={transparentni:[15420,2822],barevne:[20614,8016],nepruhledne:[22585,9988]};
 const pet=rates[colour]||rates.transparentni,bonus=6525;
 const round=(n,d=2)=>Math.round((n+Number.EPSILON)*10**d)/10**d;
 const fee=(row,grams,share)=>{
  const t=grams*qty/1000000;
  if(!beverage||row.material!=="PET")return t*15839;
  if(volume>3000)return t*pet[0];
  const r=t*share;
  return Math.max(0,(t-r)*pet[0]+r*pet[1]-bonus*Math.min(r,t*.35));
 };
 const gBefore=round(rows.reduce((sum,row)=>sum+row.before,0),6);
 const gAfter=round(rows.reduce((sum,row)=>sum+row.after,0),6);
 const tBefore=round(gBefore*qty/1000000,6),tAfter=round(gAfter*qty/1000000,6);
 const feeBefore=round(rows.reduce((sum,row)=>sum+fee(row,row.before,0),0));
 const feeAfter=round(rows.reduce((sum,row)=>sum+fee(row,row.after,row.material==="PET"?recycled/100:0),0));
 const saving=round(feeBefore-feeAfter);
 return {gBefore,gAfter,tBefore,tAfter,tDiff:round(tBefore-tAfter,6),feeBefore,feeAfter,saving,percent:feeBefore?saving/feeBefore*100:0};
};
 const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
 const presets={
  klaudie:{caption:'Čisticí prostředek, nenápojový obal.',rows:[['Lahev','PET','42','39'],['Uzávěr','PP','8,3','6,6']],beverage:false,volume:'1000',rpet:0},
  beverage:{caption:'Příklad nápojové lahve 32 g s 50 % rPET.',rows:[['Lahev','PET','32','32']],beverage:true,volume:'500',rpet:50}
 };
 const fmt=(n,min=0,max=2)=>new Intl.NumberFormat('cs-CZ',{minimumFractionDigits:min,maximumFractionDigits:max}).format(n);
 const grams=s=>{const t=String(s).replace(/\s/g,'');if(!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(t))return null;const n=Number(t.replace(',','.'));return Number.isFinite(n)&&n>=0&&n<=2000?n:null;};
 const whole=(s,max)=>{const t=String(s).replace(/\s/g,'');if(!/^\d+$/.test(t))return null;const n=Number(t);return Number.isSafeInteger(n)&&n>=1&&n<=max?n:null;};
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const rootQ=(root,s)=>root.querySelector(s);
 function initCalc(root){
  const host=rootQ(root,'[data-bema-eco-inputs]'),result=rootQ(root,'[data-bema-eco-result]'),values=result?.querySelector('.bema-eco-values'),message=rootQ(root,'[data-bema-eco-message]');
  if(!host||!result||!values||!message)return;
  host.replaceChildren();
  const output=(key,value)=>{const e=result.querySelector('[data-bema-eco-value="'+key+'"]');if(e)e.textContent=value;};
  const fieldset=(n,title)=>{const e=make('fieldset','bema-eco-fieldset'),legend=make('legend');legend.append(make('span','bema-eco-step',String(n)),document.createTextNode(title));e.append(legend);host.append(e);return e;};
  const button=(text,handler,cls='bema-eco-chip')=>{const e=make('button',cls,text);e.type='button';e.addEventListener('click',handler);return e;};
  const input=(name,value,numeric=false)=>{const e=make('input','bema-eco-input');e.type='text';e.setAttribute('aria-label',name);e.value=value;e.autocomplete='off';if(numeric){e.inputMode='decimal';e.dataset.num='1';}return e;};
  const select=(name,options)=>{const e=make('select','bema-eco-input');e.setAttribute('aria-label',name);for(const [v,t] of options)e.append(new Option(t,v));return e;};
  const field=(title,control,hint)=>{const e=make('label','bema-eco-field');e.append(make('span','bema-eco-label',title),control);if(hint)e.append(make('span','bema-eco-hint',hint));return e;};
  const presetBox=fieldset(1,'Výchozí příklad'),presetChips=make('div','bema-eco-chips'),presetHint=make('p','bema-eco-hint');
  const presetButtons=new Map();let currentPreset='klaudie';
  for(const [id,title] of [['klaudie','KLAUDIE 1 l'],['beverage','Nápojová lahev 500 ml'],['custom','Vlastní']]){
   const b=button(title,()=>{if(id==='custom'){setCustom();return;}applyPreset(id);});presetButtons.set(id,b);presetChips.append(b);
  }presetBox.append(presetChips,presetHint);
  const partsBox=fieldset(2,'Díly obalu'),head=make('div','bema-eco-part-head'),rowsHost=make('div','bema-eco-part-rows');
  for(const t of ['Díl','Materiál','Před (g)','Po (g)',''])head.append(make('span','',t));head.setAttribute('aria-hidden','true');
  const add=button('+ Přidat díl',()=>{if(rowsHost.children.length>=4)return;addRow(['Díl '+(rowsHost.children.length+1),'PET','','']);setCustom();refreshRows();update();rowsHost.lastElementChild?.querySelector('input')?.focus();},'bema-eco-add');
  const partsHint=make('p','bema-eco-hint','Nejvýše 4 díly. Zadejte hmotnost v gramech.');
  partsBox.append(head,rowsHost,add,partsHint);
  const qtyBox=fieldset(3,'Množství a druh obalu'),qty=input('Počet obalů za rok','500 000',true);qty.inputMode='numeric';
  const qtyChips=make('div','bema-eco-chips bema-eco-quantity-chips'),qtyButtons=[];
  for(const n of [100000,250000,500000,1000000]){const b=button(fmt(n),()=>{qty.value=fmt(n);update();});qtyButtons.push([n,b]);qtyChips.append(b);}
  const beverage=make('input');beverage.type='checkbox';beverage.setAttribute('aria-label','Nápojový obal');
  const toggle=make('label','bema-eco-toggle'),toggleText=make('span');toggleText.append(make('strong','','Nápojový obal'),make('small','','Nápojové obaly mají vlastní sazby a bonus za recyklát rPET.'));toggle.append(beverage,toggleText);
  const volume=input('Objem obalu v ml','1000',true);volume.inputMode='numeric';
  const colour=select('Barva PET',[['transparentni','Čirá'],['barevne','Barevná'],['nepruhledne','Neprůhledná']]);const colourField=field('Barva PET',colour);
  const rpetBox=make('div','bema-eco-field'),rpetLine=make('label','bema-eco-range-line'),rpetText=make('span','bema-eco-label','Podíl recyklátu rPET v nové lahvi'),rpetOut=make('output','','0 %');
  const rpet=make('input','bema-eco-range');rpet.type='range';rpet.min='0';rpet.max='100';rpet.step='5';rpet.value='0';rpet.setAttribute('aria-label','Podíl recyklátu rPET v procentech');rpetLine.append(rpetText,rpetOut);rpetBox.append(rpetLine,rpet,make('p','bema-eco-hint','Bonus za rPET platí nejvýše do 35 % hmotnosti PET. Výchozí obal počítáme bez recyklátu.'));
  const over=make('p','bema-eco-hint','Nápojové obaly nad 3 l mají plnou sazbu; bonus za rPET se na ně nevztahuje.');
  qtyBox.append(field('Počet obalů za rok (ks)',qty),qtyChips,toggle,field('Objem obalu (ml)',volume,'Objem rozhoduje jen u nápojových obalů.'),colourField,rpetBox,over);
  function showPreset(id){currentPreset=id;for(const [key,b] of presetButtons)b.setAttribute('aria-pressed',String(key===id));presetHint.textContent=id==='custom'?'Zadejte vlastní díly obalu.':presets[id].caption;}
  function setCustom(){showPreset('custom');}
  function refreshRows(){
   const list=[...rowsHost.children];list.forEach((row,i)=>{const inputs=row.querySelectorAll('input,select');['Název dílu','Materiál','Hmotnost před (g)','Hmotnost po (g)'].forEach((t,k)=>inputs[k]?.setAttribute('aria-label',t+' '+(i+1)));const remove=row.querySelector('button');remove.disabled=list.length<=1;remove.setAttribute('aria-label','Odebrat díl '+(i+1));});add.disabled=list.length>=4;
  }
  function addRow(row){
   const el=make('div','bema-eco-part-row'),name=input('Název dílu',row[0]),material=select('Materiál',[['PET','PET'],['PE','PE'],['PP','PP']]),before=input('Hmotnost před (g)',row[2],true),after=input('Hmotnost po (g)',row[3],true);
   material.value=row[1];const remove=button('×',()=>{if(rowsHost.children.length<=1)return;el.remove();setCustom();refreshRows();update();},'bema-eco-remove');
   for(const e of [name,material,before,after]){e.addEventListener('input',()=>{setCustom();update();});e.addEventListener('change',()=>{setCustom();update();});}
   el.append(name,material,before,after,remove);rowsHost.append(el);
  }
  function applyPreset(id){
   const p=presets[id];rowsHost.replaceChildren();p.rows.forEach(addRow);beverage.checked=p.beverage;volume.value=p.volume;colour.value='transparentni';rpet.value=String(p.rpet);showPreset(id);refreshRows();update();
  }
  function invalid(el,bad){if(bad)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');}
  function update(){
   const n=whole(qty.value,100000000),v=whole(volume.value,20000),share=Number(rpet.value),drink=beverage.checked;
   colourField.hidden=!drink;rpetBox.hidden=!drink||v===null||v>3000;over.hidden=!drink||v===null||v<=3000;rpetOut.textContent=fmt(share)+' %';
   invalid(qty,n===null);invalid(volume,v===null);
   for(const [val,b] of qtyButtons)b.setAttribute('aria-pressed',String(n===val));
   let ok=true;const rows=[...rowsHost.children].map(el=>{
    const [name,material,before,after]=el.querySelectorAll('input,select');const x=grams(before.value),y=grams(after.value);invalid(before,x===null);invalid(after,y===null);if(x===null||y===null)ok=false;return {label:name.value,material:material.value,before:x??0,after:y??0};
   });
   if(!rows.length||rows.reduce((s,x)=>s+x.before,0)<=0)ok=false;
   values.hidden=!ok||n===null||v===null;
   if(values.hidden){message.textContent=!ok?'Doplňte platnou hmotnost všech dílů (0–2 000 g, výchozí obal musí mít kladnou hmotnost).':'Zadejte platné množství a objem obalu.';return;}
   const r=calculate(rows,n,drink,v,colour.value,share);
   output('gBefore',fmt(r.gBefore,1,3)+' g');output('gAfter',fmt(r.gAfter,1,3)+' g');
   const diff=Math.round((r.gAfter-r.gBefore)*1e6)/1e6;
   output('difference','Rozdíl na kus: '+(diff>0?'+':diff<0?'−':'')+fmt(Math.abs(diff),1,3)+' g');
   output('tBefore',fmt(r.tBefore,0,6)+' t');output('tAfter',fmt(r.tAfter,0,6)+' t');output('tLabel',r.tDiff<0?'Více plastu':'Méně plastu');output('tDiff',r.tDiff===0?'beze změny':fmt(Math.abs(r.tDiff),0,6)+' t');
   output('feeBefore',fmt(r.feeBefore,2,2)+' Kč');output('feeAfter',fmt(r.feeAfter,2,2)+' Kč');
   const label=result.querySelector('.bema-eco-saving > span');if(label)label.textContent=r.saving<0?'Roční navýšení':'Roční úspora';
   output('saving',fmt(Math.abs(r.saving),2,2)+' Kč');output('percent',fmt(Math.abs(r.percent),1,1)+' %');
   const percent=result.querySelector('[data-bema-eco-value="percent"]');percent?.classList.toggle('is-negative',r.saving<=0);
   const max=Math.max(r.gBefore,r.gAfter,.0001);
   for(const [key,num] of [['before',r.gBefore],['after',r.gAfter]]){const bar=result.querySelector('[data-bema-eco-bar="'+key+'"]');if(bar)bar.style.transform='scaleX('+num/max+')';}
   message.textContent=r.saving<0?'Nový obal má při zadaných parametrech vyšší poplatek.':r.saving===0?'Roční poplatek zůstává stejný.':r.tDiff<=0?'Úsporu přináší změna sazby a podíl recyklátu, nikoli odlehčení.':'';
  }
  for(const e of [beverage,volume,colour,rpet]){e.addEventListener('input',()=>{setCustom();update();});e.addEventListener('change',()=>{setCustom();update();});}
  qty.addEventListener('input',update);qty.addEventListener('change',update);
  qty.addEventListener('blur',()=>{const n=whole(qty.value,100000000);if(n!==null)qty.value=fmt(n);});
  volume.addEventListener('blur',()=>{const n=whole(volume.value,20000);if(n!==null)volume.value=fmt(n);});
  applyPreset('klaudie');
 }
 function initVideo(root){
  const host=rootQ(root,'[data-bema-eco-video]'),button=host?.querySelector('button');if(!host||!button)return;
  button.addEventListener('click',()=>{
   if(host.querySelector('video'))return;
   const video=make('video');video.controls=true;video.playsInline=true;video.preload='metadata';video.setAttribute('aria-label','Ekodesign ve výrobě');const poster=host.querySelector('img');if(poster)video.poster=poster.src;
   video.src=host.dataset.bemaEcoVideo;
   video.addEventListener('error',()=>{video.remove();button.hidden=false;button.textContent='↻';button.setAttribute('aria-label','Zkusit přehrát video znovu');},{once:true});
   host.append(video);button.hidden=true;video.play().catch(()=>{});
  });
 }
 function initStrip(root){
  const strip=rootQ(root,'[data-bema-eco-strip]'),prev=rootQ(root,'[data-bema-eco-prev]'),next=rootQ(root,'[data-bema-eco-next]'),status=rootQ(root,'[data-bema-eco-strip-status]');if(!strip)return;
  const cards=[...strip.querySelectorAll('[data-bema-eco-product]')];if(!cards.length)return;
  const sync=()=>{const max=strip.scrollWidth-strip.clientWidth;if(prev)prev.disabled=strip.scrollLeft<=2;if(next)next.disabled=strip.scrollLeft>=max-2;};
  const scroll=dir=>{const card=cards[0];if(!card)return;const gap=parseFloat(getComputedStyle(strip).columnGap)||20;strip.scrollBy({left:dir*(card.getBoundingClientRect().width+gap),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});};
  prev?.addEventListener('click',()=>scroll(-1));next?.addEventListener('click',()=>scroll(1));strip.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);sync();
  let started=false;
  async function enrich(card){
   const slug=card.dataset.bemaEcoProduct,code=card.dataset.bemaEcoCode;if(!slug||!/^[a-z0-9-]+$/.test(slug))return false;
   const path='/'+slug+'/',url=new URL(path,location.origin),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
   try{
    const res=await fetch(url,{credentials:'same-origin',signal:controller.signal});
    if(!res.ok)return false;
    const final=new URL(res.url||url.href);if(final.origin!==location.origin)return false;
    const doc=new DOMParser().parseFromString(await res.text(),'text/html');
    if(!doc.querySelector('#product-detail-form,.p-detail-inner')&&!doc.body.classList.contains('type-detail'))return false;
    const title=doc.querySelector('.p-info-wrapper h1,#content h1,main h1')?.textContent.trim()||'';
    const expected=card.querySelector('.bema-eco-card-body strong')?.textContent||'';
    const actualCode=doc.querySelector('.p-code,.product-code')?.textContent||'';
    if(final.pathname.replace(/\/$/,'')!==url.pathname.replace(/\/$/,'')&&normalize(title)!==normalize(expected)&&(!code||!normalize(actualCode).includes(normalize(code))))return false;
    card.href=final.href;
    const price=doc.querySelector('.p-info-wrapper .price-final,.p-final-price-wrapper .price-final,#product-detail-form .price-final')?.textContent.replace(/\s+/g,' ').trim();
    const label=card.querySelector('.bema-eco-card-price');if(label)label.textContent=price||'Detail produktu';
    const alt=root.querySelector('[data-bema-eco-product-link="'+slug+'"]');if(alt)alt.href=final.href;
    return true;
   }catch{return false;}finally{clearTimeout(timer);}
  }
  async function load(){if(started)return;started=true;let verified=0;for(let i=0;i<cards.length;i+=3){const v=await Promise.all(cards.slice(i,i+3).map(enrich));verified+=v.filter(Boolean).length;}if(status)status.textContent=verified===cards.length?'':'U produktů bez dostupného detailu otevřete katalog PET lahví.';}
  if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();load();}},{rootMargin:'250px'});obs.observe(strip);}else load();
 }
 function init(root){
  if(root.dataset.bemaEcoReady)return;root.dataset.bemaEcoReady='1';
  const content=root.closest('#content,.content-inner,article');
  if(content)for(const h of content.querySelectorAll('h1'))if(!root.contains(h)&&normalize(h.textContent)==='ekodesign')h.classList.add('bema-eco-native-title');
  initCalc(root);initVideo(root);initStrip(root);
 }
 const start=()=>document.querySelectorAll('.bema-eco-page').forEach(init);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 document.addEventListener('ShoptetDOMPageContentLoaded',start);
})();
