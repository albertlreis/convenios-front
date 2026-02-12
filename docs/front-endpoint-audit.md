# Front x Endpoint Audit

Data: 2026-02-12
Base URL do front: `convenios-front/src/api/http.ts` (`VITE_API_URL` ou fallback `http://localhost:8000/api/v1`).
Fonte de verdade de rotas: `convenios-api/docs/routes.json` (gerado via `php artisan route:list --json`).

## Correcoes aplicadas

- Removido uso de `trash/restore` no front para recursos sem `SoftDeletes`:
  - `municipios`: removido `TrashFilter`, `trashMode` e chamada de restore.
  - `partidos`: removido `TrashFilter`, `trashMode` e chamada de restore.
- Mantido `trash/restore` apenas para recursos com `SoftDeletes` (`convenios`, `parcelas`, `orgaos`).
- Criados endpoints no back para restauracao:
  - `POST|PATCH /api/v1/convenios/{convenio}/restore`
  - `POST|PATCH /api/v1/parcelas/{parcela}/restore`
  - `POST|PATCH /api/v1/orgaos/{orgao}/restore`
- Adicionado suporte a `with_trashed` e `only_trashed` em listagens de `convenios`, `parcelas`, `orgaos`.

## Matriz tela -> chamada -> endpoint

| Tela/Componente | Arquivo/linha | Metodo | URL usada no front | Payload enviado | Response esperada | Situacao | Correcao aplicada |
|---|---|---|---|---|---|---|---|
| Dashboard (top convenios) | `convenios-front/src/pages/Dashboard/DashboardPage.tsx:26` | GET | `/convenios?page&per_page&sort` | Query params | `{ data: Convenio[], meta }` | OK | Sem ajuste |
| Dashboard (indicador quantidade) | `convenios-front/src/api/hooks/indicadores.ts:9` | GET | `/convenios/indicadores/quantidade-com-parcelas-em-aberto` | - | `{ quantidade }` | OK | Sem ajuste |
| Dashboard (indicador valores) | `convenios-front/src/api/hooks/indicadores.ts:19` | GET | `/convenios/indicadores/valores-em-aberto` | - | `{ valor_em_aberto_total, valor_previsto_total, valor_pago_total }` | OK | Sem ajuste |
| Dashboard (populacao atendida) | `convenios-front/src/api/hooks/indicadores.ts:33` | GET | `/convenios/indicadores/populacao-atendida` | - | `{ populacao_atendida }` | OK | Sem ajuste |
| Dashboard (eleitores atendidos) | `convenios-front/src/api/hooks/indicadores.ts:43` | GET | `/convenios/indicadores/eleitores-atendidos` | - | `{ eleitores_atendidos }` | OK | Sem ajuste |
| Dashboard (populacao por regiao) | `convenios-front/src/api/hooks/indicadores.ts:53` | GET | `/municipios/indicadores/populacao-por-regiao` | - | `[{ regiao_id, regiao_descricao, populacao }]` ou `{data:[...]}` | OK | Sem ajuste |
| Dashboard (eleitores por regiao) | `convenios-front/src/api/hooks/indicadores.ts:75` | GET | `/municipios/indicadores/eleitores-por-regiao` | - | `[{ regiao_id, regiao_descricao, eleitores }]` ou `{data:[...]}` | OK | Sem ajuste |
| Convenios (lista) | `convenios-front/src/pages/Convenios/ConveniosListPage.tsx:66` | GET | `/convenios` | filtros + `page/per_page/sort` + `with_trashed/only_trashed` | `{ data: Convenio[], meta }` | Divergente -> OK | Back passou a respeitar `with_trashed/only_trashed` |
| Convenios (show) | `convenios-front/src/pages/Convenios/ConvenioDetailPage.tsx:23` | GET | `/convenios/{id}` | - | `{ data: Convenio }` | Divergente -> OK | `show` atualizado para aceitar registro soft-deletado |
| Convenios (create/update/delete) | `convenios-front/src/api/crud.ts:24` / `:29` / `:39` | POST/PUT/DELETE | `/convenios` e `/convenios/{id}` | payload formulario convenio | recurso salvo/removido | OK | Sem ajuste |
| Convenios (restore) | `convenios-front/src/api/crud.ts:44` | POST/PATCH | `/convenios/{id}/restore` | - | recurso restaurado | Endpoint nao existia -> OK | Rota + controller `restore` criados |
| Convenio parcelas (detail) | `convenios-front/src/pages/Convenios/ConvenioDetailPage.tsx:24` | GET | `/convenios/{id}/parcelas` e `/convenios/{id}/parcelas-em-aberto` | paginação | `{ data: Parcela[], meta }` | OK | `parcelas*` passou a aceitar convenio soft-deletado |
| Convenio financeiro | `convenios-front/src/api/hooks/convenios.ts:108` | GET | `/convenios/{id}/financeiro` | - | `{ data: object|null, warning? }` | OK | Sem ajuste |
| Parcelas (lista CRUD) | `convenios-front/src/pages/Parcelas/ParcelasListPage.tsx:69` + `src/api/crud.ts` | GET/POST/PUT/DELETE | `/parcelas` e `/parcelas/{id}` | payload parcela | lista/recurso | Divergente -> OK | Back passou a aceitar `with_trashed/only_trashed` |
| Parcelas (patch pagamento) | `convenios-front/src/api/hooks/parcelas.ts:71` | PATCH | `/parcelas/{id}/pagamento` | campos de pagamento | `{ data: Parcela }` | OK | Sem ajuste |
| Parcelas (restore) | `convenios-front/src/api/crud.ts:44` | POST/PATCH | `/parcelas/{id}/restore` | - | recurso restaurado | Endpoint nao existia -> OK | Rota + controller `restore` criados |
| Orgaos (lista CRUD) | `convenios-front/src/pages/Orgaos/OrgaosListPage.tsx:32` + `src/api/crud.ts` | GET/POST/PUT/DELETE | `/orgaos` e `/orgaos/{id}` | payload orgao | lista/recurso | Divergente -> OK | Back passou a aceitar `with_trashed/only_trashed` |
| Orgaos (restore) | `convenios-front/src/api/crud.ts:44` | POST/PATCH | `/orgaos/{id}/restore` | - | recurso restaurado | Endpoint nao existia -> OK | Rota + controller `restore` criados |
| Municipios (lista CRUD) | `convenios-front/src/pages/Municipios/MunicipiosListPage.tsx:61` + `src/api/crud.ts` | GET/POST/PUT/DELETE | `/municipios` e `/municipios/{id}` | payload municipio | lista/recurso | Divergente -> OK | Front removido de `trash/restore` (recurso sem SoftDeletes) |
| Municipio detail (mandatos + convenios) | `convenios-front/src/pages/Municipios/MunicipioDetailPage.tsx:15` / `:16` | GET | `/mandatos?municipio_id&vigente_hoje` e `/convenios?municipio_id` | query params | listas paginadas | OK | Sem ajuste |
| Municipio demografias | `convenios-front/src/pages/Municipios/MunicipiosListPage.tsx:62` + `src/api/hooks/municipioDemografias.ts:12` | GET/POST/PUT/DELETE | `/municipio-demografias` e `/municipio-demografias/{id}` | payload demografia | lista/recurso | OK | Sem ajuste |
| Partidos (lista CRUD) | `convenios-front/src/pages/Partidos/PartidosListPage.tsx:38` + `src/api/crud.ts` | GET/POST/PUT/DELETE | `/partidos` e `/partidos/{id}` | payload partido | lista/recurso | Divergente -> OK | Front removido de `trash/restore` (recurso sem SoftDeletes) |
| Prefeitos (lista/detail CRUD) | `convenios-front/src/pages/Prefeitos/PrefeitosListPage.tsx:45` + `src/api/crud.ts` | GET/POST/PUT/DELETE | `/prefeitos` e `/prefeitos/{id}` | payload prefeito | lista/recurso | OK | Sem ajuste |
| Mandatos (lista/detail CRUD) | `convenios-front/src/pages/Mandatos/MandatosListPage.tsx:64` + `src/api/crud.ts` | GET/POST/PUT/DELETE | `/mandatos` e `/mandatos/{id}` | payload mandato | lista/recurso | OK | Sem ajuste |
| Financeiro por PI | `convenios-front/src/api/hooks/financeiro.ts:10` | GET | `/financeiro/pi/{pi}` | - | `{ data: FinanceiroPI|null }` | OK | Sem ajuste |

## Resultado

- Nao ha endpoint fantasma nas telas ativas do front.
- Recursos com soft delete agora possuem contrato completo (`only_trashed`, `with_trashed`, `restore`).
- Recursos sem soft delete nao tentam mais usar restore/trash no front.
