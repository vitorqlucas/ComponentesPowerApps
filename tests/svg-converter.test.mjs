import { test } from 'node:test';
import assert from 'node:assert/strict';
import { limparSvg, converterSvg, corPrincipal, LIMITE_SVG, SVG_EXEMPLO } from '../assets/js/svg-converter.js';

test('limparSvg remove scripts, eventos, foreignObject e links javascript:', () => {
  const sujo = `<?xml version="1.0"?><!-- c --><svg viewBox="0 0 10 10" onload="alert(1)">
    <script>alert(2)</script><script href="x.js"/>
    <foreignObject><div>oi</div></foreignObject>
    <a href="javascript:alert(3)"><rect onclick='alert(4)' width="10" height="10" fill="#FF0000"/></a>
    <a xlink:href = "JavaScript:alert(5)">x</a>
  </svg>`;
  const { svg, avisos } = limparSvg(sujo);
  assert.ok(svg);
  assert.doesNotMatch(svg, /script|onload|onclick|foreignObject|javascript:|<!--|<\?xml/i);
  assert.deepEqual(avisos, ['removido']);
  assert.match(svg, /xmlns='http:\/\/www\.w3\.org\/2000\/svg'/);
  assert.doesNotMatch(svg, /"/, 'não pode sobrar aspas duplas');
});

test('limparSvg resiste a separador "/", SMIL e tags aninhadas', () => {
  const casos = [
    '<svg/onload=alert(1) viewBox="0 0 1 1"></svg>',
    '<svg viewBox="0 0 1 1"><rect/onclick="alert(1)"/></svg>',
    '<svg viewBox="0 0 1 1"><rect fill="red"onmouseover="alert(1)"/></svg>',
    '<svg viewBox="0 0 1 1"><a href=" javascript:alert(1)">x</a></svg>',
    '<svg viewBox="0 0 1 1"><scr<script>ipt>alert(1)</script></svg>',
    '<svg viewBox="0 0 1 1"><set attributeName="onmouseover" to="alert(1)"/></svg>',
    '<svg viewBox="0 0 1 1"><a><animate attributeName="href" values="javascript:alert(1)"/>x</a></svg>'
  ];
  for (const c of casos) {
    const { svg, avisos } = limparSvg(c);
    assert.ok(svg, c);
    assert.doesNotMatch(svg, /\bon[a-z]+\s*=|javascript:|<script|attributeName='on/i, c);
    assert.deepEqual(avisos, ['removido'], c);
  }
});

test('limparSvg mantém animações e atributos legítimos', () => {
  const { svg, avisos } = limparSvg('<svg viewBox="0 0 1 1"><circle r="1"><animate attributeName="r" values="1;2;1" dur="1s"/></circle></svg>');
  assert.match(svg, /<animate attributeName='r'/);
  assert.deepEqual(avisos, []);
});

test('limparSvg acusa texto sem <svg> e arquivo grande demais', () => {
  assert.equal(limparSvg('<div>oi</div>').erro, 'semSvg');
  assert.equal(limparSvg('x'.repeat(LIMITE_SVG + 1)).erro, 'grande');
});

test('fórmula escapa aspas para uma string Power Fx válida', () => {
  const r = converterSvg('<svg viewBox="0 0 1 1"><text>diga "oi"</text></svg>');
  assert.match(r.saida, /^"data:image\/svg\+xml;utf8," & EncodeUrl\(".*"\)$/);
  // dentro do literal só pode haver aspas duplas escapadas ("")
  const literal = r.saida.slice(r.saida.indexOf('EncodeUrl("') + 11, -2);
  assert.doesNotMatch(literal.replace(/""/g, ''), /"/);
});

test('corPrincipal pega a cor mais usada e a troca por varCorSVG', () => {
  const svg = '<svg viewBox="0 0 2 2"><rect fill="#e4610f"/><rect fill="#E4610F"/><rect stroke="#000"/></svg>';
  assert.equal(corPrincipal(limparSvg(svg).svg), '#E4610F');
  const r = converterSvg(svg, { corVariavel: true });
  assert.equal(r.cor, '#E4610F');
  assert.match(r.saida, /" & varCorSVG & "/);
  assert.doesNotMatch(r.saida, /e4610f/i);
});

test('sem cor hexadecimal, avisa e mantém o SVG', () => {
  const r = converterSvg('<svg viewBox="0 0 1 1"><rect fill="red"/></svg>', { corVariavel: true });
  assert.ok(r.avisos.includes('semCor'));
  assert.doesNotMatch(r.saida, /varCorSVG/);
});

test('modo YAML gera um controle Image com bloco |- e proporção do viewBox', () => {
  const r = converterSvg('<svg viewBox="0 0 200 100"><rect/></svg>', { modo: 'yaml' });
  assert.match(r.saida, /^- img_SVG:\n {4}Control: Image@2\.2\.3\n/);
  assert.match(r.saida, /Image: \|-\n {8}="data:image/);
  assert.match(r.saida, /Height: =60/);
  assert.match(r.saida, /Width: =120/);
});

test('modo HTML gera uma tag <img> para HtmlText', () => {
  const r = converterSvg(SVG_EXEMPLO, { modo: 'html' });
  assert.match(r.saida, /^"<img alt='' style='[^']*' src='data:image\/svg\+xml;utf8," & EncodeUrl\(/);
  assert.match(r.saida, /& "' \/>"$/);
});
