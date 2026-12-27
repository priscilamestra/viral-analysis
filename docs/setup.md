# Instalação e operação

## Credenciais e dependências

n8n com nós nativos Google Sheets, Drive, Docs, Groq, Gemini Embeddings, Supabase Vector Store, Structured Output Parser e Call n8n Workflow Tool. Versões efetivamente usadas estão nos exports. Habilite Drive, Sheets, Docs e Forms API no projeto Google correspondente. Não cole chaves em prompts, JSON, planilhas ou no Git: cadastre-as em Credentials do n8n.

| Credencial | Uso |
|---|---|
| Google Sheets OAuth2 e Google Sheets Trigger OAuth2 | Entrada, fila, configuração e entrega |
| Google Drive OAuth2 / Google Docs OAuth2 | Documentos e pastas |
| Groq API | Agente estratégico |
| Google Gemini (PaLM) API | Gemini Embedding 2 |
| Supabase API, papel service_role | RAG, leitura privada de referências e leases |

As credenciais da operação ficam fora dos exports. Confira a [privacidade](privacy.md), o nível de serviço e as cotas de cada conta. O caminho atual não depende de crédito OpenAI.

## Banco novo

Execute [new-installation.sql](../supabase/new-installation.sql) apenas em uma instalação vazia. Execute depois as migrações de referências privadas e de lease atômico em `supabase/migrations/`. A migração `20261215_gemini_embedding_stage.sql` é uma alternativa de preparação para instalações antigas, não uma etapa de instalação nova.

Documentos usam `vector(3072)` e `match_documents`; RLS e grants bloqueiam acesso público. Ingestão e consulta devem usar exatamente `models/gemini-embedding-2`, sem misturar vetores de outros modelos, mesmo quando as dimensões coincidem. Chunk size 3.000 caracteres, overlap 300 e top K 8. O RPC filtra exclusivamente DOC1/DOC2 com metadado embedding_model correto. Este corpus pequeno usa ordenação por cosseno; nenhuma otimização de índice aproximado é presumida.

## Skills privadas

Gere separadamente as três skills com o [Book-to-Skill original](https://github.com/virgiliojr94/book-to-skill). A execução homologada utilizou versão 2.1.0, commit `9b81bceb3ea9637e1aaadc600957753a462c0054`, e seus validadores oficiais scan_generated_skill, ground_check e validate_skill. Não recrie o conversor. Os livros e resultados precisam de direitos e armazenamento adequados.

Nomes esperados: `eyal-hooked`, `boothman-conexoes`, `mckee-story`. Mantenha SKILL.md, capítulos, glossary.md, patterns.md, cheatsheet.md e proveniência. As 28 referências desta instalação permanecem privadas. O script abaixo apenas prepara uma importação administrativa dos arquivos já gerados e validados; não converte livros:

```powershell
python scripts/prepare_skills_import.py --help
```

Execute o SQL gerado em um canal administrativo privado. O runtime só recebe SELECT em agent_skill_references. A ferramenta valida caminhos da skill e carrega uma referência por autor; retorna a ideia central e um framework selecionado pela consulta, em excertos literais limitados. A referência completa, sua proveniência e hash permanecem privados.

## Recursos Google e parâmetros

Prepare os [recursos do Google Workspace](templates.md), preserve os cabeçalhos exatos, associe Forms à entrada e configure clientes fictícios antes dos reais. `client` é o identificador de roteamento; `client_name` é o nome de exibição. Só linhas active=TRUE são elegíveis. A [linha de exemplo](clients_config-exemplo.csv) começa inativa.

Copie `config/config.example.json` para `config/installation.local.json`. IDs de abas são números gid; IDs de arquivos/pastas são os trechos apropriados das URLs. ERROR_WORKFLOW_ID deve apontar para o tratador de erro já publicado da instalação; não use o ID de um fluxo sem Error Trigger. Preserve o tratador e notificações existentes. Em instalação nova, configure e publique um tratador conforme o canal autorizado do operador antes de ligar a referência.

Preencha os IDs e execute:

```powershell
python scripts/render_workflows.py config/installation.local.json --output-dir build
```

Importe somente os três arquivos renderizados, associe as credenciais e confira as expressões. Não existe dependência de quarto workflow. O nó de ferramenta do agente aponta para `{{ $workflow.id }}` e invoca o ramo Execute Workflow Trigger do próprio workflow 01. Esse ramo só consulta conhecimento; não chama o agente novamente. Mantenha callerPolicy=workflowsFromSameOwner e publique 01 antes do teste, pois o runtime exige publicação para executar a chamada interna. A publicação do n8n não publica o repositório ou os documentos Google.

Os exports começam inativos, sem credenciais, pinData ou IDs operacionais. O renderizador rejeita parâmetros incompletos e injeção em IDs; não envia nem ativa nada. Na instalação existente, atualize os workflows originais sem trocar seus IDs, nomes ou pasta. O loader 03 continua manual/inativo.

O agente usa GPT-OSS 120B pelo nó Groq. A consolidação usa HTTP Request com a mesma credencial nativa Groq e JSON Schema estrito, raciocínio low e limite de saída explícito. O Basic LLM Chain conserva o Structured Output Parser e o contrato dos seis campos. A guarda de fontes executa antes da consolidação e as verificações de conteúdo executam antes do Google Doc. Nenhuma chave é inserida em expressões ou headers manuais. A pausa de cota precede a consolidação, sem inserir a biblioteca inteira de referências no prompt.

## Ingestão e retomada

Coloque somente os arquivos exatos `DOC 1 - Guia Estratégico de Conteúdo Viral.md` e `DOC 2 - Estrutura IHC.md` na pasta privada de metodologia. O loader lê metadados indexados, aplica allowlist, deduplica nomes e processa um arquivo por vez. O índice único name+hash do conteúdo impede a reinserção de trechos idênticos, inclusive em uma corrida. DOC3 deve permanecer arquivado fora da pasta ingerida.

O bloqueio por nome torna a execução normal uma operação sem efeito quando ambos os documentos já existem. Para revisar documentos ou retomar ingestão parcialmente concluída, examine os trechos e prepare a atualização em tabela temporária; não apague ou reingira o corpus automaticamente. Uma colisão do índice pode encerrar a execução concorrente; isso protege os dados, não é uma retomada automática de arquivos parciais.

Em instalação antiga, use tabela de staging, reindexe só DOC1/DOC2 e valide conteúdo exato, dimensões e ranking antes da troca transacional. Preserve o corpus antigo em área privada de rollback, sem acesso público ou ligação ao RPC ativo. Não execute new-installation.sql sobre o banco existente.

## Revisão e entrega

O fluxo 01 valida a entrada, marca processing, consulta as fontes, gera os seis campos e cria o Google Doc e o registro draft. Falhas de fonte, schema ou qualidade param antes de criar documento. Uma falha após processing deve ser tratada pelo fluxo de erro existente e revisada antes de reprocessar; não remova o status indiscriminadamente.

O fluxo 02 só entrega registros reviewed e clientes ativos. Mantém criação das abas e pastas mensais conforme as convenções existentes. A aquisição de lease no Supabase é atômica, usa proprietário por execução e expiração de 1.800 segundos; o timeout do workflow é 1.500 segundos. Falhas de API vão ao status error, encerram a iteração e liberam o lease. Corrija a causa e aprove novamente o registro para retomar. Não há garantia de exatamente uma cópia diante de toda falha de rede após uma cópia remota ser concluída; reconcilie efeitos parciais antes de reaprová-la.

O ramo interno recupera K=8, seleciona o trecho mais bem classificado por documento e extrai parágrafos literais relacionados à consulta; o corpus completo permanece intacto. Consultas com URLs, e-mails, identificadores numéricos longos ou mais de 600 caracteres são recusadas. Há uma espera de 60 segundos antes da consolidação para respeitar a cota Groq observada. Essa pausa não aumenta a cota nem garante capacidade para entradas arbitrariamente longas ou execuções paralelas. Dimensione cotas e concorrência para o volume real. Comentários enviados ao agente são limitados a 3.000 caracteres; fontes completas permanecem na entrada. Não envie informações sensíveis como query do RAG.

Antes de ativar: execute entrada fictícia, confira fontes e qualidade, examine o documento, marque reviewed somente no recurso isolado e confirme entrega sem clientes reais. Verifique draft bloqueado, sent sem reenvio, concorrência, falha de destino e recuperação. Consulte o [relatório](validation.md) para o que foi de fato demonstrado nesta instalação.

A orientação de 768 dimensões exibida pelo nó Gemini v1 é genérica. A expressão de modelo resolve para `models/gemini-embedding-2`; ingestão e busca foram verificadas em 3072 dimensões. Não altere a tabela para 768 com base nessa mensagem.
