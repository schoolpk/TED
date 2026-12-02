// ID của Google Sheet: phần giữa /d/ và /edit trong địa chỉ của Sheet
var SHEET_ID = '(Lấy ID của Sheet: mở Sheet, địa chỉ có dạng docs.google.com/spreadsheets/d/<ID>/edit. Copy phần <ID>.)';
var HEADERS = ['Thời gian','Họ tên','Số điện thoại','Email','Số khách','Ngày khởi hành','Nội dung tư vấn'];

// Chống chèn công thức (=, +, -, @) và giữ số 0 đầu của số điện thoại
function safe(v) {
  v = String(v == null ? '' : v);
  return /^[=+\-@\t\r0]/.test(v) ? "'" + v : v;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse(e.postData.contents);
    var ss = SHEET_ID.indexOf('DÁN') === 0 ? SpreadsheetApp.getActiveSpreadsheet() : SpreadsheetApp.openById(SHEET_ID);
    var sh = ss.getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
    sh.appendRow([
      d.at, safe(d.fullName), safe(d.phone), safe(d.email),
      Number(d.guestCount) || '', safe(d.departureDate), safe(d.notes)
    ]);
    return ContentService.createTextOutput(JSON.stringify({status: 'success'}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({status: 'error', message: String(err)}))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Mở URL /exec trên trình duyệt để kiểm tra script đang chạy
function doGet() {
  return ContentService.createTextOutput('OK');
}