// Troca de tokens de aparência no YAML dos componentes.
// Módulo puro (sem DOM): também roda no Node para os testes.
//
// Tokens aceitos no .yaml (cada cor tem a forma Power Fx e a forma hexadecimal):
//   __COR__          __COR_HEX__           cor principal escolhida
//   __COR_ESCURA__   __COR_ESCURA_HEX__    cor principal 22% mais escura (hover, ênfase)
//   __COR_SUAVE__    __COR_SUAVE_HEX__     cor principal clareada (fundos suaves)
//   __COR_TEXTO__    __COR_TEXTO_HEX__     texto legível sobre a cor principal (branco ou neutro-900)
//   __RAIO__                               raio dos cantos, inteiro de 0 a 32
//
// Segurança: a cor só é aceita no formato #RRGGBB e o raio só como inteiro dentro
// da faixa. Qualquer outro valor volta ao padrão, então nada digitado pelo usuário
// chega ao código copiado além de dígitos hexadecimais e números.

import { converterSeparadoresYaml } from './fx-separadores.js';

export const COR_PADRAO = '#E4610F';
export const RAIO_PADRAO = 8;
export const RAIO_MIN = 0;
export const RAIO_MAX = 32;

const HEX_RE = /^#[0-9A-F]{6}$/i;
const BRANCO = '#FFFFFF';
const GRAFITE = '#171717';

export function corValida(valor) {
  return typeof valor === 'string' && HEX_RE.test(valor.trim());
}

export function normalizarCor(valor) {
  return corValida(valor) ? valor.trim().toUpperCase() : COR_PADRAO;
}

export function normalizarRaio(valor) {
  if (valor === null || valor === undefined || valor === '') return RAIO_PADRAO;
  const n = Number(valor);
  if (!Number.isFinite(n)) return RAIO_PADRAO;
  return Math.min(RAIO_MAX, Math.max(RAIO_MIN, Math.round(n)));
}

export function hexParaRgb(hex) {
  const h = normalizarCor(hex).slice(1);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

export function rgbParaHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
}

// Mistura linear entre duas cores (t = 0 → origem, t = 1 → alvo).
export function misturar(hex, alvo, t) {
  const a = hexParaRgb(hex);
  const b = hexParaRgb(alvo);
  return rgbParaHex(a.map((v, i) => v + (b[i] - v) * t));
}

// Luminância relativa e contraste conforme WCAG 2.x.
export function luminancia(hex) {
  const [r, g, b] = hexParaRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(hexA, hexB) {
  const la = luminancia(hexA);
  const lb = luminancia(hexB);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Deriva as variações da cor principal usadas pelos componentes e pelas prévias.
export function derivarCores(corEntrada) {
  const base = normalizarCor(corEntrada);
  const texto = contraste(base, BRANCO) >= contraste(base, GRAFITE) ? BRANCO : GRAFITE;
  return {
    base,
    escura: misturar(base, '#000000', 0.22),
    suave: misturar(base, BRANCO, 0.88),
    texto
  };
}

export function rgbaFx(hex, alfa = 1) {
  const [r, g, b] = hexParaRgb(hex);
  return `RGBA(${r},${g},${b},${alfa})`;
}

// Aplica cor e raio ao YAML. Tokens mais longos são trocados primeiro.
export function aplicarTokens(yaml, { cor, raio } = {}) {
  const c = derivarCores(cor);
  const r = String(normalizarRaio(raio));
  const pares = [
    ['__COR_ESCURA_HEX__', c.escura],
    ['__COR_SUAVE_HEX__', c.suave],
    ['__COR_TEXTO_HEX__', c.texto],
    ['__COR_HEX__', c.base],
    ['__COR_ESCURA__', rgbaFx(c.escura)],
    ['__COR_SUAVE__', rgbaFx(c.suave)],
    ['__COR_TEXTO__', rgbaFx(c.texto)],
    ['__COR__', rgbaFx(c.base)],
    ['__RAIO__', r]
  ];
  let saida = String(yaml ?? '');
  for (const [token, valor] of pares) saida = saida.split(token).join(valor);
  return saida;
}

// YAML final da cópia: tokens de aparência + separadores do idioma escolhido.
export function prepararYaml(yaml, { cor, raio, separadores } = {}) {
  return converterSeparadoresYaml(aplicarTokens(yaml, { cor, raio }), separadores);
}

// Lista os tokens presentes num YAML (usado na validação do catálogo).
export function tokensUsados(yaml) {
  const achados = new Set();
  const texto = String(yaml ?? '');
  if (/__COR(_ESCURA|_SUAVE|_TEXTO)?(_HEX)?__/.test(texto)) achados.add('COR');
  if (texto.includes('__RAIO__')) achados.add('RAIO');
  return achados;
}

// Variáveis CSS das prévias ao vivo. A prévia é desenhada numa tela de 480px
// de largura; o raio usa cqw (relativo ao container .pv-moldura) para escalar
// junto com a prévia sem depender do tamanho de fonte de cada elemento.
export function varsPrevia({ cor, raio } = {}) {
  const c = derivarCores(cor);
  return {
    '--pv-acento': c.base,
    '--pv-acento-forte': c.escura,
    '--pv-acento-suave': c.suave,
    '--pv-sobre-acento': c.texto,
    '--pv-raio': `calc(${normalizarRaio(raio)} * 100cqw / 480)`
  };
}
