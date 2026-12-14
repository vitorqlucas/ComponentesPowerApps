// Criação de elementos com segurança: todo texto entra como textContent / nó de texto.
// Este projeto não usa innerHTML, outerHTML, insertAdjacentHTML nem eval.

const SVG_NS = 'http://www.w3.org/2000/svg';
const URL_PERIGOSA = /^\s*(javascript|vbscript|data):/i;

function aplicarAtributos(no, attrs) {
  for (const [chave, valor] of Object.entries(attrs ?? {})) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (chave === 'class') no.setAttribute('class', valor);
    else if (chave === 'text') no.textContent = String(valor);
    else if (chave === 'dataset') Object.assign(no.dataset, valor);
    else if (chave === 'style') for (const [p, v] of Object.entries(valor)) no.style.setProperty(p, v);
    else if (/^on/i.test(chave)) {
      // Eventos só como função; nunca como atributo de texto (handler inline).
      if (typeof valor === 'function') no.addEventListener(chave.slice(2).toLowerCase(), valor);
    }
    else if ((chave === 'href' || chave === 'src') && URL_PERIGOSA.test(String(valor))) continue;
    else no.setAttribute(chave, valor === true ? '' : String(valor));
  }
}

function anexar(no, filhos) {
  for (const filho of filhos.flat(Infinity)) {
    if (filho === null || filho === undefined || filho === false) continue;
    no.append(filho instanceof Node ? filho : document.createTextNode(String(filho)));
  }
}

export function el(tag, attrs = {}, ...filhos) {
  const no = document.createElement(tag);
  aplicarAtributos(no, attrs);
  anexar(no, filhos);
  return no;
}

export function svg(tag, attrs = {}, ...filhos) {
  const no = document.createElementNS(SVG_NS, tag);
  aplicarAtributos(no, attrs);
  anexar(no, filhos);
  return no;
}

// Ícones de traço (24×24), desenhados para este projeto.
const ICONES = {
  copiar: ['M9 9h10v12H9z', 'M5 15V3h10'],
  ok: ['M5 12.5l4.5 4.5L19 7.5'],
  fechar: ['M6 6l12 12', 'M18 6L6 18'],
  link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  busca: ['M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13z', 'M15.5 15.5L20 20'],
  sol: ['M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M12 2v2', 'M12 20v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M2 12h2', 'M20 12h2', 'M4.9 19.1l1.4-1.4', 'M17.7 6.3l1.4-1.4'],
  lua: ['M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'],
  enviar: ['M12 16V4', 'M7 9l5-5 5 5', 'M5 20h14'],
  aviso: ['M12 8v5', 'M12 16.5v.5', 'M10.3 3.9L2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z']
};

export function icone(nome, attrs = {}) {
  return svg(
    'svg',
    { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false', class: 'icone', ...attrs },
    ...(ICONES[nome] ?? []).map((d) => svg('path', { d }))
  );
}

// Mensagens para leitores de tela (região aria-live do index.html).
export function anunciar(mensagem) {
  const regiao = document.getElementById('anuncio');
  if (!regiao) return;
  regiao.textContent = '';
  window.setTimeout(() => { regiao.textContent = mensagem; }, 30);
}
