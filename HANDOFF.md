# Estado para retomada — Funnel Analytics

## Correção do audit — 31/10/2026

Os alertas registrados no backup foram tratados: `glob` 14.0.3 e `minimatch` 11.0.3 fixados por overrides; `deepmerge` substituído por fork local corrigido, com licença/procedência em `vendor/deepmerge/README.md`. Não há release oficial corrigida do deepmerge. O fork preserva o código original e usa definição de propriedades próprias para impedir a troca de protótipo por `__proto__`.

`npm audit` retorna zero alertas na árvore auditável; o pacote local não é avaliado pelo registry e tem regressão de segurança própria. Foram verificados 20 testes, typecheck, instalação limpa/build Node 22 em Docker, 11 checks RLS, smoke HTTP e quatro testes de navegador. CI passou a bloquear qualquer alerta do npm audit. A revisão independente verificou o patch e apontou melhorias de cobertura/limpeza de lock, incorporadas. Nenhuma alteração na UI; 17 PNGs existentes preservados.

Esta correção é independente da implementação do próximo projeto. Manter o fork temporário até substituição upstream validada. Serviços são encerrados após os testes; dados/volumes preservados. O histórico anterior abaixo registra os resultados anteriores, não pendências ainda abertas.

## Atualização de 31/10/2026 — backup privado e serviços parados

- Repositório privado: https://github.com/leandrosfj/funnel-analytics. Privacidade e conta `leandrosfj` confirmadas pela API.
- `origin` configurado; branch `feat/first-delivery` com tracking remoto. Snapshot original `c4d54f6` enviado com todo o histórico e PNGs, e comparação de todos os hashes de arquivos local/remoto sem diferenças.
- O proprietário ainda vai revisar. A autorização atual permite backup privado; publicação pública e alterações no perfil continuam dependendo de autorização explícita.
- Nenhuma aplicação, worker ou banco deste projeto fica em execução local. Portas 8080/3001/18080 sem listeners; containers legados já estavam parados. Volumes preservados.
- O primeiro CI hospedado passou: https://github.com/leandrosfj/funnel-analytics/actions/runs/41264565027. Resultado e limites em `docs/TESTING.md`. Os registros de 27/10 abaixo são históricos.

Entrega local concluída na sessão de 27/10/2026 (capturas com período UTC chegando a 28/10). Segundo projeto autorizado após o Link Tracker. **Backup privado no GitHub desde 31/10/2026; sem PR ou publicação pública.**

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

O audit de 27/10 registrou sete alertas baixos. A consulta atual de 31/10 reporta 12 moderados e 2 baixos (zero altos/críticos); o resultado mais recente e a tarefa de correção estão em `docs/SECURITY.md`. Consultar `docs/SECURITY.md` antes de publicação. Nenhum resultado de CI hospedado ou carga foi inventado.

## Documentos

Escopo inteiro: `docs/PROJECT_SCOPE.md`. Matriz entregue/futuro: `docs/ROADMAP.md`. Arquitetura/modelo/migrations, API, operação, decisões, segurança/exposição, testes e revisão têm guias próprios em docs. `docs/TESTING.md` registra resultados e limites. `docs/IMPLEMENTATION_LOG.md` preserva decisões de execução.

A regra geral de prints originais, documentação completa, rastreabilidade de escopo e proteção de propriedade intelectual já foi registrada no guia privado do portfólio. A revisão privada de procedência permanece fora do repositório. Não copiar inventário profissional/código comercial/dados reais para cá. Publicação exige autorização explícita.

## Continuidade

Produção: trocar autenticação demo, HTTPS/cookies, segredos, operação/limites de ingresso e rate limit distribuído. Evoluções de produto: conectores reais autorizados, contas/tenants, agendamento, exports e colaboração. Isso está registrado como futuro, não ocultado no escopo entregue.

O Link Tracker continua separado em `../link-tracker`, parado, com porta 8080 quando iniciado, com seu próprio HANDOFF e galeria. Nenhum volume ou fonte de outro projeto foi removido.
