# Einkaufsliste

Einkaufslisten für den Browser, die sich nach den Abteilungen im Supermarkt sortieren. Kein Hin und Her mehr zwischen den Gängen.

- **Schnell eintragen**, auch mehrere Sachen auf einmal: „2 l Milch, 6 Eier, Brot“. Mengen werden erkannt.
- **Rezepte übernehmen**: Zutaten von einer Rezeptseite kopieren und einfügen, abwählen, was schon da ist, fertig. Auch auf Englisch, mit ungefährer Umrechnung von cups, oz und lb.
- **Nach Abteilungen sortiert**: Äpfel zu Obst & Gemüse, Apfelsaft zu den Getränken. Die Reihenfolge der Abteilungen lässt sich an den eigenen Supermarkt anpassen.
- **Lernt dazu**: Wer einen Artikel in eine andere Abteilung legt, muss das nur einmal tun.
- **Abhaken** mit einem Tipp auf die Zeile. Abgehaktes wandert nach unten in den Wagen, bis du auf **Aufräumen** tippst.
- **Mehrere Listen**, z. B. Supermarkt, Drogerie, Baumarkt.
- **Offline** nutzbar und als App installierbar.
- **Synchronisation** zwischen Geräten über ein eigenes privates GitHub-Repository. Der Zugangsschlüssel bleibt im Browser des jeweiligen Geräts.

Alle Listen liegen lokal im Browser und im eigenen privaten Repository. Diese Seite speichert und sieht nichts davon.

## Entwicklung

```
npm install
npm run dev      # lokal starten
npm test         # Tests
npm run build    # Produktionsstand in dist/
```

Welche Artikel in welche Abteilung gehören, steht in `src/lib/products.ts`.

Gebaut mit React, TypeScript und Vite.
