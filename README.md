# Gentile Giochi

Giochi educativi per bambini (4-6 anni), installabili come app sul telefono.

- `server.ts`: server Bun (pagine, service worker, notifiche push)
- `public/`: una pagina HTML per gioco + `kit.js` / `kit.css` comuni
- Ogni push su `main` viene pubblicato da Railway; l'app installata si aggiorna da sola.

Avvio in locale: `bun install && bun server.ts`
