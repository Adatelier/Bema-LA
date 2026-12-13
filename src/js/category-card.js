
/* Category card technical title block — lazy native detail parameters, no mock data */
(()=>{
const cache=new Map(),pending=[],seen=new WeakSet();let running=0,observer;
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
const fold=s=>norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[:：]$/,'').trim();
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
function key(label){const k=fold(label);if(/^(objem|objem lahve|objem obalu|volume)(\s*\(ml\))?$/.test(k))return 'Objem';if(/^(material|material obalu|material lahve|material uzaveru|material plastu)$/.test(k))return 'Materiál';if(/^(typ hrdla|hrdlo|zavit|typ zavitu|rozmer hrdla)$/.test(k))return 'Hrdlo';if(/^(hmotnost|hmotnost lahve|hmotnost obalu|vaha)(\s*\(g\))?$/.test(k))return 'Hmotnost';return ''}
function extract(doc){const values=new Map();const add=(label,value)=>{const k=key(label),v=norm(value);if(k&&v&&v!=='—'&&v!=='-'&&!values.has(k))values.set(k,v);};
for(const tr of doc.querySelectorAll('.detail-parameters tr,.extended-description tr,.p-parameters tr,.p-detail-parameters tr,.param-table tr,#product-detail-form .parameters tr')){const cells=[...tr.children].filter(e=>['TH','TD'].includes(e.tagName));if(cells.length>=2)add(cells[0].textContent,cells.slice(1).map(c=>c.textContent).join(' '))}
for(const dt of doc.querySelectorAll('.detail-parameters dt,.extended-description dt,.p-parameters dt'))if(dt.nextElementSibling?.tagName==='DD')add(dt.textContent,dt.nextElementSibling.textContent);
return values;}
function fromName(name,values){const add=(k,v)=>{if(v&&!values.has(k))values.set(k,v);};
const volume=name.match(/\b(\d+(?:[,.]\d+)?)\s*(ml|l)\b/i);if(volume)add('Objem',volume[1].replace('.',',')+' '+volume[2].toLowerCase());
const mat=name.match(/\b(rPET|PET|HDPE|LDPE|PP|PE)\b/i);if(mat)add('Materiál',mat[1].toUpperCase()==='RPET'?'rPET':mat[1].toUpperCase());
const neck=name.match(/\b(?:BER(?:ICAP)?|DIN|PCO)\s*[- ]?\d{2,4}\b|\b\d{2}\s*\/\s*\d{3}\b/i);if(neck)add('Hrdlo',norm(neck[0]).toUpperCase().replace(/\s*\/\s*/g,'/'));
const weight=name.match(/\b(\d+(?:[,.]\d+)?)\s*g\b/i);if(weight)add('Hmotnost',weight[1].replace('.',',')+' g');return values;}
function render(card,values){if(!card.isConnected)return;const anchor=card.querySelector('.p-in-in');if(!anchor)return;let block=card.querySelector('.bema-card-specs');if(!values.size){block?.remove();return}if(!block){block=make('dl','bema-card-specs');const code=anchor.querySelector('.p-code');if(code)code.after(block);else anchor.append(block);}block.replaceChildren();for(const k of ['Objem','Materiál','Hrdlo','Hmotnost']){const v=values.get(k);if(!v)continue;const cell=make('div','bema-card-spec'),dd=make('dd','',v);dd.title=v;cell.append(make('dt','',k),dd);block.append(cell);}}
async function read(url){if(cache.has(url))return cache.get(url);const p=(async()=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);try{const res=await fetch(url,{credentials:'same-origin',signal:controller.signal});if(!res.ok||new URL(res.url||url).origin!==location.origin)throw Error('detail');const doc=new DOMParser().parseFromString(await res.text(),'text/html');if(!doc.querySelector('#product-detail-form,.p-detail-inner')&&!doc.body.classList.contains('type-detail'))throw Error('detail');return extract(doc);}finally{clearTimeout(timer)}})();cache.set(url,p);try{return await p}catch(e){cache.delete(url);throw e}}
function drain(){while(running<3&&pending.length){const card=pending.shift();if(!card.isConnected)continue;const a=card.querySelector('.name[href]');if(!a)continue;let u;try{u=new URL(a.href);if(u.origin!==location.origin)continue;u.hash='';u.search=''}catch{continue}running++;read(u.href).then(v=>render(card,fromName(norm(a.textContent),new Map(v)))).catch(()=>{}).finally(()=>{running--;drain()});}}
function queue(card){pending.push(card);drain()}
function init(){if(!document.body.classList.contains('type-category'))return;
if(!observer&&'IntersectionObserver'in window)observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);queue(entry.target)}},{rootMargin:'160px'});
for(const card of document.querySelectorAll('#products .product .p')){if(seen.has(card))continue;const name=card.querySelector('.name[href]');if(!name)continue;seen.add(card);card.classList.add('bema-card-technical');render(card,fromName(norm(name.textContent),extract(card)));if(observer)observer.observe(card);else queue(card);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.addEventListener('load',init,{once:true});for(const ev of ['ShoptetDOMPageContentLoaded','ShoptetDOMPageMoreProductsLoaded'])document.addEventListener(ev,init);if(window.jQuery)window.jQuery(document).on('ShoptetDOMPageContentLoaded ShoptetDOMPageMoreProductsLoaded',init);
})();
