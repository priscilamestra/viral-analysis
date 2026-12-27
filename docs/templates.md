# Templates do Google Workspace

Crie os recursos na sua conta ou copie modelos aos quais você tem acesso. Mantenha os recursos privados durante a configuração e use somente dados fictícios no primeiro teste.

| Recurso | Configuração |
|---|---|
| Google Forms de entrada | Crie os 11 campos: `Plataforma`, `Link do Vídeo `, `  Nicho de Origem  `, `  Nicho Alvo  `, `Views`, `Likes`, `Saves`, `Shares`, `Transcript `, `Comments` e `Client`. O Forms gera `Carimbo de data/hora`. |
| Google Sheets de controle | Use `INTERNAL_SPREADSHEET_ID` para a planilha, `INPUT_SHEET_ID` para o gid da aba de respostas e `OUTPUT_SHEET_ID` para o gid da fila. Confira os cabeçalhos e mapeamentos no workflow 01. |
| Google Sheets e pasta de entrega | Crie a planilha e a pasta de cada cliente. Informe os IDs em `client_spreadsheet_id` e `client_main_folder_id`. O workflow 02 cria as abas e pastas mensais necessárias. |
| Google Docs de análise | Use o ID em `ANALYSIS_TEMPLATE_ID` e indique a pasta de saída em `ANALYSIS_FOLDER_ID`. Insira no documento os marcadores listados abaixo. |
| Google Sheets de roteamento | Configure `CLIENTS_CONFIG_SPREADSHEET_ID` e use os cabeçalhos do [CSV de exemplo](clients_config-exemplo.csv). Comece com um cliente fictício inativo. |

Na aba de entrada, mantenha as colunas geradas pelo Forms e acrescente `analysis_url` e `status`. Na fila de saída, use `timestamp`, `video_url`, `platform`, `niche`, `target_niche`, `views`, `likes`, `comments`, `saves`, `shares`, `transcript`, `hook`, `trigger`, `comment_temperature`, `why_it_worked`, `summary_adaptation`, `analysis_url`, `Client`, `status` e `client_sheets_url`. Na planilha de roteamento, coloque a configuração na primeira aba (`gid=0`), conforme o export.

No documento de análise, preserve literalmente `{{video_url}}`, `{{niche}}`, `{{target_niche}}`, `{{$json.views}}`, `{{$json.likes}}`, `{{$json.comments}}`, `{{hook}}`, `{{trigger}}`, `{{comment_temperature}}`, `{{why_it_worked}}`, `{{adaptation}}` e `{{transcript}}`.

Crie o Forms sem respostas e mantenha-o restrito durante a configuração. Vincule-o ao controle interno da nova instalação e confira o mapeamento dos 11 campos. Preserve os espaços dos cabeçalhos usados nas expressões, incluindo `Link do Vídeo `, `Transcript `, `  Nicho de Origem  ` e `  Nicho Alvo  `. Se o Forms criar uma nova aba de respostas, configure seu ID em INPUT_SHEET_ID e confirme a correspondência dos campos antes de ativar o fluxo.

Configure os clientes na planilha clients_config e atualize as escolhas do Forms e as validações Client. Use os IDs dos recursos da sua instalação. Ative cada cliente somente após verificar pasta e planilha de destino. O status `reviewed` continua sendo a autorização humana para entregar; registros `draft` não são enviados.
