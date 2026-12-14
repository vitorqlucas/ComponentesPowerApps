// Prévias ao vivo: cada componente tem uma função que monta uma "tela" do
// Power Apps em HTML/CSS. Cor e raio vêm das variáveis CSS --pv-* aplicadas
// no :root (ver yaml-template.js → varsPrevia), então mudam sem re-render.
// Os textos de exemplo acompanham os do YAML, que são em português.
import { el, svg } from './dom.js';

const tela = (mod, ...filhos) => el('div', { class: `pv-tela ${mod}`, 'aria-hidden': 'true' }, ...filhos);
const linhas = (...mods) => el('div', { class: 'pv-esboco' }, ...mods.map((m) => el('span', { class: `pv-linha ${m}` })));
const botao = (mod, texto) => el('span', { class: `pv-botao pv-botao--${mod}` }, texto);

const PREVIAS = {
  'menu-lateral': () =>
    tela(
      'pv-tela--menu',
      el(
        'div',
        { class: 'pv-menu' },
        el(
          'div',
          { class: 'pv-menu__usuario' },
          el('span', { class: 'pv-avatar' }, 'AS'),
          el('span', { class: 'pv-menu__saudacao' }, el('span', { class: 'pv-menu__ola' }, 'Olá,'), el('span', { class: 'pv-menu__nome' }, 'Ana'))
        ),
        el(
          'ul',
          { class: 'pv-menu__itens' },
          [['Início', 0], ['Solicitações', 3], ['Aprovações', 12], ['Relatórios', 0], ['Configurações', 0]].map(([rotulo, n], i) =>
            el('li', { class: `pv-menu__item${i === 1 ? ' is-ativo' : ''}` }, el('span', {}, rotulo), n > 0 && el('span', { class: 'pv-contador' }, String(n)))
          )
        )
      ),
      linhas('pv-linha--titulo', '', 'pv-linha--curta', 'pv-linha--bloco')
    ),

  'cabecalho-tela': () =>
    tela(
      'pv-tela--cabecalho',
      el(
        'div',
        { class: 'pv-cabecalho' },
        el('span', { class: 'pv-cabecalho__voltar' }, svg('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg('path', { d: 'M19 12H5M11 6l-6 6 6 6' }))),
        el('span', { class: 'pv-cabecalho__titulo' }, 'Solicitações'),
        el('span', { class: 'pv-cabecalho__usuario' }, 'Ana Souza'),
        el('span', { class: 'pv-avatar pv-avatar--invertido' }, 'AS')
      ),
      linhas('pv-linha--titulo', '', '', 'pv-linha--curta', 'pv-linha--bloco')
    ),

  'botao-primario': () =>
    tela('pv-tela--centro', el('div', { class: 'pv-botoes' }, botao('primario', 'Salvar'), botao('contorno', 'Cancelar'), botao('desabilitado', 'Enviar'))),

  'campo-rotulado': () =>
    tela(
      'pv-tela--form',
      el(
        'div',
        { class: 'pv-form' },
        el('span', { class: 'pv-rotulo' }, 'Nome do projeto *'),
        el('span', { class: 'pv-campo is-foco' }, el('span', { class: 'pv-campo__placeholder' }, 'Ex.: Ampliação da ETA Norte')),
        el('span', { class: 'pv-ajuda is-erro' }, 'Informe o nome do projeto.'),
        botao('primario', 'Validar')
      )
    ),

  'card-kpi': () =>
    tela(
      'pv-tela--kpi',
      el(
        'div',
        { class: 'pv-kpi' },
        el('span', { class: 'pv-kpi__rotulo' }, 'Projetos ativos'),
        el('span', { class: 'pv-kpi__valor' }, '128'),
        el('span', { class: 'pv-kpi__variacao is-positiva' }, '▲ 12,5% em relação ao mês anterior')
      )
    ),

  toast: () =>
    tela(
      'pv-tela--toast',
      botao('primario', 'Mostrar aviso'),
      linhas('pv-linha--titulo', '', 'pv-linha--curta', 'pv-linha--bloco'),
      el(
        'div',
        { class: 'pv-toast' },
        el('span', { class: 'pv-toast__icone' }, '✓'),
        el('span', { class: 'pv-toast__texto' }, el('span', { class: 'pv-toast__titulo' }, 'Registro salvo'), el('span', { class: 'pv-toast__msg' }, 'As alterações foram enviadas para aprovação.')),
        el('span', { class: 'pv-toast__fechar' }, '✕')
      )
    ),

  'estado-vazio': () =>
    tela(
      'pv-tela--centro',
      el(
        'div',
        { class: 'pv-vazio' },
        svg(
          'svg',
          { class: 'pv-vazio__ilustracao', viewBox: '0 0 96 96' },
          svg('circle', { class: 'pv-ilu-fundo', cx: 48, cy: 48, r: 44 }),
          svg('path', { class: 'pv-ilu-pasta', d: 'M24 36h18l6 6h24v28a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4z' }),
          svg('path', { class: 'pv-ilu-traco', d: 'M38 58h20' })
        ),
        el('span', { class: 'pv-vazio__titulo' }, 'Nenhuma solicitação ainda'),
        el('span', { class: 'pv-vazio__texto' }, 'Crie a primeira solicitação para acompanhar o andamento aqui.'),
        botao('primario', '+ Nova solicitação')
      )
    ),

  carregando: () =>
    tela(
      'pv-tela--carregando',
      linhas('pv-linha--titulo', '', 'pv-linha--curta', 'pv-linha--bloco'),
      el('div', { class: 'pv-sobreposicao' }, el('div', { class: 'pv-caixa' }, el('span', { class: 'pv-spinner' }), el('span', { class: 'pv-caixa__texto' }, 'Carregando dados…')))
    )
};

// Prévia neutra para componentes novos que ainda não têm função própria.
function previaGenerica() {
  return tela('pv-tela--centro', linhas('pv-linha--titulo', '', 'pv-linha--curta'));
}

export function montarPrevia(id) {
  return (PREVIAS[id] ?? previaGenerica)();
}
