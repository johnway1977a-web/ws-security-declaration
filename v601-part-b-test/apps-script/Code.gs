const REGISTER_TAB = 'TEST Serial Register';
const REGISTER_HEADER = ['Submission ID', 'Serial', 'Assigned at'];

function doPost(e) {
  try {
    const {submissionId, action} = JSON.parse(e.postData.contents);
    if (action !== 'assignTestSerial' ||
        typeof submissionId !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(submissionId)) {
      return json_({ok: false});
    }
    return json_({ok: true, submissionId, serial: assignSerial_(submissionId)});
  } catch (error) {
    console.error(String(error));
    return json_({ok: false});
  }
}

function assignSerial_(submissionId) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const config = PropertiesService.getScriptProperties();
    const book = SpreadsheetApp.openById(config.getProperty('TEST_REGISTER_SHEET_ID'));
    const sheet = book.getSheetByName(REGISTER_TAB);
    if (!sheet) throw Error('Initialize the test register first.');
    const lastRow = sheet.getLastRow();
    let next;
    if (lastRow > 1) {
      const prior = sheet.getRange(2, 1, lastRow - 1, 1).createTextFinder(submissionId)
        .matchEntireCell(true).findNext();
      if (prior) return formatSerial_(sheet.getRange(prior.getRow(), 2).getValue());
      const lastSerial = sheet.getRange(lastRow, 2).getValue();
      formatSerial_(lastSerial); // Fail closed if the register was edited or damaged.
      next = lastSerial + 1;
    } else {
      const start = config.getProperty('TEST_START_SERIAL');
      if (!/^\d{1,6}$/.test(start || '')) throw Error('Set TEST_START_SERIAL.');
      next = Number(start);
    }
    const serial = formatSerial_(next);
    // The append is the only allocation write. The ledger is also the sequence.
    sheet.appendRow([submissionId, next, new Date()]);
    SpreadsheetApp.flush();
    return serial;
  } finally {
    lock.releaseLock();
  }
}

function formatSerial_(value) {
  if (!Number.isInteger(value) || value < 0 || value > 999999) {
    throw Error('Test sequence is exhausted or invalid.');
  }
  return String(value).padStart(6, '0');
}

function initializeTestRegister() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const id = PropertiesService.getScriptProperties().getProperty('TEST_REGISTER_SHEET_ID');
    const book = SpreadsheetApp.openById(id);
    if (book.getSheetByName(REGISTER_TAB)) return;
    const sheet = book.insertSheet(REGISTER_TAB);
    sheet.appendRow(REGISTER_HEADER);
    sheet.getRange('B:B').setNumberFormat('000000');
    sheet.setFrozenRows(1);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
