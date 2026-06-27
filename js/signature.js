/**
 * Signature pad (reserved for future use).
 * Provides a simple canvas-based signature capture that can be wired into
 * any step by adding <canvas data-signature></canvas> + a clear button.
 */
window.SignaturePad = (function () {
    function init(canvas) {
        const ctx = canvas.getContext('2d');
        let drawing = false;
        ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = '#1f2330';

        function pos(e) {
            const rect = canvas.getBoundingClientRect();
            const t = e.touches ? e.touches[0] : e;
            return { x: t.clientX - rect.left, y: t.clientY - rect.top };
        }
        function start(e) { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); }
        function move(e) { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); e.preventDefault(); }
        function end() { drawing = false; }

        canvas.addEventListener('mousedown', start);
        canvas.addEventListener('mousemove', move);
        canvas.addEventListener('mouseup', end);
        canvas.addEventListener('mouseleave', end);
        canvas.addEventListener('touchstart', start, { passive: false });
        canvas.addEventListener('touchmove', move, { passive: false });
        canvas.addEventListener('touchend', end);

        return {
            clear: () => ctx.clearRect(0, 0, canvas.width, canvas.height),
            toDataURL: () => canvas.toDataURL('image/png')
        };
    }
    return { init };
})();