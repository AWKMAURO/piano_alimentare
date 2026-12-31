# Il mio piano alimentare

## Versione 11

PWA statica: Oggi, Settimana, Spesa, Guida.

Oggi registra pasti e prodotti effettivamente assunti. Quantità e orario sono facoltativi. Nessuna assunzione o dose è confermata automaticamente. Il catalogo personale dei prodotti è separato dalle registrazioni e permette di aggiungerli alla spesa.

Il profilo personale comprende piani selezionabili, indicazioni, alternative, ricette e lista orientativa degli ingredienti. I contenuti privati non sono inclusi nel codice pubblico: rimangono nel localStorage del dispositivo.

La lista del piano viene applicata soltanto su richiesta, con conferma; conserva le aggiunte personali e i prodotti.

## Configurazione privata e trasferimento

Un collegamento personale può contenere il profilo compresso nel frammento URL, dopo #privato=. Il frammento non viene inviato nelle richieste HTTP al sito. Non è cifrato: chi possiede il collegamento può leggere la configurazione. Il collegamento non include registrazioni, storico o PDF originali.

L'app valida dimensioni e struttura, salva il profilo localmente e rimuove il frammento dalla barra degli indirizzi. Non chiama servizi esterni per leggere il profilo. Le funzionalità di compressione richiedono un browser aggiornato.

Impostazioni → Copia collegamento personale permette di trasferire la configurazione a un altro browser. Non esiste sincronizzazione automatica.

## Storico e backup

Le chiavi storiche non sono cancellate. Le vecchie registrazioni sono visibili nella data corrispondente; il backup completo include storico, nuove registrazioni, prodotti, profilo, piano attivo e PDF locali.

Il ripristino accetta anche backup precedenti, valida il profilo e tenta il rollback dei valori se il salvataggio fallisce. Non cancellare i dati del sito senza un backup.

I PDF possono essere conservati nel browser, massimo 2 MB per documento. Non vengono caricati in rete.

## Aggiornamenti

Versione visibile nell'intestazione: v11. Cache service worker piano-alimentare-v11; installazione completa prima dell'attivazione, aggiornamento con rete e fallback offline. I dati localStorage non vengono toccati.

## Verifiche

Provare con dati sintetici e storage isolato: compressione/decompressione e validazione del profilo, cambio piano, catalogo prodotti senza dosi automatiche, registrazione, integrazione spesa, ricerca ricette, backup/ripristino e conservazione dello storico. Verificare anche la larghezza mobile.

## Rollback

Ripristinare il commit precedente e assegnare una nuova versione alla cache service worker. Non eliminare le chiavi locali del profilo o delle registrazioni. Conservare un backup completo prima del rollback.
