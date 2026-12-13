
/* Enhance native filter UI without replacing Shoptet request handlers. */
(()=>{
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const colors={cira:'#e6edf2',transparentni:'#e6edf2',bila:'#fff',cerna:'#171b20',modra:'#2f6fb5',zelena:'#3e8e5a',cervena:'#c8202b',zluta:'#f2c230',ruzova:'#e891b7',fialova:'#794d9b',oranzova:'#ed8529',hneda:'#805334',zlata:'#c9a64a',stribrna:'#b8c3ce',seda:'#808080',bezova:'#dfcbb1',perletova:'#e9e3df'};
const states=new Map();
function group(section){
 if(section.dataset.bemaFilterGroup)return;
 const title=section.querySelector('h4,h3,.filter-section-title');
 if(!title||title.querySelector('a,button,input,select'))return;
 const label=title.textContent.trim(),key=fold(label);
 if(!key)return;
 section.dataset.bemaFilterGroup=key;
 const candidates=[...section.querySelectorAll('input[type=checkbox]')];
 const rows=[...new Set(candidates.map(i=>{const p=i.closest('li,.filter-option,.filter-value');if(p&&section.contains(p)&&p.querySelectorAll('input[type=checkbox]').length===1)return p;const par=i.parentElement;return par&&par!==section&&par.querySelectorAll('input[type=checkbox]').length===1&&par.querySelector('label')?par:null;}).filter(Boolean))];
 rows.forEach(row=>row.classList.add('bema-filter-option'));
 if(key==='barva'){for(const row of rows){const l=row.querySelector('label');if(!l||l.querySelector('.bema-filter-swatch'))continue;const k=fold(l.textContent).replace(/\s*\(?\d+\)?\s*$/,'').trim();if(!colors[k])continue;const s=make('span','bema-filter-swatch');s.style.setProperty('--bema-swatch',colors[k]);s.setAttribute('aria-hidden','true');l.append(s);}}
 if(key==='objemova rada')title.textContent='Objem';
 if(key==='cena')title.textContent='Cena za ks';
 const text=title.textContent.trim();
 title.classList.add('bema-filter-heading');const toggle=make('button');toggle.type='button';const count=make('span','bema-filter-selected');const arrow=make('span','bema-filter-chevron');arrow.setAttribute('aria-hidden','true');toggle.append(make('span','',text),count,arrow);title.replaceChildren(toggle);
 let expanded=states.get(key)??!['barva','odvetvi','cena'].includes(key);
 if(candidates.some(i=>i.checked))expanded=true;
 let more=false,query='';
 const search=key==='typ hrdla'&&rows.length>6?make('input','bema-filter-search'):null;
 if(search){search.type='search';search.placeholder='Hledat hrdlo';search.setAttribute('aria-label','Hledat hrdlo');search.setAttribute('form','bema-local-filter-no-form');search.autocomplete='off';for(const event of ['input','change','search','click','keyup','keypress','focusin','focusout'])search.addEventListener(event,e=>e.stopPropagation());search.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')e.preventDefault();});title.after(search);}
 const moreButton=rows.length>6?make('button','bema-filter-more'):null;
 if(moreButton){moreButton.type='button';section.append(moreButton);}
 const content=[...section.children].filter(c=>c!==title&&!c.contains(title));
 function update(){
 const n=candidates.filter(i=>i.checked).length;count.textContent=n;count.hidden=!n;toggle.setAttribute('aria-expanded',String(expanded));
 for(const el of content)el.classList.toggle('bema-filter-collapsed-child',!expanded);
 let shown=0,remaining=0;for(const row of rows){const matches=!query||fold(row.textContent).includes(query);const checked=!!row.querySelector('input:checked');const visible=matches&&(more||query||shown<6||checked);row.hidden=!visible;if(matches){shown++;if(!visible)remaining++;}}
 if(moreButton){moreButton.hidden=!!query||(!remaining&&!more);moreButton.textContent=more?'Zobrazit méně':'Zobrazit další ('+remaining+')';}
 }
 toggle.addEventListener('click',()=>{expanded=!expanded;states.set(key,expanded);update()});
 search?.addEventListener('input',()=>{query=fold(search.value);update()});moreButton?.addEventListener('click',()=>{more=!more;update()});
 section.addEventListener('change',update);update();
}
function init(){
 if(!document.body.classList.contains('type-category'))return;
 const root=document.querySelector('#filters');if(root){root.classList.add('bema-filter-ready');
 for(const section of root.querySelectorAll('.filter-section,.slider-wrapper'))group(section);
 if(!root.querySelector('.bema-filter-top'))root.prepend(make('div','bema-filter-top','Filtry'));
 if(!root.querySelector('.bema-filter-help')){const help=make('div','bema-filter-help'),phone=make('a','','+420 733 762 684');phone.href='tel:+420733762684';help.append(make('strong','','Nevíte si rady s výběrem?'),make('span','','Zavolejte nám:'),phone,make('span','','Po–Pá 7:00–15:30'));root.append(help);}
 }
 const header=document.querySelector('#category-header'),native=header?.querySelector('.listSorting__controls');
 if(native&&!header.querySelector('.bema-filter-sort')){const buttons=[...native.querySelectorAll('button')];if(buttons.length){const label=make('label','bema-filter-sort','Řadit:'),select=make('select');select.setAttribute('aria-label','Řazení produktů');buttons.forEach((b,i)=>select.append(new Option(b.textContent.trim(),String(i),false,b.classList.contains('listSorting__control--current'))));select.addEventListener('change',()=>buttons[Number(select.value)]?.click());label.append(select);native.before(label);native.classList.add('bema-filter-sort-native');}}
 const products=document.querySelector('#products');if(header&&products&&!header.querySelector('.bema-filter-view')){const view=make('div','bema-filter-view');let list=false;try{list=localStorage.getItem('bema-list-view')==='list'}catch{}const grid=make('button','','▦'),row=make('button','','☰');grid.type=row.type='button';grid.setAttribute('aria-label','Mřížka');row.setAttribute('aria-label','Seznam');const apply=()=>{document.querySelector('#products')?.classList.toggle('bema-filter-list',list);grid.setAttribute('aria-pressed',String(!list));row.setAttribute('aria-pressed',String(list));try{localStorage.setItem('bema-list-view',list?'list':'grid')}catch{}};grid.onclick=()=>{list=false;apply()};row.onclick=()=>{list=true;apply()};view.append(grid,row);header.append(view);apply();}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('load',init,{once:true});for(const e of ['ShoptetDOMPageContentLoaded','ShoptetDOMPageMoreProductsLoaded'])document.addEventListener(e,init);if(window.jQuery)window.jQuery(document).on('ShoptetDOMPageContentLoaded ShoptetDOMPageMoreProductsLoaded',init);
})();
