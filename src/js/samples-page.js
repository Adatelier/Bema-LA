/* Samples page — category-backed picker; draft request only until a real endpoint is connected */
(() => {
const sources=[
 ['/lahve/','Lahve',['/pet-lahve/','/lahve-hdpe-pp/','/lahvicky-do-100-ml/']],
 ['/uzavery--pumpy-a-prislusenstvi/','Uzávěry',['/sroubovaci-uzavery/','/davkovaci-uzavery/','/uzavery-na-dozy/','/specialni-uzavery/']],
 ['/pumpicky-rozprasovace-davkovace/','Pumpičky a rozprašovače',['/pumpicky--pumpy/','/rozprasovace-a-mini-rozprasovace/','/davkovac-airless/']],
 ['/plastove-dozy--kelimky/','Dózy',['/dozy-pet-na-potraviny--drogerii--farmacii--rybarstvi-typ-23/','/dozy-pet-na-potraviny--drogerii--farmacii--rybarstvi-typ-27/','/dozy-pet-na-potraviny-a-drogerii-typ-35/','/dozy-hdpe/','/dozy-pp-na-kosmetiku-typ-26/','/salatove-kelimky-gastroobaly/']],
 ['/kanystry-a-kbeliky-2l-25l/','Kanystry',['/kanystry-hdpe/','/kanystry-pet/']],
 ['/kbeliky/','Kbelíky',[]]
];
const formMarkup='<form class="bema-sp-form"><label>IČO<input name="ico" required inputmode="numeric" pattern="[0-9]{8}" maxlength="8"></label><label>Název firmy<input name="company" required autocomplete="organization"></label><label>Země<select name="country"><option>Česká republika</option><option>Slovensko</option><option>Jiná</option></select></label><label>Ulice a číslo<input name="street" required autocomplete="street-address"></label><label>PSČ<input name="zip" required autocomplete="postal-code"></label><label>Město<input name="city" required autocomplete="address-level2"></label><label>Jméno a příjmení<input name="contact" required autocomplete="name"></label><label>E-mail<input name="email" type="email" required autocomplete="email"></label><label>Telefon<input name="phone" type="tel" required autocomplete="tel"></label><label>Na jaký produkt obal hledáte<select name="sector"><option value="">Vyberte obor</option><option>Drogerie a chemie</option><option>Potravinářství a nápoje</option><option>Kosmetika a wellness</option><option>Farmacie a zdravotnictví</option><option>Zahrada a domácnost</option><option>Průmysl a chemikálie</option></select></label><label>Poznámka<textarea name="note" rows="3"></textarea></label><label class="bema-sp-consent"><input type="checkbox" required name="consent"><span>Souhlasím se zpracováním osobních údajů pro odeslání vzorků a s <a href="/obchodni-podminky/">obchodními podmínkami</a>.</span></label><button type="submit" class="bema-sp-submit" disabled>Připravit žádost o vzorky</button><p class="bema-sp-message" role="status">Testovací verze: žádost se zatím neodesílá.</p></form>';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function init(root){
if(root.dataset.bemaSpReady)return;root.dataset.bemaSpReady='1';
const q=s=>root.querySelector(s),slots=q('.bema-sp-slots'),results=q('.bema-sp-results'),search=q('.bema-sp-search'),status=q('.bema-sp-status'),chips=q('.bema-sp-chips'),card=q('.bema-sp-form-card');
if(!slots||!results||!search||!status||!chips||!card||!q('.bema-sp-form-mount'))return;
q('.bema-sp-form-mount').innerHTML=formMarkup;const form=q('.bema-sp-form'),submit=q('.bema-sp-submit');
const selected=new Map(),cache=new Map();let active=0,products=[],seq=0;
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
const pic=p=>{const im=make('img');im.src=p.image;im.alt='';im.loading='lazy';im.width=64;im.height=64;return im;};
const mobile=make('div','bema-sp-mobile');mobile.hidden=true;const mobileCount=make('span'),go=make('button','','Pokračovat k údajům');go.type='button';go.addEventListener('click',()=>card.scrollIntoView({block:'start'}));mobile.append(mobileCount,go);root.append(mobile);
function render(){
q('.bema-sp-count').textContent=selected.size+' z 5';mobileCount.textContent='Vzorky: '+selected.size+' z 5';mobile.hidden=!selected.size;submit.disabled=!selected.size;
slots.replaceChildren();const items=[...selected.values()];for(let i=0;i<5;i++){const box=make('div','bema-sp-slot'),p=items[i];if(p){const b=make('button','bema-sp-remove','×');b.type='button';b.setAttribute('aria-label','Odebrat '+p.name);b.addEventListener('click',()=>{selected.delete(p.url);render();});box.append(pic(p),make('span','',p.name),b);}else{const b=make('button','','+ Přidat vzorek');b.type='button';b.addEventListener('click',()=>search.focus());box.append(b);}slots.append(box);}
results.replaceChildren();const filtered=products.filter(p=>norm(p.name+' '+p.code).includes(norm(search.value.trim()))).slice(0,8);
for(const p of filtered){const row=make('div','bema-sp-row'),copy=make('div'),link=make('a');link.href=p.url;link.append(make('strong','',p.name));copy.append(link,make('small','',p.code));const on=selected.has(p.url),b=make('button','bema-sp-add',on?'Vybráno':'Přidat');b.type='button';b.setAttribute('aria-pressed',String(on));b.disabled=!on&&selected.size>=5;b.addEventListener('click',()=>{if(selected.has(p.url))selected.delete(p.url);else if(selected.size<5)selected.set(p.url,p);render();});row.append(pic(p),copy,b);results.append(row);}
status.textContent=filtered.length?(selected.size===5?'Máte vybráno 5 vzorků.':''):'V načtených produktech nebyla nalezena shoda.';
}
// Read native cards from the current shop; one invalid card must not break a category.
async function readCategory(path){
 const url=new URL(path,location.origin);
 const res=await fetch(url,{credentials:'same-origin'});
 if(!res.ok)throw Error('HTTP '+res.status+' '+url.pathname);
 const base=new URL(res.url||url.href);
 if(base.origin!==location.origin)throw Error('Unexpected origin');
 const doc=new DOMParser().parseFromString(await res.text(),'text/html'),items=new Map();
 for(const p of doc.querySelectorAll('#products .product .p,.products .product .p,.products-block .product .p')){
  try{
   const n=p.querySelector('.name[href]'),im=p.querySelector('.image img');
   if(!n||!im)continue;
   const name=n.textContent.trim(),raw=im.getAttribute('data-src')||im.getAttribute('data-original')||im.getAttribute('src');
   if(!name||!raw)continue;
   const href=new URL(n.getAttribute('href'),base),image=new URL(raw,base);
   if(href.origin!==location.origin||!/^https?:$/.test(image.protocol))continue;
   items.set(href.href,{name,code:p.querySelector('.p-code')?.textContent.trim()||'',url:href.href,image:image.href});
  }catch{continue;}
 }
 return [...items.values()];
}
async function load(i){
 active=i;const token=++seq;
 chips.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 status.textContent='Načítání produktů…';products=[];results.replaceChildren();
 const catalog=root.querySelector('.bema-sp-results + p a');if(catalog)catalog.href=sources[i][0];
 try{
  if(!cache.has(i)){
   const [path,,fallbacks]=sources[i];let items=[],rootOK=false;
   try{items=await readCategory(path);rootOK=true;}catch(error){console.warn('[BEMA samples]',error.message);}
   // Some parent categories contain only subcategories, not products.
   if(!items.length&&fallbacks.length){
    const unique=new Map();let successful=0;
    for(let start=0;start<fallbacks.length;start+=3){
     if(token!==seq)return;
     const settled=await Promise.allSettled(fallbacks.slice(start,start+3).map(readCategory));
     for(const result of settled){if(result.status==='fulfilled'){successful++;for(const p of result.value)unique.set(p.url,p);}else console.warn('[BEMA samples]',result.reason?.message);}
    }
    items=[...unique.values()];
    if(!rootOK&&!successful)throw Error('All category requests failed');
    if(successful<fallbacks.length&&!items.length)throw Error('Incomplete category response');
    if(successful<fallbacks.length&&items.length){if(token!==seq)return;products=items;render();return;}
   }else if(!rootOK)throw Error('Category request failed');
   cache.set(i,items);
  }
  if(token!==seq)return;products=cache.get(i);render();
  if(!products.length)status.textContent='V této kategorii zatím nejsou dostupné produkty.';
 }catch(error){if(token===seq){status.textContent='Kategorii se nepodařilo načíst. Zkuste ji vybrat znovu.';console.warn('[BEMA samples]',error.message);}}
}
sources.forEach((s,i)=>{const b=make('button','',s[1]);b.type='button';b.addEventListener('click',()=>load(i));chips.append(b);});search.addEventListener('input',()=>{if(cache.has(active)||products.length)render();});
form.addEventListener('submit',e=>{e.preventDefault();if(!selected.size||!form.reportValidity())return;q('.bema-sp-message').textContent='Údaje jsou vyplněny. Testovací verze žádost neodesílá; odesílání bude aktivováno po napojení formuláře.';});
if('ResizeObserver'in window)new ResizeObserver(()=>{card.style.setProperty('--bema-sp-top',Math.min(120,window.innerHeight-card.offsetHeight-24)+'px');}).observe(card);
render();load(0);
}
const start=()=>document.querySelectorAll('.bema-samples-page').forEach(init);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
