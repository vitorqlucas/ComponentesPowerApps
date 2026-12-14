// Separadores das fórmulas Power Fx por idioma. Módulo puro (sem DOM).
//
// O Power Apps guarda as fórmulas num formato neutro de idioma (o mesmo do
// inglês): decimal ".", lista "," e encadeamento ";". Em idiomas com vírgula
// decimal (português, por exemplo) o Studio exibe decimal ",", lista ";" e
// encadeamento ";;". Fonte: learn.microsoft.com/power-platform/power-fx/global
//
//   'en' → mantém o YAML como está (padrão do catálogo)
//   'pt' → converte para ; e ;; e o decimal para vírgula
//
// Textos entre aspas, identificadores entre apóstrofos ('TextCanvas.Align')
// e comentários nunca são alterados.

export const SEPARADORES = ['en', 'pt'];
export const SEPARADORES_PADRAO = 'en';

export function normalizarSeparadores(valor) {
  return SEPARADORES.includes(valor) ? valor : SEPARADORES_PADRAO;
}

// Fim de um literal delimitado por `aspa`, em que a aspa dobrada é escape.
function fimDoLiteral(s, inicio, aspa) {
  let j = inicio + 1;
  while (j < s.length) {
    if (s[j] === aspa) {
      if (s[j + 1] === aspa) {
        j += 2;
        continue;
      }
      return j + 1;
    }
    j++;
  }
  return s.length;
}

// Converte uma fórmula do formato neutro (en) para vírgula decimal (pt).
export function fxParaVirgulaDecimal(formula) {
  const s = String(formula ?? '');
  let saida = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '"' || c === "'") {
      const fim = fimDoLiteral(s, i, c);
      saida += s.slice(i, fim);
      i = fim;
    } else if (c === '/' && s[i + 1] === '/') {
      const quebra = s.indexOf('\n', i);
      const fim = quebra < 0 ? s.length : quebra;
      saida += s.slice(i, fim);
      i = fim;
    } else if (c === '/' && s[i + 1] === '*') {
      const fechamento = s.indexOf('*/', i + 2);
      const fim = fechamento < 0 ? s.length : fechamento + 2;
      saida += s.slice(i, fim);
      i = fim;
    } else if (/\d/.test(c) && !/[\w.]/.test(s[i - 1] ?? '')) {
      // Literal numérico (não faz parte de um identificador como Text1).
      const numero = s.slice(i).match(/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/)[0];
      saida += numero.replace('.', ',');
      i += numero.length;
    } else if (c === ',') {
      saida += ';';
      i++;
    } else if (c === ';') {
      saida += ';;';
      i++;
    } else {
      saida += c;
      i++;
    }
  }
  return saida;
}

const LINHA_BLOCO = /^(\s*)(?:- )?[A-Za-z_][\w.]*:\s*[|>][-+]?\s*$/;
const LINHA_FORMULA = /^(\s*(?:- )?[A-Za-z_][\w.]*:\s*=)(.*)$/;

// Aplica a conversão só nas fórmulas do YAML de colagem: valores "=..." de uma
// linha e o conteúdo dos blocos |- . Control:, Variant: e nomes ficam intactos.
export function converterSeparadoresYaml(yaml, separadores) {
  const texto = String(yaml ?? '');
  if (normalizarSeparadores(separadores) === 'en') return texto;
  const linhas = texto.split('\n');
  const saida = [];
  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i];
    const bloco = linha.match(LINHA_BLOCO);
    if (bloco) {
      saida.push(linha);
      const recuo = bloco[1].length;
      const corpo = [];
      while (i + 1 < linhas.length && (linhas[i + 1].trim() === '' || linhas[i + 1].match(/^\s*/)[0].length > recuo)) {
        corpo.push(linhas[++i]);
      }
      if (corpo.length) saida.push(...fxParaVirgulaDecimal(corpo.join('\n')).split('\n'));
      continue;
    }
    const formula = linha.match(LINHA_FORMULA);
    saida.push(formula ? formula[1] + fxParaVirgulaDecimal(formula[2]) : linha);
  }
  return saida.join('\n');
}
