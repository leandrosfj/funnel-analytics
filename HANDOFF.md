# Estado para retomada — Funnel Analytics

Entrega local concluída na sessão de 27/10/2026 (capturas com período UTC chegando a 28/10). Segundo projeto autorizado após o Link Tracker. **Sem remoto, PR ou publicação.**

## Para revisar agora

- Aplicação: http://localhost:3001.
- Contas fictícias: `owner@example.com` (Studio Demo) e `harbor@example.com` (Harbor Shop).
- Senha local de ambas: `DemoFunnel2026!`.
- `docker compose up --build -d --wait` sobe o stack; `docker compose down` preserva o volume. Não usar `-v` sem intenção de apagar os layouts.
- Branch `feat/first-delivery`. Implementação verificada em `45eb8b3`; escopo inicial em `fd9f332`. README apresenta uso, arquitetura, comandos e links para toda a documentação.

## Entregue

Todas as sete capacidades do MVP: provedor sintético separado, BFF com chave privada, canvas Vue Flow de quatro tipos, métricas ponderadas, cinco estados explícitos, RLS real por tenant e comparação/consolidação deduplicada. Pode editar rótulos/fontes/posições, adicionar/remover etapas e conexões para frente, salvar e recarregar. Mobile abre a lista legível de etapas.

Os exemplos são independentes e fictícios. Clique é proxy de visita; conexões não medem coortes. Datas da UI incluem o último dia; API usa fim exclusivo e UTC. Trocar fonte exige salvar antes de aplicar suas métricas.

## Evidência e revisão

17 testes unitários, typecheck, formatação, build de produção, 11 verificações PostgreSQL reais, smoke HTTP e quatro testes Chromium desktop/mobile passaram. A revisão independente encontrou disputas de respostas/sessão/revisão e perda de rascunho durante save; foram corrigidas e cobertas. A comparação do JSONB e rótulos temporariamente vazios também têm regressões. Há 17 PNGs reais em `docs/screenshots/`, com catálogo e reprodução.

O audit final registra sete alertas baixos da mesma dependência transitiva deepmerge, sem versão corrigida disponível; zero moderados/altos/críticos. Consultar `docs/SECURITY.md` antes de publicação. Nenhum resultado de CI hospedado ou carga foi inventado.

## Documentos

Escopo inteiro: `docs/PROJECT_SCOPE.md`. Matriz entregue/futuro: `docs/ROADMAP.md`. Arquitetura/modelo/migrations, API, operação, decisões, segurança/exposição, testes e revisão têm guias próprios em docs. `docs/TESTING.md` registra resultados e limites. `docs/IMPLEMENTATION_LOG.md` preserva decisões de execução.

A regra geral de prints originais, documentação completa, rastreabilidade de escopo e proteção de propriedade intelectual já foi registrada no guia privado do portfólio. A revisão privada de procedência permanece fora do repositório. Não copiar inventário profissional/código comercial/dados reais para cá. Publicação exige autorização explícita.

## Continuidade

Produção: trocar autenticação demo, HTTPS/cookies, segredos, operação/limites de ingresso e rate limit distribuído. Evoluções de produto: conectores reais autorizados, contas/tenants, agendamento, exports e colaboração. Isso está registrado como futuro, não ocultado no escopo entregue.

O Link Tracker continua separado em `../link-tracker`, porta 8080, com seu próprio HANDOFF e galeria. Nenhum volume ou fonte de outro projeto foi removido.
