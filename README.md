# Viral Analysis

![AI Automation](images/readme-badges/ai-automation.svg)
![AI Agent](images/readme-badges/ai-agent.svg)
![Groq](images/readme-badges/groq.svg)
![Agent Skills](images/readme-badges/agent-skills.svg)
![RAG](images/readme-badges/rag.svg)
![Embeddings](images/readme-badges/embeddings.svg)
![n8n](images/readme-badges/n8n.svg)
![API Integration](images/readme-badges/api-integration.svg)
![LangChain](images/readme-badges/langchain.svg)
![Supabase](images/readme-badges/supabase.svg)
![pgvector](images/readme-badges/pgvector.svg)
![JavaScript](images/readme-badges/javascript.svg)
![Google Sheets](images/readme-badges/google-sheets.svg)
![Google Drive](images/readme-badges/google-drive.svg)
![Google Docs](images/readme-badges/google-docs.svg)

An **AI agent-powered content intelligence system** that transforms curated data about viral reference videos into structured strategic analysis, niche-specific adaptations, and automated client delivery.

The core of the system is an **AI Agent** that interprets raw content data, retrieves relevant strategic knowledge through **DOC 1 / DOC 2 RAG retrieval and three private Agent Skills**, and decides how the information should be classified and organized within a predefined output structure.

> **Important:** the system does not watch, inspect, or analyze the video file itself. It works from data submitted by the content curation team, such as the video URL, transcript, engagement metrics, comments, source niche, and target niche.

## Problem

Content teams working across multiple clients and niches often need to reverse-engineer high-performing references manually.

The process involves reviewing transcripts, engagement metrics, audience comments, hooks, psychological triggers, retention mechanisms, narrative structures, and then translating those patterns into strategies that can be adapted to a different audience or niche.

This work is repetitive, difficult to standardize, dependent on individual interpretation, and expensive to scale across multiple clients.

## Solution

I built an **AI agent-powered automation system** that converts curated content data into a structured and reviewable content intelligence workflow.

The system:

1. receives structured and textual data from content curation;
2. validates the incoming record and controls its processing state;
3. sends the content data to an AI Agent;
4. retrieves internal methodology and selective references from three private Agent Skills through the agent's knowledge tool;
5. lets the agent interpret and classify the submitted information using that retrieved context;
6. converts the agent's response into a predefined structured output;
7. generates a niche-specific adapted script;
8. sends the result to an internal human review queue;
9. routes approved material to the correct client automatically.

Inference runs on **Groq** and embeddings on **Gemini**. The operational path requires **no OpenAI API key, account, or credits**. GPT-OSS model identifiers retain their publisher prefix (`openai/`), but requests are served by Groq.

The project combines **agentic workflow orchestration, retrieval-augmented generation, vector retrieval, LLM integration, structured outputs, human-in-the-loop review, Google Workspace automation, state management, and reliability controls**.

<p align="center">
  <img src="images/01-system-overview.gif"
       alt="Viral Analysis AI workflow demo"
       width="100%">
  <br>
  <em><strong>Demo.</strong> Anonymized interface demonstration of curated intake, structured output, human review, and client delivery. Record contents and private identifiers are redacted; the Architecture section describes the current providers.</em>
</p>

## Architecture

```text
Google Forms / Curated Content Data
                |
                v
    01-viral-analysis (n8n)
        Validation + processing status
                |
                v
    AI Agent — Groq GPT-OSS 120B
                |
                +----> Knowledge tool (internal branch of workflow 01)
                |        DOC 1 + DOC 2 -> Gemini Embedding 2
                |                       -> Supabase / pgvector
                |        Three Agent Skills -> selective private references
                |
                v
    Source verification + strict JSON consolidation (GPT-OSS 120B)
                |
                v
    Format-only GPT-OSS 20B + Structured Output Parser
                |
                v
    Content validation -> Google Doc + internal sheet (draft)
                |
                v
    Human review -> reviewed
                |
                v
    02-send-review-analysis (n8n)
        Atomic delivery lease + active client resolution
                |
                v
    Monthly Drive folder + client Sheets tab -> sent

    03-setup-rag-loader-viral-analysis (manual)
        DOC 1 + DOC 2 -> split -> Gemini Embedding 2 -> Supabase
```

## How It Works

### 1. Curated content intake

The curation team submits data about a viral reference through Google Forms.

The workflow receives fields such as:

- video URL;
- transcript;
- views, likes, comments, saves, and shares;
- selected audience comments;
- source niche;
- target niche.

The pipeline performs **content intelligence from submitted data**, rather than computer vision or direct media analysis.

### 2. RAG knowledge pipeline

A dedicated setup workflow prepares the strategic knowledge base used by the AI Agent.

It:

1. reads only the allowlisted DOC 1 and DOC 2 methodology files from Google Drive;
2. splits the content into 3,000-character chunks with 300-character overlap;
3. generates 3,072-dimensional vectors with `models/gemini-embedding-2`;
4. stores the vectors in Supabase using `pgvector`;
5. exposes that knowledge through the retrieval layer available to the agent.

LangChain supports the retrieval pipeline and document processing required to make relevant strategic context available to the AI Agent.

The setup workflow is manual and remains inactive. It skips document names already indexed and uses a content-hash uniqueness guard against duplicate chunks. Document revisions and partial ingestions require an operator-controlled update; they are not automatically reindexed. **DOC 3 is excluded from the active corpus.** Ingestion and retrieval use the same Gemini model and dimensionality.

### 3. AI Agent analysis

The main workflow routes the curated content data to an **AI Agent powered by Groq GPT-OSS 120B**.

The agent interprets the submitted data and determines how the relevant information should be classified within the expected analysis structure.

Its knowledge tool retrieves internal content strategy guidelines and selected skill references. A source guard requires actual tool observations containing both methodology documents and all three skill references before consolidation can continue.

Using the raw input together with the retrieved strategic context, the agent determines what information belongs in each analysis field and generates the final structured assessment.

The analysis includes fields such as:

- `hook`
- `trigger`
- `comment_temperature`
- `why_it_worked`
- `summary_adaptation`
- `adaptation` (adapted script)

The goal is to identify the strategic mechanics present in the submitted reference data, including hook structure, psychological trigger, retention logic, audience response, and transferable narrative patterns.

### 4. RAG-grounded knowledge retrieval

The knowledge tool combines two private sources inside an internal branch of workflow 01. It does not require an additional workflow.

```text
Generic strategic query + validated skill reference paths
                  |
        +---------+------------------+
        |                            |
Gemini Embedding 2              Private Agent Skills
        |                            |
Supabase / pgvector             One selected reference per skill
DOC 1 + DOC 2 only                    |
Cosine retrieval, top K 8       Literal core idea + relevant framework
        |                            |
Best chunk per document         Bounded excerpt per reference
        +-------------+--------------+
                      |
              Verified source context
                      |
                Groq AI Agent
```

The three independently generated Agent Skills are:

| Skill | Strategic role |
|---|---|
| `eyal-hooked` | Engagement patterns from Nir Eyal's *Hooked* |
| `boothman-conexoes` | Connection and persuasive communication from Nicholas Boothman's work |
| `mckee-story` | Narrative structure and conflict from Robert McKee's *Story* |

The complete skills, chapter references, provenance, and source books remain private and outside this repository. Skill references are stored separately from the vector corpus; they are **not embedded through Gemini**. Validated paths select one reference per skill, and the runtime returns literal excerpts with source metadata rather than loading the full libraries into the prompt.

Selective retrieval limits context to up to 1,200 characters per methodology document and 900 characters per skill reference. Generic retrieval queries are limited to 600 characters and reject URLs, email addresses, and long numeric identifiers. Submitted comments are capped at 3,000 characters for the agent. These bounds, explicit output budgets, low reasoning effort for JSON consolidation, and a smaller format-only model control token usage and operational costs. Actual costs depend on content, provider pricing, and quotas; no savings percentage is claimed.

The complete source material remains intact in private storage. Retrieval provides focused context while human review evaluates the resulting interpretation and adaptation.

### 5. Structured outputs and agent constraints

The AI Agent has flexibility to interpret and classify the content, but its final response must follow a predefined structure.

Groq GPT-OSS 120B consolidates the analysis using a strict JSON Schema with exactly six string fields. A format-only GPT-OSS 20B step feeds the native **Structured Output Parser**. Deterministic validation checks field names, trigger categories, comment scoring, minimum content lengths, and the four script sections before creating the Google Doc. Format validation does not replace editorial judgment.

The system prompt also defines:

- expected analysis fields;
- classification rules;
- strategic criteria;
- adaptation requirements;
- script structure.

The final adaptation follows a predictable framework:

1. Adapted Hook
2. Development
3. Central Insight
4. CTA

This allows the agent to perform contextual analysis while keeping the final output reliable enough for automated downstream processing.

<p align="center">
  <img src="images/02-structured-output.png"
       alt="Structured AI Output"
       width="100%">
  <br>
  <em><strong>Figure 2.</strong> Structured analysis fields in the internal sheet. Record contents and private links are redacted.</em>
</p>

### 6. Human-in-the-loop review

Generated material is written to the internal output sheet with status:

```text
draft
```

A content specialist reviews the analysis and adapted script, makes any necessary edits, and changes the status to:

```text
reviewed
```

Only reviewed content can continue to client delivery.

The status lifecycle is:

```text
draft -> reviewed -> sending -> sent
                         |
                         -> error
```

This keeps the AI Agent responsible for analysis and generation while preserving human approval before external delivery.

<p align="center">
  <img src="images/03-review-status.png"
       alt="Human Review Workflow"
       width="100%">
  <br>
  <em><strong>Figure 3.</strong> Human review and delivery status transitions. Record contents and private links are redacted.</em>
</p>

### 7. Smart client routing and delivery

After approval, the second production workflow handles delivery.

It:

- resolves the correct client from the internal configuration;
- locates the client's main Google Drive folder;
- creates the monthly folder when it does not exist;
- checks whether the monthly Google Sheets tab exists;
- creates and initializes the tab when necessary;
- sends only cleaned, client-facing fields;
- updates the internal delivery status.

Internal operational fields remain isolated from the client-facing output.

<p align="center">
  <img src="images/04-client-delivery.png"
       alt="Automated Client Delivery"
       width="100%">
  <br>
  <em><strong>Figure 4.</strong> Client delivery spreadsheet after human approval. Record contents and private links are redacted.</em>
</p>

## Agentic Architecture

The AI Agent is the reasoning and interpretation layer of the main analysis workflow.

Its responsibilities include:

- interpreting heterogeneous content inputs;
- identifying strategically relevant information;
- deciding how submitted data maps to the expected analysis fields;
- consulting methodology and selected Agent Skill references;
- applying retrieved guidelines to the current reference;
- generating the structured strategic analysis;
- producing a niche-specific content adaptation.

The surrounding n8n workflow provides the deterministic orchestration layer around the agent.

```text
Deterministic Workflow
        |
        v
     AI Agent
        |
        +---- DOC 1 / DOC 2 RAG + three Agent Skills
        |
        v
Structured Output
        |
        v
Human Review
        |
        v
Automated Delivery
```

This separation allows the system to combine **agentic decision-making where interpretation is required** with **deterministic automation where reliability and state control are required**.

## Reliability and Engineering Decisions

### Stable analysis identity

The same video may be used in more than one analysis, so `video_url` cannot be treated as a unique identifier.

Physical spreadsheet row numbers are also unsafe because rows can be deleted or reordered.

The delivery workflow therefore uses the **analysis-specific URL (`analysis_url`) as the stable matching key** for status updates and record resolution.

### Deterministic spreadsheet initialization

A newly created Google Sheets tab is initialized before any data append occurs.

The workflow calls the Google Sheets API to:

- write the header values explicitly;
- apply header formatting;
- freeze the first row.

This prevents the Google Sheets node from implicitly creating headers when appending to an empty sheet and avoids duplicated or malformed header rows.

### Concurrency control

The delivery workflow acquires an atomic Supabase lease scoped to the workflow, with an execution-specific owner and a 1,800-second expiration. The workflow timeout is 1,500 seconds. Only the lease owner can release it; expiration permits recovery after interruption. Delivery rechecks review status and skips records already marked sent.

API failures move the affected record to error and release the lease. Reconcile partial remote effects before approving it again: a network failure after a Drive copy can require manual reconciliation.

### Explicit status control

The internal sheet acts as the operational state layer.

Records move through explicit statuses instead of relying only on successful node execution.

```text
draft
  |
reviewed
  |
sending
  |
sent
```

Errors are handled separately so incomplete delivery does not appear as successful processing.

### Separation of agentic and deterministic logic

The AI Agent handles tasks that require interpretation, contextual reasoning, classification, and strategic adaptation.

n8n handles deterministic operations such as:

- validation;
- state transitions;
- parsing;
- file operations;
- spreadsheet updates;
- document updates;
- client routing;
- delivery.

This prevents business-critical workflow state from depending exclusively on probabilistic model behavior.

### Structured output enforcement

The agent cannot pass arbitrary free-form text directly into the operational workflow.

Its final response is validated against the expected output structure before downstream processing continues.

### Separation of internal and client data

Operational metadata used for processing, status control, routing, and internal review remains in the internal system.

Client spreadsheets receive only the fields intended for final delivery.

## Tech Stack

| Layer | Technology |
|---|---|
| Workflow orchestration | n8n |
| AI architecture | AI Agent / Agentic Workflow |
| Strategic analysis and JSON consolidation | Groq `openai/gpt-oss-120b` |
| Format-only model | Groq `openai/gpt-oss-20b` |
| Agent Skills | `eyal-hooked`, `boothman-conexoes`, `mckee-story` |
| RAG | Retrieval-Augmented Generation |
| Embeddings | Gemini `models/gemini-embedding-2`, 3,072 dimensions |
| Retrieval layer | LangChain |
| Vector database and private reference storage | Supabase PostgreSQL + `pgvector` + RLS |
| Delivery concurrency | Atomic PostgreSQL lease RPCs |
| Structured output | Structured Output Parser |
| Data capture | Google Forms |
| Internal control | Google Sheets |
| Document generation | Google Docs |
| File organization | Google Drive |
| API integration | Google Sheets API / HTTP requests |
| Workflow logic | JavaScript in n8n Code nodes |
| Local configuration and reference packaging | Python CLI scripts |

## Repository Structure

```text
workflows/
  production/
    01-viral-analysis.json
    02-send-review-analysis.json
  setup/
    setup-rag-loader-viral-analysis.json
config/
  config.example.json
scripts/
  render_workflows.py
  prepare_skills_import.py
  ingestion-guard.js
  parse-analysis.js
  select-skill-sections.js
  validate-skill-paths.js
  verify-knowledge.js
supabase/
  new-installation.sql
  migrations/
tests/
  runtime-contracts.test.cjs
  test_configuration.py
docs/
  setup.md
  templates.md
  privacy.md
  quality-rubric.md
  rag-evaluation.md
  retrieval-results.json
  validation.md
  clients_config-exemplo.csv
images/
  01-system-overview.gif
  02-structured-output.png
  03-review-status.png
  04-client-delivery.png
README.md
LICENSE
.gitattributes
.gitignore
```

## Workflow Files

| File | Purpose |
|---|---|
| `workflows/production/01-viral-analysis.json` | Runs Groq analysis, retrieves DOC 1 / DOC 2 and three private skills through its internal knowledge branch, validates six fields, and creates a draft analysis and adaptation |
| `workflows/production/02-send-review-analysis.json` | Handles review-state processing, client resolution, monthly infrastructure, and automated delivery |
| `workflows/setup/setup-rag-loader-viral-analysis.json` | Manual DOC 1 / DOC 2 allowlisted ingestion with Gemini Embedding 2; skips indexed document names |

## Quick Setup

1. Use an n8n installation with the native Groq, Gemini Embeddings, Supabase Vector Store, workflow tool, and Structured Output Parser nodes represented in the exports. Enable Google Drive, Sheets, Docs, and Forms APIs for the installation.
2. Configure credentials **inside n8n**: Google Sheets OAuth2 and Sheets Trigger OAuth2, Google Drive OAuth2, Google Docs OAuth2, Groq API, Google Gemini API, and Supabase API. No OpenAI API credential is required.
3. For an **empty database**, run [`supabase/new-installation.sql`](supabase/new-installation.sql), followed by the [private reference migration](supabase/migrations/20261215_private_skill_references.sql) and [atomic lease migration](supabase/migrations/20261215_atomic_delivery_lease.sql). Existing installations must preserve their data and follow the controlled update instructions in [setup](docs/setup.md).
4. Set up your private [Google Workspace resources](docs/templates.md): curation Form, internal input/output spreadsheet, client delivery spreadsheet, analysis document, and `clients_config`. Link the Form to the input sheet and preserve the exact headers and document placeholders.
5. Keep the two licensed methodology documents in the private ingestion folder: `DOC 1 - Guia Estratégico de Conteúdo Viral.md` and `DOC 2 - Estrutura IHC.md`. Keep DOC 3 outside that folder. Prepare the three complete private Agent Skills separately with the original Book-to-Skill converter and its validators; import their references through an administrative channel using `scripts/prepare_skills_import.py`. Books and generated skill content must stay outside Git.
6. Copy `config/config.example.json` to `config/installation.local.json` and fill in the installation's resource IDs:

   | Parameter | Resource |
   |---|---|
   | `INTERNAL_SPREADSHEET_ID` | Internal input/output workbook |
   | `INPUT_SHEET_ID`, `OUTPUT_SHEET_ID` | Numeric tab IDs (`gid`) |
   | `CLIENTS_CONFIG_SPREADSHEET_ID` | Private client routing workbook |
   | `ANALYSIS_TEMPLATE_ID` | Copied analysis document template |
   | `ANALYSIS_FOLDER_ID` | Internal analysis destination folder |
   | `RAG_FOLDER_ID` | Private DOC 1 / DOC 2 ingestion folder |
   | `SUPABASE_PROJECT_REF` | Installation's Supabase project |
   | `ERROR_WORKFLOW_ID` | Existing published Error Trigger workflow |

7. Render the three parameterized exports locally:

   ```powershell
   python scripts/render_workflows.py config/installation.local.json --output-dir build
   ```

   Import the three JSON files under `build/` and bind credentials. Exports are inactive and omit credentials and operational IDs. **When updating an existing installation, update its three original workflows while preserving their IDs, names, folder, and integrations.** The agent tool uses `{{ $workflow.id }}` to call its own knowledge-only branch; no fourth Viral Analysis workflow is required. Preserve the installation's shared error handler.
8. Publish workflow 01 so its internal tool can run. For an empty corpus, run the manual loader once; confirm both documents use Gemini Embedding 2 / 3,072 dimensions and that all three skills are available. Configure client routes using the [inactive fictional example](docs/clients_config-exemplo.csv), and verify destinations before enabling a client.
9. Validate intake, draft review, and delivery with fictional records. Activate the two production workflows when configured; keep loader 03 manual/inactive. The `reviewed` status authorizes delivery. Provider quotas must match workload; the 60-second pause before consolidation does not guarantee capacity for arbitrary input sizes or parallel executions.

Local configuration and rendered exports are ignored by Git. Validate the local runtime contracts and configuration without provider calls:

```powershell
node --test tests/runtime-contracts.test.cjs
python -m unittest discover -s tests -p "test_*.py"
```

See [setup and recovery](docs/setup.md), [template mapping](docs/templates.md), and [editorial quality criteria](docs/quality-rubric.md). The [provider privacy guidance](docs/privacy.md) explains the data boundaries: Gemini receives methodology text and generic retrieval queries; Groq receives curated input and selected context. Private database storage does not imply exclusively local inference. Review provider terms and rights to source material before processing sensitive information.

## What This Project Demonstrates

This project was designed as more than an LLM call inside an automation.

It demonstrates:

- AI agent architecture;
- agentic workflow design;
- tool-enabled AI reasoning;
- DOC 1 / DOC 2 RAG implementation;
- selective integration of three private Agent Skills;
- bounded context and explicit token budgets;
- Groq inference and Gemini embeddings independent of the OpenAI API;
- vector embeddings;
- semantic retrieval;
- Supabase / pgvector integration;
- LangChain-based retrieval components;
- structured AI outputs;
- prompt engineering;
- separation of probabilistic and deterministic logic;
- human-in-the-loop systems;
- workflow orchestration with n8n;
- state and status management;
- Google Workspace automation;
- direct API integration;
- client-specific routing;
- concurrency handling;
- defensive workflow design;
- automated client delivery.

## License

Private/internal project. All rights reserved. See [LICENSE](LICENSE). Do not distribute without authorization.
