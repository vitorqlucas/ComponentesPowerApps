// Carregamento e validação do catálogo de componentes.
// validarCatalogo é puro e também roda no Node (testes).

export const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const CATEGORIAS = ['navegacao', 'entrada', 'exibicao', 'feedback', 'carregamento'];
export const PREFIXOS = { navegacao: 'NAV', entrada: 'ENT', exibicao: 'EXB', feedback: 'FBK', carregamento: 'CAR' };
export const TOKENS_VALIDOS = ['COR', 'RAIO'];
export const LIMITE_YAML = 200 * 1024;

const IDIOMAS = ['pt', 'en'];

function textoTraduzido(v) {
  return v && typeof v === 'object' && IDIOMAS.every((l) => typeof v[l] === 'string' && v[l].trim() !== '');
}

function listaTraduzida(v) {
  return v && typeof v === 'object' && IDIOMAS.every((l) => Array.isArray(v[l]) && v[l].every((s) => typeof s === 'string'));
}

function listaDeTextos(v, re) {
  return Array.isArray(v) && v.every((s) => typeof s === 'string' && (!re || re.test(s)));
}

// Valida a estrutura de cada item. Itens inválidos são descartados e descritos em `erros`.
export function validarCatalogo(dados) {
  const erros = [];
  const itens = [];
  const lista = Array.isArray(dados?.componentes) ? dados.componentes : null;
  if (!lista) return { itens, erros: ['O catálogo precisa ter a lista "componentes".'] };

  const vistos = new Set();
  const contagem = {};
  for (const [i, c] of lista.entries()) {
    const ref = `componentes[${i}]${c?.id ? ` (${c.id})` : ''}`;
    const problemas = [];
    if (typeof c?.id !== 'string' || !ID_RE.test(c.id)) problemas.push('id inválido (use letras minúsculas, números e hífen)');
    else if (vistos.has(c.id)) problemas.push('id repetido');
    if (!CATEGORIAS.includes(c?.categoria)) problemas.push(`categoria deve ser uma de: ${CATEGORIAS.join(', ')}`);
    if (!listaDeTextos(c?.tags, ID_RE)) problemas.push('tags deve ser uma lista de palavras em minúsculas');
    for (const campo of ['nome', 'resumo', 'descricao']) {
      if (!textoTraduzido(c?.[campo])) problemas.push(`${campo} precisa de textos "pt" e "en"`);
    }
    if (!listaTraduzida(c?.observacoes)) problemas.push('observacoes precisa de listas "pt" e "en"');
    if (!listaDeTextos(c?.variaveis, /^[A-Za-z_][A-Za-z0-9_]*$/)) problemas.push('variaveis deve ser uma lista de nomes');
    if (!listaDeTextos(c?.controles, /^[A-Za-z/]+@[0-9.]+$/)) problemas.push('controles deve ser uma lista como "Text@0.0.51"');
    if (!listaDeTextos(c?.tokens) || !c.tokens.every((t) => TOKENS_VALIDOS.includes(t))) problemas.push('tokens aceita apenas COR e RAIO');

    if (problemas.length) {
      erros.push(`${ref}: ${problemas.join('; ')}`);
      continue;
    }
    vistos.add(c.id);
    contagem[c.categoria] = (contagem[c.categoria] ?? 0) + 1;
    itens.push({
      id: c.id,
      categoria: c.categoria,
      tags: [...c.tags],
      nome: { ...c.nome },
      resumo: { ...c.resumo },
      descricao: { ...c.descricao },
      observacoes: { pt: [...c.observacoes.pt], en: [...c.observacoes.en] },
      variaveis: [...c.variaveis],
      controles: [...c.controles],
      tokens: [...c.tokens],
      codigo: `${PREFIXOS[c.categoria]}-${String(contagem[c.categoria]).padStart(2, '0')}`
    });
  }
  return { itens, erros };
}

// O caminho do YAML é sempre derivado do id validado: nunca de texto livre.
export function caminhoYaml(id) {
  if (!ID_RE.test(id)) throw new Error('id inválido');
  return `components/${id}.yaml`;
}

export async function carregarCatalogo() {
  const resp = await fetch('components/catalog.json', { cache: 'no-cache' });
  if (!resp.ok) throw new Error(`catalog.json respondeu ${resp.status}`);
  const { itens, erros } = validarCatalogo(await resp.json());
  for (const e of erros) console.warn('[catálogo]', e);
  return itens;
}

const cacheYaml = new Map();

export function carregarYaml(id) {
  if (!cacheYaml.has(id)) {
    const promessa = fetch(caminhoYaml(id), { cache: 'no-cache' })
      .then(async (resp) => {
        if (!resp.ok) throw new Error(`${id}.yaml respondeu ${resp.status}`);
        const texto = await resp.text();
        if (texto.length > LIMITE_YAML) throw new Error(`${id}.yaml passa de 200 KB`);
        return texto.replace(/\r\n/g, '\n');
      })
      .catch((erro) => {
        cacheYaml.delete(id);
        throw erro;
      });
    cacheYaml.set(id, promessa);
  }
  return cacheYaml.get(id);
}
