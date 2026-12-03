# Roteiro da demonstração

## Objetivo

Demonstrar o ciclo reproduzível do Observatório de Vulnerabilidade Socioenergética de Salvador:
fonte oficial → ETL → validações/CSV → Supabase → aplicação → análise → GitHub/CI → deploy.

## Preparação

1. Conferir `docs/PROGRESSO.md`, `docs/catalogo/CATALOGO.md` e as fontes em `data/raw/README.md`.
2. Usar ambiente local com `etl/requirements.txt`, `etl/.env` e `web/.env.local` configurados. As
   chaves nunca devem ser exibidas ou incluídas na gravação.
3. Confirmar que os insumos processados das etapas A–D existem em `data/processed/`.

## Demonstração do processamento

1. Mostrar a origem oficial do Censo 2022 e os CSVs tratados das etapas anteriores.
2. Rodar `python etl/e_ipea_ivs.py --sem-carga` e conferir `data/processed/e_ipea_ivs.csv` e
   `docs/qualidade/e_ipea_ivs.md`. Destacar que Salvador é município, Censo 2010, sem atribuição
   aos bairros.
3. Rodar `python etl/e_ievs.py --sem-carga` e conferir `data/processed/e_ievs.csv`,
   `data/processed/e_ievs_sensibilidade.csv` e `docs/qualidade/e_ievs.md`. Explicar normalização
   min-max, pesos iguais e cenários alternativos.
4. Se houver credenciais Supabase autorizadas, rodar novamente os dois scripts sem
   `--sem-carga`. Mostrar as observações de IVS para o território municipal Salvador e o registro de
   análise de sensibilidade; não mostrar nem copiar a `service_role`.
5. Rodar cada script uma segunda vez e conferir que o upsert não cria registros duplicados.

## Demonstração da aplicação

1. Abrir a Tela 1 e a Tela 2, alternar entre territórios e mostrar os selos de fonte, ano e escala.
2. Na Tela 2, mostrar o IVS de Salvador com o aviso de que não representa os bairros e que o ano é
   2010.
3. Abrir as Telas 3 e 4; distinguir dados locais de contexto estadual/nacional e mostrar as fontes.
4. Abrir a Tela 5; filtrar o dicionário por dimensão/classificação, consultar fórmulas e limitações,
   e mostrar os cenários do IEVS, enfatizando que é um proxy exploratório.
5. Repetir a verificação em viewport móvel; navegar sem conteúdo fora da largura da tela.

## Integração e publicação

1. Mostrar os commits pequenos da branch `feature/etapa-e-metodologia-final`, o Pull Request para
   `develop` e as verificações de CI.
2. Após revisão e merge, abrir o PR `develop → main`, confirmar o deploy na Vercel e testar a URL em
   janela anônima.
3. Criar a tag `v1.0.0` na `main` e publicar a Release com o resumo e as limitações metodológicas.
