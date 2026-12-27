// Filters the glossary index that is already in the page.
(function () {
  'use strict';
  var form = document.getElementById('find');
  var count = document.getElementById('count');
  var none = document.getElementById('none');
  var letters = document.getElementById('letters');
  var sections = Array.from(document.querySelectorAll('#terms section')).map(function (s) {
    return {
      el: s,
      rows: Array.from(s.querySelectorAll('.row')).map(function (r) {
        return { el: r, name: r.firstElementChild.textContent.toLowerCase(), text: r.textContent.toLowerCase() };
      }),
    };
  });
  function apply() {
    var words = form.q.value.toLowerCase().split(/\s+/).filter(Boolean);
    var shown = 0;
    sections.forEach(function (s) {
      var here = 0;
      s.rows.forEach(function (r) {
        // Short queries such as "ai" match names only, or almost everything would match
        var ok = words.every(function (w) { return (w.length < 3 ? r.name : r.text).indexOf(w) !== -1; });
        r.el.hidden = !ok;
        if (ok) here += 1;
      });
      s.el.hidden = here === 0;
      shown += here;
    });
    count.textContent = shown + (shown === 1 ? ' term' : ' terms');
    none.hidden = shown > 0;
    letters.hidden = words.length > 0;
    history.replaceState(null, '', (form.q.value ? '?q=' + encodeURIComponent(form.q.value) : location.pathname) + location.hash);
  }
  form.q.value = new URLSearchParams(location.search).get('q') || '';
  form.addEventListener('input', apply);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  if (form.q.value) apply();
}());
