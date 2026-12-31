/* Registrazioni locali in Oggi. Le chiavi storiche non vengono eliminate. */
const DIARY_KEY='piano-alimentare-diario-v1',FOODS_KEY='piano-alimentare-alimenti-v1',DIARY_SETTINGS_KEY='piano-alimentare-diario-impostazioni-v1',ACTIVE_CALORIES_KEY='piano-alimentare-calorie-attive-v1';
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
  return '<article class="meal actual-meal"><div class="meal-icon">'+ICONS[name]+'</div><div><h3>'+meal+'</h3><span class="plan-label">PREVISTO · PIANO PRECEDENTE</span><details class="planned-details"><summary>Vedi il pasto previsto</summary><p>'+esc(text)+'</p></details><div class="meal-actions"><button type="button" class="action" data-add-meal="'+i+'">+ Registra cosa hai mangiato</button></div><div class="consumed"><span class="actual-label">'+(entries.length||old.length?'REGISTRATO':'NON ANCORA REGISTRATO')+'</span>'+entries.map(e=>entryMarkup(e,'food')).join('')+old.map(e=>entryMarkup(e,'legacy')).join('')+'</div></div></article>';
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
 const suggestions=[...new Set(source.filter(Boolean).map(x=>x.food||x.name).filter(x=>typeof x==='string'&&x.trim()))].slice(-100);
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
