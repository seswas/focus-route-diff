# FocusRouteDiff

**Catch keyboard navigation regressions before they ship.**

FocusRouteDiff is a command-line tool that compares the order of elements reached by pressing **Tab** on two versions of a web page. It presses Tab in Chromium using Playwright and generates a standalone HTML report showing which focus stops were added, removed, or moved.

A button can look fine in a screenshot and still be impossible to reach with the keyboard. In the demo, the checkout button stays visible after an update, but disappears from the Tab sequence.

![FocusRouteDiff report showing a missing checkout button](demo/preview.png)

To see the result without installing anything, download [the sample HTML report](demo/report.html) and open it in your browser.

## Quick start

From the project directory, with Node.js 22 or 24 and npm installed:

```sh
npm ci
npx playwright install chromium
npm run demo
```

Open `focus-route-diff.html` in your browser to see the generated report.

## Compare your own pages

Pass two local HTML files or HTTP(S) URLs. The third argument is the optional report filename.

```sh
node cli.mjs demo/before.html demo/after.html comparison.html
```

Both pages are opened in separate Chromium contexts. The report shows both routes side by side. **Moved** means the relative order of shared controls changed, so inserting one new stop doesn't mark every subsequent stop as moved.

Run `node cli.mjs --help` for usage. You can set `CHROMIUM_PATH` to use a compatible local Chromium executable.

## Scope and limitations

- This checks forward Tab navigation in Chromium after the page loads. It is not a full accessibility audit.
- Dynamic content, iframes, shadow DOM, and focus traps may affect the result. Duplicate labels or generated IDs can affect how stops are matched. Verify important findings manually.
- Only run it against pages you trust. The report does not include form values or screenshots, but element labels can contain private text. Review it before sharing.

## Development

Run `npm test` to run the tests.

## License

[MIT](LICENSE)
