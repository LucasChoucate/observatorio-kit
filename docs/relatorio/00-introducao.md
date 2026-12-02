# Introdução

## Contexto e objetivo

Este relatório integra dados públicos para caracterizar e comparar aspectos demográficos,
econômicos, sociais, habitacionais, urbanos e socioenergéticos de Beiru/Tancredo Neves e
Pernambués, em Salvador/BA. O objetivo é apoiar uma leitura territorial rastreável, distinguindo
valores observados, cálculos derivados e proxies; não é estimar consumo ou pobreza energética de
famílias quando essas variáveis não estão publicadas para os bairros.

## Territórios

Os bairros seguem os limites do IBGE no Censo 2022. Beiru/Tancredo Neves é um único bairro na base
oficial (`2927408018`), não dois territórios separados. Pernambués usa o código `2927408117`.
Salvador (`2927408`) aparece somente como referência municipal. Bahia (`29`) e Brasil (`1`) são
mantidos nas escalas estadual e nacional em que a EPE publica seus dados.

## Fontes e períodos

- **IBGE, Censo Demográfico 2022:** dados por bairro, município e setor censitário sobre população,
  rendimento do responsável, alfabetização, condições habitacionais e entorno urbano. Os indicadores
  locais têm como referência 2022.
- **IPEA, Atlas da Vulnerabilidade Social:** IVS geral e três subíndices para Salvador, publicados
  para o Censo 2010. A consulta não confirmou correspondência geométrica exata entre as UDHs e os
  códigos de bairro do IBGE, então os valores ficam exclusivamente no município.
- **EPE, Anuário Estatístico de Energia Elétrica:** série estadual da Bahia e referência nacional
  de 2011 a 2025. Não há desagregação do arquivo consultado por município ou bairro.

## Método e classificação

Os ETLs em Python leem ou consultam as fontes, filtram territórios identificados por códigos
oficiais, validam as escalas e os intervalos, geram CSVs e relatórios de qualidade e podem fazer
upsert no Supabase. A aplicação React consulta os dados do Supabase. **Observado** significa que o
valor foi publicado pela fonte para aquela escala e período; **derivado** indica fórmula explícita
aplicada a variáveis oficiais; **proxy** é uma aproximação que não mede diretamente o fenômeno.

Diferenças entre bairros só são comparadas quando indicador, unidade e ano coincidem. O IVS
municipal de 2010 e os dados estaduais da EPE são contextualização, não valores dos bairros nem
comparações diretas com o Censo 2022.

## Organização das análises

As respostas às perguntas 1 a 8 estão nas seções numeradas de `01` a `08`. A seção `09` reúne as
conclusões e limitações. O catálogo de indicadores, as saídas de qualidade e o roteiro da
demonstração complementam a análise.
