# Agentic AI Cheat Sheet (memorise this)

> Sections 1, 2, 3 and 5 of *Agentic AI on AWS* + the RAG session, squeezed into mnemonics, numbers and one-liners.

---

## 0 · The big picture in 6 lines

```text
 PLAIN LLM ──► knows only training data (frozen)
 + RAG ──────► KNOWS more   (retrieve → augment → generate)
 + TOOLS ────► DOES things  (@tool, use_aws, MCP tools)
 + LOOP ─────► an AGENT     (model → tool_use → run tool → model … → end_turn)
 + MEMORY ───► REMEMBERS    (short-term = this chat · long-term = across chats)
 + PROTOCOLS ► TALKS        (MCP = agent-to-tool · A2A = agent-to-agent)
```

---

## 1 · Mnemonics

| Mnemonic | Stands for | Topic |
|---|---|---|
| **C-P-L-A** "Can't Play Live Always" | **C**utoff · **P**rivate data · **L**ive data · **A**ction | 4 walls of a plain LLM (RAG fixes CPL, agents fix A) |
| **R-A-G** | **R**etrieve · **A**ugment · **G**enerate | RAG steps |
| **L-C-E-S / R-R-G** | **L**oad · **C**hunk · **E**mbed · **S**tore / **R**etrieve · **R**erank (optional) · **G**enerate | 7-step RAG pipeline (prepare once / every request) |
| **P-A-R** | **P**lan · **A**ct · **R**eason (repeat) | Agent capabilities |
| **P-L-E-T-M** | **P**rompt · **L**LM (brain) · **E**xecution plan · **T**ools · **M**emory | Parts of an agent |
| **D-T-D** | **D**ecorator `@tool` · **T**ype hints · **D**ocstring | Function → tool |
| **R-A-C-I-S** | **R**etrieve · **A**ct · **C**ompute · **I**ntegrate · **S**pecialised | 5 tool families |
| **C-P-M-A** | **C**ommunity · **P**ython (custom) · **M**CP · **A**WS (`use_aws`) | 4 tool sources, one `tools=[…]` list |
| **E-S-P** | **E**pisodic (lived) · **S**emantic (known) · **P**rocedural (how) | Long-term memory types |
| **S-W-C-N** | **S**liding window · **C**ompaction · **N**otes · sub-agents (**W**orkers) | When a task won't fit one window |
| **A-E-S** | **A**ctor (who) · **E**vent (what) · **S**ession (which chat) | AgentCore short-term memory |
| **E-C-I** | **E**xtract · **C**onsolidate · **I**ndex | AgentCore extraction module |
| **H-C-S-D** | **H**ost · **C**lient · **S**erver · **D**ata sources | MCP parts |
| **T-R-P** "do · read · ask" | **T**ools · **R**esources · **P**rompts | MCP server features |
| **S-R-E** | **S**ampling · **R**oots · **E**licitation | MCP client features |
| **I-O-S** | **I**nitialise · **O**perate · **S**hut down | MCP lifecycle |
| **M-T-A** | **M**essage → **T**ask → **A**rtifacts | A2A data model |
| **S-A-S-P** | **S**ync · **A**sync polling · **S**treaming · **P**ush | A2A communication styles |
| **J-G-H** | **J**SON-RPC (lab) · **g**RPC · **H**TTP+JSON | A2A bindings |

---

## 2 · Numbers to remember

| Number | Meaning |
|---|---|
| **1,024** | Titan Text Embeddings v2 default dimensions |
| **a few hundred words** + small overlap | Typical chunk size |
| **3 × 4 = 12 vs 3 + 4 = 7** | Integrations without vs with a protocol (S1) |
| **3 × 3 = 9 vs 3 + 3 = 6** | N × M vs N + M (MCP, S5) |
| **6 stages** | LLM → +RAG → augmented → workflow → autonomous → multi-agent |
| **2 model calls, 2 tool calls** | "Time in Bangalore and New York?" |
| **1 model call, 0 tools** | "Explain AgentCore in 3 sentences" (`end_turn` at once) |
| **₹15,299.82 / ₹1,00,298.82** | 18% GST on Rs 84,999 / final price |
| **$17 tip, $102, $25.50 each** | $85 bill, 20%, 4 people |
| **406,671,383,849,472** | 42^9 (why you use the calculator) |
| **710,000** | Demo S3 sales total (N 397,000 + S 313,000) |
| **MySQL 151 · PostgreSQL 100** | Default DB connection caps |
| **50–100 ms** | Cost of opening one DB connection |
| **~4 → 1** | Connections per request: function tools → class tools |
| **6 s → ~2 s** | 3 × 2 s warehouse checks: sequential → async |
| **135 units** | 45 + 30 + 60, so 100 can ship |
| **< 100 ms** | Tools this fast don't need async |
| **5 facts from 4 sentences** | Mem0 split Mona's medical line in two |
| **16,000 tokens · < 60% signal** | Context budget demo · where context rot starts |
| **7 checkpoints (6 → 0 msgs)** | Lab 2 `get_state_history`, newest first |
| **120 s vs 30 s default** | `startup_timeout` for the AWS docs MCP server |
| **900 s (15 min)** | Lambda max timeout (docs-agent answer) |
| **9001 · 9002** | Weather · flights A2A server ports |
| **50 sources · 5–10 best** | Gemini Notebook cap · ideal number |
| **1-3-5** | Young bowler: 1 day in a row · 3 days/week · 5 overs/spell |

---

## 3 · Section 1: Your first agent

- **LLM:** knowledge frozen at training. **Fine-tuning** = slow, costly, goes stale. **RAG** = fresh facts at question time.
- **Chunk because:** limited context window + **lost in the middle**.
- **Embedding** = meaning as numbers; **similar meaning = nearby vectors**; search = nearest points. **Top k** = how many chunks.
- **Rerank** = slower, careful second pass (optional). *Hiring: screen 50, interview 3.*
- **Agent** = LLM in a loop with tools + memory. **The agent coordinates; the LLM is the brain.**
- **Agentic RAG** = retrieval is one tool the agent *chooses*. Traditional RAG always retrieves (fails the umbrella question).
- **AWS tiers:** apps (Q, Quick Suite, Kiro) · **managed (Bedrock + AgentCore) = the course** · DIY (SageMaker AI, Trainium, Inferentia).
- **Bedrock** = MaaS, one API, pay per token (*Uber*). **SageMaker AI endpoint** = PaaS, always on (*leased car*). Bring a tuned model in with **Custom Model Import**.
- **STDIO** = same machine · **HTTP(S)** = over the network.
- **Workflow** has a finish line; **autonomous** keeps looping → **kill switch, limits, logs**.
- **MCP** = agent-to-tool (down) · **A2A** = agent-to-agent (across). Complementary.
- **Strands** = model-driven: give a goal + tools, the model decides. **Workflow-driven** = you script every if/else.

```text
 THE LOOP:  prompt ─► model ─◊ stop_reason?
                              ├─ tool_use ─► run tool ─► result into history ─► model again
                              └─ end_turn ─► final answer
```

| Code to know | |
|---|---|
| `Agent(model=BedrockModel(model_id=…), tools=[…], system_prompt=…)` | The whole recipe |
| `global.anthropic.claude-sonnet-4-6` | Default model (cross-Region inference profile) |
| `global.anthropic.claude-haiku-4-5-20251001-v1:0` | Faster, cheaper model |
| `export BEDROCK_MODEL_ID=…` | Switch model with no code change |
| `response.stop_reason` · `response.metrics.accumulated_usage` | Why it stopped · tokens used |

**Troubleshooting:** STS fails → **credentials** · converse fails → **permissions / Region / model access (Anthropic form)** · "on-demand throughput isn't supported" → use a **`global.`** ID · token expired → `aws sso login`.

---

## 4 · Section 2: Tools

- **No tools** = tells you how. **Tools** = does it for you.
- **The model sees only name + description + schema**, never the function body.
- Missing `@tool` = **invisible** · missing hints = **guesses the format** · missing docstring = **guesses the purpose**.
- `Args:` example values teach scale: "20%" → `tip_percentage=20`, not 0.2.
- **Focused tools > mega-tool** (*TV remote: 3 labelled buttons beat 80*).
- **The model decides the tool order at run time** (`get_sales_data` → `analyze_sales` → `send_email`).
- **3 questions the model asks of every tool:** what does it do (name, docstring) · what does it need (params, Args) · what does it return.
- `calculator` is built on **SymPy**. `BYPASS_TOOL_CONSENT=true` = **sandbox only** (*like turning off OTP*).
- **`use_aws`** = English → **boto3**. **2 gates:** consent for changes + **IAM** (read-only user → AccessDenied).
- **Agent vs regex bot:** the agent replaces the intent classifier + regex + mapping table.
- **Class tools** = share one expensive resource (`__init__` opens it, `self.lock` guards it, `self` is hidden from the model).
- **Async tools** = independent slow I/O at once: **total ≈ the slowest call**. `agent.invoke_async(…)`; scripts use `asyncio.run(main())`.
- **SQL:** always `WHERE id = ?`, **never f-strings** (SQL injection).
- **Strict validation** → explicit **TOOL_SPEC**.
- **Agent Builder:** `strands` CLI, `STRANDS_MODEL_ID`, keep work with `--kb` or copy it. For prototypes only.

```text
 HOW TO WRITE A TOOL:  plain @tool ─► shared resource? CLASS ─► slow parallel I/O? ASYNC
                       ─► strict inputs? TOOL_SPEC   (a class can hold async methods)
```

---

## 5 · Section 3: Memory

- **Stateless** = forgets everything · **stateful** = carries context forward.
- **Short-term** = context window / **rolling buffer** (oldest drops out) (*whiteboard*). **Long-term** = DBs / vectors across sessions.
- **Episode** = event → reasoning → action → outcome, which enables **case-based reasoning**.
- **6 challenges:** storage scale · refresh · integration · **privacy (multi-tenancy)** · retrieval accuracy · observability.
- **Loop with memory:** perceive → read short-term → query long-term → reason → act → **save**.

| Need | AWS store |
|---|---|
| Now (hot session) | **Redis** (fastest) · DynamoDB · AgentCore Memory |
| Facts | Aurora (SQL) · DynamoDB · **Neptune (relationships)** |
| Meaning (RAG) | OpenSearch · pgvector · Pinecone · Bedrock KB |
| Raw files | **S3** |
| Glue | Strands · LangGraph · Lambda · Step Functions |

- **Mem0:** extract (**Haiku 4.5**) → compare (ADD / UPDATE / DELETE / none) → embed (**Titan v2**) → **FAISS**.
- **User isolation:** `Mem0MemoryTool(user_id=…)` bound in code, **no `user_id` param**. **The prompt is guidance; code is the wall.**
- **Shim:** drop `topP` when `temperature` is set (Claude 4.5+ accepts only one).
- **Context rot** = an overstuffed window. **Context = a finite, precious resource** (*one A4 cheat sheet*).
- **Compaction = the story · notes = the state.**
- **Production memory = hybrid: sliding window + retrieval** (the peanut-allergy test).
- **AgentCore Memory:** events → short-term → **extraction (async, tens of seconds)** → records → long-term vector store.
- **Strategies = WHAT** (user preference · semantic · summary · episodic). **Namespaces = WHERE** (`/` → strategy → actor → session; longer path = zoom in).
- **No strategy = short-term only.** A contradicted fact is **marked INVALID** (not overwritten). The **summary** strategy has only a consolidation step.
- **LangGraph:** `checkpointer=AgentCoreMemorySaver(memory_id)` · **`thread_id` → session · `actor_id` → actor** · a new `thread_id` starts empty · it **survives a kernel restart** (`InMemorySaver` doesn't) · clean up with `delete_memory_and_wait`.

---

## 6 · Section 5: MCP and A2A

| | **MCP** | **A2A** |
|---|---|---|
| Connects | LLM app ↔ tools / data | Agent ↔ agent |
| LLM lives | Client side | Both sides |
| Discovery | `tools/list`, `resources/list`, `prompts/list` | `/.well-known/agent-card.json` |
| Transport | stdio · Streamable HTTP · custom (gRPC) | JSON-RPC · gRPC · HTTP+JSON |
| Messages | Tool name + arguments | Natural-language messages and tasks |
| Origin | Anthropic 2024 → Agentic AI Foundation (Linux Foundation) | Google 2025 + IBM ACP → Linux Foundation |

**MCP facts:**
- **JSON-RPC 2.0, UTF-8.** **One client ↔ one server.** The host owns the UI; the client speaks MCP.
- **Handshake:** `initialize` → result → **`notifications/initialized`** (no id, no reply).
- **Auth:** HTTP = **OAuth 2.1**; stdio = **credentials from the environment**.
- **Resources** = read-only, URI + MIME type. Templates look like `greeting://{name}`. **Prompts never run on their own.**
- **Sampling** = server borrows the client's model · **roots** = folder fence · **elicitation** = ask the user (form or URL mode).
- **FastMCP** (*food truck*) vs **FastAPI** (*restaurant kitchen*). LangChain uses `langchain-mcp-adapters`.
- **Tool errors come back as normal results** ("no data for Berlin").

```python
# FastMCP server
mcp = FastMCP("WeatherServer")
@mcp.tool()
def get_weather(city: str) -> str: ...
@mcp.resource("greeting://{name}")
def get_greeting(name: str) -> str: ...
@mcp.prompt()
def weather_report(city: str) -> str: ...
mcp.run(transport="stdio")

# Strands agent using MCP tools
mcp_client = MCPClient(lambda: stdio_client(StdioServerParameters(command=..., args=[...])))
with mcp_client:                                   # tools are live connections
    agent = Agent(model=..., tools=mcp_client.list_tools_sync())
```

**A2A facts:**
- **Tools execute actions; agents solve problems.** That's why you don't wrap an agent as a tool.
- Agents are **opaque**: no code, prompts or model exposed.
- **Card:** capabilities = **how** it talks (streaming, push) · skills = **what** it does.
- **Both sides must share a binding.**
- **Task states:** submitted → working → (**input-required**) → completed / failed / canceled / rejected.
- **Styles:** sync `message/send` · stream `message/stream` (needs `streaming: true`) · poll `tasks/get` · push to a webhook (needs `pushNotifications: true`).
- **Layers:** a2a-sdk (raw) → **Strands `A2AServer` / `A2AAgent`** → platforms (LangSmith Agent Server).
- **Gotchas:** an empty `name` or `description` means **no card** · `A2AServer` **always advertises streaming** · `agent=` is deprecated in favour of `agent_factory=`.
- **Lab:** the orchestrator (**no LLM**) reads the card → streams → answer in `task.artifacts[].parts[]`.
- **Design rule: A2A outside, MCP inside.**

```python
server = A2AServer(agent=weather_agent, host="127.0.0.1", port=9001, skills=WEATHER_SKILLS)
server.serve()                                     # card at /.well-known/agent-card.json
```

---

## 7 · RAG session (Gemini Notebook, Perplexity, NoteGPT)

- **The bug:** 1 stale report cited instead of 5 = a **Retrieve** failure (the citation rule worked).
- **Memory ≠ retrieval.** A cited wrong answer is the most dangerous kind, because it **looks verified**.
- **"I don't know" is a feature.** Grounded tools refuse; ungrounded ones invent.
- **False premise test:** ChatGPT (web off) plays along · Perplexity corrects · Notebook declines.

| Source shape | Tool | Danger |
|---|---|---|
| Your own files | **Gemini Notebook** (share like a Google Doc) | More sources dilute retrieval: **prune to 5–10** |
| The live web | **Perplexity** (**Space** if recurring; Deep Research ~20–30 searches) | **Citation ≠ credibility**: check the domain |
| One long video | **NoteGPT** (timestamp citations) | **Bad transcript = bad summary** |
| A video + documents | NoteGPT notes → Gemini Notebook | Preprocess, then ground |

---

## 8 · Last-minute 10

1. RAG makes the model **know**; tools make it **do**.
2. The loop runs on **`stop_reason`**: `tool_use` loops, `end_turn` ends.
3. The model sees the tool **spec**, never the code: **D-T-D**.
4. **IAM** is the real limit on `use_aws`.
5. **Class** for shared resources, **async** for slow parallel I/O.
6. **E-S-P** memory; **compaction = story, notes = state**; production = **window + retrieval**.
7. **User isolation goes in code**, not in the prompt.
8. AgentCore: **strategies = what, namespaces = where, no strategy = short-term only**.
9. MCP: **H-C-S-D, T-R-P, S-R-E, I-O-S**; one client per server.
10. A2A: **card first, then M-T-A, in one of S-A-S-P**; **A2A outside, MCP inside**.
