// Small DOM helpers. Text is always inserted with textContent.
export const $ = id => document.getElementById(id);

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key.startsWith('data-') || key.startsWith('aria-')) node.setAttribute(key, value);
    else node[key] = value;
  }
  node.append(...children);
  return node;
}

let toastTimer = 0;
export function toast(message, kind) {
  const box = $('toast');
  box.textContent = message;
  box.className = 'toast show' + (kind === 'error' ? ' error' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.className = 'toast'; }, 2000);
}

export function copyText(text) {
  const fallback = () => {
    const area = el('textarea', { value: text, class: 'offscreen' });
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  };
  // The Clipboard API is unavailable on plain-http LAN addresses.
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).catch(fallback);
  else fallback();
}

export function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: settings just reset */ }
}

/** Segmented control: buttons carry data-value. */
export function segmented(container, value, onPick) {
  const paint = v => {
    for (const b of container.querySelectorAll('button')) {
      b.classList.toggle('active', b.dataset.value === String(v));
      b.setAttribute('aria-pressed', b.dataset.value === String(v));
    }
  };
  container.addEventListener('click', e => {
    const button = e.target.closest('button[data-value]');
    if (!button) return;
    paint(button.dataset.value);
    onPick(button.dataset.value);
  });
  paint(value);
  return paint;
}
