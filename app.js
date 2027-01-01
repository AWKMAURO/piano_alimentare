'use strict';
const K={profile:'piano-alimentare-profilo-privato-v1',plan:'piano-alimentare-piano-attivo-v1',food:'piano-alimentare-oggi-v1',products:'piano-alimentare-prodotti-v1',legacy:'piano-alimentare-diario-v1',catalog:'piano-alimentare-alimenti-v1',settings:'piano-alimentare-diario-impostazioni-v1',active:'piano-alimentare-calorie-attive-v1',shopping:'piano-alimentare-spesa-v1',docs:'piano-alimentare-documenti-v1'};
const DAYS=['lunedì','martedì','mercoledì','giovedì','venerdì','sabato','domenica'],MEALS=['Colazione','Spuntino mattina','Pranzo','Spuntino pomeriggio','Cena','Extra'],SYMBOLS=['☀','◌','◒','◌','☾'];
let dateOffset=0,collectionTab='recipes',toastTimer,chosenFoods=[];
const $=id=>document.getElementById(id);
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function read(key,fallback=null){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function list(key){const v=read(key,[]);return Array.isArray(v)?v.filter(x=>x&&typeof x==='object'):[]}
function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),4500)}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{toast('Salvataggio non riuscito. Esporta un backup e controlla lo spazio disponibile.');return false}}
function uid(){return crypto.randomUUID()}
function selectedDate(offset=dateOffset){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+offset);return d}
function dayIndex(d=selectedDate()){return(d.getDay()+6)%7}
function dateKey(d=selectedDate()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function profile(){try{return validateProfile(read(K.profile))}catch{return {version:1,plans:[],products:[],recipes:[],notes:[]}}}
function plan(){const p=profile();return p.plans.find(x=>x.id===read(K.plan,''))||p.plans[0]||null}
function atDate(key){return list(key).filter(x=>x.date===dateKey())}
function go(id){if(!$(id)?.classList.contains('screen'))return;document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('.bottom-nav [data-go]').forEach(x=>{x.classList.toggle('selected',x.dataset.go===id);if(x.dataset.go===id)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});window.scrollTo({top:0,behavior:'auto'})}
function recordMarkup(e,kind){
 const detail=kind==='legacy'?[e.quantity,e.unit||'g/ml','Storico precedente'].filter(x=>x!==undefined&&x!=='').join(' '):[e.quantity,e.time].filter(Boolean).join(' · ');
 return '<div class="record"><div><strong>'+esc(e.food||e.name||'Alimento')+'</strong><small>'+esc(detail)+'</small></div>'+(kind==='legacy'?'':'<button type="button" class="text-button" data-edit="'+esc(e.id)+'" data-kind="'+kind+'">Modifica</button>')+'</div>';
}
function emptySetup(){return '<div class="onboarding"><h2>Qui c’è posto per il tuo menù.</h2><p>Su questo dispositivo non è ancora caricata la configurazione personale. Apri il file del tuo piano oppure il collegamento personale per ritrovare menù, prodotti e ricette.</p><button type="button" class="button" data-settings>Carica il mio menù</button></div>'}
function renderToday(){
 const p=plan(),d=selectedDate(),foods=atDate(K.food),legacy=atDate(K.legacy);
 $('dateTitle').textContent=new Intl.DateTimeFormat('it-IT',{weekday:'long',day:'numeric',month:'long'}).format(d);
 $('dateSubtitle').textContent=dateOffset===0?'Oggi':dateOffset===1?'Domani':dateOffset===-1?'Ieri':d.getFullYear();
 $('returnToday').hidden=dateOffset===0;
 $('planSelect').innerHTML=profile().plans.length?profile().plans.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join(''):'<option value="">Carica il tuo menù</option>';
 $('planSelect').value=p?.id||'';$('planInfo').disabled=!p;
 const count=MEALS.slice(0,5).filter(m=>[...foods,...legacy].some(e=>e.meal===m)).length;
 $('mealProgress').textContent=count+(count===1?' pasto registrato su 5':' pasti registrati su 5');
 $('todayMeals').innerHTML=p?p.days[dayIndex()].map((text,i)=>{
 const recorded=foods.filter(e=>e.meal===MEALS[i]),previous=legacy.filter(e=>e.meal===MEALS[i]),done=recorded.length+previous.length>0;
 const source=text.length>180?'<details><summary>Scegli tra le alternative del menù</summary><p>'+esc(text)+'</p></details>':'<p>'+esc(text)+'</p>';
 return '<article class="meal-card"><div class="meal-head"><span class="meal-symbol" aria-hidden="true">'+SYMBOLS[i]+'</span><h3>'+MEALS[i]+'</h3>'+(done?'<span class="pill">Registrato</span>':'')+'</div><div class="meal-plan">'+source+'</div><button type="button" class="button secondary" data-meal="'+i+'">+ Ho mangiato…</button>'+(done?'<div class="records">'+recorded.map(e=>recordMarkup(e,'food')).join('')+previous.map(e=>recordMarkup(e,'legacy')).join('')+'</div>':'')+'</article>';
 }).join(''):emptySetup();
 $('quickProducts').innerHTML=profile().products.map((p,i)=>'<button type="button" class="product-quick" data-product="'+i+'">'+esc(p.name)+'</button>').join('');
 $('todayProducts').innerHTML=atDate(K.products).map(e=>recordMarkup(e,'product')).join('')||'<p class="empty">Nessun prodotto segnato per questa giornata.</p>';
 const extras=[...foods.filter(e=>!MEALS.slice(0,5).includes(e.meal)).map(e=>recordMarkup(e,'food')),...legacy.filter(e=>!p||!MEALS.slice(0,5).includes(e.meal)).map(e=>recordMarkup(e,'legacy'))];
 $('extraRecords').innerHTML=extras.join('')||'<p class="empty">Nessuna altra registrazione.</p>';
 const tomorrow=selectedDate(dateOffset+1);$('tomorrowMeals').innerHTML=p?p.days[dayIndex(tomorrow)].map((t,i)=>'<div class="mini-meal"><strong>'+MEALS[i]+'</strong>'+esc(t)+'</div>').join(''):'<p class="empty">Carica il tuo menù per vedere domani.</p>';
}
function renderPlan(){
 const p=plan();$('planCaption').textContent=p?.name||'Il tuo piano personale';
 $('planNotes').hidden=!p;$('planNotes').textContent=p?[p.description,p.notes].filter(Boolean).join('\n\n'):'';
 $('weekMeals').innerHTML=p?p.days.map((meals,i)=>'<details class="week-day"'+(i===dayIndex()?' open':'')+'><summary>'+DAYS[i]+'</summary>'+meals.map((t,j)=>'<div class="mini-meal"><strong>'+MEALS[j]+'</strong>'+esc(t)+'</div>').join('')+'</details>').join(''):emptySetup();
}
function renderProducts(){
 const products=profile().products;
 $('productList').innerHTML=products.length?products.map((p,i)=>'<article class="product-card"><p class="eyebrow">'+esc(p.category||'LA TUA LISTA')+'</p><h2>'+esc(p.name)+'</h2><div class="product-actions"><button type="button" class="button" data-product="'+i+'">Ho assunto questo</button><button type="button" class="button secondary" data-buy="'+i+'">Alla spesa</button></div><details><summary>Leggi le indicazioni del materiale</summary><p>'+esc(p.note||'Nessuna indicazione inserita.')+'</p></details></article>').join(''):'<p class="empty">Nessun prodotto nella lista. Carica la configurazione oppure aggiungine uno.</p>';
}
function renderShopping(){
 const items=list(K.shopping),done=items.filter(x=>x.checked).length;$('shoppingCount').textContent=items.length?done+' prodotti presi su '+items.length:'Una lista semplice, da spuntare mentre fai la spesa.';
 $('buildShopping').disabled=!plan();
 const groups=[...new Set(items.map(x=>x.section||'La tua lista'))];
 $('shoppingItems').innerHTML=groups.map(g=>'<h3 class="shop-group">'+esc(g)+'</h3>'+items.filter(x=>(x.section||'La tua lista')===g).map(x=>'<div class="shop-row'+(x.checked?' done':'')+'"><label class="shop-label"><input type="checkbox" data-shop="'+esc(x.id)+'" '+(x.checked?'checked':'')+'><span>'+esc(x.text)+'</span></label><button type="button" class="text-button" data-remove-shop="'+esc(x.id)+'" aria-label="Rimuovi '+esc(x.text)+'">×</button></div>').join('')).join('')||'<p class="empty">Aggiungi quello che manca oppure prepara la lista dal menù selezionato.</p>';
}
function renderCollection(){
 const p=profile(),current=$('recipeSeason').value,seasons=[...new Set(p.recipes.map(x=>x.season))];
 $('recipeSeason').innerHTML='<option value="">Tutte le stagioni</option>'+seasons.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');
 $('recipeSeason').value=seasons.includes(current)?current:'';
 $('recipeFilters').hidden=collectionTab!=='recipes';
 document.querySelectorAll('[data-collection]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.collection===collectionTab)));
 let items;
 if(collectionTab==='notes'){const active=plan();items=[...p.notes,...(active?[{title:'Indicazioni di '+active.name,text:[active.description,active.notes].filter(Boolean).join('\n\n')}]:[]),...(active?.alternatives.length?[{title:'Altre idee dal menù',text:active.alternatives.join('\n')+'\nQuantità non specificate nella fonte.'}]:[])];}
 else {const q=$('recipeQuery').value.toLocaleLowerCase('it'),season=$('recipeSeason').value;items=p.recipes.filter(x=>(!season||season===x.season)&&(!q||(x.name+' '+x.text).toLocaleLowerCase('it').includes(q)));}
 $('collectionItems').innerHTML=items.map(x=>'<details class="reference-card"><summary>'+esc(x.title||x.name)+'</summary>'+(x.season?'<small>'+esc(x.season)+'</small>':'')+'<p>'+esc(x.text)+'</p></details>').join('')||'<p class="empty">Nessun contenuto per questa selezione. I menù personali si caricano dal collegamento privato.</p>';
}
function renderDocs(){ $('documentList').innerHTML=list(K.docs).map((d,i)=>'<button type="button" class="text-button full" data-document="'+i+'">'+esc(d.name||'Documento PDF')+' ↗</button>').join('')}
function renderAll(){renderToday();renderPlan();renderProducts();renderShopping();renderCollection();renderDocs()}
function openEntry(kind,meal='Extra',id='',productIndex=null){
 const key=kind==='product'?K.products:K.food,existing=id?list(key).find(x=>x.id===id):null;
 $('entryForm').reset();chosenFoods=[];$('entryQuantity').disabled=false;$('entryDetails').open=!!existing;$('entryId').value=id;$('entryKind').value=kind;
 $('entryTitle').textContent=kind==='product'?'Cosa hai assunto?':'Cosa hai mangiato?';
 $('entryDate').textContent=new Intl.DateTimeFormat('it-IT',{dateStyle:'full'}).format(selectedDate());
 $('entryNameLabel').textContent=kind==='product'?'Nome del prodotto':existing?'Alimento o piatto':'Altro alimento o piatto';
 $('entryMealLabel').hidden=kind==='product';$('entryMeal').value=existing?.meal||meal;
 $('entryName').value=existing?.food||existing?.name||'';$('entryQuantity').value=existing?.quantity||'';
 $('entryTime').value=existing?.time||(dateOffset===0?new Date().toTimeString().slice(0,5):'');
 $('entryRemove').hidden=!existing;
 const index=MEALS.indexOf(existing?.meal||meal),p=plan();
 const planned=kind==='food'&&p&&index>=0&&index<5?p.days[dayIndex()][index].split(' · ').flatMap(x=>x.split(' oppure ')):[];
 const known=kind==='product'?profile().products.map(x=>x.name):list(K.catalog).map(x=>x.name).filter(x=>typeof x==='string');
 const choices=[...new Set([...planned,...known])].filter(Boolean).slice(0,25);
 $('entryChoices').innerHTML=!existing&&choices.length?'<p class="hint">Seleziona ciò che hai effettivamente consumato. Puoi scegliere più alimenti e salvarli insieme.</p><div class="choice-list">'+choices.map((x,i)=>'<button type="button" class="choice" aria-pressed="false" data-choice="'+i+'">'+esc(x)+'</button>').join('')+'</div>':'';
 $('entryChoices').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
 const value=choices[Number(b.dataset.choice)];$('entryQuantity').value='';
 if(kind==='product'){$('entryName').value=value;for(const choice of $('entryChoices').querySelectorAll('[data-choice]'))choice.setAttribute('aria-pressed',String(choice===b))}
 else{chosenFoods=chosenFoods.includes(value)?chosenFoods.filter(x=>x!==value):[...chosenFoods,value];b.setAttribute('aria-pressed',String(chosenFoods.includes(value)))}
 updateEntrySummary();
 });
 if(productIndex!==null){$('entryName').value=profile().products[productIndex]?.name||'';$('entryQuantity').value=''}
 updateEntrySummary();$('entryDialog').showModal();if(existing||!choices.length||kind==='product')$('entryName').focus();else $('entryChoices').querySelector('button')?.focus();
}
function addProductShopping(i){const p=profile().products[i];if(!p)return;const items=list(K.shopping);if(items.some(x=>x.section==='Prodotti'&&x.text===p.name&&!x.checked))return toast('Il prodotto è già nella spesa.');if(save(K.shopping,[...items,{id:uid(),section:'Prodotti',text:p.name,checked:false}])){renderShopping();toast('Prodotto aggiunto alla spesa.')}}
function openDocument(i){try{const d=list(K.docs)[i];if(typeof d?.data!=='string'||!d.data.startsWith('data:application/pdf;base64,'))throw Error();const raw=atob(d.data.split(',')[1]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));window.open(url,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(url),60000)}catch{toast('Documento non valido.')}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a.brand');if(!b)return;
 if(b.matches('a.brand')){e.preventDefault();go('oggi')}
 if(b.dataset.go)go(b.dataset.go);
 if(b.hasAttribute('data-settings'))$('settingsDialog').showModal();
 if(b.dataset.close)$(b.dataset.close).close();
 if(b.hasAttribute('data-meal'))openEntry('food',MEALS[Number(b.dataset.meal)]);
 if(b.hasAttribute('data-product'))openEntry('product','', '',Number(b.dataset.product));
 if(b.dataset.edit)openEntry(b.dataset.kind,'Extra',b.dataset.edit);
 if(b.hasAttribute('data-buy'))addProductShopping(Number(b.dataset.buy));
 if(b.hasAttribute('data-document'))openDocument(Number(b.dataset.document));
 if(b.hasAttribute('data-remove-shop')){const next=list(K.shopping).filter(x=>x.id!==b.dataset.removeShop);if(save(K.shopping,next))renderShopping()}
 if(b.dataset.collection){collectionTab=b.dataset.collection;renderCollection()}
});
$('entryMeal').innerHTML=MEALS.map(x=>'<option>'+x+'</option>').join('');
function entryNames(){return [...new Set([...chosenFoods,$('entryName').value.trim()].filter(Boolean))]}
function updateEntrySummary(){
 const product=$('entryKind').value==='product',count=product?($('entryName').value.trim()?1:0):entryNames().length;
 $('entryQuantity').disabled=!product&&count>1;if(!product&&count>1)$('entryQuantity').value='';
 $('entryQuantityHelp').hidden=product||count<=1;
 $('entrySubmit').textContent=$('entryId').value?'Salva modifica':product?'Conferma assunzione':count>1?'Registra '+count+' alimenti':count===1?'Registra alimento':'Seleziona o scrivi un alimento';
}
$('entryName').addEventListener('input',updateEntrySummary);
$('entryForm').onsubmit=e=>{
 e.preventDefault();const kind=$('entryKind').value,key=kind==='product'?K.products:K.food,items=list(key),id=$('entryId').value;
 const names=kind==='product'?[$('entryName').value.trim()].filter(Boolean):entryNames();
 if(!names.length){toast(kind==='product'?'Indica il prodotto assunto.':'Seleziona almeno un alimento o scrivilo nel campo.');return $('entryName').focus()}
 const previous=id?items.find(x=>x.id===id):null;
 if(id&&names.length!==1)return toast('Modifica un solo alimento alla volta.');
 const entries=names.map(name=>({id:id||uid(),date:dateKey(),meal:kind==='product'?'Prodotti':$('entryMeal').value,food:name,quantity:names.length===1?$('entryQuantity').value.trim():'',time:$('entryTime').value,planId:previous?.planId??plan()?.id??null,updatedAt:Date.now()}));
 const next=id?items.map(x=>x.id===id?entries[0]:x):[...items,...entries];
 if(save(key,next)){$('entryDialog').close();renderToday();toast(entries.length>1?entries.length+' alimenti registrati.':'Registrazione salvata.')}
};
$('entryRemove').onclick=()=>{const key=$('entryKind').value==='product'?K.products:K.food;if(confirm('Annullare questa registrazione?')&&save(key,list(key).filter(x=>x.id!==$('entryId').value))){$('entryDialog').close();renderToday();toast('Registrazione annullata.')}};
$('previousDate').onclick=()=>{dateOffset--;renderToday()};$('nextDate').onclick=()=>{dateOffset++;renderToday()};$('returnToday').onclick=()=>{dateOffset=0;renderToday()};
$('planSelect').onchange=()=>{if(save(K.plan,$('planSelect').value))renderAll()};
$('planInfo').onclick=()=>go('piano');$('todayProduct').onclick=()=>openEntry('product');$('addExtra').onclick=()=>openEntry('food');
$('settingsOpen').onclick=()=>$('settingsDialog').showModal();
$('newCatalogProduct').onclick=()=>{$('catalogForm').reset();$('catalogDialog').showModal()};
$('catalogForm').onsubmit=e=>{e.preventDefault();const p=profile(),name=$('catalogName').value.trim();if(!name)return;if(p.products.some(x=>x.name.toLocaleLowerCase('it')===name.toLocaleLowerCase('it')))return toast('Questo prodotto è già presente.');p.products.push({name,category:'Personale',note:$('catalogNote').value.trim()});if(save(K.profile,p)){$('catalogDialog').close();renderProducts();toast('Prodotto aggiunto alla lista.')}};
$('shoppingForm').onsubmit=e=>{e.preventDefault();const text=$('shoppingText').value.trim();if(text&&save(K.shopping,[...list(K.shopping),{id:uid(),section:'Aggiunti da me',text,checked:false}])){$('shoppingForm').reset();renderShopping()}};
$('shoppingItems').onchange=e=>{if(!e.target.hasAttribute('data-shop'))return;const id=e.target.dataset.shop,next=list(K.shopping).map(x=>x.id===id?{...x,checked:e.target.checked}:x);save(K.shopping,next);renderShopping()};
$('buildShopping').onclick=()=>{const p=plan();if(!p)return;if(!confirm('Preparare la lista per '+p.name+'? Le aggiunte personali e i prodotti vengono conservati; la precedente lista alimentare viene sostituita.'))return;const next=[...p.shopping.map(text=>({id:uid(),section:p.name,text,checked:false})),...list(K.shopping).filter(x=>['Aggiunti da me','Prodotti'].includes(x.section))];if(save(K.shopping,next)){renderShopping();toast('Lista del menù pronta. Controlla le alternative.')}};
$('recipeQuery').oninput=renderCollection;$('recipeSeason').onchange=renderCollection;
function downloadJson(value,name){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=Object.assign(document.createElement('a'),{href:url,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('exportBackup').onclick=()=>{try{downloadJson({app:'piano-alimentare',version:4,exportedAt:new Date().toISOString(),data:Object.fromEntries(Object.values(K).map(key=>[key,read(key)]))},'piano-alimentare-backup-'+dateKey()+'.json')}catch{toast('Esportazione non riuscita.')}};
$('importBackup').onchange=async e=>{
 try{
 const f=e.target.files[0];if(!f)return;const b=JSON.parse(await f.text());if(b.app!=='piano-alimentare')throw Error();
 let data;
 if(b.version===4&&b.data&&typeof b.data==='object'&&!Array.isArray(b.data))data=b.data;
 else if(Array.isArray(b.diaryEntries)&&Array.isArray(b.foodCatalog)){data={[K.legacy]:b.diaryEntries,[K.catalog]:b.foodCatalog};if(b.diarySettings)data[K.settings]=b.diarySettings;if(b.activeCaloriesByDate)data[K.active]=b.activeCaloriesByDate}
 else throw Error();
 const updates=Object.entries(data).filter(([key,v])=>Object.values(K).includes(key)&&v!==null);
 if(!updates.length)throw Error();
 const arrayKeys=[K.food,K.products,K.legacy,K.catalog,K.shopping,K.docs];
 for(const [key,v]of updates){if(key===K.profile)validateProfile(v);else if(key===K.plan){if(typeof v!=='string'||v.length>80)throw Error()}else if(arrayKeys.includes(key)){if(!Array.isArray(v)||v.some(x=>!x||typeof x!=='object'))throw Error()}else if(!v||typeof v!=='object'||Array.isArray(v))throw Error()}
 if(!confirm('Ripristinare questo backup? I dati presenti nel file sostituiranno quelli corrispondenti sul dispositivo.'))return;
 const before=updates.map(([key])=>[key,localStorage.getItem(key)]);
 try{for(const [key,v]of updates)localStorage.setItem(key,JSON.stringify(v))}catch(error){for(const [key,v]of before){try{if(v===null)localStorage.removeItem(key);else localStorage.setItem(key,v)}catch{}}throw error}
 renderAll();$('settingsDialog').close();toast('Backup ripristinato.');
 }catch{toast('Ripristino non riuscito: controlla formato del file e spazio disponibile.')}finally{e.target.value=''}
};
$('importPdf').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>2*1024*1024)return toast('Il PDF supera 2 MB.');const bytes=new Uint8Array(await f.arrayBuffer());if(String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error();let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.slice(i,i+8192));if(save(K.docs,[...list(K.docs),{name:f.name,data:'data:application/pdf;base64,'+btoa(binary)}])){renderDocs();toast('PDF salvato solo sul dispositivo.')}}catch{toast('Impossibile leggere il PDF.')}finally{e.target.value=''}};
async function loadPersonalLink(url){
 const cleaned=String(url).trim().replace(/[\s\u200B-\u200D\uFEFF]/g,'').replace(/^</,'').replace(/>$/,'');
 let encoded=cleaned;
 if(!/^[A-Za-z0-9_-]+$/.test(cleaned)){const parsed=new URL(cleaned,location.href);encoded=new URLSearchParams(parsed.hash.slice(1)).get('privato')}
 if(!encoded)throw Error('Questo è il collegamento del sito, non quello del piano personale. Usa il file del piano oppure il collegamento copiato dalle Impostazioni.');
 const value=await decodePrivateProfile(encoded);if(!save(K.profile,value))return false;renderAll();toast('Menù e prodotti personali caricati.');return true;
}
$('importLink').onclick=async()=>{$('planImportStatus').textContent='Caricamento del piano…';try{if(await loadPersonalLink($('profileLink').value.trim())){$('settingsDialog').close();$('profileLink').value='';$('planImportStatus').textContent='Piano caricato.'}}catch(error){const message=error.message?.startsWith('Questo è')?error.message:'Collegamento incompleto o non compatibile. Prova con il file del piano.';$('planImportStatus').textContent=message;toast(message)}};
$('copyProfile').onclick=async()=>{try{const p=profile();if(!p.plans.length&&!p.products.length)return toast('Carica prima la configurazione personale.');const url=new URL(location.pathname,location.origin);url.search='v=13';url.hash='privato='+await encodePrivateProfile(p);$('profileLink').value=url.href;try{await navigator.clipboard.writeText(url.href);toast('Collegamento copiato. Conservalo privatamente.')}catch{$('profileLink').focus();$('profileLink').select();toast('Seleziona e copia il collegamento qui sotto.')}}catch{toast('Trasferimento non disponibile: usa il backup completo.')}};
async function importHash(){if(!new URLSearchParams(location.hash.slice(1)).has('privato'))return;try{if(await loadPersonalLink(location.href))history.replaceState(null,'',location.pathname+location.search)}catch{toast('Configurazione non caricata: prova da un browser aggiornato.')}}

function validateProfile(p){
 if(!p||p.version!==1)throw Error('Profilo non valido');
 for(const k of ['products','plans','recipes','notes'])if(!Array.isArray(p[k])||p[k].length>300)throw Error('Elenco non valido');
 const text=(x,max=12000)=>typeof x==='string'&&x.length<=max;
 if(p.products.some(x=>!x||!text(x.name,150)||!x.name.trim()||!text(x.note||'')||!text(x.category||'',100)))throw Error('Prodotto non valido');
 if(p.plans.some(x=>!x||!text(x.id,80)||!text(x.name,150)||!text(x.description)||!text(x.notes||'')||!Array.isArray(x.days)||x.days.length!==7||x.days.some(d=>!Array.isArray(d)||d.length!==5||d.some(v=>!text(v)))||!Array.isArray(x.shopping)||x.shopping.length>300||x.shopping.some(v=>!text(v,300))||!Array.isArray(x.alternatives)||x.alternatives.length>200||x.alternatives.some(v=>!text(v,500))))throw Error('Piano non valido');
 if(new Set(p.plans.map(x=>x.id)).size!==p.plans.length)throw Error('Piani duplicati');
 if(p.recipes.some(x=>!x||!text(x.name,300)||!text(x.text)||!text(x.season,80)))throw Error('Ricetta non valida');
 if(p.notes.some(x=>!x||!text(x.title,300)||!text(x.text)))throw Error('Nota non valida');
 return p;
}

async function encodePrivateProfile(profile){
 if(!globalThis.CompressionStream)throw Error('Compressione non disponibile');
 const stream=new Blob([JSON.stringify(profile)]).stream().pipeThrough(new CompressionStream('deflate'));
 const bytes=new Uint8Array(await new Response(stream).arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.slice(i,i+8192));
 return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function decodePrivateProfile(data){
 if(data.length>100000||!/^[A-Za-z0-9_-]+$/.test(data)||!globalThis.DecompressionStream)throw Error('Collegamento non valido o browser non compatibile');
 const raw=atob(data.replace(/-/g,'+').replace(/_/g,'/')),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();let size=0;const chunks=[];
 try{while(true){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>500000)throw Error('Configurazione troppo grande');chunks.push(part.value)}}finally{await reader.cancel().catch(()=>{})}
 return validateProfile(JSON.parse(await new Blob(chunks).text()));
}

renderAll();
importHash();
window.addEventListener('hashchange',importHash);
if('serviceWorker' in navigator){
 let refreshing=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshing)return;if(document.querySelector('dialog[open]'))return toast('Aggiornamento pronto. Riapri l’app dopo aver salvato.');refreshing=true;location.reload()});
 navigator.serviceWorker.register('./sw.js').then(reg=>reg.update()).catch(()=>{});
}

$('exportPlanFile').onclick=()=>{
 const p=profile();if(!p.plans.length&&!p.products.length)return toast('Non è ancora caricato un piano da salvare.');
 downloadJson({app:'piano-alimentare',kind:'profile',version:1,profile:p},'il-mio-piano-personale.json');
 toast('File del piano preparato. Contiene menù e prodotti, non le registrazioni.');
};
$('importPlanFile').onchange=async e=>{
 try{
 const f=e.target.files[0];if(!f)return;$('planImportStatus').textContent='Caricamento del piano…';if(f.size>2*1024*1024)throw Error();
 const data=JSON.parse(await f.text()),incoming=data.kind==='profile'?data.profile:data.app==='piano-alimentare'&&data.data?data.data[K.profile]:data;
 const p=validateProfile(incoming);if(save(K.profile,p)){renderAll();$('settingsDialog').close();$('planImportStatus').textContent='Piano caricato. Le registrazioni sono rimaste invariate.';toast('Piano caricato. Le registrazioni sono rimaste invariate.')}
 }catch{const message='Non è un file del piano valido. Seleziona il file JSON esportato dall’app, non un PDF.';$('planImportStatus').textContent=message;toast(message)}
 finally{e.target.value=''}
};
