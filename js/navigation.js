/**
 * Wizard navigation: step rendering, progress bar, sidebar list.
 */
window.Navigation = (function () {
    let current = 1;
    const total = () => window.AppConfig.TOTAL_STEPS;

    function steps() { return document.querySelectorAll('.step'); }

    function renderStepList() {
        const list = document.getElementById('stepList');
        list.innerHTML = '';
        window.AppConfig.STEP_TITLES.forEach((title, idx) => {
            const li = document.createElement('li');
            const num = idx + 1;
            li.innerHTML = `<span class="step-num">${num}</span><span>${title}</span>`;
            li.dataset.step = num;
            li.addEventListener('click', () => goTo(num, { skipValidation: true }));
            list.appendChild(li);
        });
    }

    function updateHeader() {
        document.getElementById('currentStepTitle').textContent = window.AppConfig.STEP_TITLES[current - 1];
        document.getElementById('currentStepSubtitle').textContent = `Step ${current} of ${total()}`;
    }

    function updateProgress() {
        const pct = Math.round((current / total()) * 100);
        document.getElementById('progressFill').style.width = pct + '%';
        document.getElementById('progressLabel').textContent = pct + '%';
    }

    function updateSidebar() {
        document.querySelectorAll('#stepList li').forEach((li) => {
            const n = Number(li.dataset.step);
            li.classList.toggle('active', n === current);
            li.classList.toggle('done', n < current);
        });
    }

    function updateNavButtons() {
        document.getElementById('prevBtn').disabled = current === 1;
        document.getElementById('nextBtn').hidden = current === total();
        document.getElementById('submitBtn').hidden = current !== total();
    }

    function showStep(n) {
        steps().forEach((s) => {
            const isActive = Number(s.dataset.step) === n;
            s.hidden = !isActive;
        });
        updateHeader();
        updateProgress();
        updateSidebar();
        updateNavButtons();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        document.dispatchEvent(new CustomEvent('step:change', { detail: { step: n } }));
    }

    function getCurrentStepEl() {
        return document.querySelector(`.step[data-step="${current}"]`);
    }

    function goTo(n, opts = {}) {
        if (n < 1 || n > total()) return;
        if (n > current && !opts.skipValidation) {
            if (!window.Validation.validateStep(getCurrentStepEl())) return;
        }
        current = n;
        showStep(current);
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1, { skipValidation: true }); }
    function getCurrent() { return current; }
    function reset() { current = 1; showStep(1); }

    function init() {
        renderStepList();
        showStep(1);
        document.getElementById('nextBtn').addEventListener('click', next);
        document.getElementById('prevBtn').addEventListener('click', prev);
    }

    return { init, next, prev, goTo, getCurrent, reset };
})();