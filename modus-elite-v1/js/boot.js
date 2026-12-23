(function () {
  var h = document.documentElement;
  h.classList.add('js');
  if (matchMedia('(hover: none), (pointer: coarse)').matches) h.classList.add('touch');
  var q = new URLSearchParams(location.search);
  if (window.ME_FREIGESCHALTET === true || q.get('release') === '1') h.classList.add('released');
  setTimeout(function () { h.classList.add('sicher'); }, 4500);
})();
