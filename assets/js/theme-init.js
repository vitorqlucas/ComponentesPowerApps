// Aplica o tema salvo antes da primeira pintura, para evitar o "piscar" de tema.
// Arquivo externo (não inline) para respeitar a Content-Security-Policy.
(function () {
  var tema = 'light';
  try {
    var salvo = localStorage.getItem('pac-tema');
    if (salvo === 'light' || salvo === 'dark') tema = salvo;
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) tema = 'dark';
  } catch (e) {
    /* sem acesso ao armazenamento: usa o tema claro */
  }
  document.documentElement.setAttribute('data-theme', tema);
})();
