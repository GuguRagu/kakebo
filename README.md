# Kakebo

Quaderno dei conti di casa. Una pagina senza server: i dati restano nel browser di chi la usa.

## Pubblicare una modifica

1. Cambia `VERSIONE` in `sw.js`, altrimenti chi ha già l'app non riceve l'aggiornamento.
2. Se aggiungi un file, inseriscilo in `FILES` nello stesso `sw.js`.
3. Carica su `main`: GitHub Pages pubblica da solo.

Per tornare indietro: `git revert`, poi cambia di nuovo `VERSIONE`.
