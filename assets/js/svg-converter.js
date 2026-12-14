// Conversão de SVG para Power Fx. Módulo puro (sem DOM): também roda no Node.
//
// Limpeza aplicada antes de qualquer saída ou prévia:
//   - mantém só o trecho entre <svg ...> e </svg>;
//   - remove declaração XML, DOCTYPE e comentários;
//   - remove <script>, <foreignObject>, <iframe>, <embed>, <object> e atributos on*;
//   - remove href/xlink:href com javascript: ou data:text/html;
//   - compacta espaços e troca aspas duplas por simples nos atributos;
//   - garante o xmlns, que o Power Apps exige.

export const LIMITE_SVG = 200 * 1024;
export const VAR_COR = 'varCorSVG';

const TAGS_PERIGOSAS = ['script', 'foreignObject', 'iframe', 'embed', 'object', 'handler'];

export function limparSvg(entrada) {
  const avisos = [];
  let s = String(entrada ?? '');
  if (s.length > LIMITE_SVG) return { erro: 'grande', avisos };

  s = s.replace(/<\?xml[\s\S]*?\?>/gi, '').replace(/<!DOCTYPE[\s\S]*?>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  const inicio = s.search(/<svg[\s>/]/i);
  const fim = s.toLowerCase().lastIndexOf('</svg>');
  if (inicio < 0 || fim < inicio) return { erro: 'semSvg', avisos };
  s = s.slice(inicio, fim + 6);

  const antes = s;
  // Repete até estabilizar, para não deixar sobras de construções aninhadas.
  for (let rodada = 0; rodada < 5; rodada++) {
    const atual = s;
    s = removerPerigos(s);
    if (s === atual) break;
  }
  if (s !== antes) avisos.push('removido');

  s = s.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
  // Aspas duplas → simples (o resultado vai dentro de uma string "..." do Power Fx).
  s = s.replace(/="([^"]*)"/g, (_, v) => `='${v.replace(/'/g, '&apos;')}'`);
  // Aspas duplas que sobraram (texto, style) viram entidade.
  s = s.replace(/"/g, '&quot;');
  if (!/^<svg\b[^>]*\sxmlns\s*=/i.test(s)) s = s.replace(/^<svg\b/i, "<svg xmlns='http://www.w3.org/2000/svg'");

  return { svg: s, avisos };
}

const ESQUEMA_PERIGOSO = '(?:javascript|vbscript|data:text\\/html)';
// Separador de atributo: espaço, barra (<rect/onclick=...>) ou aspas coladas.
const RE_EVENTO = /([\s/"'])on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s/>]+)/gi;
const RE_VALOR_PERIGOSO = new RegExp(`([\\s/"'])[\\w:.-]+\\s*=\\s*(?:"[^"]*${ESQUEMA_PERIGOSO}:?[^"]*"|'[^']*${ESQUEMA_PERIGOSO}:?[^']*'|${ESQUEMA_PERIGOSO}:[^\\s>]*)`, 'gi');
// <set>/<animate> que alteram eventos ou links (injeção via SMIL).
const RE_ANIMACAO_PERIGOSA = /<(?:set|animate\w*)\b[^>]*attributeName\s*=\s*["']?\s*(?:on[a-z]+|(?:xlink:)?href)\b[^>]*>(?:[\s\S]*?<\/(?:set|animate\w*)\s*>)?/gi;

function removerPerigos(entrada) {
  let s = entrada;
  for (const tag of TAGS_PERIGOSAS) {
    s = s.replace(new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}\\s*>`, 'gi'), '');
    s = s.replace(new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi'), '');
  }
  return s.replace(RE_ANIMACAO_PERIGOSA, '').replace(RE_EVENTO, '$1').replace(RE_VALOR_PERIGOSO, '$1');
}

// Cor hexadecimal mais usada em fill, stroke, stop-color ou style.
export function corPrincipal(svg) {
  const contagem = new Map();
  const re = /(?:fill|stroke|stop-color)\s*[:=]\s*'?(#[0-9a-f]{6}|#[0-9a-f]{3})\b/gi;
  for (const m of String(svg).matchAll(re)) {
    const cor = expandirHex(m[1]);
    contagem.set(cor, (contagem.get(cor) ?? 0) + 1);
  }
  let melhor = null;
  for (const [cor, n] of contagem) if (!melhor || n > contagem.get(melhor)) melhor = cor;
  return melhor;
}

function expandirHex(hex) {
  const h = hex.slice(1);
  return ('#' + (h.length === 3 ? h.split('').map((c) => c + c).join('') : h)).toUpperCase();
}

// Texto literal do Power Fx: aspas duplas são escapadas dobrando.
function literalFx(texto) {
  return `"${String(texto).replace(/"/g, '""')}"`;
}

// Monta a expressão Fx do SVG, opcionalmente trocando a cor principal por varCorSVG.
function expressaoSvg(svg, cor) {
  if (!cor) return literalFx(svg);
  const h = cor.slice(1);
  const curta = h[0] === h[1] && h[2] === h[3] && h[4] === h[5] ? h[0] + h[2] + h[4] : null;
  const re = new RegExp(`#(?:${h}${curta ? `|${curta}` : ''})(?![0-9a-f])`, 'gi');
  return svg.split(re).map(literalFx).join(` & ${VAR_COR} & `);
}

function dimensoes(svg) {
  const vb = svg.match(/viewBox\s*=\s*'\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  const w = vb ? Number(vb[1]) : 1;
  const h = vb ? Number(vb[2]) : 1;
  const largura = 120;
  const altura = w > 0 && h > 0 ? Math.max(1, Math.round((largura * h) / w)) : 120;
  return { largura, altura };
}

// modo: 'formula' (propriedade Image), 'yaml' (controle Imagem para o Tree view)
// ou 'html' (propriedade HtmlText de um Texto HTML).
export function converterSvg(entrada, { modo = 'formula', corVariavel = false } = {}) {
  const limpo = limparSvg(entrada);
  if (limpo.erro) return { erro: limpo.erro, avisos: limpo.avisos };
  const avisos = [...limpo.avisos];
  let cor = null;
  if (corVariavel) {
    cor = corPrincipal(limpo.svg);
    if (!cor) avisos.push('semCor');
  }
  const svgFx = expressaoSvg(limpo.svg, cor);
  const formula = `"data:image/svg+xml;utf8," & EncodeUrl(${svgFx})`;

  let saida;
  if (modo === 'html') {
    saida = `"<img alt='' style='width:100%;height:auto' src='data:image/svg+xml;utf8," & EncodeUrl(${svgFx}) & "' />"`;
  } else if (modo === 'yaml') {
    const { largura, altura } = dimensoes(limpo.svg);
    saida = [
      '- img_SVG:',
      '    Control: Image@2.2.3',
      '    Properties:',
      `      Height: =${altura}`,
      '      Image: |-',
      `        =${formula}`,
      `      Width: =${largura}`,
      '      X: =40',
      '      Y: =40'
    ].join('\n');
  } else {
    saida = formula;
  }
  return { saida, svg: limpo.svg, cor, avisos };
}

// SVG de exemplo: capacete de obra estilizado, desenhado para este projeto.
export const SVG_EXEMPLO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <!-- Capacete de obra -->
  <path fill="#E4610F" d="M10 42a22 22 0 0 1 44 0z"/>
  <path fill="#B04708" d="M28 18h8v24h-8z"/>
  <rect x="6" y="42" width="52" height="7" rx="3.5" fill="#22252A"/>
</svg>`;
