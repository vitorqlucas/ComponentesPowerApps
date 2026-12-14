import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aplicarTokens, normalizarCor, normalizarRaio, derivarCores, contraste, rgbaFx, tokensUsados, varsPrevia,
  COR_PADRAO, RAIO_PADRAO, RAIO_MAX
} from '../assets/js/yaml-template.js';

test('normalizarCor aceita só #RRGGBB e devolve em maiúsculas', () => {
  assert.equal(normalizarCor('#e4610f'), '#E4610F');
  assert.equal(normalizarCor(' #1f5fad '), '#1F5FAD');
  for (const ruim of ['red', '#fff', '#12345G', 'RGBA(1,2,3,1)', '#E4610F"); Remove(Tabela', '', null, undefined, 42]) {
    assert.equal(normalizarCor(ruim), COR_PADRAO, `deveria rejeitar ${String(ruim)}`);
  }
});

test('normalizarRaio limita a 0–32 e usa o padrão para valores inválidos', () => {
  assert.equal(normalizarRaio(12), 12);
  assert.equal(normalizarRaio('7.6'), 8);
  assert.equal(normalizarRaio(-5), 0);
  assert.equal(normalizarRaio(999), RAIO_MAX);
  assert.equal(normalizarRaio('abc'), RAIO_PADRAO);
  assert.equal(normalizarRaio(null), RAIO_PADRAO);
  assert.equal(normalizarRaio(''), RAIO_PADRAO);
});

test('aplicarTokens troca todos os tokens por valores seguros', () => {
  const yaml = 'Fill: =__COR__\nHover: =__COR_ESCURA__\nSoft: =__COR_SUAVE__\nTxt: =__COR_TEXTO__\nSvg: fill=\'__COR_HEX__\' __COR_SUAVE_HEX__\nRadius: =__RAIO__';
  const saida = aplicarTokens(yaml, { cor: '#1F5FAD', raio: 12 });
  assert.match(saida, /Fill: =RGBA\(31,95,173,1\)/);
  assert.match(saida, /Radius: =12/);
  assert.match(saida, /fill='#1F5FAD'/);
  assert.doesNotMatch(saida, /__[A-Z_]+__/);
});

test('aplicarTokens não deixa texto livre chegar ao código copiado', () => {
  const saida = aplicarTokens('Fill: =__COR__\nR: =__RAIO__', { cor: '#000000"); Exit(', raio: '4); Exit(' });
  assert.equal(saida, `Fill: =${rgbaFx(COR_PADRAO)}\nR: =${RAIO_PADRAO}`);
});

test('a cor de texto sobre a cor principal tem o maior contraste possível', () => {
  for (const cor of ['#E4610F', '#3A3F47', '#1F5FAD', '#1F7A4D', '#8E2A4B', '#FFE14D']) {
    const { base, texto } = derivarCores(cor);
    const alternativa = texto === '#FFFFFF' ? '#22252A' : '#FFFFFF';
    assert.ok(contraste(base, texto) >= contraste(base, alternativa), cor);
  }
});

test('contraste segue a fórmula WCAG', () => {
  assert.equal(Math.round(contraste('#000000', '#FFFFFF')), 21);
  assert.equal(contraste('#777777', '#777777'), 1);
});

test('tokensUsados detecta COR e RAIO', () => {
  assert.deepEqual([...tokensUsados('a __COR_HEX__ b __RAIO__')].sort(), ['COR', 'RAIO']);
  assert.deepEqual([...tokensUsados('sem tokens')], []);
});

test('varsPrevia gera variáveis CSS com cor validada e raio em cqw', () => {
  const v = varsPrevia({ cor: 'url(javascript:alert(1))', raio: 16 });
  assert.equal(v['--pv-acento'], COR_PADRAO);
  assert.equal(v['--pv-raio'], 'calc(16 * 100cqw / 480)');
});
