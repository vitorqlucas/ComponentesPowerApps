// Busca e filtros do catálogo. Módulo puro (sem DOM).

export const LIMITE_BUSCA = 100;

// Remove acentos, caixa e espaços extras: "Navegação" → "navegacao".
export function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function limparTermo(q) {
  return String(q ?? '').slice(0, LIMITE_BUSCA);
}

// Texto pesquisável de um componente nos dois idiomas, mais rótulos extras
// (ex.: nome traduzido da categoria) informados por quem chama.
export function indiceDe(item, extras = []) {
  const partes = [
    item.id,
    item.codigo,
    item.categoria,
    item.nome?.pt, item.nome?.en,
    item.resumo?.pt, item.resumo?.en,
    ...(item.tags ?? []),
    ...(item.variaveis ?? []),
    ...(item.controles ?? []),
    ...extras
  ];
  return normalizar(partes.filter(Boolean).join(' '));
}

// Retorna os itens que atendem a todos os filtros. Cada palavra da busca
// precisa aparecer no índice (busca "E").
export function filtrar(itens, { q = '', categoria = '', tag = '' } = {}, extrasDe = () => []) {
  const termos = normalizar(limparTermo(q)).split(' ').filter(Boolean);
  return itens.filter((item) => {
    if (categoria && item.categoria !== categoria) return false;
    if (tag && !(item.tags ?? []).includes(tag)) return false;
    if (!termos.length) return true;
    const indice = indiceDe(item, extrasDe(item));
    return termos.every((t) => indice.includes(t));
  });
}
