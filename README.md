# Observatório de Vulnerabilidade Socioenergética de Salvador

Aplicação web que integra dados públicos do IBGE (Censo 2022), do IPEA (Atlas da Vulnerabilidade Social) e da EPE (Anuário Estatístico de Energia Elétrica) para caracterizar, comparar e visualizar indicadores de vulnerabilidade social e possíveis condições de vulnerabilidade energética nos bairros **Beiru/Tancredo Neves** e **Pernambués**, em Salvador/BA.

Projeto integrador da UC Desenvolvimento Fullstack, SENAI CIMATEC, Prof. Celso Barreto (AV3).

**URL de produção prevista:** https://observatorio-kit.vercel.app (o deploy final depende do PR `develop → main` da etapa E)

## Equipe

| Etapa | Integrante | GitHub | Responsabilidade |
|---|---|---|---|
| A | Lucas Choucate | [@LucasChoucate](https://github.com/LucasChoucate) | Fundação do projeto (repositório, Supabase, React, Vercel), dados demográficos, Tela 1 |
| B | Yasmin Queiroz | [@yasminqjs](https://github.com/yasminqjs) | Renda, escolaridade e habitação, Tela 2 (comparativo) |
| C | Ramon Papes | [@RamonPapes](https://github.com/RamonPapes) | Infraestrutura urbana, malha territorial, Tela 3 (mapa) |
| D | Rafael Cezimbra | [@rafacezimbra](https://github.com/rafacezimbra) | Dados energéticos (EPE), proxies socioenergéticos, Tela 4 |
| E | Ícaro Yan Rosário da Silva | [@icaro-cimatec](https://github.com/icaro-cimatec) | IPEA, Tela 5 (metodologia), IEVS, relatório e entrega final |

## Stack

Python (pandas) para ETL · Supabase (PostgreSQL) · React + Vite · Tailwind CSS · Recharts · Leaflet · Vercel · GitHub Actions

## Como a equipe trabalha

O projeto foi feito em 5 etapas sequenciais (A → B → C → D → E), uma por integrante. Cada etapa parte da
`develop` atualizada, segue `docs/PADROES.md` e termina com o registro em `docs/PROGRESSO.md` e um Pull
Request revisado pelo responsável da etapa seguinte.

### Passo a passo de cada etapa

1. Confira em `docs/PROGRESSO.md` se a etapa anterior está `concluída` e se o PR dela foi mergeado na `develop`.
2. Clone o repositório (se ainda não clonou) e atualize:
   ```bash
   git checkout develop
   git pull
   ```
3. Confira que o Git está com o **seu** nome e e-mail (o mesmo e-mail da sua conta do GitHub), senão seus commits não contam como seus:
   ```bash
   git config user.name
   git config user.email
   ```
4. Peça ao responsável da etapa A as chaves do Supabase **por mensagem privada** e crie `web/.env.local` e `etl/.env` a partir dos `.env.example`.
5. Crie a branch da etapa a partir da `develop` (nome sugerido em `docs/etapas/`), por exemplo `git checkout -b feature/etapa-b-renda-habitacao`.
6. Siga `docs/etapas/ETAPA_X.md` e os critérios de aceite da etapa em `docs/PROGRESSO.md`, com commits pequenos no padrão de `docs/PADROES.md`. Os passos de painel (Supabase, Vercel) e os downloads das fontes oficiais estão descritos no arquivo da etapa.
7. Ao terminar, rode `npm run lint`, `npm test` e `npm run build` em `web/` e os scripts de ETL da etapa (duas vezes, sem duplicar dados), atualize o `PROGRESSO.md` (critérios e registro de passagem), faça push e abra o Pull Request para a `develop`. A próxima pessoa revisa o seu PR.
8. Publicação no site: a etapa A abre o PR `develop → main` logo depois do merge. Nas etapas B, C e D isso é opcional (dá para juntar etapas), e a etapa E faz a publicação final. Ver `docs/PADROES.md`, seção 4.

### Enquanto não chega a sua vez

Leia `docs/REQUISITOS.md` e o arquivo da sua etapa em `docs/etapas/`. Dá para adiantar a investigação: abrir os links das fontes, baixar os arquivos que a sua etapa usa e anotar o que existe por bairro. Isso não depende do código.

## Como rodar localmente

Pré-requisitos: Node.js 20 ou mais recente, Python 3.10 ou mais recente e Git. As chaves do Supabase são
passadas pelo responsável da etapa A **por mensagem privada**, nunca pelo repositório.

### Frontend (`web/`)

```bash
cd web
cp .env.example .env.local      # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm install
npm run dev                     # http://localhost:5173
```

Outros comandos: `npm run lint`, `npm run format`, `npm test` e `npm run build`.

### ETL (`etl/`)

```bash
python -m venv etl/.venv
# Windows: etl\.venv\Scripts\activate    Linux/macOS: source etl/.venv/bin/activate
pip install -r etl/requirements.txt
cp etl/.env.example etl/.env    # preencha SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (nunca no frontend)
```

1. Baixe os arquivos listados em `data/raw/README.md` e descompacte em `data/raw/`.
2. Rode o script da etapa. Exemplo da etapa A:
   ```bash
   python etl/a_demografia.py              # trata, valida, gera CSV e relatório e carrega no Supabase
   python etl/a_demografia.py --sem-carga  # só trata e valida, sem precisar do etl/.env
   ```
   Saídas: `data/processed/a_demografia.csv` e `docs/qualidade/a_demografia.md`. O script pode ser
   rodado várias vezes sem duplicar dados (upsert).
3. Etapa C: rode `python etl/c_malha.py` antes de `python etl/c_urbano.py`. O primeiro gera os
   GeoJSON de `web/public/geo/` e cadastra os setores censitários, e o segundo grava os valores por setor.
4. Etapa E: rode `python etl/e_ipea_ivs.py` para consultar o IVS municipal de Salvador no IPEA e
   `python etl/e_ievs.py` para calcular o IEVS exploratório a partir das saídas processadas de B e C.
   Ambos aceitam `--sem-carga` para validar e gerar os CSVs e relatórios sem credenciais do Supabase.

### Banco (Supabase)

Execute no SQL Editor do Supabase, nesta ordem: `supabase/migrations/001_schema.sql`,
`supabase/migrations/002_rls.sql` e `supabase/seeds/001_territorios_fontes.sql`. Migrations novas
recebem o próximo número e nunca editam as já aplicadas.

## Documentação

- `docs/REQUISITOS.md`: resumo do roteiro do professor
- `docs/PADROES.md`: padrões de código, commit, branches e dados
- `docs/PROGRESSO.md`: estado atual do projeto e registros de cada etapa
- `docs/etapas/`: instruções detalhadas de cada etapa
- `docs/catalogo/CATALOGO.md`: catálogo de indicadores e fontes
- `docs/relatorio/`: relatório comparativo dos bairros
- `docs/relatorio/RELATORIO.md` e `RELATORIO.pdf`: versão consolidada para entrega
- `docs/DEMO.md`: roteiro da demonstração do fluxo de dados e publicação
