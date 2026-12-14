// Valida o catálogo real (components/catalog.json) e cada arquivo .yaml.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { validarCatalogo, caminhoYaml } from '../assets/js/catalog.js';
import { tokensUsados, aplicarTokens, prepararYaml } from '../assets/js/yaml-template.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dados = JSON.parse(readFileSync(join(raiz, 'components', 'catalog.json'), 'utf8'));
const { itens, erros } = validarCatalogo(dados);
const lerYaml = (id) => readFileSync(join(raiz, caminhoYaml(id)), 'utf8').replace(/\r\n/g, '\n');

test('catalog.json é válido e todos os itens passam na validação', () => {
  assert.deepEqual(erros, []);
  assert.equal(itens.length, dados.componentes.length);
});

test('cada componente tem um .yaml e todo .yaml está no catálogo', () => {
  const arquivos = readdirSync(join(raiz, 'components')).filter((f) => f.endsWith('.yaml')).map((f) => f.replace(/\.yaml$/, '')).sort();
  assert.deepEqual(arquivos, itens.map((i) => i.id).sort());
});

test('códigos de carimbo são únicos', () => {
  const codigos = itens.map((i) => i.codigo);
  assert.equal(new Set(codigos).size, codigos.length);
});

for (const item of itens) {
  test(`${item.id}.yaml: estrutura, tokens e controles`, () => {
    const yaml = lerYaml(item.id);
    assert.doesNotMatch(yaml, /\t/, 'não use tabulação');
    assert.match(yaml, /^- [A-Za-z][A-Za-z0-9_]*:\n {4}Control: /, 'deve começar com "- nome:" e "Control:"');
    for (const [n, linha] of yaml.split('\n').entries()) {
      const recuo = linha.match(/^ */)[0].length;
      assert.equal(recuo % 2, 0, `linha ${n + 1}: recuo ímpar`);
    }

    const usados = [...tokensUsados(yaml)].sort();
    assert.deepEqual(usados, [...item.tokens].sort(), 'tokens declarados ≠ tokens usados');
    const preenchido = aplicarTokens(yaml, { cor: '#1F5FAD', raio: 4 });
    assert.doesNotMatch(preenchido, /__[A-Z_]+__/, 'sobrou token sem troca');

    const controles = new Set([...yaml.matchAll(/Control: ([^\s]+)/g)].map((m) => m[1]));
    assert.deepEqual([...controles].sort(), [...item.controles].sort(), 'lista "controles" ≠ controles do YAML');

    const nomes = [...yaml.matchAll(/^\s*- ([A-Za-z][A-Za-z0-9_]*):$/gm)].map((m) => m[1]);
    assert.equal(new Set(nomes).size, nomes.length, 'nomes de controle repetidos');

    for (const v of item.variaveis) assert.ok(yaml.includes(v), `variável ${v} não aparece no YAML`);
  });

  // Regra do Power Apps: "#" e ":" não são permitidos em fórmulas de uma linha
  // (erro PA1001 / YamlInvalidSyntax). Use bloco |- nesses casos.
  // learn.microsoft.com/power-platform/power-fx/yaml-formula-grammar
  test(`${item.id}.yaml: fórmulas de uma linha sem ":" nem "#" (em EN e PT)`, () => {
    for (const separadores of ['en', 'pt']) {
      const final = prepararYaml(lerYaml(item.id), { cor: '#1F5FAD', raio: 4, separadores });
      for (const [n, linha] of final.split('\n').entries()) {
        const m = linha.match(/^\s*(?:- )?[A-Za-z_][\w.]*:\s*=(.*)$/);
        if (m) assert.doesNotMatch(m[1], /[:#]/, `linha ${n + 1} (${separadores}): ${linha.trim()}`);
      }
    }
  });
}
