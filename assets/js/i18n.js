// Textos da interface em português (padrão) e inglês.
// Textos fixos do index.html usam data-i18n="chave" (conteúdo) e
// data-i18n-attr="atributo:chave|atributo:chave" (atributos).
import * as prefs from './prefs.js';

const TEXTOS = {
  pt: {
    'doc.titulo': 'Componentes Power Apps · Arcadis',
    'marca.produto': 'Componentes Power Apps',
    'marca.inicio': 'Ir para o início do catálogo',
    'nav.rotulo': 'Seções',
    'nav.componentes': 'Componentes',
    'nav.icones': 'Ícones',
    'nav.conversor': 'Conversor SVG',
    'idioma.rotulo': 'Idioma',
    'tema.paraEscuro': 'Mudar para o tema escuro',
    'tema.paraClaro': 'Mudar para o tema claro',
    'pular': 'Pular para os componentes',

    'hero.titulo': 'Componentes prontos para colar no Power Apps',
    'hero.texto': 'Escolha um componente, ajuste a cor e os cantos e copie o YAML. No Power Apps Studio, ele vira controles prontos na sua tela, com layout e fórmulas.',
    'passos.titulo': 'Como colar',
    'passo1.t': 'Escolha e ajuste',
    'passo1.d': 'Defina a cor e o raio dos cantos. A prévia e o código mudam juntos.',
    'passo2.t': 'Copie o YAML',
    'passo2.d': 'Use Copiar YAML no card ou na página do componente.',
    'passo3.t': 'Selecione a tela',
    'passo3.d': 'No Studio, abra o Tree view e clique na tela ou no container de destino.',
    'passo4.t': 'Cole com Ctrl+V',
    'passo4.d': 'Os controles chegam prontos. Troque os dados de exemplo pelos seus.',
    'aviso.modernos': 'Os componentes usam controles modernos. Se o seu app ainda não usa, ative em Configurações › Atualizações.',

    'catalogo.titulo': 'Catálogo',
    'busca.rotulo': 'Buscar componentes',
    'busca.placeholder': 'Buscar por nome, tag, variável ou controle',
    'busca.atalho': 'Atalho: tecla /',
    'busca.limpar': 'Limpar busca',
    'filtro.categorias': 'Filtrar por categoria',
    'filtro.todos': 'Todos',
    'filtro.tag': 'Tag {tag}',
    'filtro.removerTag': 'Remover o filtro da tag {tag}',
    'filtro.porTag': 'Filtrar pela tag {tag}',
    'contagem.total': '{n} componentes',
    'contagem.um': '1 componente',
    'contagem.filtrado': '{n} de {total} componentes',
    'vazio.titulo': 'Nenhum componente encontrado',
    'vazio.texto': 'Tente outro termo ou limpe os filtros para ver o catálogo inteiro.',
    'vazio.limpar': 'Limpar filtros',
    'carregando': 'Carregando catálogo…',
    'erro.catalogo': 'O catálogo não carregou. Abra o site por um servidor local (python -m http.server 8000 --bind 127.0.0.1) e recarregue a página.',

    'cat.navegacao': 'Navegação',
    'cat.entrada': 'Entrada',
    'cat.exibicao': 'Exibição de dados',
    'cat.feedback': 'Feedback',
    'cat.carregamento': 'Carregamento',

    'aparencia.titulo': 'Aparência dos componentes',
    'aparencia.cor': 'Cor',
    'aparencia.cantos': 'Cantos',
    'aparencia.outra': 'Escolher outra cor',
    'aparencia.hex': 'Código da cor',
    'aparencia.hexInvalido': 'Use o formato #RRGGBB, por exemplo #E4610F.',
    'aparencia.restaurar': 'Restaurar padrão',
    'aparencia.px': '{n} px',
    'formato.titulo': 'Fórmulas',
    'formato.en.rotulo': 'Separadores do inglês: vírgula entre argumentos e ponto e vírgula para encadear',
    'formato.pt.rotulo': 'Separadores do português: ponto e vírgula entre argumentos e ponto e vírgula duplo para encadear',
    'formato.ajuda': 'Padrão: EN (, ;), o formato em que o Power Apps guarda as fórmulas e que o Studio converte para o seu idioma. Use PT (; ;;) se o seu Studio recusar a colagem com erro de fórmula.',
    'cor.laranja': 'Laranja Arcadis',
    'cor.grafite': 'Grafite',
    'cor.azul': 'Azul',
    'cor.verde': 'Verde',
    'cor.vinho': 'Vinho',

    'card.codigo': 'Código',
    'card.categoria': 'Categoria',
    'card.controles': 'Controles',
    'card.previa': 'Prévia de {nome}',

    'copiar.yaml': 'Copiar YAML',
    'copiar.copiado': 'Copiado',
    'copiar.erro': 'Cópia bloqueada',
    'copiar.anuncio': 'YAML de {nome} copiado. No Power Apps Studio: Tree view, selecione a tela, Ctrl+V.',
    'copiar.bloqueado': 'O navegador bloqueou a cópia. O código está selecionado: use Ctrl+C.',
    'copiar.bloqueadoCard': 'O navegador bloqueou a cópia. Abra o componente para copiar o código manualmente.',
    'copiar.yamlFalhou': 'O código deste componente não carregou. Recarregue a página.',

    'dlg.fechar': 'Fechar',
    'dlg.copiarLink': 'Copiar link',
    'dlg.linkCopiado': 'Link copiado',
    'dlg.antes': 'Antes de colar',
    'dlg.variaveis': 'Variáveis usadas',
    'dlg.semVariaveis': 'Nenhuma variável.',
    'dlg.controles': 'Controles e versões',
    'dlg.linhas': '{n} linhas',
    'dlg.dica': 'Depois de copiar: Tree view › selecione a tela › Ctrl+V.',
    'dlg.codigoRotulo': 'Código YAML de {nome}',

    'conv.titulo': 'Conversor de SVG para Power Fx',
    'conv.texto': 'Cole o código de um ícone ou ilustração SVG e copie o resultado para um controle Imagem, para o Tree view ou para um Texto HTML.',
    'conv.entrada': 'SVG de entrada',
    'conv.dica': 'Cole o código, arraste um arquivo .svg para cá ou envie um arquivo de até 200 KB.',
    'conv.enviar': 'Enviar arquivo .svg',
    'conv.exemplo': 'Usar exemplo',
    'conv.limpar': 'Limpar',
    'conv.formato': 'Formato de saída',
    'conv.modo.formula': 'Fórmula da Imagem',
    'conv.modo.yaml': 'Controle Imagem (YAML)',
    'conv.modo.html': 'Texto HTML',
    'conv.ajuda.formula': 'Cole na propriedade Image de um controle Imagem.',
    'conv.ajuda.yaml': 'Cole no Tree view com Ctrl+V. Cria um controle Imagem pronto.',
    'conv.ajuda.html': 'Cole na propriedade HtmlText de um controle Texto HTML.',
    'conv.corVar': 'Trocar a cor principal pela variável varCorSVG',
    'conv.corVarAjuda': 'Defina a cor no App.OnStart, por exemplo: Set(varCorSVG, "#E4610F").',
    'conv.previa': 'Prévia',
    'conv.previaVazia': 'A prévia aparece aqui.',
    'conv.previaAlt': 'Prévia do SVG convertido',
    'conv.resultado': 'Resultado',
    'conv.resultadoVazio': 'Cole um SVG para gerar o resultado.',
    'conv.copiar': 'Copiar resultado',
    'conv.estat': 'Entrada: {e} caracteres. Saída: {s} caracteres.',
    'conv.corTrocada': 'Cor trocada por varCorSVG: {cor}.',
    'conv.erro.semSvg': 'O texto não tem uma tag <svg>. Cole o código completo do arquivo.',
    'conv.erro.grande': 'O SVG passa de 200 KB. Use um arquivo menor ou otimizado.',
    'conv.erro.tipo': 'Envie um arquivo com extensão .svg.',
    'conv.erro.leitura': 'O arquivo não pôde ser lido. Tente de novo ou cole o código.',
    'conv.aviso.removido': 'Scripts, eventos e links javascript: foram removidos do SVG. Eles não funcionam no Power Apps.',
    'conv.aviso.semCor': 'O SVG não tem cor no formato #RRGGBB em fill ou stroke para trocar pela variável.',
    'conv.info1t': 'O que o conversor faz',
    'conv.info1d': 'Remove comentários, quebras de linha, scripts e eventos, troca aspas duplas por simples e garante o xmlns que o Power Apps exige.',
    'conv.info2t': 'Cor por variável',
    'conv.info2d': 'A cor mais usada no SVG vira varCorSVG, para você mudar a cor do ícone por fórmula.',
    'conv.info3t': 'Onde achar SVGs',
    'conv.info3d': 'Ícones do Fluent UI, ilustrações exportadas do Figma ou arquivos da equipe de design funcionam bem.',

    'icones.titulo': 'Ícones Untitled UI',
    'icones.texto': 'Todos os ícones da página Icons do Figma, organizados pelas seções originais. Clique em um ícone para ajustar Stroke width e Size e copiar o SVG ou a fórmula do Power Apps.',
    'icones.customizer': 'Personalizar',
    'icones.reset': 'Restaurar padrões',
    'icones.cor': 'Cor',
    'icones.corPadrao': '[padrão]',
    'icones.corOutra': 'Escolher cor personalizada',
    'icones.stroke': 'Stroke width',
    'icones.size': 'Size',
    'icones.secoes': 'Seções do Figma',
    'icones.todas': 'Todas',
    'icones.buscaRotulo': 'Buscar ícones',
    'icones.buscaPlaceholder': 'Buscar entre {n} ícones...',
    'icones.carregando': 'Carregando ícones…',
    'icones.erro': 'Não foi possível carregar os ícones. Abra o site por um servidor local e recarregue a página.',
    'icones.contagemTotal': '{n} ícones',
    'icones.contagemUm': '1 ícone',
    'icones.contagemFiltrado': '{n} de {total} ícones',
    'icones.vazioTitulo': 'Nenhum ícone encontrado',
    'icones.vazioTexto': 'Tente outro nome ou limpe os filtros para ver todas as seções.',
    'icones.copiarSvg': 'Copiar SVG',
    'icones.copiarFx': 'Copiar p/ Power Apps',
    'icones.anuncioSvg': 'SVG do ícone {nome} copiado.',
    'icones.anuncioFx': 'Fórmula Power Apps do ícone {nome} copiada.',
    'icones.selecionar': 'Inspecionar ícone {nome} da seção {secao}',

    'rodape.uso': 'Uso interno da Arcadis.',
    'rodape.marca': 'Power Apps é uma marca da Microsoft.'
  },
  en: {
    'doc.titulo': 'Power Apps Components · Arcadis',
    'marca.produto': 'Power Apps Components',
    'marca.inicio': 'Go to the top of the catalog',
    'nav.rotulo': 'Sections',
    'nav.componentes': 'Components',
    'nav.icones': 'Icons',
    'nav.conversor': 'SVG converter',
    'idioma.rotulo': 'Language',
    'tema.paraEscuro': 'Switch to dark theme',
    'tema.paraClaro': 'Switch to light theme',
    'pular': 'Skip to the components',

    'hero.titulo': 'Components ready to paste into Power Apps',
    'hero.texto': 'Pick a component, adjust the color and corners, and copy the YAML. In Power Apps Studio it becomes ready-made controls on your screen, with layout and formulas.',
    'passos.titulo': 'How to paste',
    'passo1.t': 'Pick and adjust',
    'passo1.d': 'Set the color and corner radius. The preview and the code change together.',
    'passo2.t': 'Copy the YAML',
    'passo2.d': 'Use Copy YAML on the card or on the component page.',
    'passo3.t': 'Select the screen',
    'passo3.d': 'In Studio, open the Tree view and click the target screen or container.',
    'passo4.t': 'Paste with Ctrl+V',
    'passo4.d': 'The controls arrive ready. Replace the sample data with yours.',
    'aviso.modernos': 'The components use modern controls. If your app does not use them yet, turn them on under Settings › Updates.',

    'catalogo.titulo': 'Catalog',
    'busca.rotulo': 'Search components',
    'busca.placeholder': 'Search by name, tag, variable or control',
    'busca.atalho': 'Shortcut: / key',
    'busca.limpar': 'Clear search',
    'filtro.categorias': 'Filter by category',
    'filtro.todos': 'All',
    'filtro.tag': 'Tag {tag}',
    'filtro.removerTag': 'Remove the {tag} tag filter',
    'filtro.porTag': 'Filter by the {tag} tag',
    'contagem.total': '{n} components',
    'contagem.um': '1 component',
    'contagem.filtrado': '{n} of {total} components',
    'vazio.titulo': 'No components found',
    'vazio.texto': 'Try another term or clear the filters to see the whole catalog.',
    'vazio.limpar': 'Clear filters',
    'carregando': 'Loading catalog…',
    'erro.catalogo': 'The catalog did not load. Open the site through a local server (python -m http.server 8000 --bind 127.0.0.1) and reload the page.',

    'cat.navegacao': 'Navigation',
    'cat.entrada': 'Input',
    'cat.exibicao': 'Data display',
    'cat.feedback': 'Feedback',
    'cat.carregamento': 'Loading',

    'aparencia.titulo': 'Component appearance',
    'aparencia.cor': 'Color',
    'aparencia.cantos': 'Corners',
    'aparencia.outra': 'Pick another color',
    'aparencia.hex': 'Color code',
    'aparencia.hexInvalido': 'Use the #RRGGBB format, for example #E4610F.',
    'aparencia.restaurar': 'Reset to default',
    'aparencia.px': '{n} px',
    'formato.titulo': 'Formulas',
    'formato.en.rotulo': 'English separators: comma between arguments and semicolon for chaining',
    'formato.pt.rotulo': 'Portuguese separators: semicolon between arguments and double semicolon for chaining',
    'formato.ajuda': 'Default: EN (, ;), the format Power Apps stores formulas in and that Studio converts to your language. Use PT (; ;;) if your Studio rejects the paste with a formula error.',
    'cor.laranja': 'Arcadis orange',
    'cor.grafite': 'Graphite',
    'cor.azul': 'Blue',
    'cor.verde': 'Green',
    'cor.vinho': 'Wine',

    'card.codigo': 'Code',
    'card.categoria': 'Category',
    'card.controles': 'Controls',
    'card.previa': 'Preview of {nome}',

    'copiar.yaml': 'Copy YAML',
    'copiar.copiado': 'Copied',
    'copiar.erro': 'Copy blocked',
    'copiar.anuncio': '{nome} YAML copied. In Power Apps Studio: Tree view, select the screen, Ctrl+V.',
    'copiar.bloqueado': 'The browser blocked copying. The code is selected: press Ctrl+C.',
    'copiar.bloqueadoCard': 'The browser blocked copying. Open the component to copy the code manually.',
    'copiar.yamlFalhou': 'This component code did not load. Reload the page.',

    'dlg.fechar': 'Close',
    'dlg.copiarLink': 'Copy link',
    'dlg.linkCopiado': 'Link copied',
    'dlg.antes': 'Before pasting',
    'dlg.variaveis': 'Variables used',
    'dlg.semVariaveis': 'No variables.',
    'dlg.controles': 'Controls and versions',
    'dlg.linhas': '{n} lines',
    'dlg.dica': 'After copying: Tree view › select the screen › Ctrl+V.',
    'dlg.codigoRotulo': '{nome} YAML code',

    'conv.titulo': 'SVG to Power Fx converter',
    'conv.texto': 'Paste the code of an SVG icon or illustration and copy the result into an Image control, the Tree view or an HTML text control.',
    'conv.entrada': 'Input SVG',
    'conv.dica': 'Paste the code, drag an .svg file here or upload a file up to 200 KB.',
    'conv.enviar': 'Upload .svg file',
    'conv.exemplo': 'Use sample',
    'conv.limpar': 'Clear',
    'conv.formato': 'Output format',
    'conv.modo.formula': 'Image formula',
    'conv.modo.yaml': 'Image control (YAML)',
    'conv.modo.html': 'HTML text',
    'conv.ajuda.formula': 'Paste into the Image property of an Image control.',
    'conv.ajuda.yaml': 'Paste into the Tree view with Ctrl+V. It creates a ready Image control.',
    'conv.ajuda.html': 'Paste into the HtmlText property of an HTML text control.',
    'conv.corVar': 'Replace the main color with the varCorSVG variable',
    'conv.corVarAjuda': 'Set the color in App.OnStart, for example: Set(varCorSVG, "#E4610F").',
    'conv.previa': 'Preview',
    'conv.previaVazia': 'The preview shows up here.',
    'conv.previaAlt': 'Preview of the converted SVG',
    'conv.resultado': 'Result',
    'conv.resultadoVazio': 'Paste an SVG to generate the result.',
    'conv.copiar': 'Copy result',
    'conv.estat': 'Input: {e} characters. Output: {s} characters.',
    'conv.corTrocada': 'Color replaced with varCorSVG: {cor}.',
    'conv.erro.semSvg': 'The text has no <svg> tag. Paste the full file code.',
    'conv.erro.grande': 'The SVG is over 200 KB. Use a smaller or optimized file.',
    'conv.erro.tipo': 'Upload a file with the .svg extension.',
    'conv.erro.leitura': 'The file could not be read. Try again or paste the code.',
    'conv.aviso.removido': 'Scripts, events and javascript: links were removed from the SVG. They do not work in Power Apps.',
    'conv.aviso.semCor': 'The SVG has no #RRGGBB color in fill or stroke to replace with the variable.',
    'conv.info1t': 'What the converter does',
    'conv.info1d': 'Removes comments, line breaks, scripts and events, swaps double quotes for single ones and adds the xmlns Power Apps requires.',
    'conv.info2t': 'Color as a variable',
    'conv.info2d': 'The most used color in the SVG becomes varCorSVG, so you can change the icon color with a formula.',
    'conv.info3t': 'Where to find SVGs',
    'conv.info3d': 'Fluent UI icons, illustrations exported from Figma or files from the design team work well.',

    'icones.titulo': 'Untitled UI Icons',
    'icones.texto': 'Every icon from the Figma Icons page, organized by its original sections. Click an icon to adjust Stroke width and Size and copy the SVG or Power Apps formula.',
    'icones.customizer': 'Customizer',
    'icones.reset': 'Reset defaults',
    'icones.cor': 'Color',
    'icones.corPadrao': '[default]',
    'icones.corOutra': 'Pick custom color',
    'icones.stroke': 'Stroke width',
    'icones.size': 'Size',
    'icones.secoes': 'Figma sections',
    'icones.todas': 'All',
    'icones.buscaRotulo': 'Search icons',
    'icones.buscaPlaceholder': 'Search {n} icons...',
    'icones.carregando': 'Loading icons…',
    'icones.erro': 'Could not load icons. Open the site through a local server and reload the page.',
    'icones.contagemTotal': '{n} icons',
    'icones.contagemUm': '1 icon',
    'icones.contagemFiltrado': '{n} of {total} icons',
    'icones.vazioTitulo': 'No icons found',
    'icones.vazioTexto': 'Try another name or clear the filters to see all sections.',
    'icones.copiarSvg': 'Copy SVG',
    'icones.copiarFx': 'Copy for Power Apps',
    'icones.anuncioSvg': 'SVG for icon {nome} copied.',
    'icones.anuncioFx': 'Power Apps formula for icon {nome} copied.',
    'icones.selecionar': 'Inspect {nome} icon from {secao} section',

    'rodape.uso': 'Internal use at Arcadis.',
    'rodape.marca': 'Power Apps is a Microsoft trademark.'
  }
};

export const IDIOMAS = ['pt', 'en'];
let idioma = 'pt';
const ouvintes = new Set();

export function iniciarIdioma() {
  const salvo = prefs.ler('idioma');
  if (IDIOMAS.includes(salvo)) idioma = salvo;
  else idioma = (navigator.language || '').toLowerCase().startsWith('en') ? 'en' : 'pt';
  aplicarNoDocumento();
}

export function idiomaAtual() {
  return idioma;
}

export function definirIdioma(novo) {
  if (!IDIOMAS.includes(novo) || novo === idioma) return;
  idioma = novo;
  prefs.gravar('idioma', novo);
  aplicarNoDocumento();
  for (const fn of ouvintes) fn(novo);
}

export function aoMudarIdioma(fn) {
  ouvintes.add(fn);
}

export function t(chave, vars = {}) {
  const base = TEXTOS[idioma][chave] ?? TEXTOS.pt[chave] ?? chave;
  return base.replace(/\{(\w+)\}/g, (_, nome) => (nome in vars ? String(vars[nome]) : `{${nome}}`));
}

// Escolhe o texto do idioma atual num campo { pt, en } do catálogo.
export function escolher(campo) {
  if (!campo || typeof campo !== 'object') return '';
  return campo[idioma] ?? campo.pt ?? '';
}

function aplicarNoDocumento() {
  document.documentElement.lang = idioma === 'pt' ? 'pt-BR' : 'en';
  document.title = t('doc.titulo');
  for (const no of document.querySelectorAll('[data-i18n]')) no.textContent = t(no.dataset.i18n);
  for (const no of document.querySelectorAll('[data-i18n-attr]')) {
    for (const par of no.dataset.i18nAttr.split('|')) {
      const [attr, chave] = par.split(':');
      if (attr && chave) no.setAttribute(attr.trim(), t(chave.trim()));
    }
  }
}
