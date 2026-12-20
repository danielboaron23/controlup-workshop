/* Loads the Pulse @cu/ui-kit bundle (components/bundle.js from the Pulse Design System artifact), stored here in two parts because one canvas file is capped at 4 MB. Synchronous so scripts after it (inner-page.js) see window.CuUiKit. */
(function () {
  var parts = ['bundle.part1.txt', 'bundle.part2.txt'];
  var base = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  var code = '';
  for (var i = 0; i < parts.length; i++) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', base + parts[i], false);
    xhr.send(null);
    if (xhr.status >= 400) throw new Error('Pulse bundle part not found: ' + parts[i]);
    code += xhr.responseText;
  }
  (0, eval)(code);
})();
