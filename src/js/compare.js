
/* Header controls + comparison, native Shoptet product detail data. */
(()=>{
const MAX=4,KEY='bema-compare-v1',host=location.origin;
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
const fold=s=>norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[:：]$/,'').trim();
const url=(s,base=host)=>{try{const u=new URL(s,base);return u.origin===host&&/^https?:$/.test(u.protocol)?u.origin+u.pathname:''}catch{return ''}};
const imgurl=(s,base=host)=>{try{const u=new URL(s,base);return /^https?:$/.test(u.protocol)?u.href:''}catch{return ''}};
const paths={bag:'M6 7h12l2 14H4L6 7z M9 9V6a3 3 0 0 1 6 0v3',user:'M20 21v-2a7 7 0 0 0-7-7h-2a7 7 0 0 0-7 7v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',scale:'M12 3v18 M7 21h10 M3 7l9-3 9 3 M3 7l-3 7h6L3 7 M21 7l-3 7h6l-3-7 M0 14a3 3 0 0 0 6 0 M18 14a3 3 0 0 0 6 0'};
function icon(kind){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(svg.namespaceURI,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','22');svg.setAttribute('height','22');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.75');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');p.setAttribute('d',paths[kind]);svg.append(p);return svg;}
let items=[];try{const raw=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(raw))items=raw.filter(x=>x&&typeof x.url==='string'&&url(x.url)===x.url&&typeof x.name==='string').slice(0,MAX);}catch{}
const cache=new Map();let busy=false,noticeTimer,dialog,bar,onlyDiff=false,renderSeq=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(items));}catch{}sync();}
function btn(label,fn,cls){const b=make('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
function link(href,label,cls){const a=make('a',cls,label);a.href=href;return a;}
function image(src){const im=make('img');im.alt='';im.loading='lazy';im.decoding='async';if(src&&imgurl(src))im.src=src;return im;}
function toast(msg,replacement){let t=document.querySelector('.bema-cmp-notice');if(!t){t=make('div','bema-cmp-notice');t.setAttribute('role','status');document.body.append(t);}t.replaceChildren(make('span','',msg));if(replacement)t.append(btn('Nahradit výběr',()=>{items=[replacement];save();t.hidden=true;},'bema-cmp-action'));t.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>t.hidden=true,6500);}
function parse(doc,base){const root=doc.querySelector('#product-detail-form')||doc.querySelector('.p-detail-inner');if(!root&&!doc.body.classList.contains('type-detail'))throw Error('Not product detail');
const name=norm(doc.querySelector('.p-info-wrapper h1,#content h1,main h1')?.textContent);
const im=doc.querySelector('.p-image img,.p-image-wrapper img');
const rows=new Map();
const add=(label,value)=>{label=norm(label).replace(/[:：]\s*$/,'');value=norm(value);const k=fold(label);if(!k||!value||value==='–'||value==='—')return;if(!rows.has(k))rows.set(k,{label,value});else if(rows.get(k).value!==value&&!rows.get(k).value.split(' · ').includes(value))rows.get(k).value+=' · '+value;};
for(const tr of doc.querySelectorAll('.detail-parameters tr,.extended-description tr,.p-parameters tr,.p-detail-parameters tr,#product-detail-form .parameters tr,.param-table tr,[data-testid="productParameters"] tr')){const cells=[...tr.querySelectorAll(':scope > th,:scope > td')];if(cells.length>=2)add(cells[0].textContent,cells.slice(1).map(x=>norm(x.textContent)).join(' '));}
for(const dl of doc.querySelectorAll('.detail-parameters dl,.extended-description dl,.p-parameters dl')){for(const dt of dl.querySelectorAll('dt'))if(dt.nextElementSibling?.tagName==='DD')add(dt.textContent,dt.nextElementSibling.textContent);}
const code=norm(doc.querySelector('.p-info-wrapper .p-code,.p-detail-inner .p-code,.product-code')?.textContent);
const price=norm(doc.querySelector('.p-info-wrapper .price-final,.p-final-price-wrapper .price-final,#product-detail-form .price-final')?.textContent);
const stock=norm(doc.querySelector('.p-info-wrapper .availability-value,.p-info-wrapper .availability,.p-detail-inner .availability-value')?.textContent);
if(code)add('Kód produktu',code);if(price)add('Cena',price);if(stock)add('Dostupnost',stock);
const crumbs=[...doc.querySelectorAll('.breadcrumbs a[href],#breadcrumbs a[href],[itemtype*="BreadcrumbList"] a[href]')].map(a=>({url:url(a.getAttribute('href'),base),name:norm(a.textContent)})).filter(a=>a.url&&a.url!==host+'/'&&a.url!==url(base)&&a.url!==host+'/e-shop/');
const category=crumbs.at(-1)||null;
return {url:url(base),name,image:im?imgurl(im.getAttribute('data-src')||im.getAttribute('src'),base):'',category,rows:[...rows.values()]};}
async function detail(item){if(cache.has(item.url))return cache.get(item.url);const p=(async()=>{if(document.body.classList.contains('type-detail')&&url(location.href)===item.url)return parse(document,location.href);const res=await fetch(item.url,{credentials:'same-origin'});if(!res.ok||url(res.url)!==item.url)throw Error('Product unavailable');return parse(new DOMParser().parseFromString(await res.text(),'text/html'),res.url);})();cache.set(item.url,p);try{return await p;}catch(e){cache.delete(item.url);throw e;}}
function listingCategory(){
 if(!document.body.classList.contains('type-category'))return null;
 const pathname=url(location.href);if(!pathname)return null;
 const name=norm(document.querySelector('#content .category-top h1,#content h1,main h1')?.textContent);
 return {url:pathname,name:name||'Kategorie'};
}
function catalogGroup(category){
 if(!category?.url)return null;
 const key=url(category.url);if(!key)return null;
 const pathname=new URL(key).pathname.replace(/\/$/,'');
 const groups=[
 ['/lahve','/pet-lahve','/lahve-hdpe-pp','/lahvicky-do-100-ml','/lahve-dle-objemu','/sklenene-lahvicky-a-kapatka'],
 ['/plastove-dozy--kelimky','/dozy-pet-na-potraviny--drogerii--farmacii--rybarstvi-typ-23','/dozy-pet-na-potraviny--drogerii--farmacii--rybarstvi-typ-27','/dozy-pet-na-potraviny-a-drogerii-typ-35','/dozy-hdpe','/dozy-pp-na-kosmetiku-typ-26','/salatove-kelimky-gastroobaly'],
 ['/kanystry-a-kbeliky-2l-25l','/kanystry-hdpe','/kanystry-pet'],
 ['/kbeliky'],
 ['/uzavery--pumpy-a-prislusenstvi','/sroubovaci-uzavery','/davkovaci-uzavery','/uzavery-na-dozy','/specialni-uzavery'],
 ['/pumpicky-rozprasovace-davkovace','/pumpicky--pumpy','/rozprasovace-a-mini-rozprasovace','/davkovac-airless'],
 ['/prislusenstvi','/plastove-odmerky'],['/prepravni-obaly-a-palety','/papirove-prolozky-a-vika'],['/ostatni','/preformy']
 ];
 const direct=groups.find(g=>g.includes(pathname));return direct?direct[0]:null;
}
function sameCategory(a,b){
 const ac=a.category,bc=b.category;
 if(!ac?.url||!bc?.url)return true;
 if(url(ac.url)?.replace(/\/$/,'')===url(bc.url)?.replace(/\/$/,''))return true;
 const ag=catalogGroup(ac),bg=catalogGroup(bc);
 // A known different product group is a real conflict; unknown breadcrumbs are not.
 return !ag||!bg||ag===bg;
}
function toggle(item){
 if(items.some(x=>x.url===item.url)){items=items.filter(x=>x.url!==item.url);save();return;}
 if(items.length>=MAX){toast('Porovnat lze nejvýše 4 produkty.');return;}
 const selected={url:item.url,name:item.name,image:item.image,category:item.category||listingCategory()||null};
 if(items.some(x=>!sameCategory(x,selected))){toast('Porovnávat lze produkty ze stejné skupiny sortimentu.',selected);return;}
 // Selection must not depend on a network request or the detail breadcrumb.
 items.push(selected);save();
 detail(item).then(p=>{
  const current=items.find(x=>x===selected);if(!current)return;
  current.name=p.name||current.name;current.image=p.image||current.image;
  if(!current.category)current.category=p.category;
  save();
 }).catch(()=>{});
}
function remove(u){items=items.filter(x=>x.url!==u);save();}
function compareButton(item){const b=btn('',()=>toggle(item),'bema-cmp-toggle');b.dataset.bemaCmpUrl=item.url;b.title='Porovnat';b.setAttribute('aria-label','Porovnat '+item.name);b.append(icon('scale'),make('span','','Porovnat'));return b;}
function enhance(){for(const p of document.querySelectorAll('.products .product .p,[id^="products-"] .product .p')){if(p.querySelector('.bema-cmp-toggle'))continue;const a=p.querySelector('.name[href]'),im=p.querySelector('.image img');const u=a&&url(a.getAttribute('href'));if(!u)continue;const item={url:u,name:norm(a.textContent),image:im?imgurl(im.getAttribute('data-src')||im.getAttribute('src')):'',category:listingCategory()};const b=compareButton(item);b.classList.add('bema-cmp-card-toggle');p.append(b);}
if(document.body.classList.contains('type-detail')){const box=document.querySelector('.p-info-wrapper'),h=box?.querySelector('h1')||document.querySelector('#content h1');if(box&&h&&!box.querySelector('.bema-cmp-toggle')){const b=compareButton({url:url(location.href),name:norm(h.textContent),image:''});b.classList.add('bema-cmp-detail-toggle');const tools=box.querySelector('.p-tools,.add-to-cart');if(tools)tools.after(b);else box.append(b);}}
header();syncButtons();}
function header(){const h=document.querySelector('#header'),nav=h?.querySelector('.navigation-buttons');if(!nav)return;const cart=nav.querySelector('.cart-count');if(cart&&!cart.querySelector('.bema-header-bag')){const i=icon('bag');i.classList.add('bema-header-bag');cart.prepend(i);cart.classList.add('bema-header-icon');cart.setAttribute('aria-label','Nákupní košík');}
if(!nav.querySelector('.bema-header-compare')){const b=btn('',openCompare,'bema-header-icon bema-header-compare');b.append(icon('scale'),make('span','bema-header-count'));b.title='Porovnání';nav.insertBefore(b,cart||null);}
if(!nav.querySelector('.bema-header-account')){const wrap=make('div','bema-header-account'),b=btn('',()=>{const show=panel.hidden;panel.hidden=!show;b.setAttribute('aria-expanded',String(show));},'bema-header-icon');b.append(icon('user'));b.title='Účet';b.setAttribute('aria-label','Účet');b.setAttribute('aria-expanded','false');const panel=make('div','bema-header-account-panel');panel.hidden=true;
const login=document.querySelector('.top-navigation-bar .login-link,.top-navigation-bar [data-target="login"],.top-navigation-bar a[href*="/login/"]');
const account=document.querySelector('.top-navigation-bar a[href*="/klient/"]');
const logout=document.querySelector('.top-navigation-bar a[href*="logout"],.top-navigation-bar a[href*="Logout"]');
if(account&&logout){panel.append(link(account.href,'Můj účet'),link(logout.href,'Odhlásit se'));}else{const sign=link('/login/?backTo='+encodeURIComponent(location.pathname+location.search),'Přihlásit se');if(login)sign.addEventListener('click',e=>{e.preventDefault();panel.hidden=true;b.setAttribute('aria-expanded','false');login.click();});panel.append(sign,link('/registrace/','Registrovat firmu'),link('/b2b/','Co nabízí B2B zóna'));}
wrap.append(b,panel);nav.insertBefore(wrap,cart||null);document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target)){panel.hidden=true;b.setAttribute('aria-expanded','false');}});wrap.addEventListener('keydown',e=>{if(e.key==='Escape'){panel.hidden=true;b.setAttribute('aria-expanded','false');b.focus();}});}
}
function syncButtons(){for(const b of document.querySelectorAll('[data-bema-cmp-url]')){const on=items.some(x=>x.url===b.dataset.bemaCmpUrl);b.setAttribute('aria-pressed',String(on));const s=b.querySelector('span');if(s)s.textContent=on?'V porovnání':'Porovnat';}for(const b of document.querySelectorAll('.bema-header-compare')){b.setAttribute('aria-label','Porovnání, '+items.length+' produktů');const n=b.querySelector('.bema-header-count');n.textContent=items.length;n.hidden=!items.length;}}
function sync(){syncButtons();if(!bar){bar=make('aside','bema-cmp-bar');bar.setAttribute('aria-label','Porovnání produktů');document.body.append(bar);}bar.hidden=!items.length||!!dialog?.open;bar.replaceChildren();if(items.length){const label=make('div','bema-cmp-bar-label');label.append(make('strong','','Porovnání'),make('small','',items[0].category?.name||''));const slots=make('div','bema-cmp-slots');for(let i=0;i<MAX;i++){const slot=make('div','bema-cmp-slot'),p=items[i];if(p){const a=link(p.url,'');a.setAttribute('aria-label',p.name);a.append(image(p.image));slot.append(a,btn('×',()=>remove(p.url),'bema-cmp-remove'));}else slot.append(make('span','','+'));slots.append(slot);}const go=btn('Porovnat ('+items.length+')',openCompare,'bema-btn bema-btn-dark');go.disabled=items.length<2;bar.append(label,slots,btn('Vymazat',()=>{items=[];save();},'bema-cmp-clear'),go);}if(dialog?.open)renderCompare();}
function group(label){const k=fold(label);return /cena|price|sleva/.test(k)?'Ceny':/dostupnost|sklad/.test(k)?'Dostupnost':/palet|baleni|karton|prolozk|doprava|kus.*bal/.test(k)?'Balení a doprava':/objem|material|hrdlo|zavit|barva|vyska|sirka|prumer|hmotnost|rozmer|delka|tvar|tloustka/.test(k)?'Tvar a rozměry':'Další technické a filtrační parametry';}
function openCompare(){if(!dialog){dialog=make('dialog','bema-cmp-dialog');dialog.setAttribute('aria-label','Porovnání produktů');dialog.addEventListener('close',()=>{if(bar)bar.hidden=!items.length;});document.body.append(dialog);}if(!dialog.open){dialog.showModal();if(bar)bar.hidden=true;}renderCompare();}
async function renderCompare(){const token=++renderSeq;const snapshot=items.slice();const wrap=make('div','bema-cmp-page'),head=make('div','bema-cmp-head'),title=make('h1','','Porovnání produktů'),close=btn('×',()=>dialog.close(),'bema-cmp-close');close.setAttribute('aria-label','Zavřít porovnání');head.append(title,close);wrap.append(head);dialog.replaceChildren(wrap);
if(!snapshot.length){wrap.append(make('h2','','Porovnání je prázdné.'),make('p','','Na kartě produktu klikněte na Porovnat. Porovnat můžete až 4 produkty.'),link('/pet-lahve/','Prohlédnout PET lahve','bema-btn bema-btn-primary'));return;}
const actions=make('div','bema-cmp-actions');const diff=make('label','bema-cmp-switch'),check=make('input');check.type='checkbox';check.checked=onlyDiff&&snapshot.length>1;check.disabled=snapshot.length<2;diff.append(check,make('span','','Jen rozdíly'));actions.append(btn('Vyprázdnit porovnání',()=>{items=[];onlyDiff=false;save();},'bema-cmp-clear'),diff);wrap.append(actions);if(snapshot.length===1)wrap.append(make('p','','Přidejte ještě alespoň jeden produkt.'));const status=make('p','bema-cmp-status','Načítání parametrů…');status.setAttribute('role','status');wrap.append(status);
const results=await Promise.allSettled(snapshot.map(detail));if(token!==renderSeq||!dialog.open)return;
const models=results.map((r,i)=>r.status==='fulfilled'?r.value:{...snapshot[i],rows:[],error:true});const scroller=make('div','bema-cmp-table-scroll'),table=make('table','bema-cmp-table'),thead=make('thead'),tr=make('tr'),label=make('th','','Parametr');label.scope='col';tr.append(label);
for(const [i,p] of models.entries()){const cell=make('th');cell.scope='col';const card=make('div','bema-cmp-product');card.append(btn('×',()=>remove(snapshot[i].url),'bema-cmp-remove'),link(p.url,'','bema-cmp-image'));card.lastElementChild.append(image(p.image||snapshot[i].image));card.append(link(p.url,p.name||snapshot[i].name,'bema-cmp-name'));if(p.error)card.append(make('small','','Parametry se nepodařilo načíst.'));card.append(link(p.url,'Detail produktu','bema-btn bema-btn-dark'));cell.append(card);tr.append(cell);}
if(snapshot.length<MAX){const cell=make('th');cell.scope='col';const add=link(snapshot[0].category?.url||'/e-shop/','+ Přidat produkt','bema-cmp-add-slot');cell.append(add);tr.append(cell);}thead.append(tr);table.append(thead);
const keys=new Map();for(const p of models)for(const row of p.rows)if(!keys.has(fold(row.label)))keys.set(fold(row.label),row.label);
const groups=['Tvar a rozměry','Balení a doprava','Ceny','Dostupnost','Další technické a filtrační parametry'];const groupNodes=[];let equal=0;
for(const g of groups){const body=make('tbody'),heading=make('tr','bema-cmp-group'),th=make('th','',g);th.colSpan=tr.children.length;heading.append(th);body.append(heading);const rows=[];for(const [key,name] of keys){if(group(name)!==g)continue;const values=models.map(p=>p.rows.find(r=>fold(r.label)===key)?.value||'');const differs=new Set(values.map(fold)).size>1||models.some(p=>p.error);const row=make('tr',differs?'bema-cmp-different':'bema-cmp-equal'),nameCell=make('th','',name);nameCell.scope='row';row.append(nameCell);for(const v of values)row.append(make('td','',v||'—'));if(snapshot.length<MAX)row.append(make('td'));body.append(row);rows.push({row,differs});if(!differs)equal++;}if(rows.length){table.append(body);groupNodes.push({body,rows});}}
scroller.append(table);wrap.append(scroller,make('p','bema-cmp-foot','Porovnat lze až 4 produkty. Pomlčka znamená, že údaj není vyplněn nebo dostupný.'));
const apply=()=>{for(const {body,rows} of groupNodes){for(const x of rows)x.row.hidden=onlyDiff&&snapshot.length>1&&!x.differs;body.hidden=rows.every(x=>x.row.hidden);}status.textContent=(models.some(p=>p.error)?'Některé produkty se nepodařilo načíst. ':'')+(!keys.size?'Nejsou dostupné žádné parametry.':onlyDiff&&snapshot.length>1?'Skryté shodné řádky: '+equal+'.':'');};check.addEventListener('change',()=>{onlyDiff=check.checked;apply();});apply();}
function init(){enhance();sync();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('load',enhance,{once:true});for(const ev of ['ShoptetDOMPageContentLoaded','ShoptetDOMPageMoreProductsLoaded','ShoptetDOMCartContentLoaded'])document.addEventListener(ev,enhance);if(window.jQuery)window.jQuery(document).on('ShoptetDOMPageContentLoaded ShoptetDOMPageMoreProductsLoaded ShoptetDOMCartContentLoaded',enhance);
})();
