# Harbor Ledger

An invoicing dashboard for an invented ship chandlery. It lists invoices in a table.

All data is invented. The customers, invoices and amounts come from a fixed seed in
`src/seed.ts`, so the same data appears on every run. Nothing here is a real customer,
vessel or payment.

## Run it

```sh
npm ci
npm run dev        # local server
npm run test       # unit tests
npm run typecheck  # TypeScript
npm run lint       # ESLint
npm run build      # static site in dist/
```

Node 22 or newer.

## Deploy

Every push to `main` builds the site and deploys it to GitHub Pages
(`.github/workflows/pages.yml`).

## Contributing

See `AGENTS.md` for how plans and reviews are posted.
