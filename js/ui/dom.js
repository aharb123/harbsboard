// Small DOM helpers. Text is always inserted with textContent.
export const $ = id => document.getElementById(id);

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key.startsWith('data-') || key.startsWith('aria-') || key === 'for' || key === 'list') node.setAttribute(key, value);
    else node[key] = value;
  }
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
  return node;
}

export const button = (label, onclick, kind = '') =>
  el('button', { type: 'button', class: ('btn ' + kind).trim(), text: label, onclick });

export const head = (title, sub = '') =>
  el('div', { class: 'panel-head' }, el('h2', { text: title }), el('span', { text: sub }));
export const pad = (...children) => el('div', { class: 'pad' }, ...children);
export const actions = (...children) => el('div', { class: 'actions' }, ...children);

/** A segmented control built in code. options: [[value, label], …] */
export function seg(options, value, onPick, label = '') {
  const box = el('div', { class: 'seg wide', role: 'group', ...(label && { 'aria-label': label }) },
    ...options.map(([v, text]) => el('button', { type: 'button', 'data-value': v, text })));
  segmented(box, value, onPick);
  return box;
}

export function select(options, value, onChange, label) {
  const box = el('select', { 'aria-label': label, onchange: () => onChange(box.value) },
    ...options.map(([v, text]) => el('option', { value: v, text })));
  box.value = value;
  return box;
}

/** A tappable list row with an optional separate remove button. */
export function item({ mark = '', title, sub = '', right = '', active = false, done = false, onclick, onremove }) {
  const row = el('button', { type: 'button', class: 'item' + (active ? ' active' : '') + (done ? ' done' : ''), onclick },
    mark !== '' ? el('span', { class: 'mark', text: mark }) : null,
    el('span', { class: 'info' }, el('b', { text: title }), sub ? el('small', { text: sub }) : null),
    right ? (typeof right === 'string' ? el('span', { class: 'right', text: right }) : right) : null);
  if (!onremove) return row;
  return el('div', { class: 'item-row' }, row,
    el('button', { type: 'button', class: 'remove', text: '✕', 'aria-label': `Delete ${title}`, onclick: onremove }));
}

/** A <details> group whose content is only built when first opened. */
export function group(title, sub, build, { open = false } = {}) {
  const body = el('div', { class: 'group-body' });
  const box = el('details', { class: 'group' }, el('summary', {}, el('b', { text: title }), el('small', { text: sub })), body);
  const fill = () => { if (box.open && !body.hasChildNodes()) body.append(...build()); };
  box.addEventListener('toggle', fill);
  if (open) { box.open = true; fill(); }
  return box;
}

let toastTimer = 0;
export function toast(message, kind) {
  const box = $('toast');
  box.textContent = message;
  box.className = 'toast show' + (kind === 'error' ? ' error' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.className = 'toast'; }, 2200);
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

export function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  el('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: not remembered */ }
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
    const picked = e.target.closest('button[data-value]');
    if (!picked) return;
    paint(picked.dataset.value);
    onPick(picked.dataset.value);
  });
  paint(value);
  return paint;
}
