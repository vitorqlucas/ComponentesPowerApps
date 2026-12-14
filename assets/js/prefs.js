// Preferências salvas no navegador. Guarda apenas idioma, tema, cor, raio e
// separadores das fórmulas: nenhum dado pessoal. Falhas de acesso (modo
// privado, bloqueio) são ignoradas.

const CHAVES = { idioma: 'pac-lang', tema: 'pac-tema', cor: 'pac-cor', raio: 'pac-raio', separadores: 'pac-fx' };

export function ler(nome) {
  try {
    return localStorage.getItem(CHAVES[nome]);
  } catch {
    return null;
  }
}

export function gravar(nome, valor) {
  try {
    localStorage.setItem(CHAVES[nome], String(valor));
  } catch {
    /* sem armazenamento: a preferência vale só nesta visita */
  }
}
