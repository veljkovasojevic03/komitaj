# Komitaj

A free, browser-only game that teaches Git from zero, in Serbian. You type real git commands into a
simulated terminal and watch the commit graph change live.

**Status:** early development. Live (placeholder): https://veljkovasojevic03.github.io/komitaj/

## Run locally

Requires Node 24+.

```sh
npm install
npm run dev      # dev server
npm test         # unit tests (Vitest)
npm run e2e      # end-to-end tests (Playwright; run `npx playwright install chromium` once)
npm run build    # production build into dist/
```

## License

[MIT](LICENSE)
