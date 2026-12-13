/* DXBMARK Icons website: shared behaviour for the landing page and the Icon Explorer. No dependencies.
 * - theme: light by default, the choice kept in localStorage 'dx-theme' and shared by every page
 * - tooltips: one tooltip for the page, on hover and keyboard focus, dismissable with Escape, hoverable
 * - copy: clipboard with visible and announced feedback
 * - tabs: ARIA tabs with roving focus (arrows, Home, End)
 * - package manager switcher: the choice kept in 'dx-pm' and shared by every switcher on every page */

const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* private mode: the choice lasts for this page only */
    }
  },
};

/* ---- Live region */
let live;
export function announce(text) {
  if (!live) {
    live = document.createElement('div');
    live.className = 'dx-live';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    document.body.append(live);
  }
  live.textContent = '';
  // A new text node on the next frame makes screen readers read a repeated message again.
  requestAnimationFrame(() => (live.textContent = text));
}

/* ---- Theme */
export function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}
function paintThemeButtons() {
  const dark = currentTheme() === 'dark';
  for (const b of document.querySelectorAll('[data-theme-toggle]')) {
    b.setAttribute('aria-pressed', String(dark));
    const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
    b.setAttribute('aria-label', label);
    if (b.dataset.tip !== undefined) b.dataset.tip = label;
  }
}
export function setTheme(theme, { save = true } = {}) {
  document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
  if (save) store.set('dx-theme', document.documentElement.dataset.theme);
  paintThemeButtons();
  document.dispatchEvent(new window.CustomEvent('dx:theme', { detail: currentTheme() }));
}
export function initTheme() {
  paintThemeButtons();
  for (const b of document.querySelectorAll('[data-theme-toggle]'))
    b.addEventListener('click', () => setTheme(currentTheme() === 'dark' ? 'light' : 'dark'));
  window.addEventListener('storage', (e) => {
    if (e.key === 'dx-theme') setTheme(e.newValue === 'dark' ? 'dark' : 'light', { save: false });
  });
}

/* ---- Tooltips (WCAG 1.4.13: dismissable, hoverable, persistent) */
let tip;
let tipOwner = null;
let hideTimer = 0;
function place(el) {
  const r = el.getBoundingClientRect();
  const t = tip.getBoundingClientRect();
  let top = r.top - t.height - 8;
  if (top < 4) top = r.bottom + 8;
  let left = r.left + r.width / 2 - t.width / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - t.width - 8));
  tip.style.top = `${Math.round(top)}px`;
  tip.style.left = `${Math.round(left)}px`;
}
function showTip(el) {
  clearTimeout(hideTimer);
  const text = el.dataset.tip;
  if (!text) return;
  tip.textContent = text;
  tip.hidden = false;
  tipOwner = el;
  // When the tooltip only repeats the control's name it is a visual aid: hide it from assistive technology so the
  // name is not read twice. When it adds something, it describes the control.
  const adds = !(el.getAttribute('aria-label') || '').includes(text) && !el.textContent.includes(text);
  if (adds) {
    tip.removeAttribute('aria-hidden');
    el.setAttribute('aria-describedby', tip.id);
  } else tip.setAttribute('aria-hidden', 'true');
  place(el);
}
function hideTip(now = false) {
  const go = () => {
    if (tipOwner && tipOwner.getAttribute('aria-describedby') === tip.id) tipOwner.removeAttribute('aria-describedby');
    tip.hidden = true;
    tipOwner = null;
  };
  clearTimeout(hideTimer);
  if (now) go();
  else hideTimer = setTimeout(go, 120);
}
export function initTooltips(root = document) {
  if (!tip) {
    tip = document.createElement('div');
    tip.id = 'dx-tip';
    tip.className = 'dx-tip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    document.body.append(tip);
    tip.addEventListener('pointerenter', () => clearTimeout(hideTimer));
    tip.addEventListener('pointerleave', () => hideTip());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !tip.hidden) hideTip(true);
    });
    // Any scroll (the page or a scrolling row of tabs, which WebKit scrolls when a tab takes focus) moves the
    // tooltip with its control, and hides it once the control has left the screen.
    window.addEventListener(
      'scroll',
      () => {
        if (!tipOwner) return;
        const r = tipOwner.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight || r.width === 0) hideTip(true);
        else place(tipOwner);
      },
      { passive: true, capture: true },
    );
  }
  for (const el of root.querySelectorAll('[data-tip]')) {
    if (el.dataset.tipBound) continue;
    el.dataset.tipBound = '1';
    el.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && showTip(el));
    el.addEventListener('pointerleave', () => hideTip());
    el.addEventListener('focus', () => el.matches(':focus-visible') && showTip(el));
    el.addEventListener('blur', () => hideTip(true));
  }
}

/* ---- Copy */
async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(ta);
    ta.select();
    let ok;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}
/** Copies text, then shows "Copied" on the button for two seconds and announces it. */
export async function copyWithFeedback(button, text, what = 'Code') {
  const ok = await writeClipboard(text);
  const label = button.querySelector('[data-copy-label]') || button;
  if (!button.dataset.idleLabel) button.dataset.idleLabel = label.textContent;
  label.textContent = ok ? 'Copied' : 'Copy failed';
  button.dataset.state = ok ? 'done' : 'failed';
  announce(ok ? `${what} copied to the clipboard` : `${what} could not be copied. Select the text and copy it.`);
  clearTimeout(Number(button.dataset.timer));
  button.dataset.timer = String(
    setTimeout(() => {
      label.textContent = button.dataset.idleLabel;
      delete button.dataset.state;
    }, 2000),
  );
  return ok;
}

/* ---- Tabs */
/** ARIA tabs with automatic activation. onSelect(tab) runs for every change, by click or keyboard. */
export function initTabs(list, onSelect) {
  const tabs = () => [...list.querySelectorAll('[role="tab"]')];
  const select = (tab, focus = false) => {
    for (const t of tabs()) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = t.getAttribute('aria-controls');
      if (panel && list.dataset.sharedPanel === undefined) {
        const p = document.getElementById(panel);
        if (p) p.hidden = !on;
      }
    }
    if (focus) tab.focus();
    onSelect?.(tab);
  };
  list.addEventListener('click', (e) => {
    const t = e.target.closest('[role="tab"]');
    if (t && list.contains(t)) select(t);
  });
  list.addEventListener('keydown', (e) => {
    const all = tabs();
    const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    const rtl = window.getComputedStyle(list).direction === 'rtl';
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown')
      n = (i + (rtl && e.key === 'ArrowRight' ? -1 : 1) + all.length) % all.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
      n = (i + (rtl && e.key === 'ArrowLeft' ? 1 : -1) + all.length) % all.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = all.length - 1;
    if (n < 0) return;
    e.preventDefault();
    select(all[n], true);
  });
  return { select };
}

/* ---- Package manager switcher */
const PM_IDS = ['npm', 'pnpm', 'yarn', 'bun'];
export function currentPm() {
  const v = store.get('dx-pm');
  return PM_IDS.includes(v) ? v : 'npm';
}
const pmControllers = [];
function showPm(id) {
  for (const { list, select } of pmControllers) {
    const tab = list.querySelector(`[role="tab"][data-pm="${id}"]`);
    if (tab && tab.getAttribute('aria-selected') !== 'true') select(tab);
  }
}
export function initPackageManagers(root = document) {
  for (const box of root.querySelectorAll('[data-pm-switch]')) {
    const list = box.querySelector('[role="tablist"]');
    const code = box.querySelector('[data-pm-cmd]');
    const copy = box.querySelector('[data-pm-copy]');
    const ctl = initTabs(list, (tab) => {
      code.textContent = tab.dataset.command;
      box.dataset.pm = tab.dataset.pm;
      if (tab.dataset.pm !== currentPm()) {
        store.set('dx-pm', tab.dataset.pm);
        showPm(tab.dataset.pm);
      }
    });
    pmControllers.push({ list, select: ctl.select });
    copy?.addEventListener('click', () => copyWithFeedback(copy, code.textContent, 'Install command'));
    const saved = list.querySelector(`[role="tab"][data-pm="${currentPm()}"]`);
    if (saved) ctl.select(saved);
  }
  window.addEventListener('storage', (e) => {
    if (e.key === 'dx-pm' && PM_IDS.includes(e.newValue)) showPm(e.newValue);
  });
}

/** Copy buttons that name their source: data-copy-from="#id". */
export function initCopyButtons(root = document) {
  for (const b of root.querySelectorAll('[data-copy-from]')) {
    b.addEventListener('click', () => {
      const src = document.querySelector(b.dataset.copyFrom);
      if (src) copyWithFeedback(b, src.textContent, b.dataset.copyWhat || 'Code');
    });
  }
}

export function initShared() {
  initTheme();
  initTooltips();
  initPackageManagers();
  initCopyButtons();
}
