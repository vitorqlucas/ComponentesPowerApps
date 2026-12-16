// Rotas por hash. Nunca redireciona para fora do site: só lê e escreve o hash.
//   #/                       catálogo
//   #/?q=menu&cat=navegacao  catálogo com busca e filtros
//   #/c/<id>                 página (dialog) de um componente
//   #/conversor              conversor de SVG
//   #/formulario             construtor de formulário responsivo
//   #/icones                 catálogo de ícones Untitled UI
import { ID_RE } from './catalog.js';
import { limparTermo } from './search.js';

export function lerRota(hash = location.hash) {
  const bruto = String(hash || '').replace(/^#/, '') || '/';
  const [caminho, consulta = ''] = bruto.split('?');
  if (caminho.startsWith('/c/')) {
    const id = caminho.slice(3);
    return { vista: 'componente', id: ID_RE.test(id) ? id : null };
  }
  if (caminho === '/conversor') return { vista: 'conversor' };
  if (caminho === '/formulario') return { vista: 'formulario' };
  const p = new URLSearchParams(consulta);
  if (caminho === '/icones') {
    return {
      vista: 'icones',
      q: limparTermo(p.get('q') ?? ''),
      sec: p.get('sec') ?? '',
      icone: p.get('i') ?? ''
    };
  }
  return {
    vista: 'catalogo',
    q: limparTermo(p.get('q') ?? ''),
    cat: p.get('cat') ?? '',
    tag: p.get('tag') ?? ''
  };
}

export function hashCatalogo({ q = '', cat = '', tag = '' } = {}) {
  const p = new URLSearchParams();
  if (q) p.set('q', limparTermo(q));
  if (cat) p.set('cat', cat);
  if (tag) p.set('tag', tag);
  const s = p.toString();
  return s ? `#/?${s}` : '#/';
}

export function hashIcones({ q = '', sec = '', icone = '' } = {}) {
  const p = new URLSearchParams();
  if (q) p.set('q', limparTermo(q));
  if (sec) p.set('sec', sec);
  if (icone) p.set('i', icone);
  const s = p.toString();
  return s ? `#/icones?${s}` : '#/icones';
}

export function hashComponente(id) {
  return `#/c/${id}`;
}

export function hashFormulario() {
  return '#/formulario';
}

// substituir: true troca a entrada do histórico sem disparar hashchange.
export function navegar(hash, { substituir = false } = {}) {
  if (substituir) history.replaceState(null, '', hash);
  else location.hash = hash;
}
