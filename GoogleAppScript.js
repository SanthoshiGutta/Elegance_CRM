/**
 * Elegance CRM - Google Apps Script backend
 *
 * Deployment:
 * 1. Create a new Google Sheet (or use an existing one).
 *    - Copy its ID from the URL: docs.google.com/spreadsheets/d/<SHEET_ID>/edit
 * 2. Extensions -> Apps Script. Replace Code.gs with this file.
 * 3. Set SHEET_ID below.
 * 4. Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the /exec URL and paste it into js/config.js (GOOGLE_SCRIPT_URL).
 *
 * The script also creates a Drive folder ("Elegance CRM Uploads") and uploads
 * any base64 image attachments, storing the file URLs in the row.
 */

const SHEET_ID = '1iMU4hZ1T2XD_gueXC3uob1U0zBNBu_n_ny96Uqid5OI';
const SHEET_NAME = 'Visits';
const UPLOAD_FOLDER_NAME = 'Elegance CRM Uploads';

// Column order. Must match HEADERS row in the sheet.
const HEADERS = [
    'Submitted At',
    'Visit Date', 'Sales Executive', 'Visit Type', 'Meeting Duration (min)', 'Visit Notes',
    'Boutique Name', 'Owner Name', 'Phone', 'WhatsApp', 'Email', 'Address', 'City',
    'Instagram', 'Facebook', 'Website',
    'Years in Business', 'Employees', 'Tailors', 'Manufacturing',
    'Monthly Orders', 'Average Order Value', 'Delivery Time', 'Peak Season',
    'Product Categories', 'Technology Presence', 'Challenges',
    'Challenge Description', 'Executive Notes',
    'Presentation Covered', 'Owner Questions',
    'Interest Level', 'Reason', 'Features Requested', 'Additional Feedback', 'Follow-up Notes',
    'Uploaded Files'
];

function doPost(e) {
    try {
        const body = JSON.parse(e.postData.contents);
        const sheet = getSheet_();
        ensureHeaders_(sheet);

        const uploadUrls = saveUploads_(body.uploads || {}, body.boutiqueName || 'Boutique');

        const row = [
            body.submittedAt || new Date().toISOString(),
            body.visitDate || '', body.salesExecutive || '', body.visitType || '', body.meetingDuration || '', body.visitNotes || '',
            body.boutiqueName || '', body.ownerName || '', body.phone || '', body.whatsapp || '',
            body.email || '', body.address || '', body.city || '',
            body.instagram || '', body.facebook || '', body.website || '',
            body.yearsInBusiness || '', body.employees || '', body.tailors || '', body.manufacturing || '',
            body.monthlyOrders || '', body.aov || '', body.deliveryTime || '', body.peakSeason || '',
            arr(body.productCategories), arr(body.techPresence), arr(body.challenges),
            body.challengeDescription || '', body.execNotes || '',
            arr(body.presentation), body.ownerQuestions || '',
            body.interestLevel || '', body.reason || '', body.featuresRequested || '',
            body.additionalFeedback || '', body.followupNotes || '',
            uploadUrls.join('\n')
        ];

        sheet.appendRow(row);
        return json_({ status: 'success', message: 'Visit recorded' });
    } catch (err) {
        return json_({ status: 'error', message: String(err) });
    }
}

function doGet() {
    return json_({ status: 'success', message: 'Elegance CRM Apps Script is alive' });
}

/* ---------- helpers ---------- */

function getSheet_() {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
    return sheet;
}

function ensureHeaders_(sheet) {
    if (sheet.getLastRow() === 0) {
        sheet.appendRow(HEADERS);
        sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#8B1E4D').setFontColor('#fff');
        sheet.setFrozenRows(1);
    }
}

function arr(v) { return Array.isArray(v) ? v.join(', ') : (v || ''); }

function json_(obj) {
    return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateFolder_() {
    const it = DriveApp.getFoldersByName(UPLOAD_FOLDER_NAME);
    if (it.hasNext()) return it.next();
    return DriveApp.createFolder(UPLOAD_FOLDER_NAME);
}

function saveUploads_(uploads, boutiqueName) {
    const urls = [];
    const folder = getOrCreateFolder_();
    const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss');

    Object.keys(uploads).forEach((key) => {
        const files = uploads[key] || [];
        files.forEach((f, i) => {
            try {
                if (!f.dataUrl) return;
                const base64 = f.dataUrl.split(',')[1];
                const blob = Utilities.newBlob(Utilities.base64Decode(base64), f.type, `${boutiqueName}_${stamp}_${key}_${i + 1}_${f.name}`);
                const file = folder.createFile(blob);
                file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
                urls.push(`${key}: ${file.getUrl()}`);
            } catch (e) {
                urls.push(`${key}: upload failed (${e.message})`);
            }
        });
    });
    return urls;
}