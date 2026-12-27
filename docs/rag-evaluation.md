# Avaliação do RAG

## Baseline preservado

Em 15/12/2026 o corpus original tinha seis vetores de 1.536 dimensões: dois trechos para cada um de DOC1, DOC2 e DOC3. O RPC ordenava por distância cosseno, sem limiar de similaridade. K=8 retornava até os seis registros. RLS, revogação de acesso público e search_path restrito já haviam sido aplicados e foram preservados. Auditorias e backups anteriores foram reutilizados.

O usuário autorizou posteriormente a substituição dos embeddings OpenAI por Gemini Embedding 2, sem reposição de crédito OpenAI. A migração preservou Supabase/pgvector e reindexou exclusivamente os quatro trechos de DOC1/DOC2 numa tabela de staging. O nó Gemini nativo usa 3.072 dimensões; as opções REST permitem outras dimensões, mas não estão expostas nesse nó. Ingestão e recuperação usam o mesmo modelo exato `models/gemini-embedding-2`.

## Método e resultados

Uma junção entre staging e origem confirmou quatro conteúdos exatamente iguais aos originais; só embeddings e metadados de roteamento/modelo mudaram. As seis linhas originais permaneceram intactas durante a validação. Os livros e skills não foram vetorizados. Splitter 3.000 caracteres/overlap 300 e top K 8 foram mantidos, sem experimentos de rechunking desnecessários.

Oito perguntas genéricas, com documento esperado definido para cada consulta, foram executadas pelo nó nativo de busca Supabase com embeddings Gemini. O [registro por consulta](retrieval-results.json) contém rankings e similaridades observadas.

| Medida | Resultado |
|---|---|
| Documento esperado no primeiro resultado | 8/8 |
| MRR por documento | 1,00 |
| Recall do documento esperado em K=8 | 8/8 |
| Trechos disponíveis no corpus | 4, dois por documento |
| DOC3 nos resultados | 0 |
| Exatidão de conteúdo após reindexação | 4/4 |

As perguntas cobrem IHC, história versus moral, curiosidade, quebra de padrão, métricas, retenção e pertencimento. É um teste funcional pequeno, elaborado pelo implementador, sem revisão cega independente. Não mede nDCG ou recall de passagens anotadas. Como K=8 excede o corpus de quatro trechos, recall completo é trivial: a evidência útil é o ranking top1 coerente, e não uma alegação de precisão universal. Não foi estabelecido limiar de similaridade ou comportamento fora do domínio. As afirmações científicas presentes no material próprio não foram validadas externamente.

Não há comparação quantitativa honesta com embeddings OpenAI: as chamadas atuais falharam por falta de créditos. Tampouco se afirma superioridade do Gemini. A decisão é compatibilidade demonstrada e busca pertinente neste corpus, sob a autorização explícita de migração.

## Operação e rollback

A migração foi executada transacionalmente após os testes de preservação e recuperação. O registro de homologação diferencia os testes concluídos da validação final dos workflows oficiais. A tabela ativa deve conter apenas DOC1/DOC2, com RPC `match_documents` apontando para vetores Gemini e filtro de modelo. DOC3 fica fora da consulta e da pasta ingerida; o documento original e o corpus anterior permanecem em armazenamento privado de rollback, sem permissões públicas. O loader aplica allowlist, bloqueio por nome e índice único de conteúdo.

Para novas mudanças de modelo: sempre criar staging, verificar conteúdo, reindexar apenas o corpus aprovado, medir ranking e executar análise real antes de trocar os leitores/escritores. Vetores de modelos diferentes nunca devem ser misturados. Não há reindexação automática em toda execução.

Referências: [Gemini Embeddings](https://aistudio.google.com/docs/embeddings), [documentação de recuperação n8n](https://docs.n8n.io/build/integrate-ai/understand-ai-components/retrieve-relevant-context/). Leia também [privacidade](privacy.md) e o [relatório de homologação](validation.md).
