# Homologação da atualização — 16/12/2026

As melhorias foram aplicadas aos três workflows originais de Personal > VIRAL ANALYSIS. IDs, nomes, pasta, integrações e responsabilidades foram preservados. Os fluxos 01 e 02 estão publicados; 03 continua manual/inativo. Não existe dependência de workflow temporário: a ferramenta de conhecimento usa um ramo interno do próprio 01.

## Resultados comprovados

| Área | Evidência observada |
|---|---|
| Workflow oficial 01 | Trigger real do Sheets, validação, RAG Gemini, três referências privadas, análise Groq, JSON de seis campos, Google Doc sem variáveis pendentes, registro draft e finalização do input; execução concluída |
| Revisão e workflow oficial 02 | Revisão editorial no recurso fictício, status reviewed, cópia da versão revisada, gravação na planilha do cliente fictício, status sent e liberação do lease; execução concluída |
| Fidelidade da entrega | Texto revisado presente na cópia; comparação indevida com média removida; nenhum placeholder pendente |
| Workflow oficial 03 | Execução concluída sem reinserção de DOC1/DOC2 já existentes |
| Ingestão real Gemini | Pasta do Drive → download de dois arquivos → quatro chunks de 3072 dimensões; repetição sem novas gravações, em tabela isolada posteriormente removida |
| Busca | Oito consultas genéricas: documento esperado em primeiro lugar em 8/8; [rankings](retrieval-results.json) |
| Corpus ativo | DOC1 e DOC2: dois trechos cada, todos Gemini Embedding 2/3072; zero DOC3 |
| Skills | Exatamente três skills completas e 28 referências privadas; três referências efetivamente lidas no runtime |
| Aprovação | draft não entregue; sent não reenviado; testes anteriores reaproveitados |
| Concorrência de entrega | Lease SQL atômico: uma execução adquire, concorrente não entrega; dono incorreto não libera; expiração permite recuperação |
| Falha de API | Destino fictício inválido registrado como error, sem cópia; lease liberado e nova aprovação após correção concluiu a entrega |

Os testes de concorrência, criação de aba/pasta mensal, idempotência e recuperação concluídos anteriormente foram reaproveitados. Nos workflows oficiais foram executadas somente as confirmações finais de análise, entrega e ingestão, usando recursos fictícios. Depois foram restaurados os vínculos originais de operação. Nenhum conteúdo de teste foi enviado a clientes reais.

Verificação local final: 11 testes de contrato JavaScript e 3 testes de configuração Python aprovados. Os três exports foram carregados e renderizados inativos, sem credenciais embutidas. A checagem de whitespace passou e a busca por credenciais e IDs operacionais conhecidos não encontrou ocorrências no material distribuível.

## Modelos, formato e custo

GPT-4o e GPT-6 Luna não puderam ser comparados com geração concluída: a credencial OpenAI não tinha créditos, e o usuário substituiu o provedor por Groq. Não há alegação de equivalência ou superioridade ao GPT-4o. A triagem com as mesmas entradas no Groq expôs respostas curtas, erros de ferramenta, JSON inválido e cotas; uma execução success sozinha não foi tratada como aceite editorial.

A configuração definitiva usa GPT-OSS 120B como agente estratégico e para consolidação em JSON Schema estrito, com raciocínio low nessa consolidação. GPT-OSS 20B é usado somente para copiar o JSON ao Structured Output Parser nativo. Cinco campos da amostra foram idênticos; o roteiro apresentou escapes adicionais de aspas, corrigidos pela normalização determinística antes de criar o documento. Não foi aprovado como analista apenas por ser mais barato. A separação de estrutura segue a [orientação do n8n para agentes](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.outputparserstructured/common-issues).

Na amostra concluída, as quatro chamadas consumiram:

| Etapa | Tokens de entrada | Tokens de saída |
|---|---:|---:|
| Agente, duas chamadas | 3758 | 3262 |
| Consolidação JSON | 3788 | 1533 |
| Estrutura final | 2305 | 3106 |

Estimativa tarifária: **US$ 0,00740464 por rascunho concluído**, com as tarifas do catálogo Groq consultado na implementação (120B: US$0,33/0,71 por milhão de tokens de entrada/saída; 20B: US$0,17/0,36). É uma amostra, sem incluir solicitações que falharam ou desconto de cache. Não é uma fatura e não comprova o valor debitado na conta. Consulte o [catálogo oficial](https://console.groq.com/docs/models) para preços atuais.

## Qualidade e limites

O schema e as guardas verificam fontes realmente retornadas, seis strings, categorias válidas, tamanhos mínimos, seções do roteiro, hook literal e coerência entre ausência/presença de comentários e sua classificação. Elas não demonstram a veracidade de toda interpretação editorial.

A revisão da amostra corrigiu uma comparação com média não fornecida e inferências não sustentadas sobre neurociência, além de ajustar a leitura do único comentário. A entrega do documento revisado foi comprovada. A aprovação humana permanece necessária: resultado da IA é draft, nunca conteúdo aprovado automaticamente. Não houve estudo cego independente de qualidade nem validação de todos os nichos.

As cotas gratuitas observadas exigem contexto limitado e pausa entre chamadas. Não foi homologada capacidade para rajadas de análises simultâneas ou entradas arbitrariamente longas. O teste manual do Sheets pode retornar várias linhas; para avaliar o evento de produção, foi usada nova entrada fictícia capturada pelo trigger real. Os testes de concorrência documentados referem-se à entrega.

## Versões, privacidade e limpeza

Book-to-Skill original 2.1.0, commit `9b81bceb3ea9637e1aaadc600957753a462c0054`; scan_generated_skill, ground_check e validate_skill aprovados. Livros e referências completas continuam privados. Nós nativos: Agent 3.1, Groq 1, Gemini Embeddings 1, Supabase Vector Store 1.3, Structured Output Parser 1.3, Basic LLM Chain 1.9 e HTTP Request 4.5.

O modelo Gemini explícito resolve para `models/gemini-embedding-2`, igual na ingestão e na recuperação. A orientação genérica do nó v1 menciona 768 dimensões; a configuração selecionada e os vetores reais foram validados em 3072, sem erro de compatibilidade. Veja [privacidade](privacy.md) para as condições do nível gratuito.

Os 14 workflows temporários arquivados (homologação, migração, verificação de credencial e V3 de teste) foram excluídos definitivamente após confirmação explícita. A pasta VIRAL ANALYSIS mantém somente os três workflows oficiais, preservando as dependências de operação e os backups privados. A pasta de dados sintéticos foi enviada à lixeira do Drive e a tabela temporária de ingestão foi removida. Permanecem os três workflows oficiais, os cinco templates privados e as dependências reais. DOC3 original foi movido para fora da pasta ingerida. Corpus anterior e configurações de rollback permanecem privados, sem ligação com o RPC ativo.

Os exports finais estão inativos, parametrizados e sem credenciais, pinData, staticData ou IDs operacionais. As imagens e o GIF de demonstração foram anonimizados localmente: conteúdo de registros, links privados e identificadores de conta foram ocultados. Nomes dos arquivos, layout e duração da animação foram preservados; os originais continuam no armazenamento privado. O histórico Git anterior não foi reescrito.
