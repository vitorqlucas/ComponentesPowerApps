import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizar, filtrar, LIMITE_BUSCA } from '../assets/js/search.js';
import { lerRota, hashCatalogo, hashIcones } from '../assets/js/router.js';

const itens = [
  { id: 'menu-lateral', categoria: 'navegacao', tags: ['galeria'], nome: { pt: 'Menu lateral', en: 'Side menu' }, resumo: { pt: 'Barra com usuário', en: 'Bar' }, variaveis: ['ctxMenu'], controles: ['Gallery@2.15.0'] },
  { id: 'toast', categoria: 'feedback', tags: ['aviso'], nome: { pt: 'Aviso flutuante', en: 'Toast' }, resumo: { pt: 'Notificação', en: 'Notice' }, variaveis: ['varToastTitulo'], controles: ['Text@0.0.51'] }
];

test('normalizar remove acentos e caixa', () => {
  assert.equal(normalizar('  Navegação  RÁPIDA '), 'navegacao rapida');
});

test('busca ignora acentos e procura nos dois idiomas, tags, variáveis e controles', () => {
  assert.deepEqual(filtrar(itens, { q: 'usuario' }).map((i) => i.id), ['menu-lateral']);
  assert.deepEqual(filtrar(itens, { q: 'toast' }).map((i) => i.id), ['toast']);
  assert.deepEqual(filtrar(itens, { q: 'ctxmenu' }).map((i) => i.id), ['menu-lateral']);
  assert.deepEqual(filtrar(itens, { q: 'gallery' }).map((i) => i.id), ['menu-lateral']);
  assert.equal(filtrar(itens, { q: 'menu aviso' }).length, 0, 'todas as palavras precisam casar');
});

test('filtros de categoria e tag combinam com a busca', () => {
  assert.deepEqual(filtrar(itens, { categoria: 'feedback' }).map((i) => i.id), ['toast']);
  assert.deepEqual(filtrar(itens, { tag: 'galeria' }).map((i) => i.id), ['menu-lateral']);
  assert.equal(filtrar(itens, { categoria: 'feedback', q: 'menu' }).length, 0);
});

test('rótulos extras (ex.: nome traduzido da categoria) entram na busca', () => {
  const extras = (i) => (i.categoria === 'navegacao' ? ['Navegação'] : []);
  assert.deepEqual(filtrar(itens, { q: 'navegacao' }, extras).map((i) => i.id), ['menu-lateral']);
});

test('termo de busca é limitado em tamanho', () => {
  assert.equal(filtrar(itens, { q: 'a'.repeat(10_000) }).length, 0);
  assert.ok(LIMITE_BUSCA <= 100);
});

test('lerRota reconhece catálogo, componente, conversor e formulário', () => {
  assert.deepEqual(lerRota('#/'), { vista: 'catalogo', q: '', cat: '', tag: '' });
  assert.deepEqual(lerRota('#/?q=menu&cat=navegacao&tag=galeria'), { vista: 'catalogo', q: 'menu', cat: 'navegacao', tag: 'galeria' });
  assert.deepEqual(lerRota('#/c/menu-lateral'), { vista: 'componente', id: 'menu-lateral' });
  assert.deepEqual(lerRota('#/conversor'), { vista: 'conversor' });
  assert.deepEqual(lerRota('#/formulario'), { vista: 'formulario' });
  assert.deepEqual(lerRota(''), { vista: 'catalogo', q: '', cat: '', tag: '' });
});

test('lerRota rejeita ids com caminho ou caracteres especiais', () => {
  for (const ruim of ['#/c/../catalog', '#/c/%2e%2e%2fsegredo', '#/c/<img>', '#/c/Menu', '#/c/']) {
    assert.equal(lerRota(ruim).id, null, ruim);
  }
});

test('hashCatalogo omite filtros vazios', () => {
  assert.equal(hashCatalogo({}), '#/');
  assert.equal(hashCatalogo({ q: 'menu', cat: '', tag: 'galeria' }), '#/?q=menu&tag=galeria');
});

test('lerRota e hashIcones reconhecem a vista de ícones e filtros', () => {
  assert.deepEqual(lerRota('#/icones'), { vista: 'icones', q: '', sec: '', icone: '' });
  assert.deepEqual(lerRota('#/icones?q=arrow&sec=Arrows&i=Arrows%2Farrow-left'), {
    vista: 'icones',
    q: 'arrow',
    sec: 'Arrows',
    icone: 'Arrows/arrow-left'
  });
  assert.equal(hashIcones({}), '#/icones');
  assert.equal(hashIcones({ q: 'arrow', sec: 'Arrows', icone: 'Arrows/arrow-left' }), '#/icones?q=arrow&sec=Arrows&i=Arrows%2Farrow-left');
});
