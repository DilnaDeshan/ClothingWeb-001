# Tee studio (React, Vite, Express)

    npm install
    ADMIN_KEY=choose-a-long-secret npm run dev     # open http://localhost:5173

Windows PowerShell: `$env:ADMIN_KEY="secret"; npm run dev`
Production: `npm run build`, then `npm start` (port 3000). Run commands from the project folder.

Pages: `/` shop, `/custom` sticker studio, `/admin` dashboard.

Before going live: add payment, proper admin login, a real database, rate limiting and HTTPS.
Admin panel inventory and POS: build on `server/store.js` (`setStock`, `createOrder(items, customer, 'pos')`).
