// Dialog de detalhes do componente (rota #/c/<id>).
import { el, icone, anunciar } from './dom.js';
import { t, escolher } from './i18n.js';
import { carregarYaml } from './catalog.js';
import { prepararYaml } from './yaml-template.js';
import { realcarYaml } from './yaml-highlight.js';
import { copiarTexto, sinalizarCopia } from './clipboard.js';
import { montarPrevia } from './previews.js';
import { criarControlesAparencia } from './aparencia.js';
import { hashComponente } from './router.js';

let dlg;
let ctx;
let item = null;
let yamlAtual = null;
let refs = {};

// contexto: { obterAparencia(), mudarAparencia(nova), copiarComponente(item, botao, alvoSelecao, aviso), aoFechar(id) }
export function iniciarDialogo(contexto) {
  ctx = contexto;
  dlg = document.getElementById('dlg-componente');
  dlg.addEventListener('close', () => {
    const id = item?.id;
    item = null;
    yamlAtual = null;
    refs = {};
    dlg.replaceChildren();
    ctx.aoFechar(id);
  });
  // Clique fora do painel (no backdrop) fecha.
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
}

export function abrirDialogo(novo) {
  item = novo;
  renderizar();
  if (!dlg.open) dlg.showModal();
}

export function fecharDialogo() {
  if (dlg?.open) dlg.close();
}

export function itemAberto() {
  return dlg?.open ? item : null;
}

export function rerenderizarDialogo() {
  if (dlg?.open && item) renderizar();
}

export function sincronizarAparenciaDialogo(aparencia) {
  if (!dlg?.open || !refs.aparencia) return;
  refs.aparencia.sincronizar(aparencia);
  mostrarCodigo();
}

function mostrarCodigo() {
  if (!refs.codigo || yamlAtual === null) return;
  const texto = prepararYaml(yamlAtual, ctx.obterAparencia());
  refs.codigo.replaceChildren(realcarYaml(texto));
  refs.linhas.textContent = t('dlg.linhas', { n: texto.split('\n').length });
  refs.copiar.disabled = false;
}

function secao(titulo, ...conteudo) {
  return el('section', { class: 'painel__secao' }, el('h3', { class: 'painel__subtitulo' }, titulo), ...conteudo);
}

function renderizar() {
  const atual = item;
  const nome = escolher(atual.nome);
  const aparencia = ctx.obterAparencia();

  const botaoFechar = el('button', { type: 'button', class: 'botao-icone', autofocus: true, 'aria-label': t('dlg.fechar'), title: t('dlg.fechar'), onclick: () => dlg.close() }, icone('fechar'));
  const botaoLink = el(
    'button',
    {
      type: 'button',
      class: 'botao botao--secundario',
      'data-icone': 'link',
      onclick: async (e) => {
        const b = e.currentTarget;
        const url = `${location.origin}${location.pathname}${hashComponente(atual.id)}`;
        const ok = await copiarTexto(url);
        sinalizarCopia(b, ok, { rotuloOk: t('dlg.linkCopiado'), rotuloErro: t('copiar.erro'), rotuloPadrao: t('dlg.copiarLink') });
        if (ok) anunciar(t('dlg.linkCopiado'));
      }
    },
    icone('link'),
    el('span', { class: 'botao__rotulo' }, t('dlg.copiarLink'))
  );

  const codigo = el('code', { class: 'codigo__conteudo' });
  const pre = el('pre', { class: 'codigo__pre', tabindex: 0, 'aria-label': t('dlg.codigoRotulo', { nome }) }, codigo);
  const linhas = el('span', { class: 'codigo__meta' });
  const aviso = el('p', { class: 'codigo__aviso', role: 'alert', hidden: true });
  const copiar = el(
    'button',
    {
      type: 'button',
      class: 'botao botao--primario',
      'data-icone': 'copiar',
      disabled: true,
      onclick: (e) => ctx.copiarComponente(atual, e.currentTarget, codigo, aviso)
    },
    icone('copiar'),
    el('span', { class: 'botao__rotulo' }, t('copiar.yaml'))
  );

  const controles = criarControlesAparencia({ prefixo: 'dlg', aparencia, aoMudar: ctx.mudarAparencia });
  refs = { codigo, linhas, copiar, aparencia: controles };

  const observacoes = escolher(atual.observacoes) ?? [];

  const painel = el(
    'div',
    { class: 'painel' },
    el(
      'header',
      { class: 'painel__topo' },
      el(
        'div',
        { class: 'painel__titulos' },
        el('p', { class: 'painel__meta' }, el('span', { class: 'selo' }, atual.codigo), el('span', {}, t(`cat.${atual.categoria}`))),
        el('h2', { class: 'painel__titulo', id: 'dlg-titulo' }, nome)
      ),
      el('div', { class: 'painel__acoes' }, botaoLink, botaoFechar)
    ),
    el(
      'div',
      { class: 'painel__corpo' },
      el(
        'div',
        { class: 'painel__visual' },
        el('div', { class: 'prancha prancha--grande', role: 'img', 'aria-label': t('card.previa', { nome }) }, el('div', { class: 'pv-moldura' }, montarPrevia(atual.id))),
        el('div', { class: 'painel__aparencia' }, el('h3', { class: 'painel__subtitulo' }, t('aparencia.titulo')), controles.no)
      ),
      el(
        'div',
        { class: 'painel__info' },
        el('p', { class: 'painel__descricao' }, escolher(atual.descricao)),
        observacoes.length > 0 && secao(t('dlg.antes'), el('ul', { class: 'lista-notas' }, observacoes.map((o) => el('li', {}, o)))),
        el(
          'div',
          { class: 'painel__colunas' },
          secao(
            t('dlg.variaveis'),
            atual.variaveis.length
              ? el('ul', { class: 'lista-codigo' }, atual.variaveis.map((v) => el('li', {}, el('code', {}, v))))
              : el('p', { class: 'texto-suave' }, t('dlg.semVariaveis'))
          ),
          secao(t('dlg.controles'), el('ul', { class: 'lista-codigo' }, atual.controles.map((c) => el('li', {}, el('code', {}, c)))))
        ),
        el(
          'div',
          { class: 'codigo' },
          el('div', { class: 'codigo__barra' }, el('span', { class: 'codigo__arquivo' }, `${atual.id}.yaml`), linhas, copiar),
          pre,
          aviso,
          el('p', { class: 'codigo__dica' }, t('dlg.dica'))
        )
      )
    )
  );

  dlg.setAttribute('aria-labelledby', 'dlg-titulo');
  dlg.replaceChildren(painel);

  carregarYaml(atual.id)
    .then((yaml) => {
      if (item?.id !== atual.id) return;
      yamlAtual = yaml;
      mostrarCodigo();
    })
    .catch((erro) => {
      console.error(erro);
      if (item?.id !== atual.id) return;
      aviso.textContent = t('copiar.yamlFalhou');
      aviso.hidden = false;
    });
}
