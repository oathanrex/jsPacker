(() => {
  const input = document.getElementById('inputCode');
  const output = document.getElementById('outputCode');
  const base62 = document.getElementById('base62');
  const shrink = document.getElementById('shrink');
  const packBtn = document.getElementById('packBtn');
  const clearAll = document.getElementById('clearAll');
  const loadSample = document.getElementById('loadSample');
  const uploadScript = document.getElementById('uploadScript');
  const copyBtn = document.getElementById('copyBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const statusMsg = document.getElementById('statusMsg');

  const packer = typeof Packer === 'function' ? new Packer() : null;
  if (!packer) {
    statusMsg.textContent = 'Error: Packer engine failed to load.';
    statusMsg.classList.add('err');
    return;
  }

  function setStatus(text, isErr = false) {
    statusMsg.textContent = text;
    statusMsg.classList.toggle('err', isErr);
  }

  function updateActionState() {
    const hasOut = Boolean(output.value);
    copyBtn.disabled = !hasOut;
    downloadBtn.disabled = !hasOut;
  }

  packBtn.addEventListener('click', () => {
    const src = input.value;
    if (!src.trim()) {
      setStatus('Paste JavaScript source first.', true);
      return;
    }
    try {
      const packed = packer.pack(src, base62.checked, shrink.checked);
      output.value = packed;
      const ratio = src.length ? (packed.length / src.length).toFixed(3) : '1.000';
      const pct = src.length ? (((src.length - packed.length) / src.length) * 100).toFixed(1) : '0.0';
      setStatus(`Compressed ${src.length} -> ${packed.length} chars (ratio ${ratio}, saved ${pct}%)`);
      updateActionState();
    } catch (err) {
      setStatus('Pack error: ' + (err && err.message ? err.message : String(err)), true);
    }
  });

  clearAll.addEventListener('click', () => {
    input.value = '';
    output.value = '';
    setStatus('Cleared');
    updateActionState();
  });

  loadSample.addEventListener('click', () => {
    input.value = `function formatInvoiceTotal(items, taxRate) {\n  var subtotal = 0;\n  for (var index = 0; index < items.length; index++) {\n    subtotal += items[index].price * items[index].quantity;\n  }\n  var taxAmount = subtotal * taxRate;\n  return Math.round((subtotal + taxAmount) * 100) / 100;\n}`;
    packBtn.click();
  });

  uploadScript.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      input.value = String(reader.result || '');
      setStatus(`Loaded ${file.name} (${file.size} bytes)`);
    };
    reader.readAsText(file);
  });

  copyBtn.addEventListener('click', async () => {
    if (!output.value) return;
    try {
      await navigator.clipboard.writeText(output.value);
      const prev = copyBtn.textContent;
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = prev; }, 1200);
    } catch {
      setStatus('Clipboard access denied; copy manually from the output pane.', true);
    }
  });

  downloadBtn.addEventListener('click', () => {
    if (!output.value) return;
    const blob = new Blob([output.value], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'script.pack.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
})();
