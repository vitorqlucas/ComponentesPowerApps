import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SIZE_PADRAO,
  STROKE_PADRAO,
  COR_PADRAO,
  chaveIcone,
  normalizarTamanho,
  normalizarTraco,
  normalizarCorIcone,
  validarDadosIcones,
  filtrarIcones,
  montarSvgIcone,
  montarPowerAppsIcone
} from '../assets/js/icons-svg.js';

const dados = JSON.parse(readFileSync(new URL('../assets/data/icons.json', import.meta.url), 'utf8'));

test('icons.json tem todas as 19 seções do Figma e 1173 ícones válidos', () => {
  const validado = validarDadosIcones(dados);
  assert.equal(validado.secoes.length, 19);
  assert.equal(validado.icones.length, 1173);
  assert.equal(validado.secoes[0], 'General');
  assert.ok(validado.secoes.includes('Finance & eCommerce'));
  assert.ok(validado.secoes.includes('Alerts & feedback'));
});

test('normalização de tamanho, traço e cor aplica limites e padrões seguros', () => {
  assert.equal(normalizarTamanho('abc'), SIZE_PADRAO);
  assert.equal(normalizarTamanho(4), 12);
  assert.equal(normalizarTamanho(300), 96);
  assert.equal(normalizarTamanho(32), 32);

  assert.equal(normalizarTraco('x'), STROKE_PADRAO);
  assert.equal(normalizarTraco(0.1), 0.5);
  assert.equal(normalizarTraco(10), 3);
  assert.equal(normalizarTraco(1.75), 1.75);

  assert.equal(normalizarCorIcone(''), COR_PADRAO);
  assert.equal(normalizarCorIcone('#e4610f'), '#E4610F');
  assert.equal(normalizarCorIcone('red; onclick=alert(1)'), COR_PADRAO);
});

test('montarSvgIcone aplica size, stroke-width e cor no SVG final', () => {
  const ic = dados.icones.find((i) => i.n === 'activity' && i.s === 'General');
  assert.ok(ic);
  const svg = montarSvgIcone(ic, { size: 48, strokeWidth: 1.5, color: '#E4610F' });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#E4610F" stroke-width="1\.5" stroke-linecap="round" stroke-linejoin="round">/);
  assert.match(svg, /<path d="M22 12H18L15 21L9 3L6 12H2" \/>/);
});

test('montarPowerAppsIcone gera fórmula Power Fx válida com data:image/svg+xml', () => {
  const ic = dados.icones.find((i) => i.n === 'activity' && i.s === 'General');
  const fx = montarPowerAppsIcone(ic, { size: 32, strokeWidth: 2.25, color: '#171717' });
  assert.ok(fx.startsWith('"data:image/svg+xml;utf8," & EncodeUrl('));
  assert.ok(fx.includes("stroke-width='2.25'"));
  assert.ok(fx.includes("width='32'"));
  assert.ok(fx.includes("stroke='#171717'"));
});

test('filtrarIcones combina filtro por seção do Figma e termo de busca', () => {
  const apenasArrows = filtrarIcones(dados.icones, { secao: 'Arrows' });
  assert.equal(apenasArrows.length, 92);
  assert.ok(apenasArrows.every((i) => i.s === 'Arrows'));

  const buscaArrow = filtrarIcones(dados.icones, { secao: 'Arrows', q: 'arrow left' });
  assert.ok(buscaArrow.some((i) => i.n === 'arrow-left'));
  assert.ok(buscaArrow.every((i) => i.s === 'Arrows'));

  const duplicado = dados.icones.filter((i) => i.n === 'colors');
  assert.equal(duplicado.length, 2);
  assert.notEqual(chaveIcone(duplicado[0]), chaveIcone(duplicado[1]));
});
