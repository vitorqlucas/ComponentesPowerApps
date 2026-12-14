// Cópia para a área de transferência com fallback e feedback visual.
import { icone } from './dom.js';

// Tenta a API moderna (exige contexto seguro: https ou localhost) e, se falhar,
// usa um textarea temporário com execCommand('copy'). Retorna true se copiou.
export async function copiarTexto(texto) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      /* segue para o fallback */
    }
  }
  const area = document.createElement('textarea');
  area.value = texto;
  area.setAttribute('readonly', '');
  area.setAttribute('aria-hidden', 'true');
  area.className = 'copia-oculta';
  document.body.append(area);
  area.select();
  area.setSelectionRange(0, texto.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

// Seleciona o conteúdo de um elemento (usado quando o navegador bloqueia a cópia).
export function selecionarConteudo(no) {
  const faixa = document.createRange();
  faixa.selectNodeContents(no);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(faixa);
}

const timers = new WeakMap();

// Troca ícone e rótulo do botão por 1,8 s. O botão precisa ter um
// .botao__rotulo e, opcionalmente, um ícone inicial (nome em data-icone).
export function sinalizarCopia(botao, ok, { rotuloOk, rotuloErro, rotuloPadrao }) {
  const rotulo = botao.querySelector('.botao__rotulo');
  const iconeAtual = botao.querySelector('.icone');
  const iconePadrao = botao.dataset.icone || 'copiar';
  botao.dataset.estado = ok ? 'copiado' : 'erro';
  if (rotulo) rotulo.textContent = ok ? rotuloOk : rotuloErro;
  if (iconeAtual) iconeAtual.replaceWith(icone(ok ? 'ok' : 'aviso'));
  clearTimeout(timers.get(botao));
  timers.set(botao, setTimeout(() => {
    delete botao.dataset.estado;
    if (rotulo) rotulo.textContent = rotuloPadrao;
    const i = botao.querySelector('.icone');
    if (i) i.replaceWith(icone(iconePadrao));
  }, 1800));
}
