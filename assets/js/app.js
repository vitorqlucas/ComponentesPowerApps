// Inicialização do catálogo: estado, renderização, filtros, rotas, tema e idioma.
import { el, icone, anunciar } from './dom.js';
import { t, escolher, iniciarIdioma, definirIdioma, idiomaAtual, aoMudarIdioma } from './i18n.js';
import { carregarCatalogo, carregarYaml, CATEGORIAS } from './catalog.js';
import { filtrar, limparTermo } from './search.js';
import { lerRota, hashCatalogo, hashComponente, navegar } from './router.js';
import { prepararYaml, normalizarCor, normalizarRaio, varsPrevia } from './yaml-template.js';
import { normalizarSeparadores } from './fx-separadores.js';
import { copiarTexto, sinalizarCopia, selecionarConteudo } from './clipboard.js';
import { montarPrevia } from './previews.js';
import { criarControlesAparencia } from './aparencia.js';
import { iniciarDialogo, abrirDialogo, fecharDialogo, itemAberto, rerenderizarDialogo, sincronizarAparenciaDialogo } from './dialog.js';
import { iniciarConversor } from './conversor-view.js';
import { iniciarIcones, aplicarRotaIcones, focarBuscaIcones, esconderInspetorIcone } from './icons-view.js';
import { iniciarFormulario } from './form-builder-view.js';
import * as prefs from './prefs.js';

const $ = (id) => document.getElementById(id);

const estado = {
  itens: [],
  q: '',
  cat: '',
  tag: '',
  aparencia: {
    cor: normalizarCor(prefs.ler('cor')),
    raio: normalizarRaio(prefs.ler('raio')),
    separadores: normalizarSeparadores(prefs.ler('separadores'))
  },
  // true quando o dialog foi aberto por clique (a entrada está no histórico e
  // fechar volta com history.back); false quando veio por link direto.
  empilhado: false,
  focoRetorno: null
};

const ui = {
  grade: $('grade'),
  chips: $('chips-categorias'),
  tagAtiva: $('tag-ativa'),
  contagem: $('contagem'),
  busca: $('busca'),
  limparBusca: $('limpar-busca'),
  vazio: $('vazio'),
  status: $('status-catalogo'),
  aparencia: $('aparencia-global'),
  vistaCatalogo: $('vista-catalogo'),
  vistaConversor: $('vista-conversor'),
  vistaIcones: $('vista-icones'),
  vistaFormulario: $('vista-formulario'),
  tema: $('alternar-tema')
};

let controleGlobal = null;
let controladorFormulario = null;

/* ---------- Aparência (cor + raio) ---------- */

function aplicarVarsPrevia() {
  for (const [nome, valor] of Object.entries(varsPrevia(estado.aparencia))) document.documentElement.style.setProperty(nome, valor);
}

function mudarAparencia(nova) {
  estado.aparencia = { cor: normalizarCor(nova.cor), raio: normalizarRaio(nova.raio), separadores: normalizarSeparadores(nova.separadores) };
  prefs.gravar('cor', estado.aparencia.cor);
  prefs.gravar('raio', estado.aparencia.raio);
  prefs.gravar('separadores', estado.aparencia.separadores);
  aplicarVarsPrevia();
  controleGlobal?.sincronizar(estado.aparencia);
  sincronizarAparenciaDialogo(estado.aparencia);
  controladorFormulario?.sincronizarAparencia(estado.aparencia);
}

function montarControleGlobal() {
  controleGlobal = criarControlesAparencia({ prefixo: 'global', aparencia: estado.aparencia, aoMudar: mudarAparencia, comHex: false });
  ui.aparencia.replaceChildren(controleGlobal.no);
}

/* ---------- Cópia ---------- */

async function copiarComponente(item, botao, alvoSelecao = null, aviso = null) {
  const nome = escolher(item.nome);
  const rotulos = { rotuloOk: t('copiar.copiado'), rotuloErro: t('copiar.erro'), rotuloPadrao: t('copiar.yaml') };
  if (aviso) aviso.hidden = true;
  let yaml;
  try {
    yaml = await carregarYaml(item.id);
  } catch (erro) {
    console.error(erro);
    sinalizarCopia(botao, false, rotulos);
    anunciar(t('copiar.yamlFalhou'));
    return;
  }
  const ok = await copiarTexto(prepararYaml(yaml, estado.aparencia));
  sinalizarCopia(botao, ok, rotulos);
  if (ok) {
    anunciar(t('copiar.anuncio', { nome }));
    const card = botao.closest('.card');
    if (card) {
      card.dataset.copiado = '';
      setTimeout(() => delete card.dataset.copiado, 1800);
    }
    return;
  }
  if (alvoSelecao) {
    selecionarConteudo(alvoSelecao);
    if (aviso) {
      aviso.textContent = t('copiar.bloqueado');
      aviso.hidden = false;
    }
    anunciar(t('copiar.bloqueado'));
  } else anunciar(t('copiar.bloqueadoCard'));
}

/* ---------- Filtros ---------- */

const rotulosExtras = (item) => [t(`cat.${item.categoria}`)];

function definirFiltros(parcial, { focoBusca = false } = {}) {
  Object.assign(estado, parcial);
  estado.q = limparTermo(estado.q);
  navegar(hashCatalogo(estado), { substituir: true });
  renderizarCatalogo();
  if (focoBusca) ui.busca.focus();
}

function renderizarChips() {
  const base = { q: estado.q, tag: estado.tag };
  const chips = ['', ...CATEGORIAS].map((cat) => {
    const n = filtrar(estado.itens, { ...base, categoria: cat }, rotulosExtras).length;
    return el(
      'button',
      { type: 'button', class: 'chip', 'aria-pressed': String(estado.cat === cat), onclick: () => definirFiltros({ cat }) },
      el('span', {}, cat ? t(`cat.${cat}`) : t('filtro.todos')),
      el('span', { class: 'chip__n' }, String(n))
    );
  });
  ui.chips.replaceChildren(...chips);

  if (estado.tag) {
    ui.tagAtiva.hidden = false;
    ui.tagAtiva.replaceChildren(
      el(
        'button',
        { type: 'button', class: 'chip chip--tag', 'aria-label': t('filtro.removerTag', { tag: estado.tag }), onclick: () => definirFiltros({ tag: '' }) },
        el('span', {}, t('filtro.tag', { tag: estado.tag })),
        icone('fechar', { width: 14, height: 14 })
      )
    );
  } else {
    ui.tagAtiva.hidden = true;
    ui.tagAtiva.replaceChildren();
  }
}

function criarCard(item) {
  const nome = escolher(item.nome);
  const copiar = el(
    'button',
    { type: 'button', class: 'botao botao--copiar', 'data-icone': 'copiar', onclick: (e) => copiarComponente(item, e.currentTarget) },
    icone('copiar'),
    el('span', { class: 'botao__rotulo' }, t('copiar.yaml'))
  );
  return el(
    'article',
    { class: 'card', dataset: { id: item.id } },
    el('div', { class: 'prancha', role: 'img', 'aria-label': t('card.previa', { nome }) }, el('div', { class: 'pv-moldura' }, montarPrevia(item.id))),
    el(
      'div',
      { class: 'card__corpo' },
      el(
        'h3',
        { class: 'card__titulo' },
        el(
          'a',
          {
            href: hashComponente(item.id),
            class: 'card__link',
            onclick: () => {
              estado.empilhado = true;
              estado.focoRetorno = item.id;
            }
          },
          nome
        )
      ),
      el('p', { class: 'card__resumo' }, escolher(item.resumo)),
      el(
        'ul',
        { class: 'card__tags' },
        item.tags.map((tag) =>
          el(
            'li',
            {},
            el(
              'button',
              {
                type: 'button',
                class: 'tag',
                'aria-pressed': String(estado.tag === tag),
                'aria-label': t('filtro.porTag', { tag }),
                onclick: () => definirFiltros({ tag: estado.tag === tag ? '' : tag })
              },
              tag
            )
          )
        )
      )
    ),
    el(
      'div',
      { class: 'carimbo' },
      el('div', { class: 'carimbo__celula' }, el('span', { class: 'carimbo__rotulo' }, t('card.codigo')), el('span', { class: 'carimbo__valor carimbo__valor--codigo' }, item.codigo)),
      el('div', { class: 'carimbo__celula' }, el('span', { class: 'carimbo__rotulo' }, t('card.categoria')), el('span', { class: 'carimbo__valor' }, t(`cat.${item.categoria}`))),
      el('div', { class: 'carimbo__celula' }, el('span', { class: 'carimbo__rotulo' }, t('card.controles')), el('span', { class: 'carimbo__valor' }, String(item.controles.length))),
      el('div', { class: 'carimbo__celula carimbo__celula--acao' }, copiar)
    )
  );
}

function renderizarCatalogo() {
  if (ui.busca.value !== estado.q) ui.busca.value = estado.q;
  ui.limparBusca.hidden = !estado.q;
  renderizarChips();
  const visiveis = filtrar(estado.itens, { q: estado.q, categoria: estado.cat, tag: estado.tag }, rotulosExtras);
  ui.grade.replaceChildren(...visiveis.map(criarCard));
  const total = estado.itens.length;
  ui.contagem.textContent =
    visiveis.length === total ? (total === 1 ? t('contagem.um') : t('contagem.total', { n: total })) : t('contagem.filtrado', { n: visiveis.length, total });
  ui.vazio.hidden = visiveis.length > 0 || total === 0;
}

/* ---------- Rotas e vistas ---------- */

function mostrarVista(nome) {
  ui.vistaCatalogo.hidden = nome !== 'catalogo';
  ui.vistaConversor.hidden = nome !== 'conversor';
  ui.vistaIcones.hidden = nome !== 'icones';
  ui.vistaFormulario.hidden = nome !== 'formulario';
  if (nome !== 'icones') esconderInspetorIcone();
  for (const link of document.querySelectorAll('[data-vista]')) {
    if (link.dataset.vista === nome) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

function aplicarRota() {
  const rota = lerRota();
  if (rota.vista === 'conversor') {
    fecharDialogo();
    mostrarVista('conversor');
    return;
  }
  if (rota.vista === 'icones') {
    fecharDialogo();
    mostrarVista('icones');
    aplicarRotaIcones(rota);
    return;
  }
  if (rota.vista === 'formulario') {
    fecharDialogo();
    mostrarVista('formulario');
    return;
  }
  mostrarVista('catalogo');
  if (rota.vista === 'componente') {
    const item = estado.itens.find((i) => i.id === rota.id);
    // Link direto: a grade ainda não foi desenhada atrás do dialog.
    if (!ui.grade.childElementCount && estado.itens.length) renderizarCatalogo();
    if (item) {
      if (!estado.focoRetorno) estado.focoRetorno = item.id;
      abrirDialogo(item);
    } else {
      // id desconhecido ou inválido: volta ao catálogo sem abrir nada.
      navegar(hashCatalogo(estado), { substituir: true });
      fecharDialogo();
    }
    return;
  }
  estado.q = rota.q;
  estado.cat = CATEGORIAS.includes(rota.cat) ? rota.cat : '';
  estado.tag = estado.itens.some((i) => i.tags.includes(rota.tag)) ? rota.tag : '';
  fecharDialogo();
  renderizarCatalogo();
  focarPendente();
}

let focoPendente = null;

// Devolve o foco ao card de origem (depois que a grade for renderizada).
function focarPendente() {
  if (!focoPendente) return;
  const alvo = focoPendente;
  focoPendente = null;
  requestAnimationFrame(() => ui.grade.querySelector(`.card[data-id="${CSS.escape(alvo)}"] .card__link`)?.focus());
}

function aoFecharDialogo(id) {
  focoPendente = estado.focoRetorno ?? id ?? null;
  estado.focoRetorno = null;
  const empilhado = estado.empilhado;
  estado.empilhado = false;
  if (lerRota().vista === 'componente') {
    if (empilhado) {
      history.back(); // dispara hashchange → aplicarRota → focarPendente
      return;
    }
    navegar(hashCatalogo(estado), { substituir: true });
    aplicarRota(); // replaceState não dispara hashchange
    return;
  }
  focarPendente();
}

/* ---------- Tema e idioma ---------- */

function atualizarBotaoTema() {
  const escuro = document.documentElement.dataset.theme === 'dark';
  ui.tema.replaceChildren(icone(escuro ? 'sol' : 'lua'));
  const rotulo = t(escuro ? 'tema.paraClaro' : 'tema.paraEscuro');
  ui.tema.setAttribute('aria-label', rotulo);
  ui.tema.title = rotulo;
}

function iniciarTema() {
  atualizarBotaoTema();
  ui.tema.addEventListener('click', () => {
    const novo = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = novo;
    prefs.gravar('tema', novo);
    atualizarBotaoTema();
  });
}

function atualizarBotoesIdioma() {
  for (const b of document.querySelectorAll('[data-idioma]')) b.setAttribute('aria-pressed', String(b.dataset.idioma === idiomaAtual()));
}

function iniciarSeletorIdioma() {
  for (const b of document.querySelectorAll('[data-idioma]')) b.addEventListener('click', () => definirIdioma(b.dataset.idioma));
  atualizarBotoesIdioma();
  aoMudarIdioma(() => {
    atualizarBotoesIdioma();
    atualizarBotaoTema();
    montarControleGlobal();
    if (estado.itens.length) renderizarCatalogo();
    rerenderizarDialogo();
  });
}

/* ---------- Busca e atalhos ---------- */

function iniciarBusca() {
  let espera;
  ui.busca.maxLength = 100;
  ui.busca.addEventListener('input', () => {
    clearTimeout(espera);
    espera = setTimeout(() => definirFiltros({ q: ui.busca.value }), 120);
  });
  ui.limparBusca.addEventListener('click', () => definirFiltros({ q: '' }, { focoBusca: true }));
  $('limpar-filtros').addEventListener('click', () => definirFiltros({ q: '', cat: '', tag: '' }, { focoBusca: true }));

  document.addEventListener('keydown', (e) => {
    const alvo = e.target;
    const digitando = alvo instanceof HTMLElement && (alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName));
    const atalho = (e.key === '/' && !digitando) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k');
    if (!atalho || itemAberto()) return;
    if (!ui.vistaCatalogo.hidden) {
      e.preventDefault();
      ui.busca.focus();
      ui.busca.select();
    } else if (!ui.vistaIcones.hidden) {
      e.preventDefault();
      focarBuscaIcones();
    }
  });
}

/* ---------- Início ---------- */

async function iniciar() {
  iniciarIdioma();
  aplicarVarsPrevia();
  iniciarTema();
  iniciarSeletorIdioma();
  montarControleGlobal();
  iniciarBusca();
  iniciarDialogo({
    obterAparencia: () => estado.aparencia,
    mudarAparencia,
    copiarComponente,
    aoFechar: aoFecharDialogo
  });
  iniciarConversor();
  iniciarIcones();
  controladorFormulario = iniciarFormulario({
    obterAparencia: () => estado.aparencia,
    mudarAparencia
  });
  window.addEventListener('hashchange', aplicarRota);

  try {
    estado.itens = await carregarCatalogo();
    ui.status.hidden = true;
    // Pré-carrega os YAMLs para a cópia ser imediata (o clique precisa ser recente).
    for (const item of estado.itens) carregarYaml(item.id).catch((erro) => console.error(erro));
  } catch (erro) {
    console.error(erro);
    ui.status.dataset.i18n = 'erro.catalogo';
    ui.status.textContent = t('erro.catalogo');
    ui.status.classList.add('status--erro');
    ui.status.setAttribute('role', 'alert');
  }
  aplicarRota();
}

iniciar();
