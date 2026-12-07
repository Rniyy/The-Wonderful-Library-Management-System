# The Library (Angular)

Angular 20 front end for the library system. Same `/api/...` endpoints as before.

## Run
    npm install
    ng serve            # http://localhost:4200, proxies /api to http://localhost:3000
Change the port in `proxy.conf.json` if your server uses another.

## Deploy with your Node server
1. `ng build`
2. In your server project, delete the old files in `public/` and copy everything from
   `dist/library-ui/browser/` into it.
3. Replace `server.js` with the patched one that came with this project. The only change is in
   `serveStatic`: paths without a file extension (like `/catalog`) and `/catalog.html` now return
   `index.html`, so Angular's router can handle them. Your CSP, API and tests are untouched.
4. `npm start`

Tested against your server: all 62 existing tests pass, and the sign-in, catalog, circulation,
audit log and backup flows work in a browser.

## Header photo
Put `library.jpg` in `public/` and uncomment the block at the end of `src/styles.css`.

## Layout
- `src/app/core`: API service, shared store, models, toast
- `src/app/desk`: staff desk tabs (books, members, circulation, leaderboard, analytics, branches, staff)
- `src/app/catalog`: public catalog
- `src/styles.css`: your styles, unchanged in look
