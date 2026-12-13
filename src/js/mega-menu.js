
/* MegaSortiment — derive real categories from native Classic navigation, preserve mobile and fallback. */
(() => {
 const desktop=matchMedia('(min-width:992px)');
 const built=new WeakSet(), productCache=new Map();
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const anchor=(data,cls,label)=>{const a=make('a',cls,label||data.name);a.href=data.url;return a;};
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
 const safe=(s,base=location.href,external=false)=>{try{const u=new URL(s,base);return /^https?:$/.test(u.protocol)&&(external||u.origin===location.origin)?u.href:'';}catch{return '';}};
 const icon=(chevron=false)=>{const n='http://www.w3.org/2000/svg',s=document.createElementNS(n,'svg'),p=document.createElementNS(n,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.6');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');p.setAttribute('d',chevron?'M9 6l6 6-6 6':'M9 3h6v4l3 4v9a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-9l3-4z M9 7h6');s.append(p);if(chevron)s.classList.add('bema-mega-chevron');return s;};
 function readLink(a){if(!a)return null;const name=clean(a.textContent),url=safe(a.getAttribute('href')||'');return name&&url?{name,url}:null;}
 function readCategory(li){
  const top=readLink(li.querySelector(':scope > a')),panel=li.querySelector(':scope > .menu-level-2');if(!top||!panel)return null;
  const children=[...panel.children].filter(x=>x.tagName==='LI'&&!x.classList.contains('bema-mega-shell')).map(row=>{
   const links=[...row.querySelectorAll('a[href]')],a=links.find(x=>!x.closest('.menu-level-3')&&clean(x.textContent));const data=readLink(a);if(!data)return null;
   const im=row.querySelector('img'),raw=im?.getAttribute('data-src')||im?.getAttribute('src');data.image=raw?safe(raw,location.href,true):'';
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
  const cats=[...new Map(entries.map(c=>[c.url,c])).values()];if(!cats.length)return;
  const samplesLink=[...document.querySelectorAll('a[href]')].find(a=>/\/vzorky\/?$/.test(a.pathname)&&a.origin===location.origin);
  for(const entry of entries){
   if(entry.li.parentElement!==nav||built.has(entry.panel))continue;
   const shell=make('li','bema-mega-shell'),grid=make('div','bema-mega-grid'),left=make('div'),rail=make('div','bema-mega-rail'),detail=make('div','bema-mega-detail'),feature=make('div','bema-mega-feature');
   left.append(make('span','bema-mega-label','Sortiment'),rail);grid.append(left,detail,feature);
   const bottom=make('div','bema-mega-bottom'),help=make('span','','Nevíte si rady s výběrem obalu? Zavolejte '),phone=make('a','', '+420 733 762 684');phone.href='tel:+420733762684';help.append(phone);const all=anchor(entry,'','Zobrazit sortiment');bottom.append(help,all);shell.append(grid,bottom);
   let active=null,sequence=0,timer;
   const rows=cats.map(cat=>{const a=anchor(cat,'');a.replaceChildren(icon(),make('span','',cat.name),icon(true));a.addEventListener('mouseenter',()=>select(cat));a.addEventListener('focus',()=>select(cat));rail.append(a);return {cat,a};});
   rail.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp'].includes(e.key))return;const i=rows.findIndex(x=>x.a===document.activeElement);if(i<0)return;e.preventDefault();rows[Math.max(0,Math.min(rows.length-1,i+(e.key==='ArrowDown'?1:-1)))].a.focus();});
   function select(cat,load=true){
    if(active===cat&&load)return;active=cat;const seq=++sequence;clearTimeout(timer);
    rows.forEach(x=>{if(x.cat===cat)x.a.setAttribute('aria-current','true');else x.a.removeAttribute('aria-current');});
    const titlebar=make('div','bema-mega-titlebar'),title=make('h2','',cat.name);titlebar.append(title,anchor(cat,'bema-mega-all','Zobrazit vše'));
    const tiles=make('div','bema-mega-tiles'),sub=make('div','bema-mega-subs');
    for(const c of cat.children){const tile=anchor(c,'bema-mega-tile'),plate=make('span','bema-mega-tile-img');if(c.image){const img=make('img');img.src=c.image;img.alt='';img.loading='lazy';img.decoding='async';img.width=44;img.height=44;plate.append(img);}else plate.append(icon());tile.replaceChildren(plate,make('span','',c.name));tiles.append(tile);
     if(c.children.length){const row=make('div','bema-mega-subrow'),links=make('div');for(const child of c.children)links.append(anchor(child));row.append(make('span','',c.name),links);sub.append(row);}
    }
    detail.replaceChildren(titlebar,tiles,sub);all.href=cat.url;
    const teaser=anchor(cat,'bema-mega-product'),imgSource=cat.children.find(c=>c.image);if(imgSource){const im=make('img');im.src=imgSource.image;im.alt='';im.loading='lazy';im.decoding='async';teaser.replaceChildren(im,make('strong','',cat.name),make('span','','Prohlédnout kategorii ↗'));}else teaser.replaceChildren(make('strong','',cat.name),make('span','','Prohlédnout kategorii ↗'));
    const samples=make('div','bema-mega-samples');samples.append(make('strong','','Vzorky zdarma'),make('p','','Vyzkoušejte si obaly před objednávkou.'));if(samplesLink)samples.append(anchor({url:samplesLink.href,name:'Objednat vzorky'}));else samples.append(anchor({url:location.origin+'/vzorky/',name:'Objednat vzorky'}));feature.replaceChildren(teaser,samples);
    if(load)timer=setTimeout(async()=>{if(!entry.li.classList.contains('exp')||seq!==sequence)return;const p=await product(cat);if(!p||seq!==sequence||!entry.li.classList.contains('exp'))return;const im=make('img');im.src=p.image;im.alt='';im.loading='lazy';im.decoding='async';teaser.href=p.url;teaser.replaceChildren(im,make('strong','',p.name));if(p.price)teaser.append(make('span','bema-mega-price',p.price));},180);
   }
   const initial=cats.find(c=>c.url===entry.url)||cats[0];
   select(initial,false);entry.panel.append(shell);entry.panel.classList.add('bema-mega-panel');entry.li.classList.add('bema-mega-native');built.add(entry.panel);
   const observer=new MutationObserver(()=>{if(entry.li.classList.contains('exp')){active=null;select(initial,true);}else{clearTimeout(timer);sequence++;}});
   observer.observe(entry.li,{attributes:true,attributeFilter:['class']});
   if(entry.li.classList.contains('exp')){active=null;select(initial,true);}
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.addEventListener('load',init,{once:true});desktop.addEventListener('change',init);
 document.addEventListener('ShoptetDOMPageContentLoaded',init);
})();
