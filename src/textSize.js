// Follow the iPhone's Text Size setting (WCAG 1.4.4). The web view does not do
// this by itself for px sizes. iOS body text is 17px at the default setting, so
// the ratio to 17 is how much the person has asked text to grow. Capped at 200%.
// Elsewhere the Apple font keyword is ignored and the scale stays at 100%.
function apply() {
  if (!CSS.supports('font', '-apple-system-body') || !navigator.maxTouchPoints) return;
  const probe = document.createElement('span');
  probe.style.font = '-apple-system-body';
  document.body.appendChild(probe);
  const px = parseFloat(getComputedStyle(probe).fontSize);
  probe.remove();
  const scale = Math.min(2, Math.max(1, px / 17));
  // Large settings need a different tab bar layout (see index.css)
  document.documentElement.toggleAttribute('data-large-text', scale > 1.1);
  document.body.style.webkitTextSizeAdjust = `${Math.round(scale * 100)}%`;
}

apply();
document.addEventListener('visibilitychange', apply);
