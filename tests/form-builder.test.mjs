import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TIPOS_CAMPO,
  configFormularioPadrao,
  criarCampoFormulario,
  camposExemploFormulario,
  gerarYamlBrutoFormulario,
  gerarYamlFormulario,
  resumirControlesFormulario
} from '../assets/js/form-builder-yaml.js';

function validarEstruturaYaml(yaml) {
  assert.doesNotMatch(yaml, /\t/, 'não deve conter tabulações');
  assert.match(yaml, /^- [A-Za-z][A-Za-z0-9_]*:\n {4}Control: GroupContainer@1\.5\.0\n {4}Variant: AutoLayout/, 'raiz deve ser GroupContainer@1.5.0 AutoLayout');
  for (const [n, linha] of yaml.split('\n').entries()) {
    const recuo = linha.match(/^ */)[0].length;
    assert.equal(recuo % 2, 0, `linha ${n + 1}: recuo ímpar`);
  }
  const nomes = [...yaml.matchAll(/^\s*- ([A-Za-z][A-Za-z0-9_]*):$/gm)].map((m) => m[1]);
  assert.equal(new Set(nomes).size, nomes.length, 'nomes de controle não podem se repetir');

  for (const [n, linha] of yaml.split('\n').entries()) {
    const m = linha.match(/^\s*(?:- )?[A-Za-z_][\w.]*:\s*=(.*)$/);
    if (m) assert.doesNotMatch(m[1], /[:#]/, `linha ${n + 1} viola regra PA1001 (: ou # em fórmula de uma linha): ${linha.trim()}`);
  }

  // Bloqueia regressão das propriedades/enums rejeitados ou legados no Studio
  assert.doesNotMatch(yaml, /^\s*LayoutOverflow:/m);
  assert.doesNotMatch(yaml, /^\s*Italic:/m);
  assert.doesNotMatch(yaml, /^\s*Underline:/m);
  assert.doesNotMatch(yaml, /^\s*IsInDataCard:/m);
  assert.doesNotMatch(yaml, /^\s*HintText:/m);
  assert.doesNotMatch(yaml, /^\s*StartOfWeek:/m);
  assert.doesNotMatch(yaml, /^\s*Wrap:/m);
  assert.doesNotMatch(yaml, /TextCanvas\./);
  assert.doesNotMatch(yaml, /TextInputCanvas\./);
  assert.doesNotMatch(yaml, /DatePickerCanvas\./);
  assert.doesNotMatch(yaml, /ButtonCanvas\./);
  assert.doesNotMatch(yaml, /NumberInputCanvas\./);
  assert.doesNotMatch(yaml, /DropDownCanvas\./);
  assert.doesNotMatch(yaml, /RadioCanvas\./);
  assert.doesNotMatch(yaml, /ThisItem\.Value1/);
}

test('gera YAML válido com todos os tipos de campos modernos GA e versões atualizadas', () => {
  const cfg = configFormularioPadrao();
  assert.equal(cfg.estiloGlobal.fonte, 'arial');
  cfg.campos = Object.keys(TIPOS_CAMPO).map((tipo, i) => criarCampoFormulario(tipo, i + 1));

  const yamlEn = gerarYamlFormulario(cfg, { cor: '#E4610F', raio: 8, separadores: 'en' });
  const yamlPt = gerarYamlFormulario(cfg, { cor: '#E4610F', raio: 8, separadores: 'pt' });

  validarEstruturaYaml(yamlEn);
  validarEstruturaYaml(yamlPt);
  assert.match(yamlEn, /Font: =Font\.Arial/);

  assert.match(yamlEn, /LayoutDirection: =LayoutDirection\.Vertical/);
  assert.match(yamlEn, /LayoutDirection: =LayoutDirection\.Horizontal/);
  assert.match(yamlEn, /LayoutOverflowY: =LayoutOverflow\.Scroll/);
  assert.doesNotMatch(yamlEn, /LayoutOverflowX:/);
  assert.match(yamlEn, /LayoutWrap: =true/);
  assert.match(yamlEn, /PaddingLeft: =0/);
  assert.match(yamlEn, /PaddingRight: =12/);
  assert.match(yamlEn, /FillPortions: =1/);
  assert.match(yamlEn, /Width: =If\(Parent\.Width < 700, Parent\.Width,/);
  assert.match(yamlEn, /Width: =Parent\.Width - 4/);
  assert.doesNotMatch(
    yamlEn.split('- ctn_inp_texto_01:')[1].split('- txt_inp_texto_01_Rotulo:')[0],
    /LayoutMinWidth:/,
    'bloco do campo não deve ter largura mínima'
  );
  assert.match(yamlEn.split('- inp_texto_01:')[1].split('- ctn_Formulario_Linha_2:')[0], /Size: =14/);
  assert.match(yamlEn.split('- num_numero_03:')[1].split('- ctn_cmb_dropdown_04:')[0], /Size: =14/);
  assert.match(yamlEn.split('- dtp_data_07:')[1].split('- ctn_tgl_toggle_08:')[0], /Size: =14/);
  assert.match(yamlEn.split('- rad_radio_09:')[1].split('- ctn_Formulario_Linha_6:')[0], /Size: =14/);
  assert.match(yamlEn.split('- att_anexos_10:')[1].split('- ctn_Formulario_Acoes:')[0], /LayoutMinWidth: =0/);
  assert.equal(yamlPt, yamlEn, 'YAML do construtor deve manter sintaxe invariante EN mesmo com separadores=pt');

  assert.match(yamlEn, /Control: ModernText@1\.0\.2/);
  assert.match(yamlEn, /Control: ModernTextInput@1\.1\.4/);
  assert.match(yamlEn, /Type: =TextInputType\.Multiline/);
  assert.match(yamlEn, /Control: ModernNumberInput@1\.1\.3/);
  assert.match(yamlEn, /Precision: =DecimalPrecision\.'0'/);
  assert.match(yamlEn, /Control: ModernCombobox@1\.1\.3/);
  assert.match(yamlEn, /ItemDisplayText: =ThisItem\.Value/);
  assert.match(yamlEn, /Control: ModernCheckbox@1\.0\.2/);
  assert.match(yamlEn, /Default: =false/);
  assert.match(yamlEn, /Control: ModernDatePicker@1\.0\.2/);
  assert.match(yamlEn, /DefaultDate: =Today\(\)/);
  assert.match(yamlEn, /Control: ModernToggle@1\.0\.1/);
  assert.match(yamlEn, /Control: ModernRadio@1\.0\.2/);
  assert.match(yamlEn, /Layout: =Layout\.Vertical/);
  assert.match(yamlEn, /Control: ModernAttachments@1\.5\.0/);
  assert.match(yamlEn, /AcceptedFileTypes: =\[/);
  assert.match(yamlEn, /ShowFooter: =true/);
  assert.match(yamlEn, /Control: ModernButton@1\.0\.0/);
  assert.match(yamlEn, /Appearance: =ButtonAppearance\.Outline/);

  const blocoEnviar = yamlEn.split('- btn_ctn_Formulario_Enviar:')[1];
  assert.match(blocoEnviar, /Appearance: =ButtonAppearance\.Primary/);
  assert.match(blocoEnviar, /Size: =14/);
  assert.doesNotMatch(blocoEnviar, /^\s*Color:/m);
});

test('agrupa dois campos de 50% na mesma linha AutoLayout com FillPortions = 1 e aplica estilo global', () => {
  const cfg = configFormularioPadrao();
  cfg.exibirCabecalho = false;
  cfg.exibirBotoes = false;
  cfg.estiloGlobal = {
    fonte: 'segoe',
    tamanhoFonte: 16,
    alinhamento: 'Center',
    corTextoHex: '#112233',
    corPreenchimentoHex: '#FAFAFA',
    espessuraFonte: 'Bold',
    bordaCorHex: '#E4610F',
    bordaEstilo: 'Dashed',
    bordaEspessura: 2
  };

  const c1 = criarCampoFormulario('texto', 1);
  c1.nomeControle = 'inp_Titulo';
  c1.exibirRotulo = true;
  c1.rotulo = 'Título do projeto';
  c1.altura = 52;
  c1.largura = '50';

  const c2 = criarCampoFormulario('numero', 2);
  c2.nomeControle = 'num_Orcamento';
  c2.exibirRotulo = false;
  c2.largura = '50';

  cfg.campos = [c1, c2];
  const yaml = gerarYamlFormulario(cfg, { cor: '#1F5FAD', raio: 12, separadores: 'en' });

  validarEstruturaYaml(yaml);
  assert.match(yaml, /ctn_Formulario_Linha_1:/);
  assert.doesNotMatch(yaml, /ctn_Formulario_Linha_2:/);
  assert.match(yaml, /FillPortions: =If\(Parent\.Width < 700, 0, 1\)/);
  assert.match(yaml, /txt_inp_Titulo_Rotulo:/);
  assert.doesNotMatch(yaml, /txt_num_Orcamento_Rotulo:/);
  assert.match(yaml, /Font: =Font\.'Segoe UI'/);
  assert.match(yaml, /Size: =16/);
  assert.match(yaml, /Align: =Align\.Center/);
  assert.match(yaml, /Color: =RGBA\(17,34,51,1\)/);
  assert.match(yaml, /Fill: =RGBA\(250,250,250,1\)/);
  assert.match(yaml, /FontWeight: =FontWeight\.Bold/);
  assert.match(yaml, /BorderColor: =RGBA\(228,97,15,1\)/);
  assert.match(yaml, /BorderStyle: =BorderStyle\.Dashed/);
  assert.match(yaml, /BorderThickness: =2/);
  assert.match(yaml, /Height: =52/);
  assert.match(yaml, /BasePaletteColor: =RGBA\(31,95,173,1\)/);
  assert.match(yaml, /RadiusTopLeft: =12/);
});

test('gera ModernInformationButton@1.0.3 ao lado da label quando exibirInfo está ativo', () => {
  const cfg = configFormularioPadrao();
  cfg.exibirCabecalho = false;
  cfg.exibirBotoes = false;

  const c1 = criarCampoFormulario('texto', 1);
  c1.nomeControle = 'inp_Email';
  c1.exibirRotulo = true;
  c1.rotulo = 'E-mail';
  c1.exibirInfo = true;
  c1.textoInfo = 'Ex.: nome@empresa.com #corporativo';

  const c2 = criarCampoFormulario('texto', 2);
  c2.nomeControle = 'inp_SemLabel';
  c2.exibirRotulo = false;
  c2.exibirInfo = true;
  c2.textoInfo = 'Ajuda sem rótulo';

  cfg.campos = [c1, c2];
  const yaml = gerarYamlFormulario(cfg, { cor: '#E4610F', raio: 8, separadores: 'en' });

  validarEstruturaYaml(yaml);
  assert.match(yaml, /Control: ModernInformationButton@1\.0\.3/);
  assert.match(yaml, /inf_inp_Email_Info:/);
  assert.match(yaml, /inf_inp_SemLabel_Info:/);
  assert.match(yaml, /Content: \|-\n\s+="Ex\.: nome@empresa\.com #corporativo"/);
  assert.match(yaml, /IconColor: =RGBA\(228,97,15,1\)/);
  assert.match(yaml, /AutoHeight: =true/);
  assert.match(yaml, /LayoutMinWidth: =0/);

  const resumo = resumirControlesFormulario(cfg);
  assert.equal(resumo.campos, 2);
  assert.equal(resumo.controles, 11); // raiz + grade + 1 linha + 2*(container+input) + cab + rotulo + 2*info
});

test('protege fórmulas de uma linha contra ":" e "#" usando bloco |- e garante nomes únicos', () => {
  const cfg = configFormularioPadrao();
  const c1 = criarCampoFormulario('texto', 1);
  c1.nomeControle = 'inp_Duplicado';
  c1.rotulo = 'Ex.: Código #1';
  c1.placeholder = 'Ex.: ABC:123 #ref';

  const c2 = criarCampoFormulario('texto', 2);
  c2.nomeControle = 'inp_Duplicado';

  cfg.campos = [c1, c2];
  const yamlEn = gerarYamlFormulario(cfg, { cor: '#E4610F', raio: 8, separadores: 'en' });
  const yamlPt = gerarYamlFormulario(cfg, { cor: '#E4610F', raio: 8, separadores: 'pt' });

  validarEstruturaYaml(yamlEn);
  validarEstruturaYaml(yamlPt);
  assert.match(yamlEn, /inp_Duplicado:/);
  assert.match(yamlEn, /inp_Duplicado_2:/);
  assert.match(yamlEn, /Placeholder: \|-\n\s+="Ex\.: ABC:123 #ref"/);
});

test('aplica tokens de aparência e contabiliza resumo corretamente', () => {
  const cfg = configFormularioPadrao();
  cfg.campos = camposExemploFormulario();
  const bruto = gerarYamlBrutoFormulario(cfg);
  assert.match(bruto, /__COR__/);
  assert.match(bruto, /__RAIO__/);

  const resumo = resumirControlesFormulario(cfg);
  assert.equal(resumo.campos, 8);
  assert.equal(resumo.temAnexos, true);
  assert.ok(resumo.controles > 20);
});

test('usa Self.Text em ModernTextInput@1.1.4, ItemDisplayText em ModernCombobox@1.1.3 e sem Required em ModernDatePicker@1.0.2', () => {
  const cfg = configFormularioPadrao();
  cfg.exibirCabecalho = false;
  cfg.exibirBotoes = false;
  const txt = criarCampoFormulario('texto', 1);
  txt.obrigatorio = true;
  const dtp = criarCampoFormulario('data', 2);
  dtp.obrigatorio = true;
  const drp = criarCampoFormulario('dropdown', 3);
  drp.obrigatorio = true;
  cfg.campos = [txt, dtp, drp];

  const yaml = gerarYamlFormulario(cfg, { cor: '#E4610F', raio: 8, separadores: 'en' });
  validarEstruturaYaml(yaml);

  const blocoTexto = yaml.split('- inp_texto_01:')[1].split('- ctn_dtp_data_02:')[0];
  assert.match(blocoTexto, /Control: ModernTextInput@1\.1\.4/);
  assert.match(blocoTexto, /ValidationState: =If\(IsBlank\(Self\.Text\), ValidationState\.Error, ValidationState\.None\)/);
  assert.doesNotMatch(blocoTexto, /Self\.Value/);

  const blocoData = yaml.split('- dtp_data_02:')[1].split('- ctn_cmb_dropdown_03:')[0];
  assert.match(blocoData, /Control: ModernDatePicker@1\.0\.2/);
  assert.doesNotMatch(blocoData, /^\s*Required:/m);
  assert.doesNotMatch(blocoData, /^\s*StartOfWeek:/m);
  assert.match(blocoData, /ValidationState: =If\(IsBlank\(Self\.SelectedDate\), ValidationState\.Error, ValidationState\.None\)/);

  const blocoCombo = yaml.split('- cmb_dropdown_03:')[1];
  assert.match(blocoCombo, /Control: ModernCombobox@1\.1\.3/);
  assert.match(blocoCombo, /ItemDisplayText: =ThisItem\.Value/);
  assert.match(blocoCombo, /Required: =true/);
  assert.match(blocoCombo, /SelectMultiple: =false/);
  assert.match(blocoCombo, /RadiusTopLeft: =8/);
  assert.match(blocoCombo, /Color: =RGBA\(23,23,23,1\)/);
  assert.match(blocoCombo, /Size: =14/);
});
