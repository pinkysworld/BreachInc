(function () {
  var dialog = document.querySelector('.lightbox');
  var picture = dialog.querySelector('img');
  var opener;
  document.querySelectorAll('.shot').forEach(function (button) {
    button.addEventListener('click', function () {
      opener = button;
      var source = button.querySelector('img');
      picture.src = source.src;
      picture.alt = source.alt;
      dialog.showModal();
      dialog.querySelector('button').focus();
    });
  });
  dialog.querySelector('button').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', function () { if (opener) opener.focus(); });
})();
