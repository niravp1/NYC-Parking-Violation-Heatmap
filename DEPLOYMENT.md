# Rebuilt Streetwise preview

The `feature/rebuild-parking-explorer` branch reconstructs the browser experience from the design discussed in this chat. It does not recover the missing original processing pipeline or its output.

**All counts, violation shares, and coordinates in `frontend/public/data/explorer.json` are illustrative.** They must not be used as NYC findings or parking advice. The app labels this limitation in both map modes and location details.

Run locally:

```sh
npm ci --prefix frontend
npm run dev --prefix frontend -- --host 127.0.0.1 --port 5174
```

Build: `npm run build --prefix frontend`. The output is `frontend/dist`. No API, database, or local backend is required. Map tiles need internet access; OpenFreeMap Positron falls back to OpenStreetMap if the renderer fails.

For a permanent Vercel deployment, sign in with `npx vercel login`, then run `npx vercel --prod` from the repository root. The root `vercel.json` supplies the frontend build settings. Alternatively import this branch in Vercel with the repository root selected.

Next data batch: restore or re-download public NYC ticket data and LION geography, deduplicate summons IDs, conservatively normalize names, then match address ranges with provenance and unmatched counts. Replace demonstration geometry and counts only after validation; update the UI's demo labels at that time. Do not upload raw ticket identifiers or claim block-level accuracy from street-name matching alone.
