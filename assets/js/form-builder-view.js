// Interface do Construtor de Formulário Power Apps (rota #/formulario).
// Barra superior de estilo global, paleta arrastável, prévia interativa com
// arraste de posição, alças de redimensionamento, barra rápida contextual e botão Info (i).
import { el, svg, icone, anunciar } from './dom.js';
import { t, aoMudarIdioma, idiomaAtual } from './i18n.js';
import { realcarYaml } from './yaml-highlight.js';
import { copiarTexto, sinalizarCopia, selecionarConteudo } from './clipboard.js';
import { criarControlesAparencia } from './aparencia.js';
import { normalizarCor, normalizarRaio, corValida, derivarCores, contraste } from './yaml-template.js';
import {
  TIPOS_CAMPO,
  FONTES_POWER_APPS,
  LARGURAS_RESPONSIVAS,
  PESOS_TEXTO,
  ALINHAMENTOS_TEXTO,
  ESTILOS_BORDA,
  configFormularioPadrao,
  criarCampoFormulario,
  camposExemploFormulario,
  encontrarLargura,
  gerarYamlFormulario,
  resumirControlesFormulario
} from './form-builder-yaml.js';

const $ = (id) => document.getElementById(id);

const ICONES_CAMPOS = {
  texto: ['M4 7V4h16v3', 'M9 20h6', 'M12 4v16'],
  multilinha: ['M4 6h16', 'M4 10h16', 'M4 14h10', 'M18 18H4'],
  numero: ['M4 9h16', 'M4 15h16', 'M10 3L8 21', 'M16 3l-2 18'],
  dropdown: ['M4 7h16v10H4z', 'M14 11l2 2 2-2'],
  combobox: ['M10.5 15a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z', 'M14 14l4 4', 'M4 20h16'],
  checkbox: ['M4 5h16v14H4z', 'M8.5 12l2.5 2.5 4.5-5'],
  data: ['M4 6h16v14H4z', 'M16 3v4', 'M8 3v4', 'M4 10h16'],
  toggle: ['M7 8h10a4 4 0 0 1 0 8H7a4 4 0 0 1 0-8z', 'M16 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0z'],
  radio: ['M12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14z', 'M12 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4z'],
  anexos: ['M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5']
};

const ICONES_ACOES = {
  duplicar: ['M8 8h12v12H8z', 'M4 16V4h12'],
  lixeira: ['M3 6h18', 'M8 6V4h8v2', 'M6 6l1 14h10l1-14'],
  calendario: ['M4 6h16v14H4z', 'M16 3v4', 'M8 3v4', 'M4 10h16'],
  setaBaixo: ['M6 9l6 6 6-6'],
  alinEsq: ['M4 6h16', 'M4 12h10', 'M4 18h14'],
  alinCentro: ['M4 6h16', 'M7 12h10', 'M5 18h14'],
  alinDir: ['M4 6h16', 'M10 12h10', 'M6 18h14'],
  grip: ['M9 6h.01', 'M9 12h.01', 'M9 18h.01', 'M15 6h.01', 'M15 12h.01', 'M15 18h.01']
};

function iconeLocal(caminhos, tamanho = 16) {
  return svg(
    'svg',
    { viewBox: '0 0 24 24', width: tamanho, height: tamanho, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false', class: 'icone' },
    ...(caminhos ?? []).map((d) => svg('path', { d }))
  );
}

const FONTES_CSS = {
  tema: 'var(--fonte-texto)',
  segoe: "'Segoe UI', var(--fonte-texto)",
  opensans: "'Open Sans', var(--fonte-texto)",
  arial: 'Arial, sans-serif',
  lato: 'Lato, var(--fonte-texto)',
  verdana: 'Verdana, sans-serif'
};

const ALIN_CSS = { Left: 'left', Center: 'center', Right: 'right' };
const PESO_CSS = { Normal: '400', Medium: '500', Semibold: '600', Bold: '700' };
const BORDA_CSS = { Solid: 'solid', Dashed: 'dashed', Dotted: 'dotted', None: 'none' };

function larguraMaisProxima(razaoPct) {
  const opcoes = [25, 33, 50, 66, 100];
  let melhor = 50;
  let dist = Infinity;
  for (const op of opcoes) {
    const d = Math.abs(razaoPct - op);
    if (d < dist) {
      dist = d;
      melhor = op;
    }
  }
  return String(melhor);
}

export function iniciarFormulario({ obterAparencia, mudarAparencia }) {
  const raiz = $('fb-raiz');
  const boxAparencia = $('fb-aparencia');
  const globalBar = $('fb-global-bar');
  if (!raiz) return { sincronizarAparencia: () => {} };

  const inicial = configFormularioPadrao();
  inicial.campos = camposExemploFormulario();

  const estado = {
    config: inicial,
    selecionadoId: inicial.campos[0]?.id ?? null,
    infoAbertaId: null,
    modoCentro: 'previa', // 'previa' | 'codigo'
    viewport: 'desktop', // 'desktop' | 'tablet' | 'mobile'
    abaInspetor: 'campo', // 'campo' | 'container'
    arrastandoId: null,
    arrastandoTipo: null,
    redimensionando: false
  };

  let controleAparencia = null;
  let refs = null;

  const lang = () => (idiomaAtual() === 'en' ? 'en' : 'pt');
  const campoSelecionado = () => estado.config.campos.find((c) => c.id === estado.selecionadoId) ?? null;

  // Fecha popover de info ("i") ao clicar fora
  document.addEventListener('click', (e) => {
    if (!estado.infoAbertaId) return;
    if (e.target instanceof Element && e.target.closest('.fb-info-wrap')) return;
    estado.infoAbertaId = null;
    renderizarPrevia();
  });

  function montarAparencia() {
    if (!boxAparencia) return;
    controleAparencia = criarControlesAparencia({
      prefixo: 'fb',
      aparencia: obterAparencia(),
      aoMudar: (nova) => {
        mudarAparencia(nova);
        renderizarCentro();
      },
      comHex: false,
      comSeparadores: false
    });
    boxAparencia.replaceChildren(controleAparencia.no);
  }

  function adicionarCampo(tipo, indiceDestino = null) {
    const novo = criarCampoFormulario(tipo, estado.config.campos.length + 1);
    if (typeof indiceDestino === 'number' && indiceDestino >= 0 && indiceDestino <= estado.config.campos.length) {
      estado.config.campos.splice(indiceDestino, 0, novo);
    } else {
      estado.config.campos.push(novo);
    }
    estado.selecionadoId = novo.id;
    estado.abaInspetor = 'campo';
    estado.infoAbertaId = null;
    renderizarCentro();
    renderizarInspetor();
  }

  function removerCampo(id) {
    const idx = estado.config.campos.findIndex((c) => c.id === id);
    if (idx < 0) return;
    estado.config.campos.splice(idx, 1);
    if (estado.selecionadoId === id) {
      const prox = estado.config.campos[idx] ?? estado.config.campos[idx - 1] ?? null;
      estado.selecionadoId = prox?.id ?? null;
    }
    if (estado.infoAbertaId === id) estado.infoAbertaId = null;
    renderizarCentro();
    renderizarInspetor();
  }

  function duplicarCampo(id) {
    const idx = estado.config.campos.findIndex((c) => c.id === id);
    if (idx < 0) return;
    const orig = estado.config.campos[idx];
    const copia = {
      ...orig,
      opcoes: [...orig.opcoes],
      id: `campo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nomeControle: `${orig.nomeControle}_2`
    };
    estado.config.campos.splice(idx + 1, 0, copia);
    estado.selecionadoId = copia.id;
    estado.abaInspetor = 'campo';
    renderizarCentro();
    renderizarInspetor();
  }

  function reordenarCampos(idOrigem, idDestino) {
    if (!idOrigem || !idDestino || idOrigem === idDestino) return;
    const de = estado.config.campos.findIndex((c) => c.id === idOrigem);
    const para = estado.config.campos.findIndex((c) => c.id === idDestino);
    if (de < 0 || para < 0) return;
    const [item] = estado.config.campos.splice(de, 1);
    estado.config.campos.splice(para, 0, item);
    renderizarCentro();
  }

  /* ---------- Barra Superior de Estilo Global ---------- */

  function swatchGlobal(rotulo, hexAtual, aoMudar) {
    const cor = corValida(hexAtual) ? normalizarCor(hexAtual) : '#171717';
    const inp = el('input', {
      type: 'color',
      class: 'fb-gbar__swatch',
      value: cor.toLowerCase(),
      'aria-label': rotulo,
      title: rotulo,
      oninput: (e) => {
        aoMudar(e.target.value.toUpperCase());
      }
    });
    return el('label', { class: 'fb-gbar__cor', title: rotulo }, el('span', { class: 'fb-gbar__lbl' }, rotulo), inp);
  }

  function renderizarBarraGlobal() {
    if (!globalBar) return;
    const est = estado.config.estiloGlobal;

    const selFonte = el(
      'select',
      {
        class: 'fb-gbar__select',
        'aria-label': t('fb.globalFonte'),
        onchange: (e) => {
          est.fonte = e.target.value;
          renderizarCentro();
        }
      },
      FONTES_POWER_APPS.map((f) => el('option', { value: f.id, selected: f.id === est.fonte }, f.rotulo[lang()]))
    );

    const inpTam = el('input', {
      type: 'number',
      class: 'fb-gbar__num',
      min: 10,
      max: 36,
      value: est.tamanhoFonte,
      'aria-label': t('fb.globalTamFonte'),
      oninput: (e) => {
        est.tamanhoFonte = Math.min(36, Math.max(10, Number(e.target.value) || 14));
        renderizarCentro();
      }
    });

    const selPeso = el(
      'select',
      {
        class: 'fb-gbar__select fb-gbar__select--sm',
        'aria-label': t('fb.globalEspessura'),
        onchange: (e) => {
          est.espessuraFonte = e.target.value;
          renderizarCentro();
        }
      },
      PESOS_TEXTO.map((p) => el('option', { value: p.id, selected: p.id === est.espessuraFonte }, p.rotulo[lang()]))
    );

    const btnsAlign = ALIN_CSS_LIST().map(({ id, ic }) =>
      el(
        'button',
        {
          type: 'button',
          class: 'fb-gbar__btn',
          'aria-pressed': String(est.alinhamento === id),
          title: ALINHAMENTOS_TEXTO.find((a) => a.id === id).rotulo[lang()],
          'aria-label': ALINHAMENTOS_TEXTO.find((a) => a.id === id).rotulo[lang()],
          onclick: () => {
            est.alinhamento = id;
            renderizarBarraGlobal();
            renderizarCentro();
          }
        },
        iconeLocal(ic, 14)
      )
    );

    const selBordaEstilo = el(
      'select',
      {
        class: 'fb-gbar__select fb-gbar__select--xs',
        'aria-label': t('fb.globalBordaEstilo'),
        onchange: (e) => {
          est.bordaEstilo = e.target.value;
          renderizarCentro();
        }
      },
      ESTILOS_BORDA.map((b) => el('option', { value: b, selected: b === est.bordaEstilo }, b))
    );

    const inpBordaEsp = el('input', {
      type: 'number',
      class: 'fb-gbar__num fb-gbar__num--xs',
      min: 0,
      max: 8,
      value: est.bordaEspessura,
      'aria-label': t('fb.globalBordaEspessura'),
      oninput: (e) => {
        est.bordaEspessura = Math.min(8, Math.max(0, Number(e.target.value) || 0));
        renderizarCentro();
      }
    });

    globalBar.replaceChildren(
      el(
        'div',
        { class: 'fb-gbar__topo' },
        el('span', { class: 'fb-gbar__titulo' }, t('fb.globalTitulo'))
      ),
      el(
        'div',
        { class: 'fb-gbar__controles' },
        el('div', { class: 'fb-gbar__grupo' }, el('span', { class: 'fb-gbar__lbl' }, t('fb.globalFonte')), selFonte, inpTam),
        el('div', { class: 'fb-gbar__grupo' }, el('span', { class: 'fb-gbar__lbl' }, t('fb.globalEspessura')), selPeso),
        el('div', { class: 'fb-gbar__grupo' }, el('span', { class: 'fb-gbar__lbl' }, t('fb.globalAlinhamento')), el('div', { class: 'fb-gbar__seg', role: 'group' }, ...btnsAlign)),
        el(
          'div',
          { class: 'fb-gbar__grupo' },
          swatchGlobal(t('fb.globalCorLetra'), est.corTextoHex, (hex) => { est.corTextoHex = hex; renderizarCentro(); }),
          swatchGlobal(t('fb.globalCorFundo'), est.corPreenchimentoHex, (hex) => { est.corPreenchimentoHex = hex; renderizarCentro(); })
        ),
        el(
          'div',
          { class: 'fb-gbar__grupo' },
          swatchGlobal(t('fb.globalBordaCor'), est.bordaCorHex, (hex) => { est.bordaCorHex = hex; renderizarCentro(); }),
          selBordaEstilo,
          inpBordaEsp
        )
      )
    );
  }

  function ALIN_CSS_LIST() {
    return [
      { id: 'Left', ic: ICONES_ACOES.alinEsq },
      { id: 'Center', ic: ICONES_ACOES.alinCentro },
      { id: 'Right', ic: ICONES_ACOES.alinDir }
    ];
  }

  /* ---------- Paleta esquerda ---------- */

  function renderizarPaleta() {
    const botoes = Object.values(TIPOS_CAMPO).map((def) =>
      el(
        'button',
        {
          type: 'button',
          class: 'fb-paleta__btn',
          draggable: 'true',
          ondragstart: (e) => {
            estado.arrastandoTipo = def.tipo;
            estado.arrastandoId = null;
            if (e.dataTransfer) {
              e.dataTransfer.effectAllowed = 'copy';
              e.dataTransfer.setData('text/plain', def.tipo);
            }
          },
          ondragend: () => { estado.arrastandoTipo = null; },
          onclick: () => adicionarCampo(def.tipo)
        },
        el('span', { class: 'fb-paleta__icone' }, iconeLocal(ICONES_CAMPOS[def.tipo], 16)),
        el('span', { class: 'fb-paleta__texto' }, def.nome[lang()])
      )
    );
    refs.paleta.replaceChildren(...botoes);
  }

  /* ---------- Prévia interativa (Drag, Resize, Quick Bar e Botão Info) ---------- */

  function montarPreviaControle(campo, aparencia) {
    const est = estado.config.estiloGlobal;
    const cores = derivarCores(aparencia.cor);
    const raio = `${normalizarRaio(aparencia.raio)}px`;
    const fonteCss = FONTES_CSS[est.fonte] ?? FONTES_CSS.arial;
    const tamCss = `${est.tamanhoFonte}px`;
    const alignCss = ALIN_CSS[est.alinhamento] ?? 'left';
    const pesoCss = PESO_CSS[est.espessuraFonte] ?? '400';
    const corTexto = corValida(est.corTextoHex) ? normalizarCor(est.corTextoHex) : '#171717';
    const corFill = corValida(est.corPreenchimentoHex) ? normalizarCor(est.corPreenchimentoHex) : '#FFFFFF';
    const bordaCor = corValida(est.bordaCorHex) ? normalizarCor(est.bordaCorHex) : '#D4D4D4';
    const bordaEstilo = BORDA_CSS[est.bordaEstilo] ?? 'solid';
    const bordaEsp = est.bordaEstilo === 'None' ? '0px' : `${est.bordaEspessura}px`;
    const alturaCss = `${campo.altura}px`;

    const estiloCaixa = {
      'min-height': alturaCss,
      'font-family': fonteCss,
      'font-size': tamCss,
      'font-weight': pesoCss,
      'font-style': 'normal',
      'text-decoration': 'none',
      'text-align': alignCss,
      color: corTexto,
      'border-radius': raio
    };

    const estiloInputBox = {
      ...estiloCaixa,
      background: corFill,
      'border-color': bordaCor,
      'border-style': bordaEstilo,
      'border-width': bordaEsp
    };

    if (campo.tipo === 'texto' || campo.tipo === 'multilinha') {
      const texto = campo.valorPadrao || campo.placeholder || '';
      const ehPlaceholder = !campo.valorPadrao;
      const conteudo = campo.modoTexto === 'Password' && campo.valorPadrao ? '••••••••' : texto;
      return el(
        'div',
        { class: `fb-ctrl fb-ctrl--input${campo.tipo === 'multilinha' ? ' fb-ctrl--multi' : ''}`, style: estiloInputBox },
        el('span', { class: ehPlaceholder ? 'fb-ctrl__ph' : 'fb-ctrl__val' }, conteudo || ' ')
      );
    }

    if (campo.tipo === 'numero') {
      return el(
        'div',
        { class: 'fb-ctrl fb-ctrl--input fb-ctrl--numero', style: estiloInputBox },
        el('span', { class: 'fb-ctrl__val' }, String(campo.valorPadrao || '0')),
        el('span', { class: 'fb-ctrl__steppers', 'aria-hidden': 'true' }, el('span', {}, '−'), el('span', {}, '+'))
      );
    }

    if (campo.tipo === 'dropdown' || campo.tipo === 'combobox') {
      const sel = campo.opcaoPadrao || campo.placeholder || campo.opcoes[0] || '';
      const ehPh = !campo.opcaoPadrao && Boolean(campo.placeholder);
      return el(
        'div',
        { class: 'fb-ctrl fb-ctrl--input fb-ctrl--select', style: estiloInputBox },
        campo.tipo === 'combobox' && campo.multiSelecao && campo.opcaoPadrao
          ? el('span', { class: 'fb-ctrl__chip', style: { background: cores.suave, color: cores.escura, 'border-radius': raio } }, campo.opcaoPadrao)
          : el('span', { class: ehPh ? 'fb-ctrl__ph' : 'fb-ctrl__val' }, sel),
        iconeLocal(ICONES_ACOES.setaBaixo, 16)
      );
    }

    if (campo.tipo === 'data') {
      const texto = campo.usarHoje ? new Date().toLocaleDateString(lang() === 'en' ? 'en-US' : 'pt-BR') : (campo.placeholder || campo.formatoData);
      return el(
        'div',
        { class: 'fb-ctrl fb-ctrl--input fb-ctrl--select', style: estiloInputBox },
        el('span', { class: campo.usarHoje ? 'fb-ctrl__val' : 'fb-ctrl__ph' }, texto),
        iconeLocal(ICONES_ACOES.calendario, 16)
      );
    }

    if (campo.tipo === 'checkbox') {
      return el(
        'div',
        { class: 'fb-ctrl fb-ctrl--inline', style: estiloCaixa },
        el(
          'span',
          {
            class: `fb-ctrl__box${campo.marcado ? ' is-checked' : ''}`,
            style: campo.marcado ? { background: cores.base, 'border-color': cores.base, color: cores.texto } : {}
          },
          campo.marcado ? '✓' : ''
        ),
        el('span', { class: 'fb-ctrl__inline-txt' }, campo.textoInterno || campo.rotulo)
      );
    }

    if (campo.tipo === 'toggle') {
      const before = campo.posicaoRotulo === 'Before';
      const trilho = el(
        'span',
        {
          class: `fb-ctrl__switch${campo.marcado ? ' is-checked' : ''}`,
          style: campo.marcado ? { background: cores.base, 'border-color': cores.base } : {}
        },
        el('span', { class: 'fb-ctrl__thumb' })
      );
      const lbl = el('span', { class: 'fb-ctrl__inline-txt' }, campo.textoInterno || campo.rotulo);
      return el('div', { class: 'fb-ctrl fb-ctrl--inline', style: estiloCaixa }, ...(before ? [lbl, trilho] : [trilho, lbl]));
    }

    if (campo.tipo === 'radio') {
      const opcoes = campo.opcoes.length ? campo.opcoes : ['Opção 1', 'Opção 2'];
      return el(
        'div',
        { class: `fb-ctrl fb-ctrl--radio${campo.layoutRadio === 'Horizontal' ? ' is-horizontal' : ''}`, style: estiloCaixa },
        opcoes.map((op) => {
          const marcada = op === campo.opcaoPadrao;
          return el(
            'div',
            { class: 'fb-ctrl__radio-item' },
            el('span', { class: `fb-ctrl__radio-circ${marcada ? ' is-checked' : ''}`, style: marcada ? { 'border-color': cores.base } : {} }, marcada && el('span', { class: 'fb-ctrl__radio-ponto', style: { background: cores.base } })),
            el('span', {}, op)
          );
        })
      );
    }

    return el(
      'div',
      { class: 'fb-ctrl fb-ctrl--anexos', style: { ...estiloInputBox, 'border-style': 'dashed' } },
      el('div', { class: 'fb-ctrl__anexos-topo' }, el('span', { class: 'fb-ctrl__ph' }, (campo.tiposAceitos || []).join(', ')), el('span', { class: 'fb-ctrl__anexos-btn', style: { 'border-radius': raio } }, t('fb.anexarBtn'))),
      campo.mostrarRodape !== false && el('span', { class: 'fb-ctrl__anexos-meta' }, `Máx. ${campo.maxAnexos} · ${campo.maxTamanhoMb} MB`)
    );
  }

  function montarBotaoInfoPrevia(campo) {
    const aberto = estado.infoAbertaId === campo.id;
    const corIcone = corValida(campo.corInfoHex) ? normalizarCor(campo.corInfoHex) : '#E4610F';
    return el(
      'span',
      { class: 'fb-info-wrap' },
      el(
        'button',
        {
          type: 'button',
          class: 'fb-info-btn',
          style: { background: corIcone },
          'aria-expanded': String(aberto),
          'aria-label': t('fb.abrirInfo'),
          title: t('fb.abrirInfo'),
          onclick: (e) => {
            e.stopPropagation();
            estado.infoAbertaId = aberto ? null : campo.id;
            renderizarPrevia();
          }
        },
        'i'
      ),
      aberto && el(
        'div',
        { class: 'fb-info-popover', role: 'dialog', onclick: (e) => e.stopPropagation() },
        el('p', { class: 'fb-info-popover__texto' }, campo.textoInfo || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.')
      )
    );
  }

  function iniciarRedimensionamento(e, campo, eixo, card, grade, badge) {
    e.preventDefault();
    e.stopPropagation();
    estado.redimensionando = true;
    card.draggable = false;

    const inicioX = e.clientX;
    const inicioY = e.clientY;
    const larguraGrade = grade.getBoundingClientRect().width || 500;
    const larguraInicial = card.getBoundingClientRect().width;
    const alturaInicial = Number(campo.altura) || 40;

    badge.hidden = false;
    badge.textContent = eixo === 'x' ? `${campo.largura}%` : `${alturaInicial} px`;

    const aoMover = (ev) => {
      if (eixo === 'x') {
        const dx = ev.clientX - inicioX;
        const novaLarg = Math.max(80, larguraInicial + dx);
        const pct = (novaLarg / larguraGrade) * 100;
        const nova = larguraMaisProxima(pct);
        if (nova !== campo.largura) {
          campo.largura = nova;
          for (const l of LARGURAS_RESPONSIVAS) card.classList.remove(`fb-col--${l.cols}`);
          card.classList.add(`fb-col--${encontrarLargura(nova).cols}`);
        }
        badge.textContent = `${campo.largura}%`;
      } else {
        const dy = ev.clientY - inicioY;
        const novaAlt = Math.min(480, Math.max(28, Math.round((alturaInicial + dy) / 2) * 2));
        campo.altura = novaAlt;
        const ctrl = card.querySelector('.fb-ctrl');
        if (ctrl) ctrl.style.setProperty('min-height', `${novaAlt}px`);
        badge.textContent = `${novaAlt} px`;
      }
    };

    const aoSoltar = () => {
      window.removeEventListener('pointermove', aoMover);
      window.removeEventListener('pointerup', aoSoltar);
      estado.redimensionando = false;
      badge.hidden = true;
      renderizarCentro();
      renderizarInspetor();
    };

    window.addEventListener('pointermove', aoMover);
    window.addEventListener('pointerup', aoSoltar);
  }

  function montarBarraRapida(campo) {
    return el(
      'div',
      { class: 'fb-quick-bar', onclick: (e) => e.stopPropagation() },
      el('span', { class: 'fb-quick-bar__grip', title: t('fb.avisoModernos') }, iconeLocal(ICONES_ACOES.grip, 13)),
      el(
        'div',
        { class: 'fb-quick-bar__largs' },
        LARGURAS_RESPONSIVAS.map((l) =>
          el(
            'button',
            {
              type: 'button',
              class: 'fb-quick-bar__btn',
              'aria-pressed': String(campo.largura === l.id),
              onclick: () => {
                campo.largura = l.id;
                renderizarCentro();
                renderizarInspetor();
              }
            },
            `${l.id}%`
          )
        )
      ),
      el(
        'button',
        {
          type: 'button',
          class: 'fb-quick-bar__btn',
          'aria-pressed': String(campo.exibirRotulo),
          onclick: () => {
            campo.exibirRotulo = !campo.exibirRotulo;
            renderizarCentro();
            renderizarInspetor();
          }
        },
        t('fb.quickLabel')
      ),
      el(
        'button',
        {
          type: 'button',
          class: 'fb-quick-bar__btn',
          'aria-pressed': String(campo.exibirInfo),
          onclick: () => {
            campo.exibirInfo = !campo.exibirInfo;
            if (campo.exibirInfo) estado.infoAbertaId = campo.id;
            renderizarCentro();
            renderizarInspetor();
          }
        },
        t('fb.quickInfo')
      ),
      el(
        'button',
        {
          type: 'button',
          class: 'fb-quick-bar__btn',
          'aria-pressed': String(campo.obrigatorio),
          onclick: () => {
            campo.obrigatorio = !campo.obrigatorio;
            renderizarCentro();
            renderizarInspetor();
          }
        },
        t('fb.quickReq')
      ),
      el(
        'div',
        { class: 'fb-quick-bar__acoes' },
        el('button', { type: 'button', class: 'fb-quick-bar__btn', 'aria-label': t('fb.duplicar', { nome: campo.rotulo }), title: t('fb.duplicar', { nome: campo.rotulo }), onclick: () => duplicarCampo(campo.id) }, iconeLocal(ICONES_ACOES.duplicar, 13)),
        el('button', { type: 'button', class: 'fb-quick-bar__btn fb-quick-bar__btn--perigo', 'aria-label': t('fb.remover', { nome: campo.rotulo }), title: t('fb.remover', { nome: campo.rotulo }), onclick: () => removerCampo(campo.id) }, iconeLocal(ICONES_ACOES.lixeira, 13))
      )
    );
  }

  function renderizarPrevia() {
    const cfg = estado.config;
    const est = cfg.estiloGlobal;
    const aparencia = obterAparencia();
    const coresGlobal = derivarCores(aparencia.cor);
    const raio = `${normalizarRaio(aparencia.raio)}px`;
    const fundo = corValida(cfg.fundoHex) ? normalizarCor(cfg.fundoHex) : '#FFFFFF';
    const borda = corValida(cfg.bordaHex) ? normalizarCor(cfg.bordaHex) : '#E5E5E5';
    const fonteCss = FONTES_CSS[est.fonte] ?? FONTES_CSS.arial;
    const pesoLabel = PESO_CSS[est.espessuraFonte === 'Normal' ? 'Semibold' : est.espessuraFonte] ?? '600';
    const tamLabel = Math.max(12, Math.min(20, Number(est.tamanhoFonte) || 14));

    const classesSombra = { None: 'none', Light: 'var(--shadow-sm)', Regular: 'var(--shadow-md)', Bold: 'var(--shadow-lg)' };

    const formBox = el('div', {
      class: `fb-canvas__form fb-canvas__form--${estado.viewport}`,
      style: {
        background: fundo,
        'border-color': borda,
        'border-radius': raio,
        padding: `${cfg.padding}px`,
        gap: `${cfg.gap}px`,
        'box-shadow': classesSombra[cfg.sombra] ?? 'var(--shadow-sm)'
      }
    });

    if (cfg.exibirCabecalho && (cfg.titulo || cfg.subtitulo)) {
      formBox.append(
        el(
          'div',
          { class: 'fb-canvas__cabecalho', style: { 'font-family': fonteCss } },
          cfg.titulo && el('h3', { class: 'fb-canvas__titulo' }, cfg.titulo),
          cfg.subtitulo && el('p', { class: 'fb-canvas__subtitulo' }, cfg.subtitulo)
        )
      );
    }

    const grade = el('div', {
      class: 'fb-canvas__grade',
      style: { gap: `${cfg.gap}px` },
      ondragover: (e) => {
        if (!estado.arrastandoTipo) return;
        e.preventDefault();
        grade.classList.add('is-drop-ativo');
      },
      ondragleave: () => grade.classList.remove('is-drop-ativo'),
      ondrop: (e) => {
        grade.classList.remove('is-drop-ativo');
        if (estado.arrastandoTipo && !(e.target instanceof Element && e.target.closest('.fb-canvas__campo'))) {
          e.preventDefault();
          const tipo = estado.arrastandoTipo;
          estado.arrastandoTipo = null;
          adicionarCampo(tipo);
        }
      }
    });

    if (!cfg.campos.length) {
      grade.append(el('p', { class: 'fb-canvas__vazio' }, t('fb.estruturaVazia')));
    } else {
      for (let idx = 0; idx < cfg.campos.length; idx++) {
        const campo = cfg.campos[idx];
        const larg = encontrarLargura(campo.largura);
        const selecionado = campo.id === estado.selecionadoId;
        const badgeMedida = el('span', { class: 'fb-resize-badge', hidden: true });

        const card = el('div', {
          class: `fb-canvas__campo fb-col--${larg.cols}${selecionado ? ' is-selecionado' : ''}`,
          draggable: 'true',
          tabindex: '0',
          'aria-selected': String(selecionado),
          ondragstart: (e) => {
            if (estado.redimensionando) {
              e.preventDefault();
              return;
            }
            estado.arrastandoId = campo.id;
            estado.arrastandoTipo = null;
            e.currentTarget.classList.add('is-arrastando');
            if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
          },
          ondragover: (e) => {
            if (!estado.arrastandoId && !estado.arrastandoTipo) return;
            if (estado.arrastandoId === campo.id) return;
            e.preventDefault();
            e.currentTarget.classList.add('is-alvo');
          },
          ondragleave: (e) => e.currentTarget.classList.remove('is-alvo'),
          ondrop: (e) => {
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.classList.remove('is-alvo');
            if (estado.arrastandoId) {
              const orig = estado.arrastandoId;
              estado.arrastandoId = null;
              reordenarCampos(orig, campo.id);
            } else if (estado.arrastandoTipo) {
              const tipo = estado.arrastandoTipo;
              estado.arrastandoTipo = null;
              adicionarCampo(tipo, idx);
            }
          },
          ondragend: (e) => {
            estado.arrastandoId = null;
            e.currentTarget.classList.remove('is-arrastando');
          },
          onclick: () => {
            if (estado.selecionadoId === campo.id) return;
            estado.selecionadoId = campo.id;
            estado.abaInspetor = 'campo';
            renderizarPrevia();
            renderizarInspetor();
          },
          onkeydown: (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              estado.selecionadoId = campo.id;
              estado.abaInspetor = 'campo';
              renderizarPrevia();
              renderizarInspetor();
            }
          }
        });

        if (selecionado) card.append(montarBarraRapida(campo));

        if (campo.exibirRotulo || campo.exibirInfo) {
          const cabCampo = el('div', {
            class: `fb-canvas__campo-topo${!campo.exibirRotulo ? ' is-so-info' : ''}`,
            style: { 'justify-content': campo.exibirRotulo ? (est.alinhamento === 'Center' ? 'center' : est.alinhamento === 'Right' ? 'flex-end' : 'flex-start') : 'flex-end' }
          });

          if (campo.exibirRotulo) {
            cabCampo.append(
              el(
                'div',
                {
                  class: 'fb-canvas__rotulo',
                  style: {
                    'font-family': fonteCss,
                    'font-size': `${tamLabel}px`,
                    'font-weight': pesoLabel,
                    'font-style': 'normal',
                    'text-decoration': 'none',
                    color: corValida(est.corTextoHex) ? normalizarCor(est.corTextoHex) : '#22252A'
                  }
                },
                campo.rotulo || TIPOS_CAMPO[campo.tipo].nome[lang()],
                campo.obrigatorio && el('span', { class: 'fb-canvas__req', 'aria-hidden': 'true' }, ' *')
              )
            );
          }

          if (campo.exibirInfo) cabCampo.append(montarBotaoInfoPrevia(campo));
          card.append(cabCampo);
        }

        card.append(montarPreviaControle(campo, aparencia), badgeMedida);

        if (selecionado) {
          card.append(
            el('div', {
              class: 'fb-resize-handle fb-resize-handle--x',
              title: t('fb.arrastarLargura', { w: campo.largura }),
              onpointerdown: (e) => iniciarRedimensionamento(e, campo, 'x', card, grade, badgeMedida)
            }),
            el('div', {
              class: 'fb-resize-handle fb-resize-handle--y',
              title: t('fb.arrastarAltura', { h: campo.altura }),
              onpointerdown: (e) => iniciarRedimensionamento(e, campo, 'y', card, grade, badgeMedida)
            })
          );
        }

        grade.append(card);
      }
    }

    formBox.append(grade);

    if (cfg.exibirBotoes) {
      const fundoPri = contraste(coresGlobal.base, '#FFFFFF') >= 4.5 ? coresGlobal.base : coresGlobal.escura;
      const textoPri = contraste(fundoPri, '#FFFFFF') >= contraste(fundoPri, '#171717') ? '#FFFFFF' : '#171717';
      formBox.append(
        el(
          'div',
          { class: 'fb-canvas__acoes', style: { 'font-family': fonteCss } },
          el('span', { class: 'fb-canvas__btn fb-canvas__btn--sec', style: { 'border-radius': raio } }, cfg.textoLimpar || 'Limpar'),
          el('span', { class: 'fb-canvas__btn fb-canvas__btn--pri', style: { background: fundoPri, color: textoPri, 'border-radius': raio } }, cfg.textoEnviar || 'Enviar')
        )
      );
    }

    refs.palco.replaceChildren(formBox);
  }

  function renderizarCodigo() {
    const aparencia = obterAparencia();
    const yaml = gerarYamlFormulario(estado.config, aparencia);
    const resumo = resumirControlesFormulario(estado.config);
    const linhas = yaml.split('\n').length;

    refs.resumo.textContent = t('fb.resumo', { campos: resumo.campos, controles: resumo.controles, linhas });
    if (refs.nomeArquivo) refs.nomeArquivo.textContent = `${estado.config.nomeContainer || 'ctn_Formulario'}.yaml`;
    refs.avisoAnexos.hidden = !resumo.temAnexos;
    refs.codigo.replaceChildren(realcarYaml(yaml));
    refs.ultimoYaml = yaml;
    refs.ultimoResumo = resumo;
  }

  function renderizarCentro() {
    const ehPrevia = estado.modoCentro === 'previa';
    refs.btnPrevia.setAttribute('aria-pressed', String(ehPrevia));
    refs.btnCodigo.setAttribute('aria-pressed', String(!ehPrevia));
    refs.painelPrevia.hidden = !ehPrevia;
    refs.painelCodigo.hidden = ehPrevia;

    for (const btn of refs.btnsViewport) {
      btn.setAttribute('aria-pressed', String(btn.dataset.vp === estado.viewport));
    }

    renderizarPrevia();
    renderizarCodigo();
  }

  /* ---------- Inspetor enxuto (por campo ou container) ---------- */

  function grupoInput(rotulo, inputNo) {
    return el('label', { class: 'fb-insp__campo' }, el('span', { class: 'fb-insp__rotulo' }, rotulo), inputNo);
  }

  function grupoCheckbox(rotulo, checked, aoMudar) {
    return el(
      'label',
      { class: 'caixa fb-insp__check' },
      el('input', { type: 'checkbox', checked: Boolean(checked), onchange: (e) => aoMudar(e.target.checked) }),
      el('span', {}, rotulo)
    );
  }

  function grupoCor(rotulo, hexValor, aoMudar) {
    const hexAtual = corValida(hexValor) ? normalizarCor(hexValor) : '#E4610F';
    const seletor = el('input', { type: 'color', class: 'fb-insp__color-swatch', value: hexAtual.toLowerCase() });
    const texto = el('input', { type: 'text', class: 'fb-insp__input fb-insp__input--mono', maxlength: 7, value: hexAtual, spellcheck: 'false', autocomplete: 'off' });

    seletor.addEventListener('input', (e) => {
      const novo = e.target.value.toUpperCase();
      texto.value = novo;
      aoMudar(novo);
    });
    texto.addEventListener('input', (e) => {
      const bruto = e.target.value.trim();
      const cand = bruto.startsWith('#') ? bruto : `#${bruto}`;
      if (corValida(cand)) {
        seletor.value = cand.toLowerCase();
        aoMudar(cand.toUpperCase());
      }
    });
    return el('div', { class: 'fb-insp__campo' }, el('span', { class: 'fb-insp__rotulo' }, rotulo), el('div', { class: 'fb-insp__cor-linha' }, seletor, texto));
  }

  function renderizarInspetorCampo(campo) {
    if (!campo) return el('p', { class: 'fb-insp__vazio' }, t('fb.semCampo'));
    const def = TIPOS_CAMPO[campo.tipo] ?? TIPOS_CAMPO.texto;

    const secRotuloInfo = el(
      'div',
      { class: 'fb-insp__secao' },
      el('h3', { class: 'fb-insp__subtitulo' }, t('fb.secRotulo')),
      grupoInput(t('fb.nomeControle'), el('input', { type: 'text', class: 'fb-insp__input fb-insp__input--mono', value: campo.nomeControle, oninput: (e) => { campo.nomeControle = e.target.value; renderizarCodigo(); } })),
      grupoCheckbox(t('fb.exibirRotulo'), campo.exibirRotulo, (v) => {
        campo.exibirRotulo = v;
        renderizarInspetor();
        renderizarCentro();
      }),
      campo.exibirRotulo && grupoInput(t('fb.textoRotulo'), el('input', { type: 'text', class: 'fb-insp__input', value: campo.rotulo, oninput: (e) => { campo.rotulo = e.target.value; renderizarCentro(); } })),
      grupoCheckbox(t('fb.obrigatorio'), campo.obrigatorio, (v) => {
        campo.obrigatorio = v;
        renderizarCentro();
      }),
      grupoCheckbox(t('fb.exibirInfo'), campo.exibirInfo, (v) => {
        campo.exibirInfo = v;
        if (v) estado.infoAbertaId = campo.id;
        renderizarInspetor();
        renderizarCentro();
      }),
      campo.exibirInfo && grupoInput(t('fb.textoInfo'), el('textarea', {
        class: 'fb-insp__textarea',
        rows: 3,
        value: campo.textoInfo,
        oninput: (e) => {
          campo.textoInfo = e.target.value;
          estado.infoAbertaId = campo.id;
          renderizarCentro();
        }
      })),
      campo.exibirInfo && grupoCor(t('fb.corInfo'), campo.corInfoHex, (hex) => {
        campo.corInfoHex = hex;
        renderizarCentro();
      })
    );

    const secDimensoes = el(
      'div',
      { class: 'fb-insp__secao' },
      el('h3', { class: 'fb-insp__subtitulo' }, t('fb.secDimensoes')),
      el(
        'div',
        { class: 'fb-insp__linha-2' },
        grupoInput(
          t('fb.largura'),
          el(
            'select',
            { class: 'fb-insp__input', onchange: (e) => { campo.largura = e.target.value; renderizarCentro(); } },
            LARGURAS_RESPONSIVAS.map((l) => el('option', { value: l.id, selected: l.id === campo.largura }, l.rotulo[lang()]))
          )
        ),
        grupoInput(
          t('fb.altura'),
          el('input', { type: 'number', class: 'fb-insp__input', min: 28, max: 480, step: 2, value: campo.altura, oninput: (e) => { campo.altura = Number(e.target.value) || def.padrao.altura; renderizarCentro(); } })
        )
      )
    );

    const secDados = el('div', { class: 'fb-insp__secao' }, el('h3', { class: 'fb-insp__subtitulo' }, t('fb.secDados')));

    if (campo.tipo === 'texto' || campo.tipo === 'multilinha') {
      secDados.append(
        grupoInput(t('fb.placeholder'), el('input', { type: 'text', class: 'fb-insp__input', value: campo.placeholder, oninput: (e) => { campo.placeholder = e.target.value; renderizarCentro(); } })),
        grupoInput(t('fb.valorPadrao'), el('input', { type: 'text', class: 'fb-insp__input', value: campo.valorPadrao, oninput: (e) => { campo.valorPadrao = e.target.value; renderizarCentro(); } })),
        campo.tipo === 'texto' && grupoInput(
          t('fb.modoTexto'),
          el(
            'select',
            { class: 'fb-insp__input', onchange: (e) => { campo.modoTexto = e.target.value; renderizarCentro(); } },
            ['SingleLine', 'Password', 'Search'].map((m) => el('option', { value: m, selected: m === campo.modoTexto }, m))
          )
        )
      );
    } else if (campo.tipo === 'numero') {
      secDados.append(
        grupoInput(t('fb.valorPadrao'), el('input', { type: 'number', class: 'fb-insp__input', value: campo.valorPadrao, oninput: (e) => { campo.valorPadrao = e.target.value; renderizarCentro(); } })),
        el(
          'div',
          { class: 'fb-insp__linha-2' },
          grupoInput(t('fb.min'), el('input', { type: 'number', class: 'fb-insp__input', value: campo.min, oninput: (e) => { campo.min = Number(e.target.value); renderizarCentro(); } })),
          grupoInput(t('fb.max'), el('input', { type: 'number', class: 'fb-insp__input', value: campo.max, oninput: (e) => { campo.max = Number(e.target.value); renderizarCentro(); } }))
        ),
        el(
          'div',
          { class: 'fb-insp__linha-2' },
          grupoInput(t('fb.step'), el('input', { type: 'number', class: 'fb-insp__input', step: 'any', min: 0.01, value: campo.step, oninput: (e) => { campo.step = Number(e.target.value) || 1; renderizarCentro(); } })),
          grupoInput(t('fb.precision'), el('input', { type: 'number', class: 'fb-insp__input', min: 0, max: 3, value: campo.precision, oninput: (e) => { campo.precision = Number(e.target.value) || 0; renderizarCentro(); } }))
        )
      );
    } else if (campo.tipo === 'dropdown' || campo.tipo === 'combobox' || campo.tipo === 'radio') {
      secDados.append(
        grupoInput(t('fb.opcoes'), el('textarea', {
          class: 'fb-insp__textarea',
          rows: 4,
          value: campo.opcoes.join('\n'),
          oninput: (e) => { campo.opcoes = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean); renderizarCentro(); }
        })),
        grupoInput(t('fb.opcaoPadrao'), el('input', { type: 'text', class: 'fb-insp__input', value: campo.opcaoPadrao, oninput: (e) => { campo.opcaoPadrao = e.target.value; renderizarCentro(); } }))
      );
      if (campo.tipo === 'dropdown' || campo.tipo === 'combobox') {
        secDados.append(
          grupoInput(t('fb.placeholder'), el('input', { type: 'text', class: 'fb-insp__input', value: campo.placeholder, oninput: (e) => { campo.placeholder = e.target.value; renderizarCentro(); } }))
        );
      }
      if (campo.tipo === 'combobox') {
        secDados.append(
          grupoCheckbox(t('fb.multiSelecao'), campo.multiSelecao, (v) => { campo.multiSelecao = v; renderizarCentro(); }),
          grupoCheckbox(t('fb.pesquisavel'), campo.pesquisavel, (v) => { campo.pesquisavel = v; renderizarCentro(); })
        );
      }
      if (campo.tipo === 'radio') {
        secDados.append(
          grupoInput(t('fb.layoutRadio'), el('select', { class: 'fb-insp__input', onchange: (e) => { campo.layoutRadio = e.target.value; renderizarCentro(); } }, ['Vertical', 'Horizontal'].map((l) => el('option', { value: l, selected: l === campo.layoutRadio }, l))))
        );
      }
    } else if (campo.tipo === 'checkbox' || campo.tipo === 'toggle') {
      secDados.append(
        grupoInput(t('fb.textoInterno'), el('input', { type: 'text', class: 'fb-insp__input', value: campo.textoInterno, oninput: (e) => { campo.textoInterno = e.target.value; renderizarCentro(); } })),
        grupoCheckbox(t('fb.marcado'), campo.marcado, (v) => { campo.marcado = v; renderizarCentro(); }),
        campo.tipo === 'toggle' && grupoInput(t('fb.posicaoRotulo'), el('select', { class: 'fb-insp__input', onchange: (e) => { campo.posicaoRotulo = e.target.value; renderizarCentro(); } }, ['After', 'Before'].map((p) => el('option', { value: p, selected: p === campo.posicaoRotulo }, p))))
      );
    } else if (campo.tipo === 'data') {
      secDados.append(
        grupoCheckbox(t('fb.usarHoje'), campo.usarHoje, (v) => { campo.usarHoje = v; renderizarCentro(); }),
        grupoInput(t('fb.formatoData'), el('input', { type: 'text', class: 'fb-insp__input fb-insp__input--mono', value: campo.formatoData, oninput: (e) => { campo.formatoData = e.target.value; renderizarCentro(); } }))
      );
    } else if (campo.tipo === 'anexos') {
      secDados.append(
        el(
          'div',
          { class: 'fb-insp__linha-2' },
          grupoInput(t('fb.maxAnexos'), el('input', { type: 'number', class: 'fb-insp__input', min: 1, max: 50, value: campo.maxAnexos, oninput: (e) => { campo.maxAnexos = Number(e.target.value) || 5; renderizarCentro(); } })),
          grupoInput(t('fb.maxTamanhoMb'), el('input', { type: 'number', class: 'fb-insp__input', min: 1, max: 100, value: campo.maxTamanhoMb, oninput: (e) => { campo.maxTamanhoMb = Number(e.target.value) || 10; renderizarCentro(); } }))
        ),
        grupoInput(t('fb.tiposAceitos'), el('input', {
          type: 'text',
          class: 'fb-insp__input fb-insp__input--mono',
          value: (campo.tiposAceitos || []).join(', '),
          oninput: (e) => {
            campo.tiposAceitos = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
            renderizarCentro();
          }
        })),
        grupoCheckbox(t('fb.mostrarRodape'), campo.mostrarRodape !== false, (v) => {
          campo.mostrarRodape = v;
          renderizarCentro();
        })
      );
    }

    return el('div', { class: 'fb-insp__pilha' }, secRotuloInfo, secDimensoes, secDados);
  }

  function renderizarInspetorContainer() {
    const cfg = estado.config;
    return el(
      'div',
      { class: 'fb-insp__pilha' },
      el(
        'div',
        { class: 'fb-insp__secao' },
        el('h3', { class: 'fb-insp__subtitulo' }, t('fb.secContainer')),
        grupoInput(t('fb.nomeContainer'), el('input', { type: 'text', class: 'fb-insp__input fb-insp__input--mono', value: cfg.nomeContainer, oninput: (e) => { cfg.nomeContainer = e.target.value; renderizarCentro(); } })),
        el(
          'div',
          { class: 'fb-insp__linha-2' },
          grupoInput(t('fb.gap'), el('input', { type: 'number', class: 'fb-insp__input', min: 0, max: 48, value: cfg.gap, oninput: (e) => { cfg.gap = Number(e.target.value) || 0; renderizarCentro(); } })),
          grupoInput(t('fb.padding'), el('input', { type: 'number', class: 'fb-insp__input', min: 0, max: 64, value: cfg.padding, oninput: (e) => { cfg.padding = Number(e.target.value) || 0; renderizarCentro(); } }))
        ),
        grupoCor(t('fb.fundoCor'), cfg.fundoHex, (hex) => { cfg.fundoHex = hex; renderizarCentro(); }),
        grupoCor(t('fb.bordaCor'), cfg.bordaHex, (hex) => { cfg.bordaHex = hex; renderizarCentro(); }),
        grupoInput(t('fb.sombra'), el('select', { class: 'fb-insp__input', onchange: (e) => { cfg.sombra = e.target.value; renderizarCentro(); } }, ['None', 'Light', 'Regular', 'Bold'].map((s) => el('option', { value: s, selected: s === cfg.sombra }, s))))
      ),
      el(
        'div',
        { class: 'fb-insp__secao' },
        el('h3', { class: 'fb-insp__subtitulo' }, t('fb.secCabecalho')),
        grupoCheckbox(t('fb.exibirCabecalho'), cfg.exibirCabecalho, (v) => { cfg.exibirCabecalho = v; renderizarInspetor(); renderizarCentro(); }),
        cfg.exibirCabecalho && grupoInput(t('fb.tituloForm'), el('input', { type: 'text', class: 'fb-insp__input', value: cfg.titulo, oninput: (e) => { cfg.titulo = e.target.value; renderizarCentro(); } })),
        cfg.exibirCabecalho && grupoInput(t('fb.subtituloForm'), el('input', { type: 'text', class: 'fb-insp__input', value: cfg.subtitulo, oninput: (e) => { cfg.subtitulo = e.target.value; renderizarCentro(); } })),
        grupoCheckbox(t('fb.exibirBotoes'), cfg.exibirBotoes, (v) => { cfg.exibirBotoes = v; renderizarInspetor(); renderizarCentro(); }),
        cfg.exibirBotoes && el(
          'div',
          { class: 'fb-insp__linha-2' },
          grupoInput(t('fb.textoEnviar'), el('input', { type: 'text', class: 'fb-insp__input', value: cfg.textoEnviar, oninput: (e) => { cfg.textoEnviar = e.target.value; renderizarCentro(); } })),
          grupoInput(t('fb.textoLimpar'), el('input', { type: 'text', class: 'fb-insp__input', value: cfg.textoLimpar, oninput: (e) => { cfg.textoLimpar = e.target.value; renderizarCentro(); } }))
        )
      )
    );
  }

  function renderizarInspetor() {
    const ehCampo = estado.abaInspetor === 'campo';
    refs.tabCampo.setAttribute('aria-pressed', String(ehCampo));
    refs.tabContainer.setAttribute('aria-pressed', String(!ehCampo));
    refs.corpoInspetor.replaceChildren(ehCampo ? renderizarInspetorCampo(campoSelecionado()) : renderizarInspetorContainer());
  }

  function montarEsqueleto() {
    const paleta = el('div', { class: 'fb-paleta' });

    const btnExemplo = el(
      'button',
      {
        type: 'button',
        class: 'botao botao--secundario fb-btn-sm',
        onclick: () => {
          estado.config.campos = camposExemploFormulario();
          estado.selecionadoId = estado.config.campos[0]?.id ?? null;
          estado.abaInspetor = 'campo';
          renderizarTudo();
        }
      },
      t('fb.exemplo')
    );
    const btnLimpar = el(
      'button',
      {
        type: 'button',
        class: 'botao-texto',
        onclick: () => {
          estado.config.campos = [];
          estado.selecionadoId = null;
          estado.infoAbertaId = null;
          renderizarTudo();
        }
      },
      t('fb.limpar')
    );

    const lateral = el(
      'aside',
      { class: 'fb-lateral' },
      el(
        'div',
        { class: 'fb-bloco' },
        el('div', { class: 'fb-bloco__topo' }, el('h2', { class: 'fb-bloco__titulo' }, t('fb.paletaTitulo')), el('div', { class: 'fb-bloco__acoes' }, btnExemplo, btnLimpar)),
        el('p', { class: 'fb-paleta__dica' }, t('fb.paletaDica')),
        paleta
      )
    );

    const btnPrevia = el('button', { type: 'button', class: 'segmentado__opcao', 'aria-pressed': 'true', onclick: () => { estado.modoCentro = 'previa'; renderizarCentro(); } }, t('fb.modoPrevia'));
    const btnCodigo = el('button', { type: 'button', class: 'segmentado__opcao', 'aria-pressed': 'false', onclick: () => { estado.modoCentro = 'codigo'; renderizarCentro(); } }, t('fb.modoCodigo'));

    const btnsViewport = [
      { vp: 'desktop', chave: 'fb.vpDesktop' },
      { vp: 'tablet', chave: 'fb.vpTablet' },
      { vp: 'mobile', chave: 'fb.vpMobile' }
    ].map(({ vp, chave }) =>
      el('button', { type: 'button', class: 'segmentado__opcao', dataset: { vp }, 'aria-pressed': String(vp === 'desktop'), onclick: () => { estado.viewport = vp; renderizarCentro(); } }, t(chave))
    );

    const btnCopiar = el(
      'button',
      {
        type: 'button',
        class: 'botao botao--primario',
        'data-icone': 'copiar',
        onclick: async () => {
          const yaml = refs.ultimoYaml || gerarYamlFormulario(estado.config, obterAparencia());
          const ok = await copiarTexto(yaml);
          sinalizarCopia(btnCopiar, ok, { rotuloOk: t('copiar.copiado'), rotuloErro: t('copiar.erro'), rotuloPadrao: t('fb.copiarYaml') });
          if (ok) anunciar(t('fb.anuncioCopiado', { n: refs.ultimoResumo?.controles ?? 0 }));
          else {
            estado.modoCentro = 'codigo';
            renderizarCentro();
            selecionarConteudo(refs.codigo);
            anunciar(t('copiar.bloqueado'));
          }
        }
      },
      icone('copiar'),
      el('span', { class: 'botao__rotulo' }, t('fb.copiarYaml'))
    );

    const resumo = el('span', { class: 'fb-barra__resumo' });
    const palco = el('div', { class: 'fb-palco' });
    const painelPrevia = el('div', { class: 'fb-centro__painel' }, el('div', { class: 'fb-vp-barra' }, el('div', { class: 'segmentado', role: 'group' }, ...btnsViewport), resumo), palco);

    const codigo = el('code', { class: 'codigo__conteudo' });
    const nomeArquivo = el('span', { class: 'codigo__arquivo' }, `${estado.config.nomeContainer || 'ctn_Formulario'}.yaml`);
    const avisoAnexos = el('p', { class: 'mensagem mensagem--aviso', hidden: true }, t('fb.avisoAnexos'));
    const painelCodigo = el(
      'div',
      { class: 'fb-centro__painel', hidden: true },
      el('div', { class: 'codigo' }, el('div', { class: 'codigo__barra' }, nomeArquivo, el('span', { class: 'codigo__meta' }, t('dlg.dica'))), el('pre', { class: 'codigo__pre', tabindex: '0' }, codigo))
    );

    const centro = el(
      'div',
      { class: 'fb-centro' },
      el('div', { class: 'fb-centro__barra' }, el('div', { class: 'segmentado', role: 'group' }, btnPrevia, btnCodigo), btnCopiar),
      el('p', { class: 'nota fb-nota' }, t('fb.avisoModernos')),
      avisoAnexos,
      painelPrevia,
      painelCodigo
    );

    const tabCampo = el('button', { type: 'button', class: 'segmentado__opcao', 'aria-pressed': 'true', onclick: () => { estado.abaInspetor = 'campo'; renderizarInspetor(); } }, t('fb.tabCampo'));
    const tabContainer = el('button', { type: 'button', class: 'segmentado__opcao', 'aria-pressed': 'false', onclick: () => { estado.abaInspetor = 'container'; renderizarInspetor(); } }, t('fb.tabContainer'));
    const corpoInspetor = el('div', { class: 'fb-insp__corpo' });

    const inspetor = el(
      'aside',
      { class: 'fb-inspetor' },
      el('div', { class: 'fb-inspetor__topo' }, el('div', { class: 'segmentado fb-inspetor__abas', role: 'group' }, tabCampo, tabContainer)),
      corpoInspetor
    );

    raiz.replaceChildren(lateral, centro, inspetor);

    refs = {
      paleta,
      palco,
      painelPrevia,
      painelCodigo,
      btnPrevia,
      btnCodigo,
      btnsViewport,
      btnCopiar,
      resumo,
      nomeArquivo,
      codigo,
      avisoAnexos,
      tabCampo,
      tabContainer,
      corpoInspetor,
      ultimoYaml: '',
      ultimoResumo: null
    };
  }

  function renderizarTudo() {
    renderizarBarraGlobal();
    renderizarPaleta();
    renderizarCentro();
    renderizarInspetor();
  }

  montarAparencia();
  montarEsqueleto();
  renderizarTudo();

  aoMudarIdioma(() => {
    montarAparencia();
    montarEsqueleto();
    renderizarTudo();
  });

  return {
    sincronizarAparencia: (nova) => {
      controleAparencia?.sincronizar(nova);
      renderizarCentro();
    }
  };
}
