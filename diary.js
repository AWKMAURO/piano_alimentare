/* Registrazioni locali in Oggi. Le chiavi storiche non vengono eliminate. */
const DIARY_KEY='piano-alimentare-diario-v1',FOODS_KEY='piano-alimentare-alimenti-v1',DIARY_SETTINGS_KEY='piano-alimentare-diario-impostazioni-v1',ACTIVE_CALORIES_KEY='piano-alimentare-calorie-attive-v1';
const PROFILE_KEY='piano-alimentare-profilo-privato-v1',ACTIVE_PLAN_KEY='piano-alimentare-piano-attivo-v1';
const TODAY_KEY='piano-alimentare-oggi-v1',PRODUCTS_KEY='piano-alimentare-prodotti-v1',PRIVATE_DOCS_KEY='piano-alimentare-documenti-v1';
const MEAL_NAMES=['Colazione','Spuntino mattina','Pranzo','Spuntino pomeriggio','Cena','Extra'];
function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function writeLocal(key,value){localStorage.setItem(key,JSON.stringify(value))}
function safeSave(key,value){try{writeLocal(key,value);return true}catch{alert('Salvataggio non riuscito. Controlla lo spazio disponibile o esporta un backup.');return false}}
function localIso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function diaryDateKey(){return localIso(selectedDate())}
function itemsAt(key){const v=readLocal(key,[]);return Array.isArray(v)?v:[]}
function uid(){return crypto.randomUUID()}
function nowTime(){return new Date().toTimeString().slice(0,5)}
function legacyEntries(){return itemsAt(DIARY_KEY).filter(x=>x&&x.date===diaryDateKey())}
function actualEntries(){return itemsAt(TODAY_KEY).filter(x=>x&&x.date===diaryDateKey())}
function productEntries(){return itemsAt(PRODUCTS_KEY).filter(x=>x&&x.date===diaryDateKey())}
function entryMarkup(e,kind){
 const detail=kind==='legacy'?[e.quantity,e.unit||'g/ml'].filter(x=>x!==undefined&&x!=='').join(' '):(e.quantity||'');
 return '<div class="actual-entry"><div><strong>'+esc(e.food||e.name||'Alimento')+'</strong><small>'+esc([detail,e.time,kind==='legacy'?'Dallo storico precedente':''].filter(Boolean).join(' · '))+'</small></div>'+(kind==='legacy'?'':'<button type="button" class="quiet" data-edit-kind="'+kind+'" data-entry-id="'+esc(e.id)+'" aria-label="Modifica '+esc(e.food||e.name)+'">Modifica</button>')+'</div>';
}
document.querySelector('[data-page="today"] .hero').insertAdjacentHTML('beforebegin','<div class="today-toolbar"><button type="button" id="backToday">Torna a oggi</button><span id="todayProgress" role="status"></span></div>');
document.querySelector('[data-page="today"] .hero').insertAdjacentHTML('afterend',
 '<section class="products-card"><div class="section-title"><div><p class="eyebrow">REGISTRAZIONI EFFETTIVE</p><h2>Prodotti assunti</h2></div><button type="button" class="action" id="addProduct">+ Aggiungi</button></div><p class="help">Registra solo ciò che hai assunto. Nessun prodotto o dosaggio è preselezionato.</p><div id="productsTaken"></div></section><details class="tomorrow-card" id="extraActual"><summary>Extra e altre registrazioni</summary><div id="extraEntries"></div><button type="button" class="action" id="addExtra">+ Aggiungi alimento</button></details>');
document.body.insertAdjacentHTML('beforeend','<dialog id="actualDialog"><form class="dialog-card" id="actualForm"><div class="dialog-head"><h2 id="actualTitle">Cosa hai mangiato?</h2><button type="button" id="closeActual" aria-label="Chiudi">×</button></div><p id="actualDate"></p><input type="hidden" id="actualId"><input type="hidden" id="actualKind"><label class="field" id="mealField"><span>Pasto</span><select id="actualMeal"></select></label><label class="field"><span id="actualNameLabel">Alimento o piatto</span><input id="actualName" maxlength="500" required list="actualSuggestions" autocomplete="off"></label><datalist id="actualSuggestions"></datalist><div id="quickChoices" class="quick-choices"></div><label class="field"><span>Quantità e unità (facoltative)</span><input id="actualQuantity" maxlength="100" placeholder="Es. 150 g oppure 1 porzione"></label><label class="field"><span>Orario effettivo (facoltativo)</span><input type="time" id="actualTime"></label><p class="help">Puoi modificare o annullare la registrazione in qualsiasi momento.</p><button type="submit" class="primary">Salva registrazione</button><button type="button" id="removeActual" class="danger" hidden>Annulla registrazione</button></form></dialog>');
$('actualMeal').innerHTML=MEAL_NAMES.map(x=>'<option>'+x+'</option>').join('');
function renderActual(){
 const dateKey=diaryDateKey(), planned=PLAN[DAYS[mondayIndex(selectedDate())]], actual=actualEntries(),legacy=legacyEntries();
 $('selectedDayLabel').textContent=dateKey===localIso(new Date())?'OGGI':'GIORNO SELEZIONATO';
 $('backToday').hidden=dayOffset===0;
 $('todayMeals').innerHTML=planned.map(([name,text],i)=>{
  const meal=MEAL_NAMES[i], entries=actual.filter(x=>x.meal===meal), old=legacy.filter(x=>x.meal===meal);
  return '<article class="meal actual-meal"><div class="meal-icon">'+ICONS[name]+'</div><div><h3>'+meal+'</h3><span class="plan-label">PREVISTO · '+esc(activeProfilePlan()?.name||'PIANO PRECEDENTE')+'</span><details class="planned-details"><summary>Vedi il pasto previsto</summary><p>'+esc(text)+'</p></details><div class="meal-actions"><button type="button" class="action" data-add-meal="'+i+'">+ Registra cosa hai mangiato</button></div><div class="consumed"><span class="actual-label">'+(entries.length||old.length?'REGISTRATO':'NON ANCORA REGISTRATO')+'</span>'+entries.map(e=>entryMarkup(e,'food')).join('')+old.map(e=>entryMarkup(e,'legacy')).join('')+'</div></div></article>';
 }).join('');
 const done=MEAL_NAMES.slice(0,5).filter(meal=>actual.some(x=>x.meal===meal)||legacy.some(x=>x.meal===meal)).length;
 $('todayProgress').textContent=done+' di 5 pasti registrati';
 $('productsTaken').innerHTML=productEntries().map(e=>entryMarkup(e,'product')).join('')||'<p class="empty-state">Nessun prodotto registrato per questo giorno.</p>';
 $('extraEntries').innerHTML=actual.filter(x=>!MEAL_NAMES.slice(0,5).includes(x.meal)).map(e=>entryMarkup(e,'food')).join('')+legacy.filter(x=>!MEAL_NAMES.slice(0,5).includes(x.meal)).map(e=>entryMarkup(e,'legacy')).join('');
 document.querySelectorAll('[data-add-meal]').forEach(b=>b.onclick=()=>openActual('food',MEAL_NAMES[Number(b.dataset.addMeal)]));
 document.querySelectorAll('[data-edit-kind]').forEach(b=>b.onclick=()=>openActual(b.dataset.editKind,'',b.dataset.entryId));
}
function openActual(kind,meal='Extra',id=''){
 const e=id?itemsAt(kind==='product'?PRODUCTS_KEY:TODAY_KEY).find(x=>x.id===id):null;
 $('actualForm').reset();$('actualId').value=id;$('actualKind').value=kind;
 $('actualMeal').value=e?.meal||meal;$('mealField').hidden=kind==='product';
 $('actualTitle').textContent=kind==='product'?'Prodotto assunto':'Cosa hai mangiato?';
 $('actualNameLabel').textContent=kind==='product'?'Nome del prodotto':'Alimento o piatto';
 $('actualDate').textContent=new Intl.DateTimeFormat('it-IT',{dateStyle:'full'}).format(selectedDate());
 $('actualName').value=e?.food||e?.name||'';$('actualQuantity').value=e?.quantity||'';
 $('actualTime').value=e?.time||(dayOffset===0?nowTime():'');$('removeActual').hidden=!id;
 const source=kind==='product'?itemsAt(PRODUCTS_KEY):[...itemsAt(TODAY_KEY),...itemsAt(FOODS_KEY),...itemsAt(DIARY_KEY)];
 const suggestions=[...new Set([...source,...(kind==='product'?privateProfile().products:[])].filter(Boolean).map(x=>x.food||x.name).filter(x=>typeof x==='string'&&x.trim()))].slice(-100);
 $('actualSuggestions').innerHTML=suggestions.map(s=>'<option value="'+esc(s)+'"></option>').join('');
 const index=MEAL_NAMES.indexOf(e?.meal||meal);
 const planned=kind==='food'&&index>=0&&index<5?PLAN[DAYS[mondayIndex(selectedDate())]][index][1].split(' · ').flatMap(x=>x.split(' oppure ')):[];
 const choices=[...new Set([...planned,...suggestions])].slice(0,20);
 $('quickChoices').innerHTML=choices.length?'<p class="help">Scegli una voce e controlla la quantità prima di salvare.</p>'+choices.map((x,i)=>'<button type="button" class="choice" data-choice="'+i+'">'+esc(x)+'</button>').join(''):'';
 $('quickChoices').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{$('actualName').value=choices[Number(b.dataset.choice)];$('actualName').focus()});
 $('actualDialog').showModal();$('actualName').focus();
}
$('actualForm').onsubmit=e=>{
 e.preventDefault();const kind=$('actualKind').value,key=kind==='product'?PRODUCTS_KEY:TODAY_KEY;
 const name=$('actualName').value.trim();if(!name){$('actualName').focus();return}
 const id=$('actualId').value,all=itemsAt(key);
 const entry={id:id||uid(),date:diaryDateKey(),meal:kind==='product'?'Prodotti':$('actualMeal').value,food:name,quantity:$('actualQuantity').value.trim(),time:$('actualTime').value,updatedAt:Date.now()};
 const next=id?all.map(x=>x.id===id?entry:x):[...all,entry];
 if(safeSave(key,next)){$('actualDialog').close();renderActual()}
};
$('removeActual').onclick=()=>{const key=$('actualKind').value==='product'?PRODUCTS_KEY:TODAY_KEY;if(confirm('Annullare questa registrazione?')&&safeSave(key,itemsAt(key).filter(x=>x.id!==$('actualId').value))){$('actualDialog').close();renderActual()}};
$('closeActual').onclick=()=>$('actualDialog').close();
$('addProduct').onclick=()=>openActual('product');
$('addExtra').onclick=()=>openActual('food','Extra');
$('backToday').onclick=()=>{dayOffset=0;renderToday();renderActual()};
$('previousDay').onclick=()=>{dayOffset--;renderToday();renderActual()};
$('nextDay').onclick=()=>{dayOffset++;renderToday();renderActual()};
function renderDiary(){renderActual()}
renderActual();

/* Configurazione personale: rimane nel browser, non contiene dati di default pubblici. */
const ORIGINAL_PLAN=JSON.parse(JSON.stringify(PLAN));
function privateProfile(){const p=readLocal(PROFILE_KEY,null);try{return validateProfile(p)}catch{return {version:1,products:[],plans:[],recipes:[],notes:[]}}}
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
function activeProfilePlan(){const p=privateProfile(),id=readLocal(ACTIVE_PLAN_KEY,'');return p.plans.find(x=>x.id===id)||p.plans[0]||null}
document.querySelector('[data-page="today"] .date-head').insertAdjacentHTML('afterend','<section class="plan-picker"><label for="activePlan">Il mio piano</label><select id="activePlan"></select><details><summary>Indicazioni del piano</summary><p id="planDescription"></p></details></section>');
document.querySelector('.daily-note').id='privatePlanNote';
document.querySelector('[data-page="shopping"] .shopping-actions').insertAdjacentHTML('afterend','<div class="plan-shopping"><button type="button" class="action" id="planShopping">Usa la lista del piano selezionato</button><p class="help">Lista orientativa: contiene anche alternative. Le quantità mancanti non vengono inventate. Controlla cosa hai già in casa.</p></div>');
document.querySelector('#productsTaken').insertAdjacentHTML('beforebegin','<div id="productCatalog"></div><h3 class="catalog-title">Assunti nel giorno selezionato</h3>');
document.querySelector('main').insertAdjacentHTML('beforeend','<section class="page" data-page="guide"><div class="page-heading"><p class="eyebrow">TUTTO A PORTATA DI MANO</p><h2>Guida e ricette</h2><p>Documenti trascritti, idee e indicazioni restano distinti.</p></div><div id="profileNotes"></div><h2>Ricette e idee</h2><label class="field"><span>Cerca un piatto</span><input id="recipeSearch" type="search" placeholder="Es. pollo o zucchine"></label><label class="field"><span>Stagione</span><select id="recipeSeason"><option value="">Tutte</option></select></label><div id="profileRecipes"></div></section>');
document.querySelector('nav').insertAdjacentHTML('beforeend','<button data-nav="guide"><span aria-hidden="true">☷</span>Guida</button>');
document.querySelector('[data-nav="guide"]').onclick=()=>setPage('guide');
function renderProfileRecipes(){
 const p=privateProfile(),query=$('recipeSearch').value.toLocaleLowerCase('it'),season=$('recipeSeason').value;
 const recipes=p.recipes.filter(x=>(!season||x.season===season)&&(!query||(x.name+' '+x.text).toLocaleLowerCase('it').includes(query)));
 $('profileRecipes').innerHTML=recipes.map(x=>'<details class="reference-card"><summary>'+esc(x.name)+'</summary><p>'+esc(x.text)+'</p><small>'+esc(x.season)+'</small></details>').join('')||'<p class="help">Nessuna ricetta disponibile per questa selezione.</p>';
}
function renderProductCatalog(){
 const products=privateProfile().products;
 $('productCatalog').innerHTML=products.length?'<h3 class="catalog-title">La tua lista prodotti</h3>'+products.map((p,i)=>'<article class="catalog-product"><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.category||'Prodotto personale')+'</small></div><button type="button" class="action" data-product="'+i+'">Registra assunzione</button><button type="button" class="quiet" data-buy-product="'+i+'">Aggiungi alla spesa</button><details><summary>Indicazioni nel materiale</summary><p>'+esc(p.note||'Nessuna indicazione inserita.')+'</p></details></article>').join(''):'<p class="help">La lista prodotti è personale. Importa la configurazione oppure aggiungi un prodotto dalle Impostazioni.</p>';
 document.querySelectorAll('[data-buy-product]').forEach(b=>b.onclick=()=>addCatalogProductToShopping(Number(b.dataset.buyProduct)));
 document.querySelectorAll('[data-product]').forEach(b=>b.onclick=()=>{const p=privateProfile().products[Number(b.dataset.product)];openActual('product');$('actualName').value=p.name;$('actualQuantity').value='';$('actualTime').focus()});
}
function addCatalogProductToShopping(index){
 const p=privateProfile().products[index];if(!p)return;
 if(shopping.some(x=>x.section==='Prodotti'&&x.text===p.name&&!x.checked))return alert('Il prodotto è già nella lista della spesa.');
 const next=[...shopping,{id:uid(),section:'Prodotti',text:p.name,checked:false}];
 if(safeSave(KEY,next)){shopping=next;renderShopping();alert('Prodotto aggiunto alla lista della spesa.')}
}
function applyPrivateProfile(){
 const profile=privateProfile(),plan=activeProfilePlan();
 if(plan)for(let i=0;i<7;i++)PLAN[DAYS[i]]=plan.days[i].map((text,j)=>[j===1||j===3?'Spuntino':MEAL_NAMES[j],text]);else for(const day of DAYS)PLAN[day]=ORIGINAL_PLAN[day];
 $('activePlan').innerHTML=profile.plans.length?profile.plans.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join(''):'<option value="">Piano precedente</option>';
 $('activePlan').value=plan?.id||'';
 $('planDescription').textContent=plan?[plan.description,plan.notes].filter(Boolean).join('\n\n'):'È visualizzato il vecchio piano. La configurazione personale non è ancora caricata su questo dispositivo.';
 $('privatePlanNote').textContent=plan?'Piano personale: '+plan.name+'. Consulta le indicazioni del piano per quantità mancanti e modalità di distribuzione dei giorni.':'Il piano visualizzato è quello precedente. Importa la tua configurazione privata per vedere i nuovi menù.';
 const extraNotes=plan&&plan.alternatives.length?[{title:'Altre idee per colazioni o spuntini — '+plan.name,text:plan.alternatives.join('\n')+'\nQuantità non specificate: non sono sostituzioni automaticamente equivalenti.'}]:[];
 $('profileNotes').innerHTML=[...profile.notes,...extraNotes].map(x=>'<details class="reference-card"><summary>'+esc(x.title)+'</summary><p>'+esc(x.text)+'</p></details>').join('');
 const seasons=[...new Set(profile.recipes.map(x=>x.season))],selected=$('recipeSeason').value;
 $('recipeSeason').innerHTML='<option value="">Tutte</option>'+seasons.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');
 $('recipeSeason').value=seasons.includes(selected)?selected:'';
 $('planShopping').hidden=!plan;
 renderToday();renderActual();renderWeek();renderProductCatalog();renderProfileRecipes();
}
$('activePlan').onchange=()=>{if(safeSave(ACTIVE_PLAN_KEY,$('activePlan').value))applyPrivateProfile()};
$('recipeSearch').oninput=renderProfileRecipes;$('recipeSeason').onchange=renderProfileRecipes;
$('planShopping').onclick=()=>{
 const plan=activeProfilePlan();if(!plan)return;
 if(!confirm('Usare la lista di '+plan.name+'? Le aggiunte personali e i prodotti vengono conservati; la precedente lista alimentare viene sostituita.'))return;
 const keep=shopping.filter(x=>x.section==='Aggiunti da me'||x.section==='Prodotti');
 const next=[...plan.shopping.map(text=>({id:uid(),section:'Piano: '+plan.name,text,checked:false})),...keep];
 if(safeSave(KEY,next)){shopping=next;renderShopping()}
};
document.querySelector('#infoDialog .dialog-card').insertAdjacentHTML('beforeend','<div class="backup-tools"><h3>Configurazione personale</h3><p class="help">Menù, ricette e prodotti rimangono in questo browser. Per usarli su un altro dispositivo apri lì il tuo collegamento personale, oppure ripristina il backup.</p><button type="button" class="action" id="sharePrivateProfile">Copia collegamento personale</button><p id="profileTransferStatus" role="status" class="help"></p><form id="catalogForm"><label class="field"><span>Aggiungi un prodotto alla lista</span><input id="catalogName" maxlength="150" required placeholder="Nome del prodotto"></label><label class="field"><span>Nota personale (facoltativa)</span><textarea id="catalogNote" maxlength="2000" rows="3"></textarea></label><button type="submit" class="action">Salva nella lista prodotti</button></form></div>');
$('catalogForm').onsubmit=e=>{
 e.preventDefault();const name=$('catalogName').value.trim();if(!name)return;
 const p=privateProfile();if(p.products.some(x=>x.name.toLocaleLowerCase('it')===name.toLocaleLowerCase('it')))return alert('Questo prodotto è già presente nella lista.');
 p.products.push({name,category:'Personale',note:$('catalogNote').value.trim()});if(safeSave(PROFILE_KEY,p)){$('catalogForm').reset();renderProductCatalog()}
};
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
$('sharePrivateProfile').onclick=async()=>{
 try{const p=privateProfile();if(!p.products.length&&!p.plans.length)return alert('Nessuna configurazione personale da trasferire.');
 const url=new URL(location.pathname,location.origin);url.search='v=11';url.hash='privato='+await encodePrivateProfile(p);
 await navigator.clipboard.writeText(url.href);$('profileTransferStatus').textContent='Collegamento copiato. Contiene la tua configurazione: conservalo privatamente. Non comprende registrazioni o storico.';
 }catch{$('profileTransferStatus').textContent='Copia non disponibile. Usa il backup completo per trasferire i dati.'}
};
async function importPrivateLink(){
 const hash=new URLSearchParams(location.hash.slice(1)),data=hash.get('privato');if(!data)return;
 try{const p=await decodePrivateProfile(data);if(safeSave(PROFILE_KEY,p)){history.replaceState(null,'',location.pathname+location.search);applyPrivateProfile();$('profileTransferStatus').textContent='Configurazione caricata: '+p.products.length+' prodotti e '+p.plans.length+' piani. Registrazioni e storico sono invariati.'}}
 catch{alert('Configurazione non caricata. Apri il collegamento in un browser aggiornato oppure usa il backup.')}
}
applyPrivateProfile();
importPrivateLink();
