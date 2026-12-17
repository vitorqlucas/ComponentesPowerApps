// Construtor de Formulário Power Apps: catálogo de campos modernos (GA), estilo global
// dos inputs, botão informativo (ModernInformationButton@1.0.3) e gerador de YAML
// com container responsivo em linhas (GroupContainer@1.5.0, Variant: AutoLayout).
// Módulo puro (sem DOM): também roda no Node para os testes.

import { aplicarTokens, normalizarCor, corValida, rgbaFx } from './yaml-template.js';

export const FONTES_POWER_APPS = [
  { id: 'arial', rotulo: { pt: 'Arial (padrão)', en: 'Arial (default)' }, fx: 'Font.Arial' },
  { id: 'tema', rotulo: { pt: 'Tema do app', en: 'App theme' }, fx: '' },
  { id: 'segoe', rotulo: { pt: 'Segoe UI', en: 'Segoe UI' }, fx: "Font.'Segoe UI'" },
  { id: 'opensans', rotulo: { pt: 'Open Sans', en: 'Open Sans' }, fx: "Font.'Open Sans'" },
  { id: 'lato', rotulo: { pt: 'Lato', en: 'Lato' }, fx: 'Font.Lato' },
  { id: 'verdana', rotulo: { pt: 'Verdana', en: 'Verdana' }, fx: 'Font.Verdana' }
];

export const LARGURAS_RESPONSIVAS = [
  { id: '100', rotulo: { pt: '100%', en: '100%' }, fillPortions: 1, minWidth: 240, fullWidth: true, cols: 12 },
  { id: '66', rotulo: { pt: '66%', en: '66%' }, fillPortions: 2, minWidth: 280, fullWidth: false, cols: 8 },
  { id: '50', rotulo: { pt: '50%', en: '50%' }, fillPortions: 1, minWidth: 240, fullWidth: false, cols: 6 },
  { id: '33', rotulo: { pt: '33%', en: '33%' }, fillPortions: 1, minWidth: 170, fullWidth: false, cols: 4 },
  { id: '25', rotulo: { pt: '25%', en: '25%' }, fillPortions: 1, minWidth: 140, fullWidth: false, cols: 3 }
];

export const PESOS_TEXTO = [
  { id: 'Normal', labelWeight: 'Regular', rotulo: { pt: 'Normal', en: 'Normal' } },
  { id: 'Medium', labelWeight: 'Medium', rotulo: { pt: 'Médio', en: 'Medium' } },
  { id: 'Semibold', labelWeight: 'Semibold', rotulo: { pt: 'Seminegrito', en: 'Semibold' } },
  { id: 'Bold', labelWeight: 'Bold', rotulo: { pt: 'Negrito', en: 'Bold' } }
];

export const ALINHAMENTOS_TEXTO = [
  { id: 'Left', labelAlign: 'Start', rotulo: { pt: 'Esquerda', en: 'Left' } },
  { id: 'Center', labelAlign: 'Center', rotulo: { pt: 'Centro', en: 'Center' } },
  { id: 'Right', labelAlign: 'End', rotulo: { pt: 'Direita', en: 'Right' } }
];

export const ESTILOS_BORDA = ['Solid', 'Dashed', 'Dotted', 'None'];

export const TIPOS_CAMPO = {
  texto: {
    tipo: 'texto',
    prefixo: 'inp',
    controle: 'ModernTextInput@1.1.4',
    nome: { pt: 'Texto simples', en: 'Text input' },
    padrao: {
      rotulo: 'Nome completo',
      placeholder: 'Ex.: Maria Silva',
      valorPadrao: '',
      largura: '50',
      altura: 40,
      modoTexto: 'SingleLine'
    }
  },
  multilinha: {
    tipo: 'multilinha',
    prefixo: 'inp',
    controle: 'ModernTextInput@1.1.4',
    nome: { pt: 'Múltiplas linhas', en: 'Multiline text' },
    padrao: {
      rotulo: 'Descrição',
      placeholder: 'Descreva os detalhes da solicitação...',
      valorPadrao: '',
      largura: '100',
      altura: 112,
      modoTexto: 'Multiline'
    }
  },
  numero: {
    tipo: 'numero',
    prefixo: 'num',
    controle: 'ModernNumberInput@1.1.3',
    nome: { pt: 'Input numérico', en: 'Number input' },
    padrao: {
      rotulo: 'Quantidade',
      valorPadrao: '1',
      largura: '33',
      altura: 40,
      min: 0,
      max: 9999,
      step: 1,
      precision: 0
    }
  },
  dropdown: {
    tipo: 'dropdown',
    prefixo: 'cmb',
    controle: 'ModernCombobox@1.1.3',
    nome: { pt: 'Caixa de seleção (Dropdown)', en: 'Dropdown' },
    padrao: {
      rotulo: 'Categoria',
      placeholder: 'Selecione uma opção',
      largura: '50',
      altura: 40,
      opcoes: ['Infraestrutura', 'Meio Ambiente', 'Edificações', 'Mobilidade'],
      opcaoPadrao: '',
      multiSelecao: false,
      pesquisavel: false
    }
  },
  combobox: {
    tipo: 'combobox',
    prefixo: 'cmb',
    controle: 'ModernCombobox@1.1.3',
    nome: { pt: 'Seleção pesquisável (ComboBox)', en: 'Combo box' },
    padrao: {
      rotulo: 'Responsáveis',
      placeholder: 'Buscar opções...',
      largura: '50',
      altura: 40,
      opcoes: ['Engenharia', 'Qualidade', 'Segurança', 'Financeiro'],
      opcaoPadrao: '',
      multiSelecao: true,
      pesquisavel: true
    }
  },
  checkbox: {
    tipo: 'checkbox',
    prefixo: 'chk',
    controle: 'ModernCheckbox@1.0.2',
    nome: { pt: 'Caixa de marcação (CheckBox)', en: 'Check box' },
    padrao: {
      rotulo: 'Confirmação',
      textoInterno: 'Li e concordo com os termos da solicitação',
      largura: '100',
      altura: 36,
      marcado: false
    }
  },
  data: {
    tipo: 'data',
    prefixo: 'dtp',
    controle: 'ModernDatePicker@1.0.2',
    nome: { pt: 'Seleção de data', en: 'Date picker' },
    padrao: {
      rotulo: 'Data prevista',
      placeholder: 'dd/mm/aaaa',
      largura: '33',
      altura: 40,
      usarHoje: true,
      formatoData: 'dd/mm/yyyy'
    }
  },
  toggle: {
    tipo: 'toggle',
    prefixo: 'tgl',
    controle: 'ModernToggle@1.0.1',
    nome: { pt: 'Toggle (Alternador)', en: 'Toggle' },
    padrao: {
      rotulo: 'Ativar notificação',
      textoInterno: 'Receber atualizações por e-mail',
      largura: '50',
      altura: 40,
      marcado: false,
      posicaoRotulo: 'After'
    }
  },
  radio: {
    tipo: 'radio',
    prefixo: 'rad',
    controle: 'ModernRadio@1.0.2',
    nome: { pt: 'Radio (Escolha única)', en: 'Radio' },
    padrao: {
      rotulo: 'Prioridade',
      largura: '50',
      altura: 108,
      opcoes: ['Baixa', 'Média', 'Alta'],
      opcaoPadrao: 'Média',
      layoutRadio: 'Vertical'
    }
  },
  anexos: {
    tipo: 'anexos',
    prefixo: 'att',
    controle: 'ModernAttachments@1.5.0',
    nome: { pt: 'Anexos', en: 'Attachments' },
    padrao: {
      rotulo: 'Documentos comprobatórios',
      largura: '100',
      altura: 176,
      maxAnexos: 5,
      maxTamanhoMb: 10,
      tiposAceitos: ['.pdf', '.docx', '.png', '.jpg'],
      mostrarRodape: true
    }
  }
};

export function estiloGlobalPadrao() {
  return {
    fonte: 'arial',
    tamanhoFonte: 14,
    alinhamento: 'Left',
    corTextoHex: '#171717',
    corPreenchimentoHex: '#FFFFFF',
    espessuraFonte: 'Normal',
    bordaCorHex: '#D4D4D4',
    bordaEstilo: 'Solid',
    bordaEspessura: 1
  };
}

export function configFormularioPadrao() {
  return {
    nomeContainer: 'ctn_Formulario',
    exibirCabecalho: true,
    titulo: 'Nova solicitação',
    subtitulo: 'Preencha os campos abaixo para registrar o pedido.',
    gap: 16,
    padding: 24,
    fundoHex: '#FFFFFF',
    bordaHex: '#E5E5E5',
    sombra: 'Light',
    exibirBotoes: true,
    textoEnviar: 'Enviar',
    textoLimpar: 'Limpar',
    estiloGlobal: estiloGlobalPadrao(),
    campos: []
  };
}

export function criarCampoFormulario(tipo, indice = 1) {
  const def = TIPOS_CAMPO[tipo] ?? TIPOS_CAMPO.texto;
  const sufixo = String(indice).padStart(2, '0');
  const baseNome = sanitizarIdentificador(`${def.prefixo}_${def.tipo}_${sufixo}`, `${def.prefixo}_Campo_${sufixo}`);
  return {
    id: `campo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tipo: def.tipo,
    nomeControle: baseNome,
    exibirRotulo: true,
    rotulo: def.padrao.rotulo,
    obrigatorio: false,
    exibirInfo: false,
    textoInfo: 'Informe aqui os dados correspondentes a este campo.',
    corInfoHex: '#E4610F',
    largura: def.padrao.largura,
    altura: def.padrao.altura,
    // Específicos do tipo
    placeholder: def.padrao.placeholder ?? '',
    valorPadrao: def.padrao.valorPadrao ?? '',
    modoTexto: def.padrao.modoTexto ?? 'SingleLine',
    min: def.padrao.min ?? 0,
    max: def.padrao.max ?? 9999,
    step: def.padrao.step ?? 1,
    precision: def.padrao.precision ?? 0,
    opcoes: Array.isArray(def.padrao.opcoes) ? [...def.padrao.opcoes] : ['Opção 1', 'Opção 2'],
    opcaoPadrao: def.padrao.opcaoPadrao ?? '',
    multiSelecao: Boolean(def.padrao.multiSelecao),
    pesquisavel: def.padrao.pesquisavel !== false,
    textoInterno: def.padrao.textoInterno ?? def.padrao.rotulo,
    marcado: Boolean(def.padrao.marcado),
    posicaoRotulo: def.padrao.posicaoRotulo ?? 'After',
    usarHoje: Boolean(def.padrao.usarHoje),
    formatoData: def.padrao.formatoData ?? 'dd/mm/yyyy',
    layoutRadio: def.padrao.layoutRadio ?? 'Vertical',
    maxAnexos: def.padrao.maxAnexos ?? 5,
    maxTamanhoMb: def.padrao.maxTamanhoMb ?? 10,
    tiposAceitos: Array.isArray(def.padrao.tiposAceitos) ? [...def.padrao.tiposAceitos] : ['.pdf', '.docx'],
    mostrarRodape: def.padrao.mostrarRodape !== false
  };
}

export function camposExemploFormulario() {
  const c1 = {
    ...criarCampoFormulario('texto', 1),
    nomeControle: 'inp_Solicitante',
    rotulo: 'Nome do solicitante',
    placeholder: 'Ex.: Ana Paula Costa',
    obrigatorio: true,
    exibirInfo: true,
    textoInfo: 'Informe o nome completo do responsável pela solicitação.',
    largura: '50'
  };
  const c2 = {
    ...criarCampoFormulario('data', 2),
    nomeControle: 'dtp_Prazo',
    rotulo: 'Data limite',
    largura: '50',
    usarHoje: true
  };
  const c3 = {
    ...criarCampoFormulario('dropdown', 3),
    nomeControle: 'cmb_Departamento',
    rotulo: 'Área',
    opcoes: ['Engenharia', 'Operações', 'TI', 'Suprimentos'],
    largura: '50',
    obrigatorio: true
  };
  const c4 = {
    ...criarCampoFormulario('numero', 4),
    nomeControle: 'num_Estimativa',
    rotulo: 'Valor estimado (horas)',
    min: 1,
    max: 500,
    step: 1,
    largura: '50'
  };
  const c5 = {
    ...criarCampoFormulario('multilinha', 5),
    nomeControle: 'inp_Escopo',
    rotulo: 'Descrição da demanda',
    placeholder: 'Detalhe o objetivo e os entregáveis esperados.',
    largura: '100',
    altura: 108
  };
  const c6 = {
    ...criarCampoFormulario('radio', 6),
    nomeControle: 'rad_Prioridade',
    rotulo: 'Prioridade',
    opcoes: ['Normal', 'Alta', 'Urgente'],
    opcaoPadrao: 'Normal',
    layoutRadio: 'Horizontal',
    largura: '50',
    altura: 64
  };
  const c7 = {
    ...criarCampoFormulario('toggle', 7),
    nomeControle: 'tgl_Notificar',
    rotulo: 'Notificações',
    textoInterno: 'Enviar cópia para meu e-mail',
    marcado: true,
    largura: '50',
    altura: 40
  };
  const c8 = {
    ...criarCampoFormulario('anexos', 8),
    nomeControle: 'att_Documentos',
    rotulo: 'Anexos de apoio',
    largura: '100',
    altura: 176
  };
  return [c1, c2, c3, c4, c5, c6, c7, c8];
}

export function encontrarLargura(id) {
  return LARGURAS_RESPONSIVAS.find((l) => l.id === String(id)) ?? LARGURAS_RESPONSIVAS[0];
}

export function encontrarFonte(id) {
  return FONTES_POWER_APPS.find((f) => f.id === id) ?? FONTES_POWER_APPS.find((f) => f.id === 'arial') ?? FONTES_POWER_APPS[0];
}

export function sanitizarIdentificador(texto, reserva = 'ctrl_Campo') {
  const semAcento = String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  const base = semAcento || reserva;
  return /^[A-Za-z]/.test(base) ? base.slice(0, 48) : `c_${base}`.slice(0, 48);
}

function garantirNomeUnico(nomeDesejado, usados, reserva) {
  const base = sanitizarIdentificador(nomeDesejado, reserva);
  if (!usados.has(base)) {
    usados.add(base);
    return base;
  }
  let n = 2;
  while (usados.has(`${base}_${n}`)) n++;
  const unico = `${base}_${n}`;
  usados.add(unico);
  return unico;
}

function strFx(texto) {
  return `"${String(texto ?? '').replace(/\r?\n/g, ' ').replace(/"/g, '""')}"`;
}

function corOuRgba(hex, padraoHex = '#FFFFFF') {
  return corValida(hex) ? rgbaFx(normalizarCor(hex)) : rgbaFx(padraoHex);
}

function numeroLimitado(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function propYaml(indent, chave, formula) {
  const espacos = ' '.repeat(indent);
  const texto = String(formula ?? '');
  if (texto.includes('\n')) {
    const linhas = texto.split('\n').map((l, idx) => `${espacos}  ${idx === 0 ? `=${l}` : l}`);
    return [`${espacos}${chave}: |-`, ...linhas];
  }
  if (/[:#]/.test(texto)) {
    return [`${espacos}${chave}: |-`, `${espacos}  =${texto}`];
  }
  return [`${espacos}${chave}: =${texto}`];
}

function listaItensFx(opcoes, reserva = ['Opção 1', 'Opção 2']) {
  const limpas = (Array.isArray(opcoes) ? opcoes : [])
    .map((o) => String(o ?? '').trim())
    .filter(Boolean);
  const finais = limpas.length ? limpas : reserva;
  return `[${finais.map((o) => strFx(o)).join(', ')}]`;
}

function gerarPropriedadesControle(campo, globalEstilo) {
  const tipo = TIPOS_CAMPO[campo.tipo] ? campo.tipo : 'texto';
  const est = { ...estiloGlobalPadrao(), ...globalEstilo };
  const altura = numeroLimitado(campo.altura, 28, 480, TIPOS_CAMPO[tipo].padrao.altura);
  const tamFonte = numeroLimitado(est.tamanhoFonte, 10, 36, 14);
  const fonte = encontrarFonte(est.fonte);
  const alignObj = ALINHAMENTOS_TEXTO.find((a) => a.id === est.alinhamento) ?? ALINHAMENTOS_TEXTO[0];
  const pesoObj = PESOS_TEXTO.find((p) => p.id === est.espessuraFonte) ?? PESOS_TEXTO[0];
  const corTexto = corOuRgba(est.corTextoHex, '#171717');
  const corFill = corOuRgba(est.corPreenchimentoHex, '#FFFFFF');
  const bordaCor = corOuRgba(est.bordaCorHex, '#D4D4D4');
  const bordaEstilo = ESTILOS_BORDA.includes(est.bordaEstilo) ? est.bordaEstilo : 'Solid';
  const bordaEspessura = bordaEstilo === 'None' ? 0 : numeroLimitado(est.bordaEspessura, 0, 8, 1);
  const acessivel = strFx(campo.rotulo || campo.nomeControle);

  const props = [];
  const add = (k, v) => props.push([k, v]);

  const adicionarRaio = (valor = '__RAIO__') => {
    add('RadiusBottomLeft', valor);
    add('RadiusBottomRight', valor);
    add('RadiusTopLeft', valor);
    add('RadiusTopRight', valor);
  };

  const adicionarBorda = (comRaio = true) => {
    add('BorderColor', bordaCor);
    add('BorderStyle', `BorderStyle.${bordaEstilo}`);
    add('BorderThickness', String(bordaEspessura));
    if (comRaio) adicionarRaio();
  };

  const finalizarProps = () => {
    add('LayoutMinWidth', '0');
    add('Width', 'Parent.Width - 4');
    return props;
  };

  // ModernTextInput@1.1.4 (GA): usa Color, Default, Self.Text, Type, Radius* e ValidationState.*
  if (tipo === 'texto' || tipo === 'multilinha') {
    const modo = tipo === 'multilinha'
      ? 'Multiline'
      : (['SingleLine', 'Password', 'Search'].includes(campo.modoTexto)
        ? campo.modoTexto
        : 'SingleLine');
    add('AccessibleLabel', acessivel);
    if (alignObj.id !== 'Left') add('Align', `Align.${alignObj.id}`);
    add('AlignInContainer', 'AlignInContainer.Stretch');
    add('Appearance', 'Appearance.Outline');
    add('BasePaletteColor', '__COR__');
    adicionarBorda();
    add('Color', corTexto);
    if (campo.valorPadrao) add('Default', strFx(campo.valorPadrao));
    add('Fill', corFill);
    if (fonte.fx) add('Font', fonte.fx);
    if (pesoObj.id !== 'Normal') add('FontWeight', `FontWeight.${pesoObj.id}`);
    add('Height', String(altura));
    add('MaxLength', '-1');
    if (campo.placeholder) add('Placeholder', strFx(campo.placeholder));
    add('Required', campo.obrigatorio ? 'true' : 'false');
    add('Size', String(tamFonte));
    add('TriggerOutput', 'TriggerOutput.FocusOut');
    if (modo !== 'SingleLine') add('Type', `TextInputType.${modo}`);
    add('ValidationState', campo.obrigatorio
      ? 'If(IsBlank(Self.Text), ValidationState.Error, ValidationState.None)'
      : 'ValidationState.None');
    return finalizarProps();
  }

  // ModernNumberInput@1.1.3 (GA): usa Appearance.*, Default, DecimalPrecision.*, Radius* e ValidationState.*
  if (tipo === 'numero') {
    const min = numeroLimitado(campo.min, -1000000, 1000000, 0);
    const max = numeroLimitado(campo.max, min, 10000000, Math.max(min, 9999));
    const step = numeroLimitado(campo.step, 0.01, 10000, 1);
    const precision = numeroLimitado(campo.precision, 0, 3, 0);
    const valNum = Number(campo.valorPadrao);
    add('AccessibleLabel', acessivel);
    add('AlignInContainer', 'AlignInContainer.Stretch');
    add('Appearance', 'Appearance.Outline');
    add('BasePaletteColor', '__COR__');
    adicionarBorda();
    add('Default', Number.isFinite(valNum) ? String(valNum) : '0');
    add('Height', String(altura));
    add('Max', String(max));
    add('Min', String(min));
    add('Precision', `DecimalPrecision.'${precision}'`);
    add('Size', String(tamFonte));
    if (step !== 1) add('Step', String(step));
    add('ValidationState', campo.obrigatorio
      ? 'If(IsBlank(Self.Value), ValidationState.Error, ValidationState.None)'
      : 'ValidationState.None');
    return finalizarProps();
  }

  // ModernCombobox@1.1.3 (Dropdown e ComboBox): exige ItemDisplayText: =ThisItem.Value para array de textos
  if (tipo === 'dropdown' || tipo === 'combobox') {
    const opcoes = listaItensFx(campo.opcoes);
    const padrao = String(campo.opcaoPadrao ?? '').trim();
    const multi = tipo === 'combobox' ? Boolean(campo.multiSelecao) : false;
    const pesq = tipo === 'combobox' ? campo.pesquisavel !== false : false;
    add('AccessibleLabel', acessivel);
    add('AlignInContainer', 'AlignInContainer.Stretch');
    add('Appearance', 'Appearance.Outline');
    add('BasePaletteColor', '__COR__');
    adicionarBorda(false);
    add('Color', corTexto);
    if (padrao) add('DefaultSelectedItems', `[${strFx(padrao)}]`);
    add('DisplayMode', 'DisplayMode.Edit');
    add('Fill', corFill);
    if (fonte.fx) add('Font', fonte.fx);
    add('FontWeight', `FontWeight.${pesoObj.id}`);
    add('Height', String(altura));
    if (campo.placeholder) add('InputTextPlaceholder', strFx(campo.placeholder));
    add('IsSearchable', pesq ? 'true' : 'false');
    add('ItemDisplayText', 'ThisItem.Value');
    add('Items', opcoes);
    adicionarRaio();
    add('Required', campo.obrigatorio ? 'true' : 'false');
    add('SelectMultiple', multi ? 'true' : 'false');
    add('Size', String(tamFonte));
    return finalizarProps();
  }

  // ModernCheckbox@1.0.2 (GA): usa Color, Default, Size e FontWeight
  if (tipo === 'checkbox') {
    add('AccessibleLabel', acessivel);
    add('AlignInContainer', 'AlignInContainer.Stretch');
    add('BasePaletteColor', '__COR__');
    add('Color', corTexto);
    add('Default', campo.marcado ? 'true' : 'false');
    if (fonte.fx) add('Font', fonte.fx);
    add('FontWeight', `FontWeight.${pesoObj.id}`);
    add('Height', String(altura));
    add('Label', strFx(campo.textoInterno || campo.rotulo));
    add('Size', String(tamFonte));
    return finalizarProps();
  }

  // ModernDatePicker@1.0.2 (GA): usa Appearance.Outline, Color, DefaultDate, Radius* e ValidationState.*
  if (tipo === 'data') {
    add('AccessibleLabel', acessivel);
    add('AlignInContainer', 'AlignInContainer.Stretch');
    add('Appearance', 'Appearance.Outline');
    add('BasePaletteColor', '__COR__');
    adicionarBorda();
    add('Color', corTexto);
    add('DefaultDate', campo.usarHoje ? 'Today()' : 'Blank()');
    add('Fill', corFill);
    if (fonte.fx) add('Font', fonte.fx);
    add('FontWeight', `FontWeight.${pesoObj.id}`);
    add('Format', strFx(campo.formatoData || 'dd/mm/yyyy'));
    add('Height', String(altura));
    if (campo.placeholder) add('Placeholder', strFx(campo.placeholder));
    add('Size', String(tamFonte));
    add('ValidationState', campo.obrigatorio
      ? 'If(IsBlank(Self.SelectedDate), ValidationState.Error, ValidationState.None)'
      : 'ValidationState.None');
    return finalizarProps();
  }

  // ModernToggle@1.0.1 (GA): usa Color, Default, Size e FontWeight
  if (tipo === 'toggle') {
    add('AccessibleLabel', acessivel);
    add('AlignInContainer', 'AlignInContainer.Stretch');
    add('BasePaletteColor', '__COR__');
    add('Color', corTexto);
    add('Default', campo.marcado ? 'true' : 'false');
    if (fonte.fx) add('Font', fonte.fx);
    add('FontWeight', `FontWeight.${pesoObj.id}`);
    add('Height', String(altura));
    add('Label', strFx(campo.textoInterno || campo.rotulo));
    add('Size', String(tamFonte));
    return finalizarProps();
  }

  // ModernRadio@1.0.2 (GA): usa Color, Default: =First(["..."]), Layout e RadioSize
  if (tipo === 'radio') {
    const opcoes = listaItensFx(campo.opcoes);
    const padrao = String(campo.opcaoPadrao ?? '').trim();
    const layout = campo.layoutRadio === 'Horizontal' ? 'Horizontal' : 'Vertical';
    add('AccessibleLabel', acessivel);
    add('AlignInContainer', 'AlignInContainer.Stretch');
    add('BasePaletteColor', '__COR__');
    add('Color', corTexto);
    if (padrao) add('Default', `First([${strFx(padrao)}])`);
    if (fonte.fx) add('Font', fonte.fx);
    if (pesoObj.id !== 'Normal') add('FontWeight', `FontWeight.${pesoObj.id}`);
    add('Height', String(altura));
    add('Items', opcoes);
    add('Layout', `Layout.${layout}`);
    add('RadioSize', '16');
    if (campo.obrigatorio) add('Required', 'true');
    add('Size', String(tamFonte));
    return finalizarProps();
  }

  // ModernAttachments@1.5.0
  const exts = listaItensFx(campo.tiposAceitos, ['.pdf', '.docx', '.png', '.jpg']);
  add('AcceptedFileTypes', exts);
  add('AccessibleLabel', acessivel);
  add('AlignInContainer', 'AlignInContainer.Stretch');
  add('BasePaletteColor', '__COR__');
  add('BorderColor', bordaCor);
  add('BorderThickness', String(bordaEspessura));
  add('DisplayMode', 'DisplayMode.Edit');
  add('Height', String(altura));
  add('MaxAttachments', String(numeroLimitado(campo.maxAnexos, 1, 50, 5)));
  add('MaxAttachmentSize', String(numeroLimitado(campo.maxTamanhoMb, 1, 100, 10)));
  add('ShowFooter', campo.mostrarRodape !== false ? 'true' : 'false');
  return finalizarProps();
}

function agruparEmLinhas(campos, altRotulo, gap) {
  const linhas = [];
  let atual = [];
  let somaCols = 0;

  for (let i = 0; i < campos.length; i++) {
    const campo = campos[i];
    const tipo = TIPOS_CAMPO[campo.tipo] ? campo.tipo : 'texto';
    const def = TIPOS_CAMPO[tipo];
    const larg = encontrarLargura(campo.largura);
    const altInput = numeroLimitado(campo.altura, 28, 480, def.padrao.altura);
    const temTopo = Boolean(campo.exibirRotulo || campo.exibirInfo);
    const altTopo = temTopo ? altRotulo : 0;
    const altBloco = altTopo + altInput + (temTopo ? 4 : 0) + 8;

    if (atual.length > 0 && somaCols + larg.cols > 12) {
      linhas.push({ itens: atual, somaCols });
      atual = [];
      somaCols = 0;
    }

    atual.push({ campo, indice: i, def, larg, altBloco });
    somaCols += larg.cols;

    if (somaCols >= 12) {
      linhas.push({ itens: atual, somaCols });
      atual = [];
      somaCols = 0;
    }
  }
  if (atual.length > 0) linhas.push({ itens: atual, somaCols });

  for (const linha of linhas) {
    linha.maxAlt = Math.max(...linha.itens.map((it) => it.altBloco));
    const n = linha.itens.length;
    linha.somaMinW = linha.itens.reduce((s, it) => s + it.larg.minWidth, 0) + gap * Math.max(0, n - 1);
    linha.somaAlt = linha.itens.reduce((s, it) => s + it.altBloco, 0) + gap * Math.max(0, n - 1);
  }
  return linhas;
}

export function gerarYamlBrutoFormulario(config = {}) {
  const cfg = {
    ...configFormularioPadrao(),
    ...config,
    estiloGlobal: { ...estiloGlobalPadrao(), ...(config.estiloGlobal ?? {}) }
  };
  const est = cfg.estiloGlobal;
  const fonteGlobal = encontrarFonte(est.fonte);
  const alignObj = ALINHAMENTOS_TEXTO.find((a) => a.id === est.alinhamento) ?? ALINHAMENTOS_TEXTO[0];
  const pesoObj = PESOS_TEXTO.find((p) => p.id === est.espessuraFonte) ?? PESOS_TEXTO[0];
  const tamLabel = numeroLimitado(est.tamanhoFonte, 10, 36, 14);
  const altRotulo = Math.max(24, tamLabel + 10);

  const usados = new Set();
  const nomeRaiz = garantirNomeUnico(cfg.nomeContainer, usados, 'ctn_Formulario');
  const campos = Array.isArray(cfg.campos) ? cfg.campos : [];
  const gap = numeroLimitado(cfg.gap, 0, 48, 16);
  const padding = numeroLimitado(cfg.padding, 0, 64, 24);
  const padHoriz = padding > 8 ? `If(Parent.Width < 700, 8, ${padding})` : String(padding);
  const padVert = padding > 16 ? `If(Parent.Width < 700, 16, ${padding})` : String(padding);
  const sombra = ['None', 'Light', 'Regular', 'Bold'].includes(cfg.sombra) ? cfg.sombra : 'Light';

  const linhas = [
    `- ${nomeRaiz}:`,
    '    Control: GroupContainer@1.5.0',
    '    Variant: AutoLayout',
    '    Properties:',
    ...propYaml(6, 'AlignInContainer', 'AlignInContainer.Stretch'),
    ...propYaml(6, 'BorderColor', corOuRgba(cfg.bordaHex, '#E5E5E5')),
    ...propYaml(6, 'BorderThickness', '1'),
    ...propYaml(6, 'DropShadow', `DropShadow.${sombra}`),
    ...propYaml(6, 'Fill', corOuRgba(cfg.fundoHex, '#FFFFFF')),
    ...propYaml(6, 'FillPortions', '1'),
    ...propYaml(6, 'Height', 'Parent.Height'),
    ...propYaml(6, 'LayoutAlignItems', 'LayoutAlignItems.Stretch'),
    ...propYaml(6, 'LayoutDirection', 'LayoutDirection.Vertical'),
    ...propYaml(6, 'LayoutGap', String(gap)),
    ...propYaml(6, 'LayoutMinHeight', '240'),
    ...propYaml(6, 'LayoutOverflowY', 'LayoutOverflow.Scroll'),
    ...propYaml(6, 'PaddingBottom', padVert),
    ...propYaml(6, 'PaddingLeft', padHoriz),
    ...propYaml(6, 'PaddingRight', padHoriz),
    ...propYaml(6, 'PaddingTop', padVert),
    ...propYaml(6, 'RadiusBottomLeft', '__RAIO__'),
    ...propYaml(6, 'RadiusBottomRight', '__RAIO__'),
    ...propYaml(6, 'RadiusTopLeft', '__RAIO__'),
    ...propYaml(6, 'RadiusTopRight', '__RAIO__'),
    ...propYaml(6, 'Width', 'Parent.Width'),
    ...propYaml(6, 'X', '0'),
    ...propYaml(6, 'Y', '0'),
    '    Children:'
  ];

  if (cfg.exibirCabecalho && (cfg.titulo || cfg.subtitulo)) {
    const nomeCab = garantirNomeUnico(`${nomeRaiz}_Cabecalho`, usados, 'ctn_Cabecalho');
    const altTit = cfg.titulo ? 32 : 0;
    const altSub = cfg.subtitulo ? 22 : 0;
    const altCab = altTit + altSub + (cfg.titulo && cfg.subtitulo ? 4 : 0);
    linhas.push(
      `      - ${nomeCab}:`,
      '          Control: GroupContainer@1.5.0',
      '          Variant: AutoLayout',
      '          Properties:',
      ...propYaml(12, 'AlignInContainer', 'AlignInContainer.Stretch'),
      ...propYaml(12, 'DropShadow', 'DropShadow.None'),
      ...propYaml(12, 'Fill', 'Color.Transparent'),
      ...propYaml(12, 'FillPortions', '0'),
      ...propYaml(12, 'Height', String(altCab)),
      ...propYaml(12, 'LayoutAlignItems', 'LayoutAlignItems.Stretch'),
      ...propYaml(12, 'LayoutDirection', 'LayoutDirection.Vertical'),
      ...propYaml(12, 'LayoutGap', '4'),
      '          Children:'
    );
    if (cfg.titulo) {
      const nomeTit = garantirNomeUnico(`txt_${nomeRaiz}_Titulo`, usados, 'txt_Titulo');
      linhas.push(
        `            - ${nomeTit}:`,
        '                Control: ModernText@1.0.2',
        '                Properties:',
        ...propYaml(18, 'AlignInContainer', 'AlignInContainer.Stretch'),
        ...propYaml(18, 'AutoHeight', 'true'),
        ...propYaml(18, 'Color', 'RGBA(23,23,23,1)'),
        ...(fonteGlobal.fx ? propYaml(18, 'Font', fonteGlobal.fx) : []),
        ...propYaml(18, 'FontWeight', 'FontWeight.Semibold'),
        ...propYaml(18, 'LayoutMinWidth', '96'),
        ...propYaml(18, 'PaddingBottom', '0'),
        ...propYaml(18, 'PaddingLeft', '0'),
        ...propYaml(18, 'PaddingRight', '0'),
        ...propYaml(18, 'PaddingTop', '0'),
        ...propYaml(18, 'Size', '20'),
        ...propYaml(18, 'Text', strFx(cfg.titulo)),
        ...propYaml(18, 'VerticalAlign', 'VerticalAlign.Top'),
        ...propYaml(18, 'Width', '96')
      );
    }
    if (cfg.subtitulo) {
      const nomeSub = garantirNomeUnico(`txt_${nomeRaiz}_Subtitulo`, usados, 'txt_Subtitulo');
      linhas.push(
        `            - ${nomeSub}:`,
        '                Control: ModernText@1.0.2',
        '                Properties:',
        ...propYaml(18, 'AlignInContainer', 'AlignInContainer.Stretch'),
        ...propYaml(18, 'AutoHeight', 'true'),
        ...propYaml(18, 'Color', 'RGBA(82,82,82,1)'),
        ...(fonteGlobal.fx ? propYaml(18, 'Font', fonteGlobal.fx) : []),
        ...propYaml(18, 'Height', '22'),
        ...propYaml(18, 'LayoutMinWidth', '96'),
        ...propYaml(18, 'PaddingBottom', '0'),
        ...propYaml(18, 'PaddingLeft', '0'),
        ...propYaml(18, 'PaddingRight', '0'),
        ...propYaml(18, 'PaddingTop', '0'),
        ...propYaml(18, 'Size', '13'),
        ...propYaml(18, 'Text', strFx(cfg.subtitulo)),
        ...propYaml(18, 'VerticalAlign', 'VerticalAlign.Top'),
        ...propYaml(18, 'Width', '96')
      );
    }
  }

  const nomeGrade = garantirNomeUnico(`${nomeRaiz}_Campos`, usados, 'ctn_Campos');
  linhas.push(
    `      - ${nomeGrade}:`,
    '          Control: GroupContainer@1.5.0',
    '          Variant: AutoLayout',
    '          Properties:',
    ...propYaml(12, 'AlignInContainer', 'AlignInContainer.Stretch'),
    ...propYaml(12, 'DropShadow', 'DropShadow.None'),
    ...propYaml(12, 'Fill', 'Color.Transparent'),
    ...propYaml(12, 'FillPortions', '1'),
    ...propYaml(12, 'LayoutAlignItems', 'LayoutAlignItems.Stretch'),
    ...propYaml(12, 'LayoutDirection', 'LayoutDirection.Vertical'),
    ...propYaml(12, 'LayoutGap', String(gap)),
    ...propYaml(12, 'LayoutMinHeight', '120'),
    ...propYaml(12, 'LayoutMinWidth', '0'),
    ...propYaml(12, 'LayoutOverflowY', 'LayoutOverflow.Scroll'),
    ...propYaml(12, 'PaddingBottom', '4'),
    ...propYaml(12, 'PaddingLeft', '0'),
    ...propYaml(12, 'PaddingRight', '12'),
    ...propYaml(12, 'PaddingTop', '4')
  );

  const nomesControlesReset = [];

  if (campos.length) {
    linhas.push('          Children:');
    const linhasForm = agruparEmLinhas(campos, altRotulo, gap);

    for (let li = 0; li < linhasForm.length; li++) {
      const linha = linhasForm[li];
      const nomeLinha = garantirNomeUnico(`${nomeRaiz}_Linha_${li + 1}`, usados, `ctn_Linha_${li + 1}`);
      const alturaLinha = linha.itens.length > 1
        ? `If(Parent.Width < ${Math.max(700, linha.somaMinW + 16)}, ${linha.somaAlt}, ${linha.maxAlt})`
        : String(linha.maxAlt);

      linhas.push(
        `            - ${nomeLinha}:`,
        '                Control: GroupContainer@1.5.0',
        '                Variant: AutoLayout',
        '                Properties:',
        ...propYaml(18, 'AlignInContainer', 'AlignInContainer.Stretch'),
        ...propYaml(18, 'DropShadow', 'DropShadow.None'),
        ...propYaml(18, 'Fill', 'Color.Transparent'),
        ...propYaml(18, 'FillPortions', '0'),
        ...propYaml(18, 'Height', alturaLinha),
        ...propYaml(18, 'LayoutAlignItems', 'LayoutAlignItems.Start'),
        ...propYaml(18, 'LayoutDirection', 'LayoutDirection.Horizontal'),
        ...propYaml(18, 'LayoutGap', String(gap)),
        ...propYaml(18, 'LayoutMinHeight', String(linha.maxAlt)),
        ...propYaml(18, 'LayoutMinWidth', '0'),
        ...propYaml(18, 'LayoutWrap', 'true'),
        '                Children:'
      );

      for (const item of linha.itens) {
        const { campo, indice, def, larg, altBloco } = item;
        const nomeCtrl = garantirNomeUnico(campo.nomeControle, usados, `${def.prefixo}_Campo_${indice + 1}`);
        nomesControlesReset.push(nomeCtrl);
        const nomeBloco = garantirNomeUnico(`ctn_${nomeCtrl}`, usados, `ctn_Campo_${indice + 1}`);
        const linhaCompleta = linha.somaCols >= 12 || larg.fullWidth;
        const multiLinhaCompleta = linha.somaCols >= 12 && linha.itens.length > 1;
        const proporcao = multiLinhaCompleta
          ? `If(Parent.Width < 700, 0, ${larg.fillPortions})`
          : (linhaCompleta ? String(larg.fillPortions) : '0');
        const larguraCampo = multiLinhaCompleta
          ? 'Parent.Width'
          : (linhaCompleta
            ? null
            : `If(Parent.Width < 700, Parent.Width, (Parent.Width - ${gap * linha.itens.length} - 8) * ${(larg.cols / 12).toFixed(2)})`);

        linhas.push(
          `                  - ${nomeBloco}:`,
          '                      Control: GroupContainer@1.5.0',
          '                      Variant: AutoLayout',
          '                      Properties:',
          ...propYaml(24, 'AlignInContainer', 'AlignInContainer.SetByContainer'),
          ...propYaml(24, 'DropShadow', 'DropShadow.None'),
          ...propYaml(24, 'Fill', 'Color.Transparent'),
          ...propYaml(24, 'FillPortions', proporcao),
          ...propYaml(24, 'Height', String(altBloco)),
          ...propYaml(24, 'LayoutAlignItems', 'LayoutAlignItems.Stretch'),
          ...propYaml(24, 'LayoutDirection', 'LayoutDirection.Vertical'),
          ...propYaml(24, 'LayoutGap', '4'),
          ...propYaml(24, 'LayoutMinHeight', String(altBloco)),
          ...propYaml(24, 'PaddingBottom', '4'),
          ...propYaml(24, 'PaddingLeft', '2'),
          ...propYaml(24, 'PaddingRight', '2'),
          ...propYaml(24, 'PaddingTop', '4'),
          ...(larguraCampo ? propYaml(24, 'Width', larguraCampo) : []),
          '                      Children:'
        );

        if (campo.exibirRotulo && campo.exibirInfo) {
          const nomeCabCampo = garantirNomeUnico(`ctn_${nomeCtrl}_Cab`, usados, `ctn_Cab_${indice + 1}`);
          const nomeRot = garantirNomeUnico(`txt_${nomeCtrl}_Rotulo`, usados, `txt_Rotulo_${indice + 1}`);
          const nomeInfo = garantirNomeUnico(`inf_${nomeCtrl}_Info`, usados, `inf_Info_${indice + 1}`);
          const textoRotulo = `${campo.rotulo || def.padrao.rotulo}${campo.obrigatorio ? ' *' : ''}`;
          linhas.push(
            `                        - ${nomeCabCampo}:`,
            '                            Control: GroupContainer@1.5.0',
            '                            Variant: AutoLayout',
            '                            Properties:',
            ...propYaml(30, 'AlignInContainer', 'AlignInContainer.Stretch'),
            ...propYaml(30, 'DropShadow', 'DropShadow.None'),
            ...propYaml(30, 'Fill', 'Color.Transparent'),
            ...propYaml(30, 'FillPortions', '0'),
            ...propYaml(30, 'Height', String(altRotulo)),
            ...propYaml(30, 'LayoutAlignItems', 'LayoutAlignItems.Center'),
            ...propYaml(30, 'LayoutDirection', 'LayoutDirection.Horizontal'),
            ...propYaml(30, 'LayoutGap', '6'),
            '                            Children:',
            `                              - ${nomeRot}:`,
            '                                  Control: ModernText@1.0.2',
            '                                  Properties:',
            ...(alignObj.id !== 'Left' ? propYaml(36, 'Align', `Align.${alignObj.id}`) : []),
            ...propYaml(36, 'AlignInContainer', 'AlignInContainer.Center'),
            ...propYaml(36, 'AutoHeight', 'true'),
            ...propYaml(36, 'Color', corOuRgba(est.corTextoHex, '#22252A')),
            ...propYaml(36, 'FillPortions', '1'),
            ...(fonteGlobal.fx ? propYaml(36, 'Font', fonteGlobal.fx) : []),
            ...propYaml(36, 'FontWeight', `FontWeight.${pesoObj.id === 'Normal' ? 'Semibold' : pesoObj.id}`),
            ...propYaml(36, 'LayoutMinWidth', '0'),
            ...propYaml(36, 'PaddingBottom', '0'),
            ...propYaml(36, 'PaddingLeft', '0'),
            ...propYaml(36, 'PaddingRight', '0'),
            ...propYaml(36, 'PaddingTop', '0'),
            ...propYaml(36, 'Size', String(tamLabel)),
            ...propYaml(36, 'Text', strFx(textoRotulo)),
            ...propYaml(36, 'Width', '96'),
            `                              - ${nomeInfo}:`,
            '                                  Control: ModernInformationButton@1.0.3',
            '                                  Properties:',
            ...propYaml(36, 'AccessibleLabel', strFx(`Informações sobre ${campo.rotulo || def.padrao.rotulo}`)),
            ...propYaml(36, 'Content', strFx(campo.textoInfo || '')),
            ...propYaml(36, 'Height', '24'),
            ...propYaml(36, 'IconColor', corOuRgba(campo.corInfoHex, '#E4610F')),
            ...propYaml(36, 'Width', '24')
          );
        } else if (campo.exibirRotulo) {
          const nomeRot = garantirNomeUnico(`txt_${nomeCtrl}_Rotulo`, usados, `txt_Rotulo_${indice + 1}`);
          const textoRotulo = `${campo.rotulo || def.padrao.rotulo}${campo.obrigatorio ? ' *' : ''}`;
          linhas.push(
            `                        - ${nomeRot}:`,
            '                            Control: ModernText@1.0.2',
            '                            Properties:',
            ...(alignObj.id !== 'Left' ? propYaml(30, 'Align', `Align.${alignObj.id}`) : []),
            ...propYaml(30, 'AlignInContainer', 'AlignInContainer.Stretch'),
            ...propYaml(30, 'AutoHeight', 'true'),
            ...propYaml(30, 'Color', corOuRgba(est.corTextoHex, '#22252A')),
            ...(fonteGlobal.fx ? propYaml(30, 'Font', fonteGlobal.fx) : []),
            ...propYaml(30, 'FontWeight', `FontWeight.${pesoObj.id === 'Normal' ? 'Semibold' : pesoObj.id}`),
            ...propYaml(30, 'Height', String(altRotulo)),
            ...propYaml(30, 'LayoutMinWidth', '0'),
            ...propYaml(30, 'PaddingBottom', '0'),
            ...propYaml(30, 'PaddingLeft', '0'),
            ...propYaml(30, 'PaddingRight', '0'),
            ...propYaml(30, 'PaddingTop', '0'),
            ...propYaml(30, 'Size', String(tamLabel)),
            ...propYaml(30, 'Text', strFx(textoRotulo)),
            ...propYaml(30, 'VerticalAlign', 'VerticalAlign.Top'),
            ...propYaml(30, 'Width', '96')
          );
        } else if (campo.exibirInfo) {
          const nomeInfo = garantirNomeUnico(`inf_${nomeCtrl}_Info`, usados, `inf_Info_${indice + 1}`);
          linhas.push(
            `                        - ${nomeInfo}:`,
            '                            Control: ModernInformationButton@1.0.3',
            '                            Properties:',
            ...propYaml(30, 'AccessibleLabel', strFx(`Informações sobre ${campo.rotulo || nomeCtrl}`)),
            ...propYaml(30, 'AlignInContainer', 'AlignInContainer.End'),
            ...propYaml(30, 'Content', strFx(campo.textoInfo || '')),
            ...propYaml(30, 'Height', '24'),
            ...propYaml(30, 'IconColor', corOuRgba(campo.corInfoHex, '#E4610F')),
            ...propYaml(30, 'Width', '24')
          );
        }

        linhas.push(
          `                        - ${nomeCtrl}:`,
          `                            Control: ${def.controle}`,
          '                            Properties:'
        );
        for (const [k, v] of gerarPropriedadesControle(campo, est)) {
          linhas.push(...propYaml(30, k, v));
        }
      }
    }
  }

  if (cfg.exibirBotoes) {
    const nomeAcoes = garantirNomeUnico(`${nomeRaiz}_Acoes`, usados, 'ctn_Acoes');
    const nomeLimpar = garantirNomeUnico(`btn_${nomeRaiz}_Limpar`, usados, 'btn_Limpar');
    const nomeEnviar = garantirNomeUnico(`btn_${nomeRaiz}_Enviar`, usados, 'btn_Enviar');
    const acoesReset = nomesControlesReset.length
      ? nomesControlesReset.map((n) => `Reset(${n})`).join(';\n')
      : 'Notify("Formulário limpo.", NotificationType.Information)';

    linhas.push(
      `      - ${nomeAcoes}:`,
      '          Control: GroupContainer@1.5.0',
      '          Variant: AutoLayout',
      '          Properties:',
      ...propYaml(12, 'AlignInContainer', 'AlignInContainer.Stretch'),
      ...propYaml(12, 'DropShadow', 'DropShadow.None'),
      ...propYaml(12, 'Fill', 'Color.Transparent'),
      ...propYaml(12, 'FillPortions', '0'),
      ...propYaml(12, 'Height', 'If(Parent.Width < 300, 96, 44)'),
      ...propYaml(12, 'LayoutAlignItems', 'LayoutAlignItems.Center'),
      ...propYaml(12, 'LayoutDirection', 'LayoutDirection.Horizontal'),
      ...propYaml(12, 'LayoutGap', '12'),
      ...propYaml(12, 'LayoutJustifyContent', 'LayoutJustifyContent.End'),
      ...propYaml(12, 'LayoutWrap', 'true'),
      '          Children:',
      `            - ${nomeLimpar}:`,
      '                Control: ModernButton@1.0.0',
      '                Properties:',
      ...propYaml(18, 'Align', 'Align.Center'),
      ...propYaml(18, 'Appearance', 'ButtonAppearance.Outline'),
      ...propYaml(18, 'BasePaletteColor', '__COR__'),
      ...(fonteGlobal.fx ? propYaml(18, 'Font', fonteGlobal.fx) : []),
      ...propYaml(18, 'Height', '40'),
      ...propYaml(18, 'OnSelect', acoesReset),
      ...propYaml(18, 'PaddingBottom', '5'),
      ...propYaml(18, 'PaddingLeft', '12'),
      ...propYaml(18, 'PaddingRight', '12'),
      ...propYaml(18, 'PaddingTop', '5'),
      ...propYaml(18, 'RadiusBottomLeft', '__RAIO__'),
      ...propYaml(18, 'RadiusBottomRight', '__RAIO__'),
      ...propYaml(18, 'RadiusTopLeft', '__RAIO__'),
      ...propYaml(18, 'RadiusTopRight', '__RAIO__'),
      ...propYaml(18, 'Size', String(tamLabel)),
      ...propYaml(18, 'Text', strFx(cfg.textoLimpar || 'Limpar')),
      ...propYaml(18, 'VerticalAlign', 'VerticalAlign.Middle'),
      ...propYaml(18, 'Width', '120'),
      `            - ${nomeEnviar}:`,
      '                Control: ModernButton@1.0.0',
      '                Properties:',
      ...propYaml(18, 'Align', 'Align.Center'),
      ...propYaml(18, 'Appearance', 'ButtonAppearance.Primary'),
      ...propYaml(18, 'BasePaletteColor', '__COR__'),
      ...(fonteGlobal.fx ? propYaml(18, 'Font', fonteGlobal.fx) : []),
      ...propYaml(18, 'Height', '40'),
      ...propYaml(18, 'Icon', '"Send"'),
      ...propYaml(18, 'OnSelect', 'Notify("Formulário enviado com sucesso.", NotificationType.Success)'),
      ...propYaml(18, 'PaddingBottom', '5'),
      ...propYaml(18, 'PaddingLeft', '12'),
      ...propYaml(18, 'PaddingRight', '12'),
      ...propYaml(18, 'PaddingTop', '5'),
      ...propYaml(18, 'RadiusBottomLeft', '__RAIO__'),
      ...propYaml(18, 'RadiusBottomRight', '__RAIO__'),
      ...propYaml(18, 'RadiusTopLeft', '__RAIO__'),
      ...propYaml(18, 'RadiusTopRight', '__RAIO__'),
      ...propYaml(18, 'Size', String(tamLabel)),
      ...propYaml(18, 'Text', strFx(cfg.textoEnviar || 'Enviar')),
      ...propYaml(18, 'VerticalAlign', 'VerticalAlign.Middle'),
      ...propYaml(18, 'Width', '140')
    );
  }

  return linhas.join('\n');
}

// O YAML de colagem do Power Apps Studio usa sempre sintaxe invariante (EN: , ; .);
// o Studio em português converte automaticamente para ; / ;; ao colar.
export function gerarYamlFormulario(config = {}, aparencia = {}) {
  return aplicarTokens(gerarYamlBrutoFormulario(config), aparencia);
}

export function resumirControlesFormulario(config = {}) {
  const campos = Array.isArray(config.campos) ? config.campos : [];
  const gap = numeroLimitado(config.gap, 0, 48, 16);
  const linhasForm = agruparEmLinhas(campos, 24, gap);
  let controles = 2 + linhasForm.length;
  if (config.exibirCabecalho && (config.titulo || config.subtitulo)) {
    controles += 1 + (config.titulo ? 1 : 0) + (config.subtitulo ? 1 : 0);
  }
  for (const c of campos) {
    controles += 2;
    if (c.exibirRotulo && c.exibirInfo) controles += 3;
    else if (c.exibirRotulo || c.exibirInfo) controles += 1;
  }
  if (config.exibirBotoes) controles += 3;
  return {
    campos: campos.length,
    controles,
    temAnexos: campos.some((c) => c.tipo === 'anexos')
  };
}
