# Pergunta 7: Que informações adicionais seriam necessárias para medir vulnerabilidade energética familiar diretamente?

## Resposta curta

Medir diretamente a vulnerabilidade ou a pobreza energética das famílias em Beiru/Tancredo Neves e
Pernambués exige superar duas barreiras das bases abertas atuais: a **ausência de variáveis energéticas
domiciliares por bairro no Censo 2022** e a **agregação apenas estadual da EPE**. Seriam necessárias
cinco frentes complementares de dados na escala de domicílio, setor censitário ou conjunto elétrico:
(1) **comprometimento efetivo da renda com energia** (gasto mensal com eletricidade e GLP sobre a renda
familiar total); (2) **faturamento, inadimplência, cortes e cobertura real da Tarifa Social** em escala
intramunicipal; (3) **qualidade e continuidade técnica do fornecimento** (DEC, FEC e nível de tensão);
(4) **regularidade e segurança das instalações** (medição individual, perdas não técnicas e acidentes);
e (5) **eficiência energética e conforto térmico intradomiciliar**. Esses dados poderiam ser obtidos via
convênios de dados anonimizados com a distribuidora local (**Neoenergia Coelba**), bases georreferenciadas
da **ANEEL** (BDGD e conjuntos elétricos), cruzamento com o **Cadastro Único municipal** e **pesquisa
amostral de campo** nos dois bairros.

## Dados

Síntese estruturada das variáveis necessárias, do fenômeno que cada uma mede diretamente (substituindo
ou testando os proxies da etapa D) e das respectivas fontes potenciais:

| Dimensão da vulnerabilidade energética | Indicador direto necessário | Unidade / recorte ideal | O que permitiria testar ou medir diretamente | Fonte potencial de obtenção |
|---|---|---|---|---|
| Acessibilidade econômica (*affordability*) | Comprometimento da renda familiar com energia elétrica e gás de cozinha (GLP) | % da renda domiciliar mensal (por família / setor) | Medir quantas famílias destinam parcela excessiva da renda (ex.: > 10%) às contas de luz e gás, superando o proxy `sen_renda_mediana_por_morador_rs` | Pesquisa domiciliar amostral de campo; microdados regionais da POF/IBGE (para calibragem metropolitana) |
| Demanda reprimida (pobreza energética oculta) | Consumo mensal efetivo por faixa de kWh cruzado com número de moradores e posse de equipamentos | kWh/mês por domicílio e kWh/morador | Distinguir baixo consumo por eficiência energética de privação forçada (desligamento de geladeira ou ventilador para evitar conta alta) | Registros comerciais anonimizados da distribuidora (**Neoenergia Coelba**), agregados por setor censitário ou CEP |
| Proteção tarifária e exclusão cadastral | Taxa de cobertura efetiva da Tarifa Social (TSEE) entre famílias inscritas no CadÚnico (` elegíveis vs. beneficiárias `) | % de famílias elegíveis atendidas por bairro | Quantificar o *non-take-up* (famílias de baixa renda que pagam tarifa cheia por falta de titularidade no medidor ou desatualização cadastral) | Cruzamento entre **Cadastro Único** (Prefeitura de Salvador / MDS), **ANEEL** (dados abertos de TSEE por município/subclasse) e **Neoenergia Coelba** |
| Segurança energética e risco de desconexão | Avisos de suspensão, cortes efetivos por inadimplência e tempo médio de religação | Cortes por 1.000 UCs/ano; horas até religação | Aferir a insegurança de acesso contínuo por incapacidade de pagamento, invisível nos totais anuais da EPE | **Neoenergia Coelba** (via Lei de Acesso à Informação / cooperação acadêmica) e fiscalização da **ANEEL** |
| Confiabilidade e qualidade técnica do serviço | DEC (duração equivalente de interrupção), FEC (frequência equivalente), transgressões de tensão (PRODIST) e tempo de atendimento emergencial | Horas/ano, interrupções/ano e minutos por conjunto/alimentador | Testar diretamente a hipótese da etapa C/D (`sen_restricao_acesso_servicos_pts`) sobre se becos e vielas sofrem mais quedas e reparos mais lentos | **ANEEL — Base de Dados Geográfica da Distribuidora (BDGD)** e indicadores de continuidade por conjunto elétrico sobrepostos à malha do IBGE |
| Regularidade e segurança das instalações | Proporção de ligações sem medidor individual, ligações compartilhadas ("gatos"/rabichos), perdas não técnicas e ocorrências de curto-circuito | % de domicílios; ocorrências/ano por bairro | Avaliar riscos físicos de incêndio, choque elétrico, queima de eletrodomésticos e barreira à adesão à Tarifa Social | Pesquisa de campo, **Neoenergia Coelba**, **Corpo de Bombeiros Militar da Bahia** e Defesa Civil de Salvador (**CODESAL**) |
| Conforto térmico e eficiência de uso final | Temperatura e umidade internas, tipologia de telhado/ventilação e idade/selo Procel de geladeira, ventilador e chuveiro | °C internos; % de equipamentos ineficientes | Testar a hipótese de estresse térmico (`sen_pressao_termodemografica_pts`) e estimar o desperdício de kWh pago por famílias de baixa renda com aparelhos antigos | Levantamento de campo com sensores térmicos (*data loggers*), auditorias do **PPEE/ANEEL** (Programa de Eficiência Energética da Coelba) |

## Interpretação

- **Por que apenas a conta de luz não basta.** Na realidade brasileira de periferias urbanas, a
  vulnerabilidade energética é multidimensional e inclui o **gás liquefeito de petróleo (GLP)** para
  cocção: quando o botijão encarece ou acaba, famílias recorrem a ebulidores, fogareiros elétricos
  improvisados ou lenha/álcool, elevando simultaneamente a conta de eletricidade e o risco de acidentes
  domésticos. Medir apenas MWh na rede ignora essa substituição energética precária.
- **Testando as hipóteses levantadas nas etapas B, C e D.** Nos relatórios anteriores, duas conexões
  territoriais foram formuladas explicitamente como **hipóteses**: (a) que a menor arborização em
  Beiru/Tancredo Neves (24,5% das faces com árvore) eleva a carga térmica residencial e a demanda por
  ventilação/refrigeração; e (b) que a alta incidência de vias sem passagem de veículos (~33%–35%) e de
  coleta indireta por caçamba dificulta o acesso de viaturas e prolonga interrupções na rede elétrica.
  A sobreposição espacial da **BDGD da ANEEL** (traçado de alimentadores, transformadores de distribuição
  e registros de interrupção por transformador) com os **172 setores censitários** mapeados na Tela 3
  permitiria testar empiricamente a segunda hipótese sem depender de suposições.
- **O gargalo da titularidade em favelas e comunidades urbanas.** Como 90,8% dos domicílios do entorno
  em Beiru/Tancredo Neves e 71,6% em Pernambués situam-se em setores classificados pelo IBGE como Favela
  e Comunidade Urbana (pergunta 4), é frequente que mais de uma moradia compartilhe o mesmo padrão de
  entrada (medidor coletivo informal, o que até pode empurrar a fatura para faixas tarifárias mais caras
  e impedir o desconto escalonado da Tarifa Social) ou que o titular da conta não seja o responsável
  inscrito no CadÚnico. Sem pesquisa domiciliar ou dados cadastrais finos da distribuidora, essa
  barreira institucional permanece invisível.

## Limitações

- **Sigilo comercial e proteção de dados pessoais (LGPD).** Dados de faturamento individual, CPF de
  beneficiários da Tarifa Social e histórico de inadimplência por unidade consumidora são protegidos pela
  Lei nº 13.709/2018 (LGPD). Para uso em um observatório público como este, eles jamais poderiam ser
  publicados por endereço: precisariam ser previamente **anonimizados e agregados** por setor censitário
  (com regra de supressão para células com poucos registros, análoga ao `"X"` de sigilo do IBGE) ou por
  bairro.
- **Incompatibilidade de recortes geográficos (conjuntos elétricos vs. bairros).** Os indicadores
  públicos de continuidade da ANEEL (DEC e FEC) são divulgados por **conjunto elétrico**, unidade
  definida pela topologia das subestações que frequentemente atravessa vários bairros de Salvador ao
  mesmo tempo. Mesmo com dados abertos da ANEEL, seria necessário usar a malha de transformadores de
  média/baixa tensão da BDGD para recortar espacialmente os eventos dentro dos polígonos oficiais de
  Beiru/Tancredo Neves e Pernambués.
- **Custo e representatividade de pesquisa primária.** Uma pesquisa amostral de campo nos dois bairros
  resolveria a medição direta de gastos, eletrodomésticos e conforto térmico, mas exigiria desenho
  amostral estratificado entre setores de Favela e Comunidade Urbana e demais setores (dada a forte
  heterogeneidade interna demonstrada na etapa C), além de aprovação ética quando envolver entrevistas
  domiciliares.
