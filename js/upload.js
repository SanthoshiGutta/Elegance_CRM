/**
 * File upload handling: validates, previews, and stores Base64 in-memory.
 * Files are sent to Apps Script as base64 strings in the submission payload.
 */
window.Uploads = (function () {
    const store = {}; // { key: [{name, type, dataUrl}] }

    function toBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    async function handleInput(input) {
        const key = input.getAttribute('data-upload-input');
        const previewEl = document.querySelector(`[data-preview="${key}"]`);
        const files = Array.from(input.files || []);
        if (!files.length) return;

        const allowMultiple = input.hasAttribute('multiple');
        if (!allowMultiple) store[key] = [];
        store[key] = store[key] || [];
        previewEl.innerHTML = '';

        for (const file of files) {
            const check = window.Validation.validateFile(file);
            if (!check.ok) { alert(`${file.name}: ${check.error}`); continue; }
            const dataUrl = await toBase64(file);
            store[key].push({ name: file.name, type: file.type, dataUrl });
        }

        renderPreview(key);
    }

    function renderPreview(key) {
        const previewEl = document.querySelector(`[data-preview="${key}"]`);
        if (!previewEl) return;
        previewEl.innerHTML = '';
        (store[key] || []).forEach((f, i) => {
            const img = document.createElement('img');
            img.src = f.dataUrl;
            img.alt = f.name;
            img.title = `${f.name} (click to remove)`;
            img.addEventListener('click', () => {
                store[key].splice(i, 1);
                renderPreview(key);
            });
            previewEl.appendChild(img);
        });
    }

    function bind() {
        document.querySelectorAll('[data-upload-input]').forEach((input) => {
            input.addEventListener('change', () => handleInput(input));
        });
    }

    function getAll() { return store; }
    function reset() {
        Object.keys(store).forEach((k) => delete store[k]);
        document.querySelectorAll('[data-preview]').forEach((el) => el.innerHTML = '');
        document.querySelectorAll('[data-upload-input]').forEach((el) => el.value = '');
    }

    return { bind, getAll, reset };
})();
