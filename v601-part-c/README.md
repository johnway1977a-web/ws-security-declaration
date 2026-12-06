# V6.0.1 Part C review

This separate test page uses the V6.0.1 camera and badge confirmation flow with a fictional Google Sheets roster. It generates local TEST PDFs using fictional flights. It has no office print queue integration.

## Apps Script setup after review

1. In the private roster spreadsheet, open **Extensions → Apps Script** and paste the contents of `Code.gs` into the editor. Save.
2. In Apps Script **Project Settings → Script properties**, set `TEST_ROSTER_SPREADSHEET_ID` to the ID from the private Sheet URL.
3. Create a test Web app deployment that executes as the deploying account with **Anyone** access. This lets the separate test page call the lookup without a Google sign-in. The spreadsheet itself stays restricted. Only fictional data belongs in this deployment. If the Google account disallows anonymous deployments, stop and resolve access before browser testing.
4. Serve the branch using localhost or an isolated HTTPS preview for camera access. Open `v601-part-c/#roster=YOUR_EXEC_URL`, substituting the Apps Script `https://script.google.com/macros/s/.../exec` URL. The endpoint URL is configured in the browser link and is public by design. The Sheet ID stays in Script Properties.
5. Scan a fictional badge and confirm it. Check a Mainline and an Encore PDF for the red TEST label, carrier circles and filename format. Test on the intended iPad before releasing the preview.

## Roster changes

On the **Test Roster** tab, add one row per fictional employee. Keep Employee ID formatted as plain text, enter 1–20 digits, and use a unique ID. Enter the first name, region and last name exactly as encoded on the badge, ignoring case and surrounding spaces. Set a fictional `TEST-RAIC-` value followed by 1–24 uppercase letters, digits or hyphens, then check **Active**.

The QR payload order is `Employee ID,First Name,Region,Last Name`. A trailing comma is accepted. To deactivate a badge, clear **Active**. The next scan reads the updated Sheet. Start a fresh scan to test the change. An already confirmed test browser session stays open until restarted or closed. Roster edits require no deployment or source update.

The public test endpoint accepts a single badge via POST and returns only the matching test RAIC and a match flag, or a generic rejection. It is for fictional badge matching and must never be used for employee authorization.
