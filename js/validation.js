/**
 * Validation utilities
 */
window.Validation = (function () {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRe = /^[+]?\d[\d\s-]{7,14}$/;

    function setError(field, message) {
        const wrapper = field.closest('.field');
        if (!wrapper) return;
        wrapper.classList.add('invalid');
        let err = wrapper.querySelector('.err-msg');
        if (!err) {
            err = document.createElement('small');
            err.className = 'err-msg';
            wrapper.appendChild(err);
        }
        err.textContent = message;
    }

    function clearError(field) {
        const wrapper = field.closest('.field');
        if (!wrapper) return;
        wrapper.classList.remove('invalid');
        const err = wrapper.querySelector('.err-msg');
        if (err) err.textContent = '';
    }

    function validateField(field) {
        const value = (field.value || '').trim();

        if (field.hasAttribute('required') && !value) {
            setError(field, 'This field is required');
            return false;
        }
        if (field.type === 'email' && value && !emailRe.test(value)) {
            setError(field, 'Enter a valid email address');
            return false;
        }
        if (field.type === 'tel' && value && !phoneRe.test(value)) {
            setError(field, 'Enter a valid phone number');
            return false;
        }
        if (field.type === 'url' && value) {
            try { new URL(value); } catch (e) { setError(field, 'Enter a valid URL'); return false; }
        }
        clearError(field);
        return true;
    }

    function validateStep(stepEl) {
        const fields = stepEl.querySelectorAll('input, select, textarea');
        let ok = true;
        fields.forEach((f) => { if (!validateField(f)) ok = false; });
        return ok;
    }

    function validateFile(file) {
        const cfg = window.AppConfig;
        if (!cfg.ALLOWED_IMAGE_TYPES.includes(file.type)) {
            return { ok: false, error: 'Only JPG, PNG or WEBP images allowed' };
        }
        if (file.size > cfg.MAX_FILE_SIZE_MB * 1024 * 1024) {
            return { ok: false, error: `File must be under ${cfg.MAX_FILE_SIZE_MB}MB` };
        }
        return { ok: true };
    }

    return { validateField, validateStep, validateFile, setError, clearError };
})();
