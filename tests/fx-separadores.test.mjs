import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fxParaVirgulaDecimal, converterSeparadoresYaml, normalizarSeparadores } from '../assets/js/fx-separadores.js';
import { prepararYaml } from '../assets/js/yaml-template.js';

test('troca , por ; e ; por ;; e o decimal para vírgula', () => {
  assert.equal(fxParaVirgulaDecimal('If(a > 1.5, RGBA(255,255,255,0.09), Blank())'), 'If(a > 1,5; RGBA(255;255;255;0,09); Blank())');
  assert.equal(fxParaVirgulaDecimal('Set(a, 1); Set(b, 2)'), 'Set(a; 1);; Set(b; 2)');
});

test('não altera textos, identificadores entre apóstrofos, membros e comentários', () => {
  assert.equal(fxParaVirgulaDecimal('Text(1234.5, "#,##0.00")'), 'Text(1234,5; "#,##0.00")');
  assert.equal(fxParaVirgulaDecimal('"a ""x, y"" b; c"'), '"a ""x, y"" b; c"');
  assert.equal(fxParaVirgulaDecimal("'TextCanvas.Align'.Center"), "'TextCanvas.Align'.Center");
  assert.equal(fxParaVirgulaDecimal('Parent.Width-Self.X-16'), 'Parent.Width-Self.X-16');
  assert.equal(fxParaVirgulaDecimal('Text1.Value // a, b; c'), 'Text1.Value // a, b; c');
  assert.equal(fxParaVirgulaDecimal('Max(1, 2) /* x, y */'), 'Max(1; 2) /* x, y */');
});

test('no YAML, só as fórmulas mudam (Control:, Variant: e blocos |-)', () => {
  const yaml = [
    '- ctn_A:',
    '    Control: GroupContainer@1.3.0',
    '    Variant: ManualLayout',
    '    Properties:',
    '      Fill: =RGBA(1,2,3,0.5)',
    '      Items: |-',
    '        =Table(',
    '            {Id: 1, Rotulo: "a, b"}',
    '        )',
    '      OnSelect: |-',
    '        =Set(x, 1);',
    '        Notify("ok")',
    '      Width: =240'
  ].join('\n');
  const pt = converterSeparadoresYaml(yaml, 'pt').split('\n');
  assert.equal(pt[1], '    Control: GroupContainer@1.3.0');
  assert.equal(pt[2], '    Variant: ManualLayout');
  assert.equal(pt[4], '      Fill: =RGBA(1;2;3;0,5)');
  assert.equal(pt[7], '            {Id: 1; Rotulo: "a, b"}');
  assert.equal(pt[10], '        =Set(x; 1);;');
  assert.equal(pt[12], '      Width: =240');
  assert.equal(converterSeparadoresYaml(yaml, 'en'), yaml, 'en mantém o YAML intacto');
});

test('normalizarSeparadores só aceita en ou pt', () => {
  assert.equal(normalizarSeparadores('pt'), 'pt');
  assert.equal(normalizarSeparadores('xx'), 'en');
  assert.equal(normalizarSeparadores(null), 'en');
});

test('prepararYaml aplica tokens e separadores juntos', () => {
  assert.equal(prepararYaml('Fill: =__COR__', { cor: '#1F5FAD', separadores: 'pt' }), 'Fill: =RGBA(31;95;173;1)');
  assert.equal(prepararYaml('Fill: =__COR__', { cor: '#1F5FAD' }), 'Fill: =RGBA(31,95,173,1)');
});
