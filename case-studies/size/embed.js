/* Runs first inside a case study page that the riso home opens in its #cs frame. The page itself stays untouched: scripts/case.py adds this file to its copy.
   The page keeps its own nav (Back patch, ruler, music bars) and cursor; Back and the music are handled by the home page. */
(() => {
  const root = document.documentElement, home = parent, tell = m => home.postMessage(m, '*'), back = () => { try { home.caseHome(); } catch (_) { tell('riso-back'); } };
  if (home === window) { location.replace('../../index.html#' + location.pathname.split('/').slice(-2)[0]); return; }   // opened on its own: go through the home page
  const s = document.createElement('style');
  s.textContent = 'html.hold *,html.hold *::before,html.hold *::after{animation-play-state:paused!important}html{overscroll-behavior:none}';
  document.head.append(s); root.classList.add('hold');   // the hero prints in once the page is really on screen
  const click = () => { try { home.caseClick(); } catch (_) {} };   // the home's own click sound
  let on = false, shown = false;
  const paint = () => { const n = document.querySelector('#nav'), b = document.querySelector('.snd'); if (n) { n.classList.toggle('music', on); b.setAttribute('aria-pressed', on); } };
  window.__cs = { sound: v => { on = !!v; paint(); } };
  const ready = () => { if (shown) return; shown = true; scrollTo({ top: 0, behavior: 'instant' }); paint();   // always opens at the top, even if the mouse was still scrolling
    tell('riso-ready'); requestAnimationFrame(() => root.classList.remove('hold')); };
  addEventListener('click', e => {
    const go = e.target.closest && e.target.closest('a[href]'), to = go && go.origin === location.origin && go.pathname.match(/\/case-studies\/([\w-]+)\/(?:index\.html)?$/);
    if (to && go.pathname !== location.pathname && !(e.metaKey || e.ctrlKey || e.shiftKey)) {   // a link to another case study (the View at the end) opens it inside the home
      e.preventDefault(); e.stopImmediatePropagation(); click(); try { home.caseGo(to[1]); } catch (_) { tell('riso-go:' + to[1]); } return;
    }
    const t = e.target.closest && e.target.closest('.back,.snd'); if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (t.matches('.back')) { click(); return back(); }
    try { home.caseMusic(); } catch (_) { tell('riso-sound'); }
  }, true);
  addEventListener('keydown', e => { const f = document.querySelector('#film'); if (e.key === 'Escape' && !(f && f.open)) back(); });
  document.addEventListener('DOMContentLoaded', () => {
    const f = document.querySelector('#film'); let was = false;
    if (f) new MutationObserver(() => { const v = f.classList.contains('on'); if (v !== was) { was = v; tell(v ? 'riso-film' : 'riso-film-end'); } }).observe(f, { attributes: true, attributeFilter: ['class'] });   // the TL;DR video has its own music
    const wait = [...document.querySelectorAll('#hero img')].map(i => i.decode().catch(() => {})); if (document.fonts) wait.push(document.fonts.ready);
    Promise.all(wait).then(ready); setTimeout(ready, 4000);
  });
})();
