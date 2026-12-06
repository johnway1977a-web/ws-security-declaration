// Bind this script to the private fictional roster spreadsheet.
function doPost(event) {
  try {
    const body = event && event.postData && event.postData.contents;
    if (typeof body !== 'string' || body.length > 2048) return json_({matched: false});
    const badge = JSON.parse(body);
    if (!badge || typeof badge.id !== 'string' || !/^\d{1,20}$/.test(badge.id)) {
      return json_({matched: false});
    }

    const spreadsheetId = PropertiesService.getScriptProperties().getProperty('TEST_ROSTER_SPREADSHEET_ID');
    const roster = SpreadsheetApp.openById(spreadsheetId).getSheetByName('Test Roster');
    const lastRow = roster.getLastRow();
    const rows = lastRow < 2 ? [] : roster.getRange(2, 1, lastRow - 1, 6).getValues();
    return json_(matchBadge_(badge, rows));
  } catch (error) {
    console.error('Test roster lookup failed.');
    return json_({error: 'Roster unavailable'});
  }
}

function matchBadge_(badge, rows) {
  const identity = ['first', 'region', 'last'].map(key => normalize_(badge[key]));
  if (identity.some(value => value === '')) return {matched: false};

  const matches = rows.filter(row => row[0] === badge.id && row[5] === true &&
    identity.every((value, index) => value === normalize_(row[index + 1])));
  if (matches.length !== 1) return {matched: false};

  const raic = typeof matches[0][4] === 'string' ? matches[0][4].trim() : '';
  return /^TEST-RAIC-[A-Z0-9-]{1,24}$/.test(raic) ? {matched: true, raic} : {matched: false};
}

function normalize_(value) {
  return typeof value === 'string' ? value.trim().toUpperCase() : '';
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
