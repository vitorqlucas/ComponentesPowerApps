// Tela do conversor de SVG (rota #/conversor). A lógica de conversão fica
// em svg-converter.js; aqui só há a ligação com os elementos do index.html.
import { el, anunciar } from './dom.js';
import { t, aoMudarIdioma } from './i18n.js';
import { converterSvg, LIMITE_SVG, SVG_EXEMPLO } from './svg-converter.js';
import { realcarYaml } from './yaml-highlight.js';
import { copiarTexto, sinalizarCopia, selecionarConteudo } from './clipboard.js';

const $ = (id) => document.getElementById(id);

export function iniciarConversor() {
  const entrada = $('conv-entrada');
  const zona = $('conv-zona');
  const arquivo = $('conv-arquivo');
  const corVar = $('conv-cor-var');
  const img = $('conv-previa-img');
  const previaVazia = $('conv-previa-vazia');
  const saida = $('conv-saida');
  const ajuda = $('conv-ajuda');
  const estat = $('conv-estat');
  const mensagens = $('conv-mensagens');
  const copiar = $('conv-copiar');
  let resultado = '';
  let erroArquivo = null;
  let espera;

  entrada.maxLength = LIMITE_SVG;

  const modo = () => document.querySelector('input[name="conv-modo"]:checked')?.value ?? 'formula';

  function mensagem(texto, tipo) {
    mensagens.append(el('li', { class: `mensagem mensagem--${tipo}` }, texto));
  }

  function limparSaida(textoVazio) {
    resultado = '';
    saida.replaceChildren(textoVazio);
    saida.classList.add('is-vazio');
    copiar.disabled = true;
    img.hidden = true;
    img.removeAttribute('src');
    previaVazia.hidden = false;
    estat.textContent = '';
  }

  function atualizar() {
    ajuda.textContent = t(`conv.ajuda.${modo()}`);
    mensagens.replaceChildren();
    if (erroArquivo) mensagem(t(erroArquivo), 'erro');
    const texto = entrada.value;
    if (!texto.trim()) return limparSaida(t('conv.resultadoVazio'));

    const r = converterSvg(texto, { modo: modo(), corVariavel: corVar.checked });
    if (r.erro) {
      mensagem(t(`conv.erro.${r.erro}`), 'erro');
      return limparSaida(t('conv.resultadoVazio'));
    }
    for (const a of r.avisos) mensagem(t(`conv.aviso.${a}`), 'aviso');
    if (r.cor) mensagem(t('conv.corTrocada', { cor: r.cor }), 'info');

    resultado = r.saida;
    saida.classList.remove('is-vazio');
    saida.replaceChildren(realcarYaml(r.saida));
    copiar.disabled = false;
    // Prévia segura: o SVG só é exibido como imagem (scripts não executam em <img>).
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(r.svg)}`;
    img.alt = t('conv.previaAlt');
    img.hidden = false;
    previaVazia.hidden = true;
    estat.textContent = t('conv.estat', { e: texto.length, s: r.saida.length });
  }

  async function lerArquivo(f) {
    if (!f) return;
    erroArquivo = null;
    if (!/\.svg$/i.test(f.name) && f.type !== 'image/svg+xml') erroArquivo = 'conv.erro.tipo';
    else if (f.size > LIMITE_SVG) erroArquivo = 'conv.erro.grande';
    else {
      try {
        entrada.value = await f.text();
      } catch {
        erroArquivo = 'conv.erro.leitura';
      }
    }
    atualizar();
  }

  entrada.addEventListener('input', () => {
    erroArquivo = null;
    clearTimeout(espera);
    espera = setTimeout(atualizar, 150);
  });
  arquivo.addEventListener('change', () => {
    lerArquivo(arquivo.files?.[0]);
    arquivo.value = '';
  });
  for (const r of document.querySelectorAll('input[name="conv-modo"]')) r.addEventListener('change', atualizar);
  corVar.addEventListener('change', atualizar);
  $('conv-exemplo').addEventListener('click', () => {
    erroArquivo = null;
    entrada.value = SVG_EXEMPLO;
    atualizar();
  });
  $('conv-limpar').addEventListener('click', () => {
    erroArquivo = null;
    entrada.value = '';
    atualizar();
    entrada.focus();
  });

  zona.addEventListener('dragover', (e) => {
    if (![...(e.dataTransfer?.types ?? [])].includes('Files')) return;
    e.preventDefault();
    zona.classList.add('is-arrastando');
  });
  zona.addEventListener('dragleave', () => zona.classList.remove('is-arrastando'));
  zona.addEventListener('drop', (e) => {
    zona.classList.remove('is-arrastando');
    const f = e.dataTransfer?.files?.[0];
    if (!f) return;
    e.preventDefault();
    lerArquivo(f);
  });

  copiar.addEventListener('click', async () => {
    if (!resultado) return;
    const ok = await copiarTexto(resultado);
    sinalizarCopia(copiar, ok, { rotuloOk: t('copiar.copiado'), rotuloErro: t('copiar.erro'), rotuloPadrao: t('conv.copiar') });
    if (ok) anunciar(t('copiar.copiado'));
    else {
      selecionarConteudo(saida);
      anunciar(t('copiar.bloqueado'));
    }
  });

  aoMudarIdioma(atualizar);
  atualizar();
}
