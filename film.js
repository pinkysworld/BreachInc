/* Trailer und Schleifen. Trailer laden erst nach dem Klick, Schleifen nur im sichtbaren Bereich.
   Platzhalter in den Pfaden: {l} = Sprache (de/en), {h} = Bildhöhe (1080/720). */
(function () {
  var root = document.documentElement;
  var ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var spar = !!(navigator.connection && navigator.connection.saveData);
  function sprache() { return root.lang.slice(0, 2) === 'de' ? 'de' : 'en'; }
  function pfad(p, v) {
    var gross = !spar && v.clientWidth * (window.devicePixelRatio || 1) > 1000 && innerWidth > 800;
    return p.replace('{l}', sprache()).replace('{h}', gross ? '1080' : '720');
  }

  var filme = [].slice.call(document.querySelectorAll('.film video[data-film]'));
  function stelle(v) {
    v.pause();
    v.removeAttribute('src');
    [].forEach.call(v.querySelectorAll('source'), function (s) { s.remove(); });
    v.poster = v.dataset.poster.replace('{l}', sprache());
    v.controls = false;
    v.load();
    v.parentNode.classList.remove('an');
  }
  filme.forEach(function (v) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'film-start';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>';
    v.parentNode.appendChild(b);
    v.filmKnopf = b;
    b.addEventListener('click', function () {
      filme.forEach(function (w) { if (w !== v) w.pause(); });
      v.src = pfad(v.dataset.film, v);
      v.controls = true;
      v.parentNode.classList.add('an');
      v.focus();
      var p = v.play();
      if (p) p.catch(function () {});
    });
    v.addEventListener('ended', function () { stelle(v); });
  });
  function beschrifte() {
    filme.forEach(function (v) {
      var t = v.dataset[sprache() === 'de' ? 'titelDe' : 'titelEn'] || 'Trailer';
      v.setAttribute('aria-label', t);
      v.filmKnopf.setAttribute('aria-label', (sprache() === 'de' ? 'Abspielen: ' : 'Play: ') + t);
    });
  }

  var schleifen = [].slice.call(document.querySelectorAll('video[data-schleife]'));
  function lade(v) {
    var p = v.dataset.schleife.replace('{l}', sprache());
    if (v.getAttribute('src') !== p) v.src = p;
    var q = v.play();
    if (q) q.catch(function () {});
  }
  function standbilder() {
    schleifen.forEach(function (v) { if (v.dataset.poster) v.poster = v.dataset.poster.replace('{l}', sprache()); });
  }
  if (!ruhig && !spar && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        e.target.sichtbar = e.isIntersecting;
        if (e.isIntersecting) lade(e.target); else e.target.pause();
      });
    }, { rootMargin: '80px 0px' });
    schleifen.forEach(function (v) { v.muted = true; io.observe(v); });
  }

  new MutationObserver(function () {
    filme.forEach(stelle);
    beschrifte();
    standbilder();
    schleifen.forEach(function (v) { if (v.sichtbar && v.dataset.schleife.indexOf('{l}') > -1) lade(v); });
  }).observe(root, { attributes: true, attributeFilter: ['lang'] });
  filme.forEach(stelle);
  beschrifte();
  standbilder();
})();
