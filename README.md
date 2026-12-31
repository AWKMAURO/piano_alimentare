# Il mio piano alimentare

## Versione 10 — registrazioni in Oggi

PWA statica in HTML, CSS e JavaScript. Navigazione: Oggi, Settimana, Spesa.

- Oggi distingue il piano previsto da quanto effettivamente mangiato.
- Ogni pasto permette di scegliere una voce, inserire alimenti diversi, quantità facoltativa e orario.
- Prodotti assunti è una registrazione separata: nessun dosaggio è suggerito o preselezionato.
- Le registrazioni possono essere modificate e annullate; sono associate alla data selezionata.
- La sezione Diario non viene più caricata. I dati precedenti restano invariati e vengono mostrati nel giorno corrispondente.
- Impostazioni offre backup completo e ripristino, compatibile con i vecchi backup del diario.
- I PDF della dieta possono essere aggiunti e consultati soltanto sul dispositivo, massimo 2 MB per documento. Non vengono caricati in rete e non cambiano automaticamente il piano.
- Il piano e la spesa predefiniti restano quelli precedenti, chiaramente indicati nell'interfaccia. Non sono stati pubblicati documenti o contenuti privati della nuova dieta.
- La ricerca esterna di calorie non viene caricata dalla nuova interfaccia. Il backend precedente rimane nel repository, ma non viene chiamato dall'app.

## Dati e riservatezza

Registrazioni, storico, documenti e spesa rimangono nel localStorage del browser. Non esiste sincronizzazione tra dispositivi. Esportare un backup prima di cancellare i dati del sito. Il backup contiene dati privati e gli eventuali PDF locali.

Le chiavi storiche non sono cancellate né migrate distruttivamente. Le nuove registrazioni usano chiavi separate.

## Aggiornamenti e offline

Il service worker usa la cache piano-alimentare-v10, installata integralmente prima dell'attivazione, e rimuove soltanto vecchie cache con prefisso piano-alimentare-. I dati localStorage non vengono toccati. La rete viene preferita con fallback offline.

Per verificare la versione cercare “v10” nell'intestazione o “Versione 10” nelle impostazioni. Se l'app era già aperta, riaprirla con connessione disponibile.

## Verifiche

Validare su una sessione isolata: aggiunta/modifica/annullamento di pasti e prodotti, navigazione tra date, conservazione dello storico, ripristino backup e assenza di errori JavaScript. Non usare dati reali per le prove.

## Ripristino della versione

Ripristinare il precedente commit del sito e assegnare al service worker una nuova versione di cache. Le chiavi storiche sono inalterate; esportare il backup completo prima di un ripristino. Le registrazioni v10 rimangono nel browser anche se la vecchia interfaccia non le visualizza.
