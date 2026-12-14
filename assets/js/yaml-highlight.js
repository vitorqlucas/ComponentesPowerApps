// Realce de sintaxe do YAML de colagem do Power Apps (com fórmulas Power Fx).
// Gera nós DOM (span + texto): nenhum HTML é interpretado.

const LINHA_CHAVE = /^(\s*)(- )?([A-Za-z_][\w.]*)(:)(\s?)(.*)$/;
const TOKENS_FX = /"(?:[^"]|"")*"|'[^']*'|\b\d+(?:\.\d+)?\b|[A-Za-z_][\w]*(?=\()/g;

function span(classe, texto) {
  const s = document.createElement('span');
  s.className = classe;
  s.textContent = texto;
  return s;
}

function fx(destino, texto) {
  let ultimo = 0;
  for (const m of texto.matchAll(TOKENS_FX)) {
    if (m.index > ultimo) destino.append(texto.slice(ultimo, m.index));
    const t = m[0];
    const classe = t.startsWith('"') ? 'tk-str' : t.startsWith("'") ? 'tk-enum' : /^\d/.test(t) ? 'tk-num' : 'tk-fn';
    destino.append(span(classe, t));
    ultimo = m.index + t.length;
  }
  if (ultimo < texto.length) destino.append(texto.slice(ultimo));
}

function valor(destino, chave, texto) {
  if (!texto) return;
  if (chave === 'Control' || chave === 'Variant') return destino.append(span('tk-ctrl', texto));
  if (texto === '|-' || texto === '|') return destino.append(span('tk-pont', texto));
  if (texto.startsWith('=')) {
    destino.append(span('tk-pont', '='));
    return fx(destino, texto.slice(1));
  }
  destino.append(texto);
}

export function realcarYaml(codigo) {
  const frag = document.createDocumentFragment();
  const linhas = String(codigo).split('\n');
  linhas.forEach((linha, i) => {
    const m = linha.match(LINHA_CHAVE);
    if (/^\s*#/.test(linha)) frag.append(span('tk-com', linha));
    else if (m) {
      const [, recuo, traco, chave, doisPontos, espaco, resto] = m;
      frag.append(recuo);
      if (traco) frag.append(span('tk-pont', traco));
      frag.append(span(traco ? 'tk-nome' : 'tk-chave', chave), span('tk-pont', doisPontos), espaco);
      valor(frag, chave, resto);
    } else {
      // Continuação de bloco |- : fórmula Power Fx.
      const recuo = linha.match(/^\s*/)[0];
      frag.append(recuo);
      const corpo = linha.slice(recuo.length);
      if (corpo.startsWith('=')) {
        frag.append(span('tk-pont', '='));
        fx(frag, corpo.slice(1));
      } else fx(frag, corpo);
    }
    if (i < linhas.length - 1) frag.append('\n');
  });
  return frag;
}
