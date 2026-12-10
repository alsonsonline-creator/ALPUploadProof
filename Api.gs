/**
 * Api.gs — JSON API para sa GitHub Pages (index.html + app.js)
 * ---------------------------------------------------------------------------
 * HOW TO USE
 *  1. Apps Script editor → "+" (Files) → Script → pangalanan na "Api" → i-paste ang buong file na ito.
 *     (Hindi na kailangang galawin ang Code.gs.)
 *  2. Deploy → New deployment → type: Web app
 *        Execute as:       Me
 *        Who has access:   Anyone          ← kailangan ito para gumana ang GitHub site
 *  3. Kopyahin ang Web App URL (…/exec) at i-paste sa ALSONS_API_URL sa itaas ng app.js.
 *  4. Tuwing may babaguhin sa Code.gs/Api.gs: Deploy → Manage deployments → Edit → New version.
 *
 * (v2) May getUiBundle na: kinukuha ng GitHub loader ang pinakabagong Index.html mula rito, kaya Apps Script lang ang ia-update.
 *
 * Ang mga function lang sa API_ALLOWED_ ang puwedeng tawagin ng website. Ang mga function na
 * nagtatapos sa "_" (private) at ang mga maintenance function ay HINDI naka-expose.
 */
var API_ALLOWED_ = [
  'addNewRecord', 'adminApproveImageRequest', 'adminAutoApproveImageRequest',
  'adminAutoReopenCheck', 'adminCifAutoCleanupRun', 'adminCifAutoGetConfig',
  'adminCifAutoSaveConfig', 'adminClearGroupChat', 'adminClearResetRequests',
  'adminCreateSalesAgent', 'adminDeleteCustomerInfoImagesByDrSiList', 'adminDeleteCustomerInfoImagesByRange',
  'adminDeleteImageRequest', 'adminDeleteMessages', 'adminDeleteSystemUpdate',
  'adminDisapproveImageRequest', 'adminDrAutoCleanupRun', 'adminDrAutoGetConfig',
  'adminDrAutoSaveConfig', 'adminGetDriveStorage', 'adminGetResetCode',
  'adminIssueResetCode', 'adminListPasswordResets', 'adminPfAutoCleanupRun',
  'adminPfAutoGetConfig', 'adminPfAutoSaveConfig', 'adminPreviewCustomerInfoImagesByRange',
  'adminPurgeMessages', 'adminPurgeRemovedGroup', 'adminRejectResetRequest',
  'adminRemoveAgentProfilePic', 'adminRemoveOwnProfilePic', 'adminSaveSystemUpdate',
  'adminSendResetCode', 'adminSetAgentProfilePic', 'adminSetOwnProfilePic',
  'adminUpdateSalesAgent', 'agentSaveImageRequest', 'agentSaveProof',
  'approveSalesAgent', 'batchChangeStatus', 'batchRevertStatus',
  'bulkDeleteRecords', 'bulkSetAgentVisibility', 'changeAgentPassword',
  'checkResetDelivery', 'checkSalesAgentStatus', 'completePasswordReset',
  'deactivateSalesAgent', 'deleteConversation', 'deleteMessage',
  'deleteRecord', 'deleteSalesAgent', 'editMessage',
  'endSession', 'getAgentNotUploadedRecords', 'getAgentRecordImages',
  'getAllSalesAgents', 'getAppBootstrapData', 'getAppBuild',
  'getAppBuildInfo', 'getBulkImagePlan', 'getCardPhotoPlan',
  'getComboboxData', 'getDashboardPhotoFeed', 'getImageDataById',
  'getImageDataByName', 'getImageDataByPath', 'getImageRequests',
  'getImagesByIds', 'getLiveStatus', 'getMessages',
  'getMissingSeriesNumbers', 'getOnlinePromodisers', 'getPendingRecords',
  'getProfilePictures', 'getPromodiserNamesForAssistedBy', 'getQuickSyncData',
  'getRecordForEdit', 'getRecordImages', 'getRecordViewBundle',
  'getRecordsByStatus', 'getSheetData', 'getSheetDataIfChanged',
  'getSystemSettings', 'getSystemUpdates', 'getThumbBatch', 'getUiBundle', 'warmUp',
  'markAsCompleted', 'markAsRead', 'markAsUploaded',
  'pingUserPresence', 'reactivateSalesAgent', 'registerSalesAgent',
  'removeMyProfilePic', 'requestPasswordReset', 'revertStatus',
  'saveImageToDrive', 'saveMyProfilePic', 'savePresence',
  'saveSystemSettings', 'sendMessage', 'setAgentVisibility',
  'showAllNotUploadedToAgent', 'submitImageRequest', 'testConnection',
  'universalLogin', 'updateAdminCredentials', 'updateRecord',
  'validateLogin', 'validateSession'
];

function doPost(e) {
  var out;
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var req = JSON.parse(raw);
    var fn = String(req.fn || '');
    if (API_ALLOWED_.indexOf(fn) === -1) throw new Error('Unknown function: ' + fn);
    var g = (typeof globalThis !== 'undefined') ? globalThis : this;
    var f = g[fn];
    if (typeof f !== 'function') throw new Error(fn + ' is not a function');
    var args = Array.isArray(req.args) ? req.args : [];
    var result = f.apply(null, args);
    out = { ok: true, result: (result === undefined ? null : result) };
  } catch (err) {
    out = { ok: false, error: String(err && err.message ? err.message : err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * getUiBundle — ibinabalik ang pinakabagong Index.html (+ build hash) para sa GitHub loader.
 * Sa Apps Script mo lang ia-update ang Index.html; pagkatapos ng "New version", ito na ang makikita sa GitHub site.
 */
function getUiBundle() {
  var html = HtmlService.createHtmlOutputFromFile('Index').getContent();
  var build = '';
  try { build = computeAutoBuild_(html) || ''; } catch (e) {}
  return { build: build, html: html };
}

/** warmUp — walang ginagawa; tinatawag ng GitHub loader sa simula para gising na ang Apps Script bago mag-validate ng session. */
function warmUp() { return true; }
