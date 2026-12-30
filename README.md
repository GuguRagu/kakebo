# Kakebo

Quaderno dei conti di casa. Una pagina senza server: i dati restano nel browser di chi la usa.

## Pubblicare una modifica
`ridurre.js` riconosce fumo e alcolici per la sezione "Voglio ridurre"; tetti e conteggi stanno in `regole/ridurre`.

La vista Anno (`#anno`) somma i mesi con le stesse regole della Chiusura: le uscite comprendono le spese fisse, il risparmio conta solo i mesi conclusi con le entrate nel Piano.


1. Cambia `VERSIONE` in `sw.js`, altrimenti chi ha già l'app non riceve l'aggiornamento.
2. Se aggiungi un file, inseriscilo in `FILES` nello stesso `sw.js`.
3. Carica su `main`: GitHub Pages pubblica da solo.

Per tornare indietro: `git revert`, poi cambia di nuovo `VERSIONE`.
