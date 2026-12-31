/* Backup completo: conserva tutte le chiavi precedenti senza cancellazioni. */
document.querySelector('#infoDialog .dialog-card').insertAdjacentHTML('beforeend','<div class="backup-tools"><h3>I tuoi dati</h3><button type="button" id="exportDiary" class="action">Esporta backup completo</button><label class="file-label">Ripristina un backup<input type="file" id="importDiary" accept="application/json"></label><p class="help">Il backup comprende anche lo storico del vecchio diario. Conservalo in un luogo privato.</p></div><div class="backup-tools"><h3>Documenti privati della dieta</h3><p class="help">Seleziona un PDF per consultarlo nell’app. Rimane in questo browser, non viene caricato su GitHub. I documenti non modificano automaticamente i pasti.</p><label class="file-label">Aggiungi PDF sul dispositivo<input type="file" id="importPrivatePdf" accept="application/pdf"></label><div id="privateDocuments"></div></div>');
const BACKUP_KEYS=[DIARY_KEY,FOODS_KEY,DIARY_SETTINGS_KEY,ACTIVE_CALORIES_KEY,TODAY_KEY,PRODUCTS_KEY,KEY,PRIVATE_DOCS_KEY,PROFILE_KEY,ACTIVE_PLAN_KEY];
function downloadJson(value,name){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=Object.assign(document.createElement('a'),{href:url,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('exportDiary').onclick=()=>{try{downloadJson({app:'piano-alimentare',version:4,exportedAt:new Date().toISOString(),data:Object.fromEntries(BACKUP_KEYS.map(k=>[k,readLocal(k,null)]))},'piano-alimentare-backup-'+diaryDateKey()+'.json')}catch{alert('Impossibile esportare il backup.')}};
$('importDiary').onchange=async e=>{
 try{
  const file=e.target.files[0];if(!file)return;
  const b=JSON.parse(await file.text());if(b.app!=='piano-alimentare')throw Error();
  let data;
  if(b.version===4&&b.data&&typeof b.data==='object'&&!Array.isArray(b.data))data=b.data;
  else if(Array.isArray(b.diaryEntries)&&Array.isArray(b.foodCatalog)){data={[DIARY_KEY]:b.diaryEntries,[FOODS_KEY]:b.foodCatalog};if(b.diarySettings)data[DIARY_SETTINGS_KEY]=b.diarySettings;if(b.activeCaloriesByDate)data[ACTIVE_CALORIES_KEY]=b.activeCaloriesByDate}
  else throw Error();
  const arrays=[DIARY_KEY,FOODS_KEY,TODAY_KEY,PRODUCTS_KEY,KEY,PRIVATE_DOCS_KEY], objects=[DIARY_SETTINGS_KEY,ACTIVE_CALORIES_KEY];
  const updates=Object.entries(data).filter(([k,v])=>BACKUP_KEYS.includes(k)&&v!==null);
  if(!updates.length)throw Error();
  for(const [k,v] of updates){if(arrays.includes(k)&&(!Array.isArray(v)||v.some(x=>!x||typeof x!=='object')))throw Error();if(k===PROFILE_KEY)validateProfile(v);if(k===ACTIVE_PLAN_KEY&&(typeof v!=='string'||v.length>80))throw Error();if(objects.includes(k)&&(!v||typeof v!=='object'||Array.isArray(v)))throw Error()}
  if(!confirm('Ripristinare i dati contenuti nel backup? Le relative registrazioni attuali verranno sostituite. Esporta prima un backup se vuoi conservarle.'))return;
  const previous=updates.map(([k])=>[k,localStorage.getItem(k)]);
  try{for(const [k,v] of updates)writeLocal(k,v)}catch(error){for(const [k,v] of previous){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{}}throw error}
  shopping=loadShopping();renderShopping();applyPrivateProfile();renderPrivateDocuments();$('infoDialog').close();
 }catch{alert('Ripristino non riuscito: controlla formato del backup e spazio disponibile.')}
 finally{e.target.value=''}
};
function renderPrivateDocuments(){
 $('privateDocuments').innerHTML=itemsAt(PRIVATE_DOCS_KEY).map((d,i)=>'<button type="button" class="document-link" data-doc="'+i+'">'+esc(d.name||'Documento PDF')+'</button>').join('');
 document.querySelectorAll('[data-doc]').forEach(button=>button.onclick=()=>{
  const d=itemsAt(PRIVATE_DOCS_KEY)[Number(button.dataset.doc)];if(!d||typeof d.data!=='string'||!d.data.startsWith('data:application/pdf;base64,'))return alert('Documento non valido.');
  const raw=atob(d.data.split(',')[1]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));window.open(url,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(url),60000);
 });
}
$('importPrivatePdf').onchange=async e=>{
 try{
  const file=e.target.files[0];if(!file)return;if(file.size>2*1024*1024)return alert('Il PDF supera 2 MB. Usa un documento più piccolo per il salvataggio locale.');
  const bytes=new Uint8Array(await file.arrayBuffer());if(String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error();
  let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.slice(i,i+8192));
  if(safeSave(PRIVATE_DOCS_KEY,[...itemsAt(PRIVATE_DOCS_KEY),{name:file.name,data:'data:application/pdf;base64,'+btoa(binary)}]))renderPrivateDocuments();
 }catch{alert('Impossibile leggere il PDF.')}finally{e.target.value=''}
};
renderPrivateDocuments();
