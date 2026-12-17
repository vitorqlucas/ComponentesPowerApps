# Documentação — Componentes Power Apps (Arcadis)

Catálogo **interno** de componentes Microsoft Power Apps, prontos para copiar em YAML e colar no **Tree view** do Power Apps Studio (Ctrl+V). O site é estático (HTML, CSS e JavaScript puros, sem build e sem dependências npm) e, por enquanto, roda **apenas localmente**.

> Última atualização: 2026-12-16.

---

## 1. Como rodar

O site usa módulos ES e carrega os arquivos `.yaml` com `fetch`. Por isso, **não funciona com duplo clique** no `index.html` (`file://`): o navegador bloqueia por segurança. Use um servidor local:

```bash
# na pasta do projeto
python -m http.server 8000 --bind 127.0.0.1
```

Depois, acesse `http://localhost:8000`.

> Use sempre `--bind 127.0.0.1`. Sem ele, o `http.server` escuta em todas as interfaces e expõe **a pasta inteira** (incluindo `CLAUDE.md` e outros arquivos internos) para a rede local.

O Live Server do VS Code também funciona.

### Testes

```bash
node --test "tests/*.test.mjs"
```

Usa só o executor de testes nativo do Node (v18+). Não há nada para instalar.

---

## 2. Funcionalidades

| Funcionalidade | Onde |
|---|---|
| Catálogo em grade, com prévia ao vivo, nome, resumo, tags e "carimbo" (código, categoria, nº de controles) | `app.js` → `criarCard` |
| Busca por texto, sem acento e sem diferença de caixa, em nome, resumo (PT e EN), tags, categoria, variáveis, controles e código. Atalhos `/` e `Ctrl+K` | `search.js`, `app.js` → `iniciarBusca` |
| Filtro por categoria (chips com contagem) e por tag (clique na tag do card) | `app.js` → `renderizarChips` |
| Busca e filtros refletidos na URL (`#/?q=…&cat=…&tag=…`) | `router.js` |
| Personalização global de **cor principal** (seletor livre com padrão `#E4610F` + campo hexadecimal) e **raio dos cantos** (0–32 px), salva no navegador | `aparencia.js`, `yaml-template.js` |
| **Formato das fórmulas** do YAML copiado: EN (`,` `;`, padrão) ou PT (`;` `;;`, decimal com vírgula), salvo no navegador. Textos entre aspas não são alterados | `fx-separadores.js`, `aparencia.js` |
| Prévias em HTML/CSS que mudam na hora com a cor e o raio | `previews.js`, `previews.css` |
| Página do componente (dialog) com descrição, "Antes de colar", variáveis, controles e versões, código com realce e cópia | `dialog.js`, `yaml-highlight.js` |
| Botão **Copiar YAML** (no card e no dialog) com feedback: ícone ✓, "Copiado", borda verde no card e aviso para leitor de tela. Se o navegador bloquear, o código é selecionado e o usuário é orientado a usar Ctrl+C | `clipboard.js`, `app.js` → `copiarComponente` |
| Link direto para cada componente (`#/c/<id>`) e botão **Copiar link** | `router.js`, `dialog.js` |
| **Construtor de Formulário** (`#/formulario`): monta formulários com controles modernos (texto simples, múltiplas linhas, numérico, `ModernCombobox@1.1.3` para Dropdown/ComboBox, CheckBox, data, toggle, radio e `ModernAttachments@1.5.0`) agrupados em linhas horizontais `AutoLayout` (`GroupContainer@1.5.0` + `LayoutWrap`) com `FillPortions`, barra superior de estilo global (com fonte padrão `Arial` / `Font.Arial`), reordenação e redimensionamento por arraste na prévia, barra rápida contextual, botão informativo `i` (`ModernInformationButton@1.0.3`), prévia Desktop/Tablet/Celular e cópia em YAML | `form-builder-yaml.js`, `form-builder-view.js` |
| Conversor de SVG para Power Fx: fórmula da Imagem, controle Imagem em YAML ou `<img>` para Texto HTML; troca opcional da cor principal por `varCorSVG`; colar, arrastar ou enviar arquivo de até 200 KB | `svg-converter.js`, `conversor-view.js` |
| Catálogo de ícones Untitled UI (1.173 ícones em 19 seções do Figma): filtro por seção e busca, ajuste de `Stroke width`, `Size` e cor, inspetor inferior com prévia quadriculada e cópia em SVG ou fórmula Power Apps | `icons.json`, `icons-svg.js`, `icons-view.js` |
| Tema claro/escuro do site (segue o sistema; a escolha fica salva) | `theme-init.js`, `app.js` → `iniciarTema` |
| Interface em português (padrão) e inglês, com a escolha salva | `i18n.js` |
| Guia "Como colar" em 4 passos e aviso sobre controles modernos | `index.html` |

---

## 3. Arquitetura

- **Sem build, sem framework, sem dependências.** O navegador carrega `assets/js/app.js` como módulo ES, e ele importa os demais módulos.
- **Dados:** `components/catalog.json` traz os metadados; cada componente tem um `components/<id>.yaml`. O caminho do YAML é **sempre derivado do `id` validado**, nunca de texto livre.
- **Módulos puros** (sem DOM, testados no Node): `yaml-template.js`, `fx-separadores.js`, `search.js`, `catalog.js` (validação), `router.js` (`lerRota`/`hashCatalogo`) e `svg-converter.js`.
- **Renderização segura:** todo o DOM é criado com `el()`/`svg()` de `dom.js` (`createElement` + `textContent`). O projeto **não usa** `innerHTML`, `eval` nem handlers inline.
- **Estado:** um objeto `estado` em `app.js` (itens, busca, filtros, aparência). A cor e o raio são aplicados como variáveis CSS `--pv-*` no `:root`, então as prévias mudam sem re-render.

### Fluxo

```
index.html
  └─ theme-init.js (síncrono: aplica o tema antes da 1ª pintura)
  └─ app.js (módulo)
       ├─ i18n.iniciarIdioma()      → textos data-i18n
       ├─ catalog.carregarCatalogo() → valida catalog.json
       ├─ carregarYaml(id) para todos (pré-carga: a cópia fica imediata)
       └─ aplicarRota() a cada hashchange
            ├─ #/            → catálogo (busca/filtros da URL)
            ├─ #/c/<id>      → catálogo + dialog do componente
            ├─ #/formulario  → construtor de formulário responsivo
            ├─ #/icones      → catálogo de ícones Untitled UI
            └─ #/conversor   → conversor SVG
```

**Cópia:** `carregarYaml(id)` → `prepararYaml(yaml, {cor, raio, separadores})` (troca os tokens e, se o formato for PT, converte os separadores) → `copiarTexto()`. O código exibido no dialog passa pela mesma função, então o que se vê é o que se copia. A cópia tenta `navigator.clipboard.writeText` primeiro e, se falhar, usa `textarea` + `execCommand('copy')`.

**Fechar o dialog:** se ele foi aberto por clique, a entrada já está no histórico e `history.back()` volta. Se veio por link direto, a URL é trocada por `replaceState`. Nos dois casos, o foco volta ao card de origem.

---

## 4. Estrutura de pastas e responsabilidade de cada arquivo

```
Components_PowerApps/
├─ index.html
├─ assets/
│  ├─ css/ tokens.css · base.css · ui.css · previews.css
│  ├─ data/ icons.json
│  ├─ fonts/ archivo-*.woff2 · jetbrains-mono-*.woff2 · OFL-*.txt
│  ├─ img/favicon.svg
│  └─ js/ (módulos abaixo)
├─ components/ catalog.json · <id>.yaml
├─ tests/ *.test.mjs
├─ arcadis-logo-black.svg
├─ documentacao.md · licoes-aprendidas.md · auditoria-seguranca.md · CLAUDE.md
└─ .gitignore
```

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | Estrutura da página: topo (logo inline, abas, idioma, tema), abertura com "Como colar", barra de busca/filtros/aparência, grade, estado vazio, tela do conversor, rodapé, `<dialog>` e região `aria-live`. Define a CSP via `<meta>`. |
| `assets/css/tokens.css` | `@font-face` das fontes locais e design tokens (Untitled UI v8.0): escala da marca (`#E4610F`), escala `Neutral`, semânticas, tipografia (`Inter` e `JetBrains Mono`), raios, sombras e temas claro/escuro. |
| `assets/css/base.css` | Reset, tipografia base, foco visível (`focus-ring`), `.sr-only`, largura máxima (`1280 px`), topo com abas underline, rodapé e `prefers-reduced-motion`. |
| `assets/css/ui.css` | Componentes no padrão Untitled UI v8.0: botões (`shadow-xs-skeuomorphic`), controle segmentado, abertura, barra de busca/filtros, chips/badges, aparência, cards, bloco de código adaptativo, dialog/modal e conversor responsivo. |
| `assets/css/previews.css` | Estilos das prévias ao vivo (tela de 480 px; `1em = 10px` via `cqw`) alinhados aos neutros e sombras do Untitled UI. |
| `assets/fonts/*` | Inter (texto/display), Archivo (legado) e JetBrains Mono (código), auto-hospedadas, com as licenças OFL. |
| `assets/img/favicon.svg` | Símbolo laranja da logo Arcadis. |
| `assets/js/theme-init.js` | Aplica o tema salvo (ou o do sistema) antes da primeira pintura. |
| `assets/js/app.js` | Inicialização, estado, renderização da grade e dos chips, filtros, cópia, rotas, tema, idioma e atalhos. |
| `assets/js/dom.js` | `el()`, `svg()`, `icone()` e `anunciar()`. Cria DOM só com texto seguro, bloqueia URLs `javascript:`/`data:` em `href`/`src` e ignora handlers em texto. |
| `assets/js/i18n.js` | Dicionários PT/EN, `t()`, `escolher()` para campos `{pt, en}` do catálogo e aplicação de `data-i18n`/`data-i18n-attr`. |
| `assets/js/prefs.js` | Leitura e gravação das preferências no `localStorage` (idioma, tema, cor, raio e formato das fórmulas: `pac-lang`, `pac-tema`, `pac-cor`, `pac-raio`, `pac-fx`). |
| `assets/js/catalog.js` | `validarCatalogo()` (esquema, ids, categorias, tokens e código de carimbo), `carregarCatalogo()` e `carregarYaml()` com cache e limite de 200 KB. |
| `assets/js/search.js` | `normalizar()`, `filtrar()` e o limite do termo de busca. |
| `assets/js/router.js` | `lerRota()`, `hashCatalogo()`, `hashComponente()` e `navegar()`. |
| `assets/js/yaml-template.js` | Validação de cor/raio, derivação das variações de cor, contraste WCAG, `aplicarTokens()`, `prepararYaml()` (tokens + formato das fórmulas), `tokensUsados()` e `varsPrevia()`. |
| `assets/js/fx-separadores.js` | Converte fórmulas do formato EN (`,` `;` `.`) para o PT (`;` `;;` `,`) sem tocar em textos entre aspas, nomes entre apóstrofos e comentários. `converterSeparadoresYaml()` só mexe nas fórmulas (linhas `chave: =…` e blocos `|-`). |
| `assets/js/yaml-highlight.js` | Realce de YAML/Power Fx gerando `<span>` via DOM. |
| `assets/js/clipboard.js` | `copiarTexto()` com fallback, `selecionarConteudo()` e `sinalizarCopia()` (feedback do botão). |
| `assets/js/aparencia.js` | Controles de cor, raio e formato das fórmulas, usados na barra e no dialog e mantidos em sincronia. |
| `assets/js/previews.js` | Uma função de prévia por `id` de componente, mais a prévia genérica. |
| `assets/js/dialog.js` | Monta e controla o `<dialog>` do componente. |
| `assets/js/svg-converter.js` | Limpeza do SVG (remove scripts, eventos, SMIL perigoso e `javascript:`), cor principal e geração das três saídas. |
| `assets/js/conversor-view.js` | Liga a tela do conversor: entrada, arquivo, arrastar e soltar, modos, prévia segura e cópia. |
| `assets/js/form-builder-yaml.js` | Catálogo de campos modernos GA (`ModernText@1.0.2`, `ModernTextInput@1.1.4`, `ModernNumberInput@1.1.3`, `ModernCombobox@1.1.3`, `ModernCheckbox@1.0.2`, `ModernDatePicker@1.0.2`, `ModernToggle@1.0.1`, `ModernRadio@1.0.2`, `ModernAttachments@1.5.0`, `ModernButton@1.0.0`), estilo global dos inputs, `ModernInformationButton@1.0.3` e gerador puro de YAML para formulário em linhas responsivas (`GroupContainer@1.5.0`, `AutoLayout` + `LayoutWrap`), protegendo fórmulas `:`/`#` em bloco `|-`. |
| `assets/js/form-builder-view.js` | Controla a aba Formulário (`#/formulario`): barra superior de estilo global, paleta arrastável, prévia interativa com arraste para reordenar/redimensionar, barra rápida contextual, balão `i` e cópia do YAML. |
| `assets/data/icons.json` | 1.173 ícones extraídos da página `Icons` do Figma Untitled UI PRO LITE v8.0, agrupados nas 19 seções originais. |
| `assets/js/icons-svg.js` | Validação, filtro e serialização pura de ícones para SVG padrão e fórmula Power Fx. |
| `assets/js/icons-view.js` | Controla a aba Ícones (`#/icones`): carregamento sob demanda, filtros por seção, sliders de `Stroke width`/`Size` e inspetor inferior. |
| `components/catalog.json` | Metadados dos componentes (esquema na seção 5). |
| `components/<id>.yaml` | YAML de colagem de cada componente, com tokens de aparência. |
| `tests/*.test.mjs` | Testes de tokens, formato das fórmulas, busca, rotas, conversor (inclusive tentativas de burlar a limpeza) e validação do catálogo real (incluindo a regra de `:`/`#` em fórmulas de uma linha). |
| `arcadis-logo-black.svg` | Arquivo original da logo (referência; o site usa uma cópia inline). |
| `auditoria-seguranca.md` | Checklist de auditoria de segurança do projeto (26 categorias). |
| `licoes-aprendidas.md` | Registro de erros e correções. |
| `.gitignore` | Lista o que fica fora do repositório (`github.com/vitorqlucas/ComponentesPowerApps`, privado): os guias internos `CLAUDE.md`, `auditoria-seguranca.md` e `licoes-aprendidas.md`, além de arquivos de sistema, editores, `node_modules/` e logs. |

---

## 5. Formato dos componentes

### 5.1 `components/catalog.json`

```json
{
  "versao": 1,
  "componentes": [
    {
      "id": "menu-lateral",
      "categoria": "navegacao",
      "tags": ["moderno", "galeria", "container"],
      "nome":      { "pt": "Menu lateral", "en": "Side menu" },
      "resumo":    { "pt": "…", "en": "…" },
      "descricao": { "pt": "…", "en": "…" },
      "observacoes": { "pt": ["…"], "en": ["…"] },
      "variaveis": ["ctxMenu"],
      "controles": ["GroupContainer@1.3.0", "Gallery@2.15.0", "Text@0.0.51"],
      "tokens": ["COR", "RAIO"]
    }
  ]
}
```

| Campo | Regra |
|---|---|
| `id` | Minúsculas, números e hífen (`^[a-z0-9]+(-[a-z0-9]+)*$`). Único. O YAML fica em `components/<id>.yaml`. |
| `categoria` | Uma de `navegacao`, `entrada`, `exibicao`, `feedback`, `carregamento`. |
| `tags` | Palavras em minúsculas, sem acento (mesmo padrão do id). |
| `nome`, `resumo`, `descricao` | Textos `pt` e `en` obrigatórios. |
| `observacoes` | Listas `pt` e `en` com as instruções de "Antes de colar". |
| `variaveis` | Variáveis globais e de contexto usadas no YAML. |
| `controles` | Todos os `Control: Tipo@versão` que aparecem no YAML (o teste confere). |
| `tokens` | `COR` e/ou `RAIO`, exatamente os que o YAML usa (o teste confere). |

O **código do carimbo** (ex.: `NAV-01`) é gerado automaticamente a partir da categoria e da ordem no catálogo. Para não mudar códigos existentes, adicione componentes novos **no fim** da lista.

### 5.2 YAML de colagem

É o formato que o Power Apps Studio aceita no Ctrl+V do Tree view:

```yaml
- ctn_Exemplo:                       # nome do controle (lista no nível raiz)
    Control: GroupContainer@1.3.0    # tipo@versão
    Variant: ManualLayout            # quando o controle tem variante
    Properties:
      Fill: =__COR__                 # toda fórmula começa com =
      RadiusTopLeft: =__RAIO__
    Children:
      - txt_Exemplo_Titulo:
          Control: Text@0.0.51
          Properties:
            Text: ="Título"
```

Convenções:
- Recuo de 2 espaços, sem tabulação.
- **Os arquivos usam a sintaxe EN (invariante):** `,` separa argumentos, `.` é o decimal e `;` encadeia. É assim que o Power Apps guarda as fórmulas; o Studio só muda a exibição conforme o idioma. Se o Studio de quem cola recusar o formato EN, o seletor **Fórmulas › PT** converte na cópia para `;` / `;;` / decimal com vírgula (ver 5.4).
- **`:` e `#` são proibidos em fórmulas de uma linha** (regra do Power Apps: *"The number sign # and colon : aren't allowed anywhere in single-line formulas"*). Se aparecerem, mesmo dentro de texto (`"Ex.: …"`, `"#,##0"`), a colagem falha com `PA1001 YamlInvalidSyntax … found invalid mapping`. Use bloco `|-`:
  ```yaml
  Placeholder: |-
    ="Ex.: Ampliação da ETA Norte"
  ```
  O teste do catálogo bloqueia esse erro, nos formatos EN e PT.
- Fórmulas com várias linhas também usam bloco `|-` (ex.: `Items`, `OnSelect` e SVG em `Image`).
- Nomes com prefixo por tipo: `ctn_` container, `txt_` texto, `btn_` botão, `inp_` entrada, `gal_` galeria, `img_` imagem, `spn_` spinner. Depois do prefixo vem o nome do componente (`txt_MenuLateral_Nome`).
- Versões já usadas no catálogo: `GroupContainer@1.3.0`, `Text@0.0.51`, `Button@0.0.45`, `TextInput@0.0.54`, `Gallery@2.15.0` (Variant `Vertical`), `Image@2.2.3`, `HtmlViewer@2.1.0`, `Spinner@1.4.6`.
- Ícones e ilustrações em SVG vão na propriedade `Image` como `"data:image/svg+xml;utf8," & EncodeUrl("<svg …>")`, com aspas simples dentro do SVG.

### 5.3 Tokens de aparência

| Token | Vira | Uso |
|---|---|---|
| `__COR__` | `RGBA(r,g,b,1)` | Cor principal |
| `__COR_ESCURA__` | `RGBA(…)` | Principal 22% mais escura |
| `__COR_SUAVE__` | `RGBA(…)` | Principal clareada (fundos) |
| `__COR_TEXTO__` | `RGBA(…)` | Branco ou neutro-900 (`#171717`), o que tiver mais contraste com a principal |
| `__COR_HEX__`, `__COR_ESCURA_HEX__`, `__COR_SUAVE_HEX__`, `__COR_TEXTO_HEX__` | `#RRGGBB` | Dentro de SVG |
| `__RAIO__` | inteiro 0–32 | Raio dos cantos |

A cor só é aceita no formato `#RRGGBB` e o raio só como número. Qualquer outro valor volta ao padrão (`#E4610F`, 8 px). Assim, nada digitado pelo usuário entra no código copiado.

### 5.4 Formato das fórmulas (EN / PT)

| Formato | Argumentos | Encadear | Decimal | Quando usar |
|---|---|---|---|---|
| **EN** (padrão) | `,` | `;` | `12.5` | Sempre primeiro: é o formato em que o Power Apps guarda as fórmulas |
| **PT** | `;` | `;;` | `12,5` | Se o Studio (em português) recusar a colagem com erro de fórmula |

A conversão (`fx-separadores.js`) acontece só na cópia e no código exibido; os arquivos `.yaml` continuam em EN. Ela percorre cada fórmula caractere por caractere e **não altera** textos entre aspas (`"a, b"`), nomes entre apóstrofos (`'TextCanvas.Align'`), comentários, nem as linhas `Control:`/`Variant:`. O ponto só vira vírgula em números (`12.5`), nunca em `Self.Width` ou `ThisItem.Id`. O valor inválido em `localStorage` volta para EN.

---

## 6. Como adicionar um componente

1. **Monte o componente no Power Apps Studio** com controles modernos e dados de exemplo embutidos (`Table(...)`), para funcionar sem fonte de dados.
2. **Copie do Studio:** selecione o controle raiz no Tree view, pressione Ctrl+C e cole num editor. Esse é o YAML de colagem.
3. **Crie `components/<id>.yaml`** com esse conteúdo e:
   - renomeie os controles conforme a convenção da seção 5.2;
   - troque a cor principal por `__COR__` (e variações) e os raios por `__RAIO__`;
   - confira se não sobrou dado real (nomes, e-mails, URLs internas).
4. **Adicione a entrada no fim de `components/catalog.json`**, com textos PT/EN, variáveis, controles e tokens.
   - fórmula de uma linha com `:` ou `#` (mesmo dentro de texto) vai em bloco `|-`;
5. **Crie a prévia** em `assets/js/previews.js` (uma função com a chave igual ao `id`) e os estilos em `assets/css/previews.css`, seguindo o padrão visual do **Untitled UI v8.0** e usando `--pv-acento`, `--pv-sobre-acento`, `--pv-raio` etc. Sem prévia própria, aparece uma genérica.
6. **Rode os testes:** `node --test "tests/*.test.mjs"`. O teste de catálogo confere esquema, arquivo, tokens, controles, nomes repetidos, recuo e `:`/`#` em fórmulas de uma linha.
7. **Valide a colagem:** abra o site, copie com outra cor e outro raio e cole numa tela em branco no Studio. Teste no formato EN e, se possível, num Studio em português com o formato PT.

---

## 7. Design system

> **Regra obrigatória para qualquer criação ou alteração:** toda nova funcionalidade, tela, componente, prévia ou ajuste visual neste projeto **deve seguir o Design System do Figma [Untitled UI – PRO LITE (v8.0)](https://www.figma.com/design/CF5YKXvSDI3hE5JUWNvFoS/%E2%9D%96-Untitled-UI-Figma-%E2%80%93-PRO-LITE--v8.0-?node-id=665-1107&p=f&t=MMO47l2gLKX2FjlL-0)** (`fileKey: CF5YKXvSDI3hE5JUWNvFoS`), mantendo exclusivamente **`#E4610F`** (`--brand-500`) como cor primária. Antes de criar ou alterar elementos de interface, consulte os tokens e componentes correspondentes no Figma (via Figma MCP quando disponível) e reutilize as variáveis de `assets/css/tokens.css` (sem valores de cor, fonte, raio ou sombra hardcoded fora do sistema).

- **Base visual:** **Untitled UI (v8.0)** adaptado ao tema corporativo com a cor primária laranja **`#E4610F`** preservada (`--brand-500`).
- **Cores:** escala `Neutral` do Untitled UI (`#FFFFFF`, `#FAFAFA`, `#F5F5F5`, `#E5E5E5`, `#D4D4D4`, `#737373`, `#525252`, `#404040`, `#171717`, `#0A0A0A`), semânticas (`Green`, `Red`, `Amber`) e escala `Brand` centrada em `#E4610F` (`50–950`). O tema escuro mapeia superfícies para `#0A0A0A`/`#171717` e bordas `#262626`/`#404040`.
- **Contraste:** `#E4610F` sobre branco dá cerca de 3,5:1, então serve para elementos gráficos, indicador de aba ativa, focus ring duplo e marca. Botões primários com texto branco no tema claro usam `--brand-700` (`#B04708`, cerca de 5,6:1). No tema escuro, o botão primário usa `#E4610F` com texto branco (`#FFFFFF`).
- **Tipografia:** `Inter` variável auto-hospedada (pesos `400`, `500`, `600`, `700`; títulos display com `letter-spacing: -0.02em`) e `JetBrains Mono` para código.
- **Raios e elevação:** escala Untitled UI (`sm` 6 px para badges/tags, `md` 8 px para botões/inputs, `xl` 12 px para cards/blocos de código/modais, `full` 9999 px para chips e selos) com sombras `shadow-xs` a `shadow-2xl` e `shadow-xs-skeuomorphic` nos botões.
- **Movimento:** abertura do modal e confirmação de cópia. `prefers-reduced-motion` é respeitado.
- **Logo:** inline no topo, com o wordmark em `currentColor` (funciona nos dois temas) e o símbolo no laranja original `#E76A25`.
- **Container e espaçamento padrão de páginas:** toda nova vista deve ter sua classe raiz adicionada ao seletor de largura máxima em `assets/css/base.css` (`width: min(100% - 64px, var(--largura)); margin-inline: auto;` e `min(100% - 32px, var(--largura))` abaixo de `760px`) e `padding-block: 48px ...` no topo, garantindo respiro visual abaixo da barra de guias de navegação. Regra também documentada na skill `design-system-untitled` e em `GEMINI.md`.

---

## 8. Segurança

Controles aplicados (ver `auditoria-seguranca.md`):

- **XSS:** nenhum `innerHTML`/`eval`/handler inline; todo texto entra via `textContent`. O SVG do conversor só é exibido como `<img src="data:…">`, onde scripts não executam, e a saída passa por limpeza: `<script>`, `<foreignObject>`, `<iframe>`, `<embed>`, `<object>`, atributos `on*` (inclusive com separador `/`), `<set>`/`<animate>` que alteram eventos ou links, e valores `javascript:`/`vbscript:`/`data:text/html`.
- **CSP via `<meta>`:** `default-src 'self'`, sem scripts ou estilos inline, `img-src 'self' data:`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`. Mais `referrer: no-referrer` e `robots: noindex`.
- **Validação de entrada:** cor e raio validados antes de entrar no YAML; ids de rota e de `fetch` validados por regex e pela presença no catálogo; termo de busca limitado a 100 caracteres; SVG e YAML limitados a 200 KB.
- **Dependências:** nenhuma. Fontes auto-hospedadas, sem CDN.
- **Dados:** `localStorage` guarda só preferências (idioma, tema, cor, raio e formato das fórmulas). Nenhum dado pessoal é coletado.
- **Servidor local:** sempre com `--bind 127.0.0.1`.

**Publicação (GitHub Pages):** o workflow `.github/workflows/pages.yml` executa os testes (`node --test "tests/*.test.mjs"`) a cada push na `main` e publica apenas `index.html`, `assets/`, `components/` e `.nojekyll` (mantendo `tests/`, `documentacao.md` e guias internos fora do artefato). Caso seja necessário controle de acesso corporativo ou cabeçalhos HTTP extras (`frame-ancestors`, `X-Content-Type-Options: nosniff`, `Content-Type: text/plain` para `.yaml`), recomenda-se migrar futuramente para Azure Static Web Apps com Entra ID ou equivalente.

**Processo:** os YAMLs viram fórmulas que rodam no app de quem cola. Toda contribuição em `components/` deve passar por revisão, procurando `Launch`, `Patch`/`Remove` em fontes reais, conectores e URLs externas.

---

## 9. Limitações e próximos passos

- Os 8 YAMLs iniciais foram escritos seguindo as propriedades e versões confirmadas dos controles modernos, mas **ainda precisam ser validados colando no Studio**. Pontos com mais risco: `'TextCanvas.Align'.End` (cabeçalho), ícones de botão (`"ArrowLeft"`, `"Save"`, `"Send"`, `"Dismiss"`, `"Add"`) e `inp_Campo_Valor.Value`.
- O campo com validação mostra o erro no texto de ajuda; não usa `ValidationState` do TextInput.
- O toast não fecha sozinho (é preciso um Timer; ver observações do componente).
- Os textos de exemplo dentro dos YAMLs e das prévias estão em português nos dois idiomas da interface.
- O formato PT foi testado colando no Studio em português e confirmou-se que **o parser YAML do Power Apps Studio sempre espera a sintaxe invariante EN** (`,` para argumentos, `;` para encadear, `.` decimal) e converte automaticamente para `;` / `;;` ao colar no Tree view. Por isso, o Construtor de Formulário gera YAML sempre em formato invariante.
- Sem repositório git por enquanto: o `git init` não foi executado.
