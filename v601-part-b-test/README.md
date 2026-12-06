# Part B serial test

This folder starts from the Part C presentation build. The Part C folder and office print workflow are separate. The Part B UI reads the same flight feed on the same refresh schedule. Scan an existing fictional roster badge, select a flight from the updated schedule, and confirm the TEST acknowledgement. Enable **Use fictional flights instead of the updated schedule** to generate a TEST PDF with a fictional flight.

## Setup

1. Create a dedicated private Google Sheet and a dedicated Apps Script project. Copy `apps-script/Code.gs` into that project.
2. Under **Project Settings → Script properties**, set `TEST_REGISTER_SHEET_ID` to the private spreadsheet ID and `TEST_START_SERIAL` to the first number you want issued, for example `000101`.
3. Run `initializeTestRegister` once in the editor and authorize spreadsheet access. It creates the register tab with headers and six-digit formatting.
4. Deploy the script as a web app, executing as the owner. The browser sends requests without Google credentials, so the test deployment needs anonymous access. Keep the Sheet private. Use a separate deployment that handles only fictional declarations. The endpoint receives a random submission ID and can allocate a TEST serial to anyone with its URL.
5. Set `window.partBTestRegisterUrl` in `config.js` to the test deployment's `/exec` URL. Serve the folder beside `v601` over HTTPS so the relative flight feed and badge camera work.

The start applies only while the register holds zero allocations. Once the first serial is issued, the next one follows the ledger. Keep the rows in append order. To test a different start after allocations exist, use a fresh private sheet. Retries keep their serial as long as the original register and submission ID are available.

Submit freezes the test declaration in the current browser tab so a timeout, reload, or PDF error can be retried with the same submission ID. A successful submission can be downloaded again. Use **Start new declaration** to allocate another serial on the next submit. Keep the tab open for recovery.

## Live acceptance check

After setting up the endpoint, run `node verify-live.mjs https://script.google.com/macros/s/YOUR_DEPLOYMENT/exec`. This adds four fictional rows and checks sequential assignment, overlapping requests, and duplicate retries. Separately, open the test build on two iPads and confirm that TEST PDFs show the assigned red serial and keep the approved filename. These PDFs download locally.
