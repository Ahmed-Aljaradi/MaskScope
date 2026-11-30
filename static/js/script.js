const tabs = [...document.querySelectorAll('[role="tab"]')];
const cameraStart = document.getElementById('camera-start');
const cameraStop = document.getElementById('camera-stop');
const cameraStream = document.getElementById('camera-stream');
const cameraPlaceholder = document.getElementById('camera-placeholder');
const cameraStatus = document.getElementById('camera-status');

function stopCamera(message = '') {
  cameraStream.removeAttribute('src');
  cameraStream.hidden = true;
  cameraPlaceholder.hidden = false;
  cameraStart.hidden = false;
  cameraStop.hidden = true;
  cameraStatus.textContent = message;
}

function selectTab(activeTab) {
  for (const tab of tabs) {
    const active = tab === activeTab;
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panel.hidden = !active;
    if (!active) panel.querySelectorAll('video').forEach(video => video.pause());
  }
  if (activeTab.id !== 'tab-webcam' && !cameraStop.hidden) stopCamera();
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const destinations = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const target = tabs[destinations[event.key]];
    selectTab(target);
    target.focus();
  });
}

for (const form of document.querySelectorAll('[data-upload]')) {
  const panel = form.closest('[role="tabpanel"]');
  const input = form.elements.file;
  const dropzone = form.querySelector('[data-drop]');
  const filename = form.querySelector('[data-filename]');
  const clear = form.querySelector('[data-clear]');
  const status = form.querySelector('[data-status]');
  const submit = form.querySelector('[type="submit"]');
  const viewer = panel.querySelector('.viewer');
  const title = viewer.querySelector('[data-view-title]');
  const preview = viewer.querySelector('[data-preview]');
  const placeholder = viewer.querySelector('[data-placeholder]');
  const result = viewer.querySelector('[data-result]');
  const download = viewer.querySelector('.download');
  let previewUrl;

  function updatePreview(file) {
    if (preview instanceof HTMLVideoElement) preview.pause();
    preview.removeAttribute('src');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = file ? URL.createObjectURL(file) : undefined;

    if (previewUrl) preview.src = previewUrl;
    filename.textContent = file?.name || '';
    status.textContent = '';
    preview.hidden = !file;
    clear.hidden = !file;
    placeholder.hidden = Boolean(file || result);
    title.textContent = !file && result ? 'Detection result' : 'Preview';

    if (result) {
      if (result instanceof HTMLVideoElement) result.pause();
      result.hidden = Boolean(file);
      download.hidden = Boolean(file);
    }
  }

  preview.addEventListener('error', () => {
    if (previewUrl) status.textContent = 'Preview unavailable. You can still run detection on this file.';
  });
  input.addEventListener('change', () => updatePreview(input.files[0]));
  dropzone.addEventListener('dragover', event => {
    event.preventDefault();
    dropzone.classList.add('is-dragging');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragging'));
  dropzone.addEventListener('drop', event => {
    event.preventDefault();
    dropzone.classList.remove('is-dragging');
    const [file] = event.dataTransfer.files;
    if (!file) return;

    const selection = new DataTransfer();
    selection.items.add(file);
    input.files = selection.files;
    updatePreview(file);
  });
  form.addEventListener('reset', () => updatePreview());
  form.addEventListener('submit', () => {
    status.textContent = 'Running detection…';
    submit.disabled = true;
  });
  window.addEventListener('pageshow', () => {
    status.textContent = '';
    submit.disabled = false;
    updatePreview(input.files[0]);
  });
}

cameraStart.addEventListener('click', () => {
  cameraStart.hidden = true;
  cameraStop.hidden = false;
  cameraStream.hidden = false;
  cameraPlaceholder.hidden = true;
  cameraStream.src = cameraStream.dataset.url;
});
cameraStream.addEventListener('error', () => {
  if (!cameraStop.hidden) stopCamera('Camera unavailable. Check that it is connected and free.');
});
cameraStop.addEventListener('click', () => stopCamera());
window.addEventListener('pagehide', () => stopCamera());
