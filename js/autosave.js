/**
 * Auto-save form data to localStorage and restore on load.
 * Uploaded files are NOT persisted (only metadata names).
 */
window.AutoSave = (function () {
    const indicator = () => document.getElementById('autosaveIndicator');
    let timer = null;

    function collect(form) {
        const data = {};
        const elements = form.querySelectorAll('input, select, textarea');
        elements.forEach((el) => {
            if (!el.name) return;
            if (el.type === 'file') return;
            if (el.type === 'checkbox') {
                if (!data[el.name]) data[el.name] = [];
                if (el.checked) data[el.name].push(el.value);
            } else if (el.type === 'radio') {
                if (el.checked) data[el.name] = el.value;
            } else {
                data[el.name] = el.value;
            }
        });
        return data;
    }

    function save(form) {
        try {
            const data = collect(form);
            localStorage.setItem(window.AppConfig.STORAGE_KEY, JSON.stringify({
                savedAt: Date.now(),
                data
            }));
            flash('Saved');
        } catch (e) {
            console.warn('Autosave failed', e);
        }
    }

    function restore(form) {
        try {
            const raw = localStorage.getItem(window.AppConfig.STORAGE_KEY);
            if (!raw) return;
            const { data } = JSON.parse(raw);
            if (!data) return;
            Object.keys(data).forEach((name) => {
                const fields = form.querySelectorAll(`[name="${name}"]`);
                if (!fields.length) return;
                const value = data[name];
                fields.forEach((f) => {
                    if (f.type === 'checkbox') {
                        f.checked = Array.isArray(value) && value.includes(f.value);
                        f.dispatchEvent(new Event('change', { bubbles: true }));
                    } else if (f.type === 'radio') {
                        f.checked = (f.value === value);
                    } else {
                        f.value = value || '';
                        f.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                });
            });
        } catch (e) {
            console.warn('Restore failed', e);
        }
    }

    function clear() {
        localStorage.removeItem(window.AppConfig.STORAGE_KEY);
    }

    function bind(form) {
        form.addEventListener('input', () => debounceSave(form));
        form.addEventListener('change', () => debounceSave(form));
    }

    function debounceSave(form) {
        setSaving();
        clearTimeout(timer);
        timer = setTimeout(() => save(form), 600);
    }

    function setSaving() {
        const ind = indicator();
        if (!ind) return;
        ind.textContent = 'Saving...';
        ind.classList.add('saving');
    }

    function flash(text) {
        const ind = indicator();
        if (!ind) return;
        ind.textContent = text;
        ind.classList.remove('saving');
    }

    return { save, restore, clear, bind, collect };
})();
