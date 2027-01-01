# Il mio piano — versione 14

## Diete incluse al primo avvio

L'app include direttamente i quattro menù forniti (inverno, autunno, estate e primavera), l'elenco dei cinque prodotti e le ricette e indicazioni trascritte. Questi contenuti sono nel codice del sito pubblico e sono disponibili senza caricamenti personali, anche su un browser nuovo.

I PDF originali, le registrazioni effettive, lo storico e i dati personali non sono inclusi. Le nuove diete create dall'utente restano nel browser.

## Menù → Aggiungi dieta

- Crea una dieta con nome, pasti per i sette giorni, indicazioni e spesa.
- Puoi ripetere un giorno per tutta la settimana e poi modificare i singoli giorni.
- I pasti lasciati vuoti sono contrassegnati come non indicati, senza inventare contenuti.
- Puoi aggiungere diete importando un piano JSON salvato dall'app.
- I PDF originali possono essere consultati localmente, ma non vengono convertiti automaticamente in piani strutturati.

Le diete incluse e quelle locali vengono unite; un'importazione non elimina le altre diete. Registrazioni, storico e spesa non vengono cancellati dal caricamento di un piano.

## Privacy e dati locali

I contenuti precaricati sono pubblici. Lo storico e le registrazioni effettive restano nel localStorage. Backup ed esportazione permettono di conservare e trasferire le aggiunte personali. Non esiste sincronizzazione automatica.

## Aggiornamento

Cache e asset: versione 14. Nessuna cancellazione delle chiavi locali. La precedente versione rimane nella cronologia Git per il rollback; cambiare versione della cache quando si ripristina un commit.

## Verifiche

Avvio con storage vuoto e tutti i quattro piani, cinque prodotti e 77 ricette disponibili; creazione di un nuovo piano; cambio giorno nell'editor e copia settimanale; importazioni additive; selezione e registrazione senza perdita dello storico; layout mobile e desktop.
