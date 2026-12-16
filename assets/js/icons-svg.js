// Manipulação pura de ícones SVG (sem DOM): validação, filtragem e serialização
// para SVG padrão e fórmula Power Fx (Power Apps).
import { normalizar, limparTermo } from './search.js';
import { converterSvg } from './svg-converter.js';

export const SIZE_MIN = 12;
export const SIZE_MAX = 96;
export const SIZE_STEP = 4;
export const SIZE_PADRAO = 24;

export const STROKE_MIN = 0.5;
export const STROKE_MAX = 3;
export const STROKE_STEP = 0.25;
export const STROKE_PADRAO = 2;

export const COR_PADRAO = 'currentColor';

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const PATH_D_RE = /^[a-zA-Z0-9.,+\-\s]+$/;
const ICONE_NOME_RE = /^[a-z0-9-]+$/;

export function chaveIcone(icone) {
  return `${icone.s}/${icone.n}`;
}

export function normalizarTamanho(valor) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return SIZE_PADRAO;
  const limitado = Math.min(SIZE_MAX, Math.max(SIZE_MIN, n));
  return Math.round(limitado);
}

export function normalizarTraco(valor) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return STROKE_PADRAO;
  const limitado = Math.min(STROKE_MAX, Math.max(STROKE_MIN, n));
  return Math.round(limitado * 100) / 100;
}

export function normalizarCorIcone(valor) {
  const texto = String(valor ?? '').trim();
  if (!texto || texto.toLowerCase() === 'currentcolor') return COR_PADRAO;
  return HEX_RE.test(texto) ? texto.toUpperCase() : COR_PADRAO;
}

export function validarDadosIcones(dados) {
  if (!dados || dados.versao !== 1 || !Array.isArray(dados.secoes) || !Array.isArray(dados.icones)) {
    throw new Error('Estrutura de icons.json inválida');
  }
  const secoesSet = new Set();
  for (const sec of dados.secoes) {
    if (typeof sec !== 'string' || !sec.trim()) throw new Error('Seção inválida em icons.json');
    secoesSet.add(sec);
  }
  const chaves = new Set();
  for (const ic of dados.icones) {
    if (!ic || typeof ic.n !== 'string' || !ICONE_NOME_RE.test(ic.n)) {
      throw new Error(`Nome de ícone inválido: ${ic?.n}`);
    }
    if (typeof ic.s !== 'string' || !secoesSet.has(ic.s)) {
      throw new Error(`Seção desconhecida no ícone ${ic.n}: ${ic?.s}`);
    }
    if (!Array.isArray(ic.p) || ic.p.length === 0) {
      throw new Error(`Paths ausentes no ícone ${ic.n}`);
    }
    for (const d of ic.p) {
      if (typeof d !== 'string' || !PATH_D_RE.test(d)) {
        throw new Error(`Path SVG inválido no ícone ${ic.n}`);
      }
    }
    const chave = chaveIcone(ic);
    if (chaves.has(chave)) throw new Error(`Ícone duplicado na mesma seção: ${chave}`);
    chaves.add(chave);
  }
  return dados;
}

export function filtrarIcones(icones, { q = '', secao = '' } = {}) {
  const termo = normalizar(limparTermo(q));
  const palavras = termo ? termo.split(' ') : [];
  return icones.filter((ic) => {
    if (secao && ic.s !== secao) return false;
    if (!palavras.length) return true;
    const alvo = normalizar(`${ic.n.replaceAll('-', ' ')} ${ic.n} ${ic.s}`);
    return palavras.every((p) => alvo.includes(p));
  });
}

export function montarSvgIcone(icone, { size = SIZE_PADRAO, strokeWidth = STROKE_PADRAO, color = COR_PADRAO } = {}) {
  const w = normalizarTamanho(size);
  const sw = normalizarTraco(strokeWidth);
  const stroke = normalizarCorIcone(color);
  const paths = (icone?.p ?? []).map((d) => `  <path d="${d}" />`).join('\n');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">`,
    paths,
    '</svg>'
  ].join('\n');
}

export function montarPowerAppsIcone(icone, opcoes = {}) {
  const svg = montarSvgIcone(icone, opcoes);
  const r = converterSvg(svg, { modo: 'formula', corVariavel: false });
  return r.saida ?? '';
}
