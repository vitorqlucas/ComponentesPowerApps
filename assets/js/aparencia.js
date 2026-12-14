// Controles de aparência (cor principal + raio dos cantos) e dos separadores
// das fórmulas. Usado na barra do catálogo e no dialog do componente; os dois
// ficam sincronizados.
import { el } from './dom.js';
import { t } from './i18n.js';
import { COR_PADRAO, RAIO_PADRAO, RAIO_MIN, RAIO_MAX, corValida, normalizarCor, normalizarRaio } from './yaml-template.js';
import { SEPARADORES, SEPARADORES_PADRAO, normalizarSeparadores } from './fx-separadores.js';

export const PALETA = [
  ['#E4610F', 'cor.laranja'],
  ['#3A3F47', 'cor.grafite'],
  ['#1F5FAD', 'cor.azul'],
  ['#1F7A4D', 'cor.verde'],
  ['#8E2A4B', 'cor.vinho']
];

export function criarControlesAparencia({ prefixo, aparencia, aoMudar, comHex = true }) {
  let atual = { ...aparencia };

  function mudar(parcial) {
    atual = {
      cor: normalizarCor(parcial.cor ?? atual.cor),
      raio: normalizarRaio(parcial.raio ?? atual.raio),
      separadores: normalizarSeparadores(parcial.separadores ?? atual.separadores)
    };
    aoMudar(atual);
  }

  const opcoesSeparadores = SEPARADORES.map((sep) =>
    el(
      'button',
      {
        type: 'button',
        class: 'segmentado__opcao segmentado__opcao--fx',
        'aria-pressed': 'false',
        'aria-label': t(`formato.${sep}.rotulo`),
        title: t(`formato.${sep}.rotulo`),
        dataset: { sep },
        onclick: () => mudar({ separadores: sep })
      },
      el('span', { class: 'segmentado__idioma' }, sep.toUpperCase()),
      el('code', { class: 'segmentado__simbolos' }, sep === 'en' ? ', ;' : '; ;;')
    )
  );

  const amostras = PALETA.map(([hex, chave]) =>
    el('button', {
      type: 'button',
      class: 'amostra',
      style: { '--amostra': hex },
      title: t(chave),
      'aria-label': t(chave),
      'aria-pressed': 'false',
      dataset: { cor: hex },
      onclick: () => mudar({ cor: hex })
    })
  );

  const seletor = el('input', {
    type: 'color',
    class: 'amostra amostra--livre',
    title: t('aparencia.outra'),
    'aria-label': t('aparencia.outra'),
    value: atual.cor.toLowerCase(),
    oninput: (e) => mudar({ cor: e.target.value })
  });

  let campoHex = null;
  let erroHex = null;
  if (comHex) {
    erroHex = el('p', { class: 'campo-erro', id: `${prefixo}-hex-erro`, hidden: true }, t('aparencia.hexInvalido'));
    campoHex = el('input', {
      type: 'text',
      class: 'campo-hex',
      id: `${prefixo}-hex`,
      maxlength: 7,
      spellcheck: 'false',
      autocomplete: 'off',
      value: atual.cor,
      'aria-describedby': `${prefixo}-hex-erro`,
      oninput: (e) => {
        const bruto = e.target.value.trim();
        const valor = bruto.startsWith('#') ? bruto : `#${bruto}`;
        const ok = corValida(valor);
        erroHex.hidden = ok || bruto.length < 7;
        e.target.setAttribute('aria-invalid', String(!ok && bruto.length >= 7));
        if (ok) mudar({ cor: valor });
      },
      onblur: (e) => {
        e.target.value = atual.cor;
        e.target.removeAttribute('aria-invalid');
        erroHex.hidden = true;
      }
    });
  }

  const faixa = el('input', {
    type: 'range',
    id: `${prefixo}-raio`,
    min: RAIO_MIN,
    max: RAIO_MAX,
    step: 1,
    value: atual.raio,
    oninput: (e) => mudar({ raio: e.target.value })
  });
  const saida = el('output', { for: `${prefixo}-raio`, class: 'faixa__valor' });
  const restaurar = el('button', { type: 'button', class: 'botao-texto', onclick: () => mudar({ cor: COR_PADRAO, raio: RAIO_PADRAO, separadores: SEPARADORES_PADRAO }) }, t('aparencia.restaurar'));

  const no = el(
    'div',
    { class: `aparencia${comHex ? '' : ' aparencia--compacta'}` },
    el(
      'fieldset',
      { class: 'aparencia__grupo' },
      el('legend', { class: 'aparencia__rotulo' }, t('aparencia.cor')),
      el('div', { class: 'amostras' }, amostras, seletor),
      comHex && el('label', { class: 'sr-only', for: `${prefixo}-hex` }, t('aparencia.hex')),
      campoHex,
      erroHex
    ),
    el(
      'div',
      { class: 'aparencia__grupo' },
      el('label', { class: 'aparencia__rotulo', for: `${prefixo}-raio` }, t('aparencia.cantos')),
      el('div', { class: 'faixa' }, faixa, saida)
    ),
    el(
      'div',
      { class: 'aparencia__grupo aparencia__grupo--fx' },
      el('span', { class: 'aparencia__rotulo', id: `${prefixo}-fx-rotulo` }, t('formato.titulo')),
      el('div', { class: 'segmentado', role: 'group', 'aria-labelledby': `${prefixo}-fx-rotulo` }, opcoesSeparadores),
      comHex && el('p', { class: 'aparencia__ajuda' }, t('formato.ajuda'))
    ),
    restaurar
  );

  function sincronizar(nova) {
    atual = { ...nova };
    for (const a of amostras) a.setAttribute('aria-pressed', String(a.dataset.cor === atual.cor));
    seletor.value = atual.cor.toLowerCase();
    seletor.toggleAttribute('data-ativo', !PALETA.some(([hex]) => hex === atual.cor));
    if (campoHex && document.activeElement !== campoHex) campoHex.value = atual.cor;
    faixa.value = String(atual.raio);
    saida.textContent = t('aparencia.px', { n: atual.raio });
    for (const b of opcoesSeparadores) b.setAttribute('aria-pressed', String(b.dataset.sep === atual.separadores));
    restaurar.hidden = atual.cor === COR_PADRAO && atual.raio === RAIO_PADRAO && atual.separadores === SEPARADORES_PADRAO;
  }

  sincronizar(atual);
  return { no, sincronizar };
}
