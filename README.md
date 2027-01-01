# Il mio piano — versione 13

Aggiornamento dell'usabilità della nuova edizione.

- Selezione multipla degli alimenti di un pasto e salvataggio atomico delle singole registrazioni.
- Prodotti selezionabili direttamente da Oggi.
- Quantità e orario sotto un dettaglio facoltativo; nessuna quantità comune viene attribuita a un gruppo di alimenti.
- Piano privato esportabile e importabile come file JSON, senza modificare lo storico.
- Importazione di collegamenti con spazi e testo codificato; un normale indirizzo del sito viene distinto da un collegamento personale.
- Errori di caricamento persistenti nel pannello, non soltanto notifiche temporanee.
- Nessun contenuto privato dei menù viene incluso nel codice pubblico. Il caricamento iniziale su un altro dispositivo richiede ancora un file del piano o un collegamento personale.
- Asset e cache aggiornati alla versione 13.

Verifiche con storage isolato: selezione multipla, deselezione, quantità non ambigue, alimenti personalizzati, modifica, prodotti da Oggi, import/export del piano senza perdita di registrazioni o storico, trasferimento codificato, errore per link ordinario, layout mobile e desktop.

# Il mio piano — nuova edizione

Versione 12: interfaccia e applicazione riscritte da zero in HTML, CSS e JavaScript, senza dipendenze esterne.

## Navigazione

- Oggi: menù previsto, registrazioni effettive per pasto, prodotti assunti, extra e anteprima di domani.
- Menù: settimana del piano selezionato e indicazioni della fonte.
- Prodotti: catalogo personale, riferimenti del materiale, registrazione di assunzioni e aggiunta alla spesa.
- Spesa: elenco selezionabile, aggiunte personali e preparazione dal menù con conferma.
- Raccolta: ricette e idee filtrabili, indicazioni e alternative.

Le quantità e le assunzioni non vengono mai confermate automaticamente. Un dispositivo senza configurazione non mostra una dieta precedente come ripiego.

## Contenuti privati

Il codice pubblico non contiene i documenti o i contenuti privati della dieta. Il profilo personale viene conservato nel localStorage del browser e può essere caricato da un collegamento personale o da un backup.

Il collegamento comprime i dati nel frammento URL dopo #privato=. Il frammento non viene inviato nelle richieste HTTP al sito, ma non è cifrato: chi possiede il collegamento può leggere la configurazione. Il frammento viene rimosso dalla barra degli indirizzi dopo l'importazione.

Il trasferimento del profilo non comprende registrazioni, storico o PDF originali. Per trasferirli usare il backup completo. Non esiste sincronizzazione automatica.

## Conservazione dei dati

Sono mantenute le chiavi usate dalle versioni precedenti: profilo privato, piano attivo, pasti, prodotti, diario precedente, catalogo alimenti, impostazioni, calorie attive, spesa e documenti.

La vecchia sezione Diario non viene caricata. Lo storico viene mostrato nella data corrispondente; le relative chiavi non sono cancellate. Le nuove registrazioni sono modificabili e annullabili.

Backup completo in formato versione 4, compatibile con i backup precedenti del diario. Il ripristino valida la configurazione e tenta il rollback delle scritture se lo storage fallisce. I PDF originali possono essere consultati localmente; limite 2 MB per documento.

## Pubblicazione e rollback

File attivi: index.html, styles.css, app.js, sw.js, manifest.webmanifest, icon.svg. I vecchi moduli restano nel repository per tracciabilità e non vengono caricati.

Cache PWA: piano-alimentare-v12. Gli asset di questa edizione usano URL versionati. La cache si attiva soltanto dopo l'installazione completa. Sono eliminate solo cache precedenti con il prefisso dell'app. Il localStorage non viene toccato.

Per il rollback ripristinare il commit precedente e usare una nuova versione di cache. Esportare prima un backup completo; non eliminare le chiavi del browser.

## Verifiche

Prove con storage isolato e dati sintetici: avvio senza configurazione, assenza del vecchio menù, caricamento dei piani, registrazione/modifica/annullamento di pasti, prodotti senza dosi preselezionate, isolamento per data, cambio piano senza perdita di registrazioni, spesa con conservazione dei prodotti, ricerca ricette, backup/ripristino, protezione del testo inserito, conservazione dello storico e trasferimento del profilo.

Verificare il layout su telefono e desktop e il caricamento offline. Nessun servizio di ricerca esterno viene chiamato.
