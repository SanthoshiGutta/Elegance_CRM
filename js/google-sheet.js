/**
 * Google Sheets integration via Apps Script Web App.
 * Sends a JSON POST. Uses text/plain content-type to avoid CORS preflight.
 */
window.SheetAPI = (function () {
    async function submit(payload) {
        const url = window.AppConfig.GOOGLE_SCRIPT_URL;
        if (!url || url.includes('REPLACE_WITH_YOUR_DEPLOYMENT_ID')) {
            throw new Error('Google Apps Script URL is not configured. Update js/config.js.');
        }
        const res = await fetch(url, {
            method: 'POST',
            mode: 'cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload)
        });
        let json;
        try { json = await res.json(); } catch (e) { throw new Error('Invalid server response'); }
        if (!res.ok || json.status !== 'success') {
            throw new Error(json.message || 'Submission failed');
        }
        return json;
    }
    return { submit };
})();