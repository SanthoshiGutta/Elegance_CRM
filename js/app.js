/**
 * Elegance CRM - main application bootstrap.
 */
(function () {
    const form = document.getElementById('crmForm');

    /* ---------- populate chip groups ---------- */
    function buildChips(containerId, name, values) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = '';
        values.forEach((v) => {
            const label = document.createElement('label');
            label.className = 'chip';
            label.innerHTML = `<input type="checkbox" name="${name}" value="${v}" /> <span>${v}</span>`;
            const input = label.querySelector('input');
            input.addEventListener('change', () => label.classList.toggle('checked', input.checked));
            container.appendChild(label);
        });
    }

    buildChips('productCategories', 'productCategories', window.AppConfig.PRODUCT_CATEGORIES);
    buildChips('techPresence', 'techPresence', window.AppConfig.TECH_PRESENCE);
    buildChips('challenges', 'challenges', window.AppConfig.CHALLENGES);
    buildChips('presentation', 'presentation', window.AppConfig.PRESENTATION);

    /* ---------- character counters ---------- */
    document.querySelectorAll('[data-counter]').forEach((el) => {
        const counter = document.querySelector(`.char-count[data-target="${el.id}"]`);
        if (!counter) return;
        const update = () => counter.textContent = (el.value || '').length;
        el.addEventListener('input', update);
        update();
    });

    /* ---------- live validation ---------- */
    form.addEventListener('blur', (e) => {
        if (e.target.matches('input, select, textarea')) {
            window.Validation.validateField(e.target);
        }
    }, true);

    /* ---------- modules ---------- */
    window.Navigation.init();
    window.Uploads.bind();
    window.AutoSave.restore(form);
    window.AutoSave.bind(form);

    /* ---------- sidebar toggle (mobile) ---------- */
    document.getElementById('menuToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
        const sb = document.getElementById('sidebar');
        if (window.innerWidth <= 960 && sb.classList.contains('open') &&
            !sb.contains(e.target) && !e.target.closest('#menuToggle')) {
            sb.classList.remove('open');
        }
    });

    /* ---------- FAB ---------- */
    document.getElementById('fabSave').addEventListener('click', () => {
        window.AutoSave.save(form);
    });

    /* ---------- Reset ---------- */
    document.getElementById('resetBtn').addEventListener('click', () => {
        if (!confirm('Clear all fields and start a new visit?')) return;
        doReset();
    });

    function doReset() {
        form.reset();
        window.AutoSave.clear();
        window.Uploads.reset();
        document.querySelectorAll('.chip.checked').forEach((c) => c.classList.remove('checked'));
        document.querySelectorAll('.field.invalid').forEach((f) => f.classList.remove('invalid'));
        document.querySelectorAll('.char-count').forEach((c) => c.textContent = '0');
        window.Navigation.reset();
    }

    /* ---------- Review render ---------- */
    document.addEventListener('step:change', (e) => {
        if (e.detail.step === window.AppConfig.TOTAL_STEPS) renderReview();
    });

    function renderReview() {
        const data = window.AutoSave.collect(form);
        const container = document.getElementById('reviewContainer');
        container.innerHTML = '';

        const sections = [
            { title: 'Visit Information', step: 1, fields: [['visitDate', 'Visit Date'], ['salesExecutive', 'Sales Executive'], ['visitType', 'Visit Type'], ['meetingDuration', 'Duration (min)'], ['visitNotes', 'Notes']] },
            { title: 'Boutique Details', step: 2, fields: [['boutiqueName', 'Boutique'], ['ownerName', 'Owner'], ['phone', 'Phone'], ['whatsapp', 'WhatsApp'], ['email', 'Email'], ['city', 'City'], ['address', 'Address'], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['website', 'Website']] },
            { title: 'Business Information', step: 3, fields: [['yearsInBusiness', 'Years'], ['employees', 'Employees'], ['tailors', 'Tailors'], ['manufacturing', 'Manufacturing'], ['monthlyOrders', 'Monthly Orders'], ['aov', 'AOV'], ['deliveryTime', 'Delivery Time'], ['peakSeason', 'Peak Season']] },
            { title: 'Product Categories', step: 4, fields: [['productCategories', 'Categories']] },
            { title: 'Technology & Digital', step: 5, fields: [['techPresence', 'Presence']] },
            { title: 'Business Challenges', step: 6, fields: [['challenges', 'Challenges'], ['challengeDescription', 'Description'], ['execNotes', 'Exec Notes']] },
            { title: 'Elegance Presentation', step: 7, fields: [['presentation', 'Topics'], ['ownerQuestions', 'Owner Questions']] },
            { title: 'Boutique Feedback', step: 8, fields: [['interestLevel', 'Interest'], ['reason', 'Reason'], ['featuresRequested', 'Features Requested'], ['additionalFeedback', 'Additional'], ['followupNotes', 'Follow-up']] }
        ];

        sections.forEach((sec) => {
            const div = document.createElement('div');
            div.className = 'review__section';
            const rows = sec.fields.map(([k, label]) => {
                let val = data[k];
                if (Array.isArray(val)) val = val.join(', ');
                return `<div class="review__row"><strong>${label}</strong><span>${val || '<em style="color:#aaa">—</em>'}</span></div>`;
            }).join('');
            div.innerHTML = `<h4>${sec.title} <button type="button" data-edit="${sec.step}">Edit</button></h4>${rows}`;
            container.appendChild(div);
        });

        // Uploads summary
        const uploads = window.Uploads.getAll();
        const upCount = Object.keys(uploads).reduce((sum, k) => sum + (uploads[k]?.length || 0), 0);
        const upDiv = document.createElement('div');
        upDiv.className = 'review__section';
        upDiv.innerHTML = `<h4>Documents <button type="button" data-edit="9">Edit</button></h4>
      <div class="review__row"><strong>Files attached</strong><span>${upCount}</span></div>`;
        container.appendChild(upDiv);

        container.querySelectorAll('[data-edit]').forEach((btn) => {
            btn.addEventListener('click', () => window.Navigation.goTo(Number(btn.dataset.edit), { skipValidation: true }));
        });
    }

    /* ---------- Submit flow ---------- */
    const confirmModal = document.getElementById('confirmModal');
    const successModal = document.getElementById('successModal');
    const errorModal = document.getElementById('errorModal');
    const loading = document.getElementById('loading');

    function openModal(m) { m.hidden = false; }
    function closeModal(m) { m.hidden = true; }

    document.querySelectorAll('[data-close]').forEach((b) => {
        b.addEventListener('click', () => closeModal(b.closest('.modal')));
    });

    document.getElementById('submitBtn').addEventListener('click', () => {
        // Validate all required steps
        for (let i = 1; i <= 8; i++) {
            const stepEl = document.querySelector(`.step[data-step="${i}"]`);
            if (!window.Validation.validateStep(stepEl)) {
                window.Navigation.goTo(i, { skipValidation: true });
                alert(`Please complete required fields in step ${i}.`);
                return;
            }
        }
        openModal(confirmModal);
    });

    document.getElementById('confirmSubmit').addEventListener('click', async () => {
        closeModal(confirmModal);
        openModal({ hidden: false }); // noop
        loading.hidden = false;

        const payload = {
            submittedAt: new Date().toISOString(),
            ...window.AutoSave.collect(form),
            uploads: window.Uploads.getAll()
        };

        try {
            await window.SheetAPI.submit(payload);
            loading.hidden = true;
            openModal(successModal);
        } catch (err) {
            loading.hidden = true;
            document.getElementById('errorMessage').textContent = err.message || 'Submission failed.';
            openModal(errorModal);
        }
    });

    document.getElementById('successOk').addEventListener('click', () => {
        closeModal(successModal);
        doReset();
    });

    /* ---------- Misc ---------- */
    document.getElementById('year').textContent = new Date().getFullYear();

    // Set default visit date to today if empty
    const dateField = document.getElementById('visitDate');
    if (dateField && !dateField.value) {
        dateField.value = new Date().toISOString().slice(0, 10);
    }
})();
