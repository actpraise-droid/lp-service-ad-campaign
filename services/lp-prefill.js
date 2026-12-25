(() => {
  'use strict';
  // Choices made on the top page arrive through this tab's session storage.
  // They are read once, shown to the visitor and stay editable. Nothing here
  // submits the form, touches the URL or reports to analytics.
  const KEY = 'dosen_inquiry_prefill_v1';
  const TTL_MS = 30 * 60 * 1000;
  const field = document.getElementById('lp-purpose');
  const note = document.getElementById('lp-prefill-note');
  const clear = document.getElementById('lp-prefill-clear');
  if (!field || !note || !clear) return;
  let saved = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    sessionStorage.removeItem(KEY);
  } catch (_) { return; }
  if (!saved || typeof saved.text !== 'string' || !Number.isFinite(saved.savedAt)) return;
  const age = Date.now() - saved.savedAt;
  if (age < 0 || age > TTL_MS) return;
  const text = saved.text.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim().slice(0, 700);
  // Never replace something the visitor has already written.
  if (!text || field.value.trim()) return;
  field.value = text;
  note.hidden = false;
  clear.addEventListener('click', () => {
    if (field.value === text) field.value = '';
    note.hidden = true;
    field.focus();
  });
})();
