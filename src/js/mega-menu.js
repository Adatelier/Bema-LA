
/* MegaSortiment — derive real categories from native Classic navigation, preserve mobile and fallback. */
(() => {
 const desktop=matchMedia('(min-width:992px)');
 const built=new WeakSet(), productCache=new Map();
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const anchor=(data,cls,label)=>{const a=make('a',cls,label||data.name);a.href=data.url;return a;};
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
 const safe=(s,base=location.href,external=false)=>{try{const u=new URL(s,base);return /^https?:$/.test(u.protocol)&&(external||u.origin===location.origin)?u.href:'';}catch{return '';}};
 const icon=(chevron=false,kind='')=>{const n='http://www.w3.org/2000/svg',s=document.createElementNS(n,'svg'),p=document.createElementNS(n,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.6');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');const paths={bottle:'M10 2.5h4 M10.2 2.5v3.1c0 1.6-3 2.3-3 5.1V19.5a2 2 0 0 0 2 2h5.6a2 2 0 0 0 2-2V10.7c0-2.8-3-3.5-3-5.1V2.5 M7.2 13.5h9.6',jar:'M5 3.5h14v4H5z M6.2 7.5v11.2a2.3 2.3 0 0 0 2.3 2.3h7a2.3 2.3 0 0 0 2.3-2.3V7.5 M6.2 12.5h11.6',canister:'M4.5 9v9.5a2.5 2.5 0 0 0 2.5 2.5h8.5a2.5 2.5 0 0 0 2.5-2.5V9.5L14.5 6H7a2.5 2.5 0 0 0-2.5 2.5V9 M14.5 6V3.5H17V6 M7.5 11.5h4v3.5h-4z',bucket:'M3.5 7.5h17 M4.8 7.5l1.3 11.2A2.3 2.3 0 0 0 8.4 20.7h7.2a2.3 2.3 0 0 0 2.3-2L19.2 7.5 M4.8 7.5C4.8 3.5 19.2 3.5 19.2 7.5 M6 11h12',closure:'M7 9V7.2A1.2 1.2 0 0 1 8.2 6h7.6A1.2 1.2 0 0 1 17 7.2V9 M5.5 9h13v9.2a2.3 2.3 0 0 1-2.3 2.3H7.8a2.3 2.3 0 0 1-2.3-2.3V9z M9 12.5v5M12 12.5v5M15 12.5v5',pump:'M7 3.5h7.5a1.5 1.5 0 0 1 1.5 1.5v1.5H8.5 M5.5 5H7 M12 6.5v3 M8.5 9.5h7v4h-7z M12 13.5V21',label:'M3 4h12l6 6-11 11-7-7z M7 8h.1',pallet:'M2.5 15.5h19v2.5h-19z M4.5 18v2.5M12 18v2.5M19.5 18v2.5 M5 15.5V6.5h14v9 M5 11h14',other:'M3 4h18v16H3z M3 9h18 M9 4v5'};p.setAttribute('d',chevron?'M9 6l6 6-6 6':paths[kind]||paths.bottle);s.append(p);if(chevron)s.classList.add('bema-mega-chevron');return s;};
 function kind(c){const n=new URL(c.url).pathname;return /kbelik/.test(n)&&!/kanystry-a-kbeliky/.test(n)?'bucket':/kanystr/.test(n)?'canister':/uzaver|vick/.test(n)?'closure':/doz|kelim/.test(n)?'jar':/pump|rozpras|airless/.test(n)?'pump':/prislusen|etiket/.test(n)?'label':/palet|prolozk/.test(n)?'pallet':/ostatni|preform/.test(n)?'other':'bottle';}
 function readLink(a){if(!a)return null;const name=clean(a.textContent),url=safe(a.getAttribute('href')||'');return name&&url?{name,url}:null;}
 function readCategory(li){
  const top=readLink(li.querySelector(':scope > a')),panel=li.querySelector(':scope > .menu-level-2');if(!top||!panel)return null;
  const children=[...panel.children].filter(x=>x.tagName==='LI'&&!x.classList.contains('bema-mega-shell')).map(row=>{
   const links=[...row.querySelectorAll('a[href]')],a=links.find(x=>!x.closest('.menu-level-3')&&clean(x.textContent));const data=readLink(a);if(!data)return null;
   const im=row.querySelector('img'),raw=im?.getAttribute('data-src')||im?.getAttribute('src');data.image=raw&&!/folder\.svg(?:\?|$)/i.test(raw)?safe(raw,location.href,true):'';
   data.children=[...row.querySelectorAll('.menu-level-3 a[href]')].map(readLink).filter(Boolean);return data;
  }).filter(Boolean);
  return children.length?{...top,children,panel,li}:null;
 }
 function product(cat){
  if(productCache.has(cat.url))return productCache.get(cat.url);
  const promise=(async()=>{try{const res=await fetch(cat.url,{credentials:'same-origin'});if(!res.ok)return null;const doc=new DOMParser().parseFromString(await res.text(),'text/html');for(const p of doc.querySelectorAll('#products .product .p,.products .product .p')){const a=p.querySelector('.name[href]'),im=p.querySelector('.image img'),data=a&&readLink(a);if(!data||!im)continue;const raw=im.getAttribute('data-src')||im.getAttribute('src');const image=raw?safe(raw,res.url,true):'';if(!image)continue;return {...data,image,price:clean(p.querySelector('.price-final')?.textContent)};}return null;}catch{return null;}})();productCache.set(cat.url,promise);return promise;
 }
 function init(){
  if(!desktop.matches)return;
  const header=document.querySelector('#header'),nav=header?.querySelector('#navigation .navigation-in > .menu-level-1');if(!nav)return;
  const entries=[...nav.children,...header.querySelectorAll('.menu-helper > .menu-level-1 > li')].map(readCategory).filter(Boolean);
  if(!entries.length)return;
  const samplesLink=[...nav.querySelectorAll('a[href]')].find(a=>/\/vzorky-zdarma\/?$/.test(a.pathname)&&a.origin===location.origin)||[...document.querySelectorAll('a[href]')].find(a=>/\/vzorky\/?$/.test(a.pathname)&&a.origin===location.origin);
  for(const entry of entries){
   if(entry.li.parentElement!==nav||built.has(entry.panel))continue;
   if(!/\/(e-shop|obaly-podle-pouziti)\/?$/.test(new URL(entry.url).pathname))continue;
   const sector=/\/obaly-podle-pouziti\/?$/.test(new URL(entry.url).pathname);
   const order=['/lahve/','/plastove-dozy--kelimky/','/kanystry-a-kbeliky-2l-25l/','/kbeliky/','/uzavery--pumpy-a-prislusenstvi/','/pumpicky-rozprasovace-davkovace/','/prislusenstvi/','/prepravni-obaly-a-palety/','/ostatni/'];
   const rank=x=>{const i=order.indexOf(new URL(x.url).pathname);return i<0?999:i;};
   const cats=[...entry.children].sort((a,b)=>sector?0:rank(a)-rank(b)).map(c=>({...c,children:c.children.map(x=>({...x,children:[]}))}));
   if(!cats.length)continue;
   const shell=make('li','bema-mega-shell'),grid=make('div','bema-mega-grid'),left=make('div'),rail=make('div','bema-mega-rail'),detail=make('div','bema-mega-detail'),feature=make('div','bema-mega-feature');
   left.append(rail);grid.append(left,detail,feature);
   const bottom=make('div','bema-mega-bottom'),help=make('span','','Nevíte si rady s výběrem obalu? Zavolejte '),phone=make('a','', '+420 733 762 684');phone.href='tel:+420733762684';help.append(phone);const all=anchor(entry,'','Zobrazit sortiment');bottom.append(help,all);shell.append(grid,bottom);
   let active=null,sequence=0,timer;
   const rows=cats.map(cat=>{const a=anchor(cat,'');a.replaceChildren(icon(false,kind(cat)),make('span','bema-mega-rail-name',cat.name),icon(true));a.addEventListener('mouseenter',()=>select(cat));a.addEventListener('focus',()=>select(cat));rail.append(a);return {cat,a};});
   const extras=make('div','bema-mega-rail-extras');const news=[...document.querySelectorAll('a[href]')].find(a=>a.origin===location.origin&&a.pathname==='/novinky/');if(news)extras.append(anchor({url:news.href,name:'Novinky'}));left.append(extras);
   rail.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp'].includes(e.key))return;const i=rows.findIndex(x=>x.a===document.activeElement);if(i<0)return;e.preventDefault();rows[Math.max(0,Math.min(rows.length-1,i+(e.key==='ArrowDown'?1:-1)))].a.focus();});
   function select(cat,load=true){
    if(active===cat&&load)return;active=cat;const seq=++sequence;clearTimeout(timer);
    rows.forEach(x=>{if(x.cat===cat)x.a.setAttribute('aria-current','true');else x.a.removeAttribute('aria-current');});
    const titlebar=make('div','bema-mega-titlebar'),title=make('h2','',cat.name);titlebar.append(title,anchor(cat,'bema-mega-all','Zobrazit vše'));
    const tiles=make('div','bema-mega-tiles'),sub=make('div','bema-mega-subs');tiles.style.setProperty('--bema-mega-cols',Math.min(3,Math.max(1,cat.children.length)));
    for(const c of cat.children){const tile=anchor(c,'bema-mega-tile'),plate=make('span','bema-mega-tile-img');if(c.image){const img=make('img');img.src=c.image;img.alt='';img.loading='lazy';img.decoding='async';img.width=44;img.height=44;plate.append(img);}else plate.append(icon(false,kind(c)));tile.replaceChildren(plate,make('span','',c.name));tiles.append(tile);
     if(c.children.length){const row=make('div','bema-mega-subrow'),links=make('div');for(const child of c.children)links.append(anchor(child));row.append(make('span','',c.name),links);sub.append(row);}
    }
    detail.replaceChildren(titlebar,tiles,sub);all.href=entry.url;if(!cat.children.length)detail.append(anchor(cat,'bema-mega-all','Prohlédnout produkty v kategorii'));
    const teaser=anchor(cat,'bema-mega-product'),imgSource=cat.children.find(c=>c.image);if(imgSource){const im=make('img');im.src=imgSource.image;im.alt='';im.loading='lazy';im.decoding='async';teaser.replaceChildren(im,make('strong','',cat.name),make('span','','Prohlédnout kategorii ↗'));}else teaser.replaceChildren(make('strong','',cat.name),make('span','','Prohlédnout kategorii ↗'));
    const samples=make('div','bema-mega-samples');samples.append(make('strong','','Vzorky zdarma'),make('p','','Vyzkoušejte si obaly před objednávkou.'));if(samplesLink)samples.append(anchor({url:samplesLink.href,name:'Objednat vzorky'}));else samples.append(anchor({url:location.origin+'/vzorky/',name:'Objednat vzorky'}));feature.replaceChildren(teaser,samples);
    if(load)timer=setTimeout(async()=>{if(!entry.li.classList.contains('bema-mega-open')||seq!==sequence)return;const p=await product(cat);if(!p||seq!==sequence||!entry.li.classList.contains('bema-mega-open'))return;const im=make('img');im.src=p.image;im.alt='';im.loading='lazy';im.decoding='async';teaser.href=p.url;teaser.replaceChildren(im,make('strong','',p.name));if(p.price)teaser.append(make('span','bema-mega-price',p.price));},180);
   }
   const initial=cats[0];
   if(sector){grid.classList.add('bema-mega-sector-grid');const sectorTiles=make('div','bema-mega-sector-tiles');for(const cat of cats){const tile=anchor(cat,'bema-mega-sector-tile');const slug=new URL(cat.url).pathname.replace(/^\/|\/$/g,'');const im=make('img');im.alt='';im.loading='lazy';im.decoding='async';im.src='/user/documents/upload/bema-'+slug+'.webp';im.addEventListener('error',()=>im.remove(),{once:true});tile.replaceChildren(im,make('span','bema-mega-sector-title',cat.name),make('span','bema-mega-sector-arrow','↗'));sectorTiles.append(tile);}const shortcuts=make('div','bema-mega-sector-shortcuts');shortcuts.append(make('strong','','Další možnosti'));for(const [path,label] of [['/pripadove-studie/','Všechny případové studie'],['/pro-startupy/','Pro startupy a malé značky'],['/potisk-a-branding/','Potisk a branding'],['/ekodesign/','Ekodesign']]){const link=[...document.querySelectorAll('a[href]')].find(a=>a.origin===location.origin&&a.pathname===path);if(link)shortcuts.append(anchor({url:link.href,name:label}));}const study=[...document.querySelectorAll('a[href]')].find(a=>a.origin===location.origin&&/uklid-si-567ml/.test(a.pathname));if(study){const card=anchor({url:study.href,name:'UKLIĎ SI 567 ml: vlastní tvar pro drogistickou řadu'},'bema-mega-product');const im=make('img');im.src='/user/documents/upload/bema-case-uklid-si-567ml.webp';im.alt='';im.loading='lazy';im.addEventListener('error',()=>im.remove(),{once:true});card.prepend(im);shortcuts.prepend(card);}grid.replaceChildren(sectorTiles,shortcuts);bottom.remove();}else select(initial,false);entry.panel.append(shell);entry.panel.classList.add('bema-mega-panel');entry.li.classList.add('bema-mega-native');built.add(entry.panel);
   const trigger=entry.li.querySelector(':scope > a');
   let closeTimer=0;
   const close=()=>{clearTimeout(closeTimer);entry.li.classList.remove('bema-mega-open');trigger?.setAttribute('aria-expanded','false');clearTimeout(timer);sequence++;};
   const open=()=>{if(!desktop.matches)return;clearTimeout(closeTimer);if(entry.li.classList.contains('bema-mega-open'))return;for(const other of nav.querySelectorAll('.bema-mega-open')){other.classList.remove('bema-mega-open');other.querySelector(':scope > a')?.setAttribute('aria-expanded','false');}entry.li.classList.add('bema-mega-open');trigger?.setAttribute('aria-expanded','true');if(!sector){active=null;select(initial,true);}};
   const delayed=()=>{clearTimeout(closeTimer);closeTimer=setTimeout(()=>{if(!entry.li.matches(':hover')&&!entry.li.contains(document.activeElement))close();},180);};
   trigger?.setAttribute('aria-expanded','false');
   entry.li.addEventListener('mouseenter',open);
   entry.li.addEventListener('mouseleave',delayed);
   entry.panel.addEventListener('mouseenter',open);
   entry.panel.addEventListener('mouseleave',delayed);
   entry.li.addEventListener('focusin',open);
   entry.li.addEventListener('focusout',delayed);
   trigger?.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&desktop.matches){e.preventDefault();open();shell.querySelector('a')?.focus();}});
   entry.li.addEventListener('keydown',e=>{if(e.key==='Escape'&&entry.li.classList.contains('bema-mega-open')){e.preventDefault();trigger?.focus();close();}});
   document.addEventListener('pointerdown',e=>{if(!entry.li.contains(e.target))close();});
   desktop.addEventListener('change',()=>{if(!desktop.matches)close();});
   if(entry.li.matches(':hover'))open();
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.addEventListener('load',init,{once:true});desktop.addEventListener('change',init);
 document.addEventListener('ShoptetDOMPageContentLoaded',init);
})();
