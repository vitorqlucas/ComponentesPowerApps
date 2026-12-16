// Página de Ícones Untitled UI (rota #/icones): carregamento sob demanda,
// filtros pelas 19 seções do Figma, personalização de Stroke width / Size / Cor
// e inspetor inferior estilo Lucide com cópia em SVG e fórmula Power Apps.
import { el, svg, anunciar } from './dom.js';
import { t, aoMudarIdioma } from './i18n.js';
import { limparTermo } from './search.js';
import { hashIcones, navegar } from './router.js';
import { copiarTexto, sinalizarCopia } from './clipboard.js';
import {
  SIZE_PADRAO,
  STROKE_PADRAO,
  COR_PADRAO,
  chaveIcone,
  normalizarTamanho,
  normalizarTraco,
  normalizarCorIcone,
  validarDadosIcones,
  filtrarIcones,
  montarSvgIcone,
  montarPowerAppsIcone
} from './icons-svg.js';

const $ = (id) => document.getElementById(id);

const CORES_ATALHO = [
  { valor: COR_PADRAO, tipo: 'padrao' },
  { valor: '#E4610F', nome: 'Arcadis' },
  { valor: '#171717', nome: '#171717' },
  { valor: '#525252', nome: '#525252' },
  { valor: '#FFFFFF', nome: '#FFFFFF' }
];

const estado = {
  carregado: false,
  carregando: false,
  erro: false,
  secoes: [],
  icones: [],
  porChave: new Map(),
  q: '',
  sec: '',
  selecionado: null,
  custom: {
    size: SIZE_PADRAO,
    strokeWidth: STROKE_PADRAO,
    color: COR_PADRAO
  }
};

let ui = null;
let promessaCarga = null;
let ultimoBotaoRetorno = null;

function sincronizarSlider(slider) {
  slider.style.setProperty('--attr-min', slider.min || '0');
  slider.style.setProperty('--attr-max', slider.max || '100');
  slider.style.setProperty('--control-value', slider.value);
}

function criarSvgIcone(ic, classe = 'icone-card__svg') {
  return svg(
    'svg',
    {
      class: classe,
      viewBox: '0 0 24 24',
      width: 24,
      height: 24,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false'
    },
    ...ic.p.map((d) => svg('path', { d }))
  );
}

async function garantirDados() {
  if (estado.carregado) return true;
  if (promessaCarga) return promessaCarga;

  estado.carregando = true;
  estado.erro = false;
  atualizarStatus();

  promessaCarga = fetch('assets/data/icons.json')
    .then((resp) => {
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return resp.json();
    })
    .then((bruto) => {
      const dados = validarDadosIcones(bruto);
      estado.secoes = dados.secoes;
      estado.icones = dados.icones;
      estado.porChave = new Map(dados.icones.map((ic) => [chaveIcone(ic), ic]));
      estado.carregado = true;
      estado.carregando = false;
      atualizarStatus();
      return true;
    })
    .catch((erro) => {
      console.error(erro);
      estado.carregando = false;
      estado.erro = true;
      promessaCarga = null;
      atualizarStatus();
      return false;
    });

  return promessaCarga;
}

function atualizarStatus() {
  if (!ui) return;
  if (estado.erro) {
    ui.status.hidden = false;
    ui.status.textContent = t('icones.erro');
    ui.status.classList.add('status--erro');
    ui.status.setAttribute('role', 'alert');
    return;
  }
  ui.status.classList.remove('status--erro');
  ui.status.removeAttribute('role');
  if (estado.carregando || !estado.carregado) {
    ui.status.hidden = false;
    ui.status.textContent = t('icones.carregando');
  } else {
    ui.status.hidden = true;
  }
}

function aplicarEstiloPersonalizado() {
  if (!ui) return;
  const { size, strokeWidth, color } = estado.custom;
  const corCss = color === COR_PADRAO ? 'currentColor' : color;

  ui.vista.style.setProperty('--ic-stroke', String(strokeWidth));
  ui.vista.style.setProperty('--ic-grid-size', `${size}px`);
  ui.vista.style.setProperty('--ic-cor', corCss);
  ui.inspetor.style.setProperty('--ic-stroke', String(strokeWidth));
  ui.inspetor.style.setProperty('--ic-insp-size', `${size}px`);
  ui.inspetor.style.setProperty('--ic-cor', corCss);

  ui.stroke.value = String(strokeWidth);
  ui.inspStroke.value = String(strokeWidth);
  ui.stroke.setAttribute('aria-valuetext', `${strokeWidth}px`);
  ui.inspStroke.setAttribute('aria-valuetext', `${strokeWidth}px`);
  ui.strokeVal.textContent = `${strokeWidth}px`;
  ui.inspStrokeVal.textContent = `${strokeWidth}px`;
  sincronizarSlider(ui.stroke);
  sincronizarSlider(ui.inspStroke);

  ui.size.value = String(size);
  ui.inspSize.value = String(size);
  ui.size.setAttribute('aria-valuetext', `${size}px`);
  ui.inspSize.setAttribute('aria-valuetext', `${size}px`);
  ui.sizeVal.textContent = `${size}px`;
  ui.inspSizeVal.textContent = `${size}px`;
  sincronizarSlider(ui.size);
  sincronizarSlider(ui.inspSize);

  ui.corRotulo.textContent = color === COR_PADRAO ? t('icones.corPadrao') : color;
  ui.inspDimensoes.textContent = `${size}×${size} · ${strokeWidth}px`;

  for (const btn of ui.cores.querySelectorAll('.amostra')) {
    const val = btn.dataset.cor;
    btn.setAttribute('aria-pressed', String(val === color));
  }
  const livre = ui.cores.querySelector('.amostra--livre');
  if (livre) {
    const personalizada = color !== COR_PADRAO && !CORES_ATALHO.some((c) => c.valor === color);
    if (personalizada) {
      livre.value = color;
      livre.dataset.ativo = '';
    } else {
      delete livre.dataset.ativo;
    }
  }
}

function montarSeletorCores() {
  const nos = CORES_ATALHO.map((c) => {
    const attrs = {
      type: 'button',
      class: c.tipo === 'padrao' ? 'amostra amostra--padrao' : 'amostra',
      dataset: { cor: c.valor },
      'aria-label': c.tipo === 'padrao' ? t('icones.corPadrao') : c.nome,
      title: c.tipo === 'padrao' ? t('icones.corPadrao') : c.nome,
      'aria-pressed': String(estado.custom.color === c.valor),
      onclick: () => mudarCustomizacao({ color: c.valor })
    };
    if (c.tipo !== 'padrao') attrs.style = { '--amostra': c.valor };
    return el('button', attrs);
  });

  const livre = el('input', {
    type: 'color',
    class: 'amostra amostra--livre',
    value: estado.custom.color === COR_PADRAO ? '#E4610F' : estado.custom.color,
    'aria-label': t('icones.corOutra'),
    title: t('icones.corOutra'),
    oninput: (e) => mudarCustomizacao({ color: e.currentTarget.value })
  });
  nos.push(livre);
  ui.cores.replaceChildren(...nos);
}

function mudarCustomizacao(parcial) {
  if ('size' in parcial) estado.custom.size = normalizarTamanho(parcial.size);
  if ('strokeWidth' in parcial) estado.custom.strokeWidth = normalizarTraco(parcial.strokeWidth);
  if ('color' in parcial) estado.custom.color = normalizarCorIcone(parcial.color);
  aplicarEstiloPersonalizado();
}

function renderizarSecoes() {
  if (!estado.carregado) return;
  const apenasBusca = filtrarIcones(estado.icones, { q: estado.q });
  const contagemPorSecao = new Map(estado.secoes.map((s) => [s, 0]));
  for (const ic of apenasBusca) {
    contagemPorSecao.set(ic.s, (contagemPorSecao.get(ic.s) ?? 0) + 1);
  }

  const entradas = ['', ...estado.secoes];
  const itensLista = entradas.map((sec) => {
    const n = sec ? contagemPorSecao.get(sec) ?? 0 : apenasBusca.length;
    const rotulo = sec || t('icones.todas');
    return el(
      'li',
      {},
      el(
        'button',
        {
          type: 'button',
          class: 'secoes-lista__btn',
          'aria-pressed': String(estado.sec === sec),
          onclick: () => definirFiltrosIcones({ sec })
        },
        el('span', { class: 'secoes-lista__nome' }, rotulo),
        el('span', { class: 'chip__n' }, String(n))
      )
    );
  });
  ui.secoesLista.replaceChildren(...itensLista);

  const chips = entradas.map((sec) => {
    const n = sec ? contagemPorSecao.get(sec) ?? 0 : apenasBusca.length;
    const rotulo = sec || t('icones.todas');
    return el(
      'button',
      {
        type: 'button',
        class: 'chip',
        'aria-pressed': String(estado.sec === sec),
        onclick: () => definirFiltrosIcones({ sec })
      },
      el('span', {}, rotulo),
      el('span', { class: 'chip__n' }, String(n))
    );
  });
  ui.chipsSecoes.replaceChildren(...chips);
}

function renderizarGrade() {
  if (!estado.carregado) return;
  if (ui.busca.value !== estado.q) ui.busca.value = estado.q;
  ui.limparBusca.hidden = !estado.q;
  ui.busca.placeholder = t('icones.buscaPlaceholder', { n: estado.icones.length });

  renderizarSecoes();

  const visiveis = filtrarIcones(estado.icones, { q: estado.q, secao: estado.sec });
  const total = estado.icones.length;
  ui.contagem.textContent =
    visiveis.length === total
      ? total === 1
        ? t('icones.contagemUm')
        : t('icones.contagemTotal', { n: total })
      : t('icones.contagemFiltrado', { n: visiveis.length, total });

  ui.vazio.hidden = visiveis.length > 0 || total === 0;

  const porSecao = new Map();
  for (const ic of visiveis) {
    let grupo = porSecao.get(ic.s);
    if (!grupo) {
      grupo = [];
      porSecao.set(ic.s, grupo);
    }
    grupo.push(ic);
  }

  const chaveSel = estado.selecionado ? chaveIcone(estado.selecionado) : '';
  const frag = document.createDocumentFragment();
  let indiceSecao = 0;

  for (const sec of estado.secoes) {
    const lista = porSecao.get(sec);
    if (!lista?.length) continue;

    const classeSecao = indiceSecao === 0 ? 'icones__secao' : 'icones__secao icones__secao--defer';
    indiceSecao++;

    const grade = el('div', { class: 'icones__grade' });
    for (const ic of lista) {
      const chave = chaveIcone(ic);
      grade.append(
        el(
          'button',
          {
            type: 'button',
            class: 'icone-card',
            dataset: { chave },
            title: ic.n,
            'aria-label': t('icones.selecionar', { nome: ic.n, secao: ic.s }),
            'aria-pressed': String(chave === chaveSel),
            onclick: (e) => selecionarIcone(ic, e.currentTarget)
          },
          el('span', { class: 'icone-card__moldura' }, criarSvgIcone(ic)),
          el('span', { class: 'icone-card__nome' }, ic.n)
        )
      );
    }

    frag.append(
      el(
        'section',
        { class: classeSecao, 'aria-label': sec },
        el(
          'header',
          { class: 'icones__secao-topo' },
          el('h2', { class: 'icones__secao-titulo' }, sec),
          el('span', { class: 'selo' }, String(lista.length))
        ),
        grade
      )
    );
  }

  ui.conteudo.replaceChildren(frag);
}

function atualizarInspetor() {
  if (!ui) return;
  const ic = estado.selecionado;
  if (!ic) {
    ui.inspetor.hidden = true;
    ui.vista.classList.remove('tem-inspetor');
    return;
  }

  ui.inspetor.hidden = false;
  ui.vista.classList.add('tem-inspetor');
  ui.inspNome.textContent = ic.n;
  ui.inspSecao.textContent = ic.s;
  ui.inspTags.textContent = ic.n.split('-').filter(Boolean).join(' • ');
  ui.inspPalco.replaceChildren(criarSvgIcone(ic, 'icone-inspetor__svg'));
  ui.inspAviso.hidden = true;

  // Atualiza rótulos dos botões apenas se não estiverem em feedback ativo de cópia
  if (!ui.copiarSvg.dataset.estado) {
    ui.copiarSvg.querySelector('.botao__rotulo').textContent = t('icones.copiarSvg');
  }
  if (!ui.copiarFx.dataset.estado) {
    ui.copiarFx.querySelector('.botao__rotulo').textContent = t('icones.copiarFx');
  }

  aplicarEstiloPersonalizado();
}

function marcarCardAtivo(chave) {
  for (const b of ui.conteudo.querySelectorAll('.icone-card[aria-pressed="true"]')) {
    b.setAttribute('aria-pressed', 'false');
  }
  if (!chave) return;
  const alvo = ui.conteudo.querySelector(`.icone-card[data-chave="${CSS.escape(chave)}"]`);
  if (alvo) alvo.setAttribute('aria-pressed', 'true');
}

function selecionarIcone(ic, botaoOrigem = null) {
  estado.selecionado = ic;
  ultimoBotaoRetorno = botaoOrigem;
  const chave = chaveIcone(ic);
  marcarCardAtivo(chave);
  atualizarInspetor();
  navegar(hashIcones({ q: estado.q, sec: estado.sec, icone: chave }), { substituir: true });
}

function fecharInspetor({ restaurarFoco = false } = {}) {
  if (!estado.selecionado) return;
  const chave = chaveIcone(estado.selecionado);
  estado.selecionado = null;
  marcarCardAtivo('');
  atualizarInspetor();
  if (!ui.vista.hidden) {
    navegar(hashIcones({ q: estado.q, sec: estado.sec }), { substituir: true });
  }
  if (restaurarFoco) {
    const card = ultimoBotaoRetorno?.isConnected
      ? ultimoBotaoRetorno
      : ui.conteudo.querySelector(`.icone-card[data-chave="${CSS.escape(chave)}"]`);
    card?.focus();
  }
  ultimoBotaoRetorno = null;
}

export function esconderInspetorIcone() {
  if (!ui) return;
  ui.inspetor.hidden = true;
}

function definirFiltrosIcones(parcial, { focoBusca = false } = {}) {
  Object.assign(estado, parcial);
  estado.q = limparTermo(estado.q);
  const ic = estado.selecionado ? chaveIcone(estado.selecionado) : '';
  navegar(hashIcones({ q: estado.q, sec: estado.sec, icone: ic }), { substituir: true });
  renderizarGrade();
  if (focoBusca) ui.busca.focus();
}

async function copiarSaida(tipo, botao) {
  if (!estado.selecionado) return;
  ui.inspAviso.hidden = true;
  const texto =
    tipo === 'fx'
      ? montarPowerAppsIcone(estado.selecionado, estado.custom)
      : montarSvgIcone(estado.selecionado, estado.custom);
  const chavePadrao = tipo === 'fx' ? 'icones.copiarFx' : 'icones.copiarSvg';
  const ok = await copiarTexto(texto);
  sinalizarCopia(botao, ok, {
    rotuloOk: t('copiar.copiado'),
    rotuloErro: t('copiar.erro'),
    rotuloPadrao: t(chavePadrao)
  });
  if (ok) {
    const chaveAnuncio = tipo === 'fx' ? 'icones.anuncioFx' : 'icones.anuncioSvg';
    anunciar(t(chaveAnuncio, { nome: estado.selecionado.n }));
  } else {
    ui.inspAviso.textContent = t('copiar.bloqueado');
    ui.inspAviso.hidden = false;
    anunciar(t('copiar.bloqueado'));
  }
}

export async function aplicarRotaIcones(rota) {
  if (!ui) return;
  const ok = await garantirDados();
  if (!ok) return;

  estado.q = limparTermo(rota.q ?? '');
  estado.sec = estado.secoes.includes(rota.sec) ? rota.sec : '';
  estado.selecionado = rota.icone && estado.porChave.has(rota.icone) ? estado.porChave.get(rota.icone) : null;

  renderizarGrade();
  atualizarInspetor();
}

export function focarBuscaIcones() {
  if (!ui || ui.vista.hidden) return;
  ui.busca.focus();
  ui.busca.select();
}

export function iniciarIcones() {
  ui = {
    vista: $('vista-icones'),
    reset: $('ic-reset'),
    corRotulo: $('ic-cor-rotulo'),
    cores: $('ic-cores'),
    stroke: $('ic-stroke'),
    strokeVal: $('ic-stroke-val'),
    size: $('ic-size'),
    sizeVal: $('ic-size-val'),
    secoesLista: $('ic-secoes-lista'),
    chipsSecoes: $('ic-chips-secoes'),
    busca: $('ic-busca'),
    limparBusca: $('ic-limpar-busca'),
    contagem: $('ic-contagem'),
    status: $('ic-status'),
    conteudo: $('ic-conteudo'),
    vazio: $('ic-vazio'),
    limparFiltros: $('ic-limpar-filtros'),
    inspetor: $('icone-inspetor'),
    inspPalco: $('inspetor-palco'),
    inspDimensoes: $('inspetor-dimensoes'),
    inspNome: $('inspetor-nome'),
    inspSecao: $('inspetor-secao'),
    inspTags: $('inspetor-tags'),
    inspFechar: $('inspetor-fechar'),
    inspStroke: $('insp-stroke'),
    inspStrokeVal: $('insp-stroke-val'),
    inspSize: $('insp-size'),
    inspSizeVal: $('insp-size-val'),
    copiarSvg: $('inspetor-copiar-svg'),
    copiarFx: $('inspetor-copiar-fx'),
    inspAviso: $('inspetor-aviso')
  };

  montarSeletorCores();
  aplicarEstiloPersonalizado();

  let esperaBusca;
  ui.busca.maxLength = 100;
  ui.busca.addEventListener('input', () => {
    clearTimeout(esperaBusca);
    esperaBusca = setTimeout(() => definirFiltrosIcones({ q: ui.busca.value }), 120);
  });
  ui.limparBusca.addEventListener('click', () => definirFiltrosIcones({ q: '' }, { focoBusca: true }));
  ui.limparFiltros.addEventListener('click', () => definirFiltrosIcones({ q: '', sec: '' }, { focoBusca: true }));

  const onStroke = (e) => mudarCustomizacao({ strokeWidth: e.currentTarget.value });
  const onSize = (e) => mudarCustomizacao({ size: e.currentTarget.value });
  ui.stroke.addEventListener('input', onStroke);
  ui.inspStroke.addEventListener('input', onStroke);
  ui.size.addEventListener('input', onSize);
  ui.inspSize.addEventListener('input', onSize);

  ui.reset.addEventListener('click', () => {
    mudarCustomizacao({ size: SIZE_PADRAO, strokeWidth: STROKE_PADRAO, color: COR_PADRAO });
  });

  ui.inspFechar.addEventListener('click', () => fecharInspetor({ restaurarFoco: true }));
  ui.copiarSvg.addEventListener('click', (e) => copiarSaida('svg', e.currentTarget));
  ui.copiarFx.addEventListener('click', (e) => copiarSaida('fx', e.currentTarget));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !ui.vista.hidden && estado.selecionado) {
      fecharInspetor({ restaurarFoco: true });
    }
  });

  aoMudarIdioma(() => {
    montarSeletorCores();
    aplicarEstiloPersonalizado();
    atualizarStatus();
    if (estado.carregado) {
      renderizarGrade();
      atualizarInspetor();
    }
  });
}
