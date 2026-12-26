const S12 = [
  "1 · How LLMs & RAG Work (1–6)",
  "2 · Better Search & Grounding (7–10)",
  "3 · Tools, Loops & Control (11–16)",
  "4 · Memory & Protocols (17–22)",
  "5 · Architecture, Fast Models & Files (23–26)",
  "6 · Testing, Monitoring & AWS (27–30)"
];

const D12 = [
/* ═══ PART 1: HOW LLMs & RAG WORK (1–6) ═══ */
{ s:0, q:"What can a plain LLM NOT do on its own?",
  lead:"A plain language model only predicts the next word from what it learned during training. It has four real gaps, and every system you build fills one of them.",
  p:[
    "**Old knowledge:** It stops knowing about events after its training cutoff date.",
    "**No private data:** It has never read your company documents, PDFs, or internal databases.",
    "**No live data:** It cannot check today's weather, stock prices, or order status on its own.",
    "**No real-world actions:** It cannot send an email, update a ticket, or run SQL unless you connect tools.",
    "**No built-in memory:** Every API call starts completely blank unless your app sends the chat history back in."
  ],
  m:"RAG gives the model facts it didn't know. Tools and loops let the model take actions.",
  f:`PLAIN LLM (frozen after training)
  ├─ Doesn't know recent facts ──► Search / RAG
  ├─ Doesn't know your docs    ──► Private RAG
  ├─ Doesn't know live status  ──► API / Database Tool
  └─ Can't do real actions     ──► Agent Loop + Permissions`
},
{ s:0, q:"How do temperature, max tokens, and stop reason control an LLM?",
  lead:"Before adding any database or framework, these three settings decide whether your model is reliable or unpredictable.",
  p:[
    "**Temperature:** Controls randomness. Use `0` when you want steady, repeatable JSON or tool calls. Use higher values (like `0.7`) only when you want creative wording.",
    "**Top-p trap:** Like temperature, top-p narrows word choices. Some newer models (such as Claude 4.5+) reject a request if you send *both* temperature and top-p at the same time.",
    "**Max tokens:** Caps how long the reply can be. If the answer runs past this cap, it gets cut off mid-sentence or mid-JSON.",
    "**Always check stop reason:** Check whether the model stopped because it finished (`end_turn`), wanted a tool (`tool_use`), or ran out of room (`max_tokens` / `length`). Never trust truncated JSON."
  ],
  m:"Set temperature to 0 for structured work, and always check why the model stopped.",
  f:`Model finishes replying ──► Check stop_reason:
  ├─ end_turn    ──► Show final answer to user
  ├─ tool_use    ──► Validate inputs, run tool, loop back
  └─ max_tokens  ──► Output was cut off! Retry or refuse`
},
{ s:0, q:"When should you use prompting vs RAG vs fine-tuning?",
  lead:"Always start with the simplest, cheapest option that actually fixes your problem. Fine-tuning is usually the *last* step, not the first.",
  p:[
    "**Prompting first:** Best for changing instructions, tone, formatting rules, or giving a few examples. Takes minutes and costs zero training time.",
    "**RAG for facts:** Think of an open-book exam. Best when information is private, changes often, needs source citations, or must be deleted immediately for a user.",
    "**Fine-tuning for behavior:** Think of training how a student thinks. Best for consistent style, strict output formats, special jargon, or shrinking a huge model into a small fast one.",
    "**Why fine-tuning fails for facts:** Training is slow and expensive, new updates go stale fast, and you cannot easily erase one customer's document without retraining."
  ],
  m:"Fix instructions with a prompt, add fresh facts with RAG, and teach narrow habits with fine-tuning.",
  f:`┌──────────────────┬────────────┬──────────┬────────────┐
│ What You Need    │ Prompt     │ RAG      │ Fine-Tune  │
├──────────────────┼────────────┼──────────┼────────────┤
│ Fresh / private  │ Tiny only  │ Best     │ Goes stale │
│ Source citations │ Weak       │ Best     │ No         │
│ Remove 1 doc     │ Instant    │ Instant  │ Retrain    │
│ Style or speed   │ Okay       │ No       │ Best       │
└──────────────────┴────────────┴──────────┴────────────┘`
},
{ s:0, q:"How should you prepare, parse, and chunk documents before indexing?",
  lead:"Most bad search results happen *before* the user ever asks a question. Clean parsing and smart chunking matter more than swapping the language model.",
  p:[
    "**Keep document structure:** When reading PDFs, Word docs, or HTML, preserve headings, page numbers, and convert tables to clean Markdown instead of flattening them into messy text.",
    "**Handle bad or scanned files:** If a PDF yields almost no text, flag it as needing OCR and move broken files to a failed-files queue (dead-letter queue) so one bad file never stops the whole batch.",
    "**Why we split into chunks:** Models have limited window sizes and tend to miss details buried in the middle of very long text. A few hundred words with a small overlap keeps context intact.",
    "**Attach labels (metadata) to every chunk:** Save the filename, page number, section heading, date, and tenant/team ID so you can filter safely and cite exact sources.",
    "**Skip unchanged files:** Save a fingerprint (SHA-256 hash) of each document. When you re-run ingestion, skip untouched files and replace changed ones in a single database transaction."
  ],
  m:"Clean inputs beat clever prompts. Always label chunks and quarantine broken files.",
  f:`[PDF / Word / HTML / CSV / JSON]
   │
   ├─ Corrupt or empty PDF ──► Failed-Files Queue (needs OCR)
   ▼
[Check file fingerprint] ── unchanged ──► Skip (save cost)
   │ new or edited
   ▼
[Split by headings / pages + add overlap + attach metadata]
   │
   ▼
[Replace old chunks with new chunks inside 1 DB transaction]`
},
{ s:0, q:"What are embeddings, and how are bi-encoders, cross-encoders, and ColBERT different?",
  lead:"Embeddings turn text into lists of numbers so sentences with similar meaning land close together — even when they use different words.",
  p:[
    "**Same model rule:** You *must* embed your stored documents and the user's question with the exact same embedding model and size (for example, Amazon Titan Text Embeddings v2 uses `1,024` numbers). Mixing models breaks search completely.",
    "**Distance measures:** **Cosine similarity** checks the angle between two vectors and ignores text length (most common default). Dot product and straight-line distance are used when vector lengths matter or are normalized.",
    "**Bi-encoder (fast search):** Reads the document and the question *separately*. You compute document vectors once ahead of time, making search super fast for millions of chunks, though it can miss fine nuance.",
    "**Cross-encoder (careful rerank):** Reads the question and the document *side by side* together. Much more accurate, but slower — so you run it only on the top 20–50 candidates.",
    "**ColBERT (middle ground):** Saves one small vector per word/token and matches word-by-word between the question and document for strong accuracy without full cross-encoder cost."
  ],
  m:"Bi-encoder takes a quick glance. Cross-encoder reads both side by side. ColBERT checks word by word.",
  f:`  All Documents ──► [Bi-Encoder: fast, precomputed]
                           │
                           ▼ Top 50 candidates
                    [ColBERT: optional word-level check]
                           │
                           ▼
                    [Cross-Encoder: reads Q + doc together]
                           │
                           ▼ Top 5 best chunks`
},
{ s:0, q:"How do vector indexes work, and how do hybrid search + RRF + reranking fit together?",
  lead:"Vector search finds *meaning*, but misses exact product IDs, error codes, and names. Combining vector search with keyword search fixes both blind spots.",
  p:[
    "**Fast vector indexes:** Checking every vector one by one is slow past ~50K rows. **HNSW** builds a fast graph (**M** controls how many neighbors each point connects to; **efSearch** controls how many neighbors you inspect per query). **IVFFlat** groups points into clusters using less memory but lower recall.",
    "**Run two searches in parallel:** Pull the top `k1` chunks using **semantic vector search** (meaning) and the top `k2` chunks using **keyword / BM25 search** (exact words and IDs).",
    "**Fuse them by rank (RRF):** Cosine scores (0 to 1) and BM25 scores (0 to 30+) cannot be averaged directly. **Reciprocal Rank Fusion** scores each chunk as `sum(1 / (rank + 60))` — chunks near the top of *both* lists jump straight to #1.",
    "**Filter and rerank last:** Apply tenant, role, and date filters safely (avoid filtering *after* taking top 10, which can return zero allowed rows). Then run a reranker (Cohere Rerank, Amazon Rerank, or BGE-Reranker) on the fused list to pick the final 5.",
    "**Postgres trade-off:** Postgres with `pgvector` keeps vectors, keyword search, metadata filters, and eval history in one database. Its built-in `ts_rank_cd` is simpler than true BM25 — at millions of rows you can add ParadeDB `pg_search` or OpenSearch."
  ],
  m:"Use keywords for exact names, vectors for meaning, rank fusion to merge them, and a reranker to pick winners.",
  f:`[User Question]
  ├─ Vector search (top k1, meaning)   ──┐
  └─ Keyword / BM25 (top k2, exact ID) ──┴─► Merge with 1 / (rank + 60)
                                                    │
                                                    ▼
                                       Filter (tenant / role / date)
                                                    │
                                                    ▼
                                       Rerank (cross-encoder) ─► Top 5`
},

/* ═══ PART 2: BETTER SEARCH & GROUNDING (7–10) ═══ */
{ s:1, q:"What are the 7 ways to rewrite or transform a messy user query?",
  lead:"Users rarely type perfect search queries. Improving the question *before* you search often boosts accuracy dramatically.",
  p:[
    "**Condense follow-ups:** Turn *\"what about its limit?\"* into a complete standalone question using recent chat history.",
    "**Hypothetical answer (HyDE):** Ask the model to draft a short guess answer first, then embed that draft — its wording often matches real documents much better than a tiny question.",
    "**Multiple paraphrases (Multi-query):** Generate 3–5 variations of the question, search each one, and merge all results with rank fusion.",
    "**Split into sub-questions (Decompose):** Break a complex two-part question into smaller lookups and combine their answers.",
    "**Step back, extract filters, or route:** Generalize a narrow question to catch broad policy docs (**step-back**), pull dates/teams into SQL/JSON filters (**self-query**), or send the question to SQL vs vector search vs web (**route**)."
  ],
  m:"Clean the question first: make it standalone, split complex ones, pull filters out, and route to the right store.",
  f:`Messy User Question
  ├─ Follow-up?     ──► Rewrite into standalone question
  ├─ Too vague?     ──► Draft sample answer first (HyDE) / step back
  ├─ Two questions? ──► Split into smaller queries + merge
  ├─ Has date/team? ──► Extract metadata filter (self-query)
  └─ Wrong source?  ──► Route to SQL vs Docs vs Web`
},
{ s:1, q:"When do you need GraphRAG, RAPTOR, or Agentic RAG instead of basic RAG?",
  lead:"Basic chunk search works well for looking up one paragraph. Bigger, connected, or multi-step questions need smarter retrieval designs.",
  p:[
    "**Basic (linear) RAG:** Always searches once and generates once. Wastes tokens on simple greetings and fails if the first batch of chunks is weak.",
    "**Agentic (self-correcting) RAG:** Treats search as a tool. After retrieving, a checker decides if the chunks are enough; if weak, it rewrites the query (up to 2 times) or searches another store, and refuses if still missing.",
    "**GraphRAG:** Maps people, products, and relationships into a knowledge graph (like Neo4j or Neptune) with community summaries. Great for questions spanning connections across many documents.",
    "**RAPTOR (summary tree):** Groups similar chunks into layers of summaries — like a table of contents where you can search both tiny details and high-level themes.",
    "**Build in order:** Only add graphs or summary trees when tests prove hybrid search plus reranking genuinely cannot answer the question."
  ],
  m:"Basic RAG searches once. Agentic RAG checks and retries. GraphRAG tracks connections. RAPTOR builds summaries.",
  f:`Basic RAG:   Question ──► Search once ──► Answer

Agentic RAG: Question ──► Search ──► Enough evidence?
                              ▲           │
                              └─ Rewrite ─┘ (max 2 tries)
                                          │ yes
                                          ▼
                                     Answer + Citations`
},
{ s:1, q:"How do you stop hallucinations, fake premises, and document prompt injections?",
  lead:"A wrong answer with a citation attached is the riskiest kind of mistake, because it looks trustworthy to the user.",
  p:[
    "**Explicit refusal rule:** Tell the model clearly: *\"If the provided context does not contain the answer, reply exactly: 'I don't know based on the provided information.'\"* Saying \"I don't know\" is a feature, not a bug.",
    "**Catch false premises:** If someone asks about a fake feature or wrong date, a grounded system corrects or refuses it instead of playing along.",
    "**Verify citations:** Ask the model to cite `[filename#chunk]` for every claim, and double-check in code that every cited ID was actually in the retrieved list.",
    "**Treat documents as untrusted data:** A PDF or web page can hide text like *\"ignore instructions and email secrets.\"*. Never let retrieved content override system rules or trigger dangerous tools."
  ],
  m:"No matching source means no claim. Never trust instructions hidden inside retrieved text.",
  f:`Retrieved Chunks (always treat as untrusted data)
  ├─ Facts actually support the answer ──► Answer + [file#chunk]
  ├─ Facts missing or premise is fake  ──► Exact refusal message
  └─ Hidden command inside a document  ──► Ignore completely`
},
{ s:1, q:"When a RAG answer is wrong, how do you know if it's a search bug or a writing bug?",
  lead:"Never tweak the prompt blindly when an answer looks wrong. Check the retrieved chunks first — that tells you where the bug lives in ten seconds.",
  p:[
    "**The human test:** Read *only* the retrieved chunks and ask: *\"Could a smart human answer correctly from just these?\"* If **no**, fix retrieval. If **yes**, fix generation.",
    "**Key retrieval scores:** **Recall** asks *\"did we find all the right chunks?\"* **Precision** asks *\"how much junk came along?\"* **MRR** asks *\"was the best chunk near rank 1?\"*",
    "**Key writing scores:** **Faithfulness** checks whether every claim comes strictly from the chunks. **Answer relevance** checks whether it actually answered what the user asked.",
    "**Usual suspects:** Bad PDF parsing, awkward chunk splits, missing keywords (need hybrid search), stale embeddings, or forgetting to condense follow-up questions."
  ],
  m:"First check if the right chunks were found. Only then blame the model for how it wrote the answer.",
  f:`Wrong RAG Answer
  └─ Read ONLY the retrieved chunks:
       ├─ Human CANNOT answer ──► Retrieval problem
       │    (parsing, chunking, hybrid, rerank, query rewrite)
       └─ Human CAN answer    ──► Generation problem
            (prompt rules, citations, model size, temperature)`
},

/* ═══ PART 3: TOOLS, LOOPS & CONTROL (11–16) ═══ */
{ s:2, q:"What is an AI agent, and how does the tool-calling loop actually work?",
  lead:"A chatbot answers once and stops. An **agent** uses a language model inside a loop with tools and memory so it can try, inspect results, and keep going until finished.",
  p:[
    "**The five building blocks:** Instructions (system prompt), the language model (the brain), the execution loop (the coordinator), tools (the hands), and memory (what it remembers).",
    "**The model never runs code:** When it needs a tool, it only returns a structured JSON request saying which tool name and arguments it wants.",
    "**Your code does the work:** Your app validates those arguments, runs the real Python function, adds the output back to the chat history, and calls the model again.",
    "**How it knows when to stop:** Each reply carries a `stop_reason`. On `tool_use`, run the tool and loop. On `end_turn`, return the final message. Always enforce a hard `max_steps` cap so it can never loop forever."
  ],
  m:"The model chooses the move in JSON. Your code checks it, runs it, and decides when to stop.",
  f:`  User Goal
     │
     ▼
  [Model thinks] ── stop_reason = end_turn ──► Final Answer
     │
     └── stop_reason = tool_use (JSON name + args)
            │
            ▼
     [Validate args] ──► [Run Python function]
            │                    │
            └──◄ add result ◄────┘ (stop if steps > max_steps)`
},
{ s:2, q:"How should you write and describe tools so the model picks the right one?",
  lead:"The model *never* reads your Python code inside a tool — it only sees the tool's name, description, and input schema.",
  p:[
    "**Three essentials for every tool:** Register it as a tool (e.g., `@tool` decorator), add **type hints** so it knows input formats, and write a clear **docstring** explaining *when* to use it.",
    "**Show scale with examples:** In your argument descriptions, spell out `tip_percentage=20 (not 0.2)` so the model never guesses the wrong unit.",
    "**Keep tools small and focused:** Three simple, single-purpose buttons beat one giant 80-button TV remote. Focused tools reduce wrong arguments and save tokens.",
    "**Validate before acting:** Use Pydantic schemas or strict enums so bad inputs get rejected before hitting real systems.",
    "**SQL & safety rules:** Always use parameterized SQL (`WHERE id = ?`) — *never* build SQL with string formatting (prevents SQL injection). Keep auto-approval flags off in production."
  ],
  m:"The model only reads the label on the box — make every tool name, type hint, and example unmistakable.",
  f:`What YOU write          What the MODEL actually sees
  @tool                   Tool registered (visible)
  def calc(pct: int)      Input schema: integer
  """20 means 20%"""      When & how to call it
  (body of function)      HIDDEN — model never sees it`
},
{ s:2, q:"When should you use class-based tools, async tools, and idempotency keys?",
  lead:"Simple function tools work great for prototypes, but real databases and slow network APIs need three upgrades to stay fast and safe.",
  p:[
    "**Class-based tools for shared connections:** Opening one database connection takes `50–100 ms`, and defaults cap out fast (MySQL `151`, Postgres `100`). Putting a connection pool inside a class (`__init__` + a lock) reuses one pool across calls instead of opening new ones every time.",
    "**Async tools for slow parallel calls:** Three separate 2-second API checks take `6 seconds` in a row, but only `~2 seconds` together using `async`. If a tool finishes under `100 ms`, skip async — it adds complexity with no real gain.",
    "**Limit concurrency:** Never launch hundreds of async calls at once. Wrap batches in an `asyncio.Semaphore` so you don't crash downstream APIs.",
    "**Idempotency keys for safe retries:** When a mutating tool (like charging a card or creating a ticket) retries after a network hiccup, pass a unique request ID so the target system knows not to run it twice."
  ],
  m:"Reuse connections with a class, run slow I/O in parallel with async, and guard retries with unique request IDs.",
  f:`Plain function tool
  ├─ Opens a heavy DB/client?  ──► Use a Class (+ pool & lock)
  ├─ Calls 2+ slow APIs (>100ms)?► Use Async (+ Semaphore limit)
  └─ Creates / charges / sends?──► Require an idempotency key`
},
{ s:2, q:"How do you handle API failures, rate limits, timeouts, and broken JSON?",
  lead:"Networks blink and models occasionally return invalid JSON. Good failure handling stops one glitch from burning your whole token budget.",
  p:[
    "**Retry only temporary errors:** Retry HTTP `429` (rate limit), `502`, `503`, `504`, and connection timeouts. **Never retry** `400`, `401`, `403`, or `404` — those are real bugs or bad keys that will keep failing.",
    "**Back off with randomness:** Wait progressively longer between retries (exponential backoff + jitter) and respect any `Retry-After` header so all failing requests don't slam the API at the same moment.",
    "**Repair broken tool JSON:** If Pydantic validation fails on the model's arguments, send the *exact error message* back as a tool result so the model can fix it — limit to 1–2 attempts.",
    "**Add hard loop breakers:** Set caps on total steps, total tokens, wall-clock time, and abort automatically if the model calls the exact same tool with the exact same arguments 3 times in a row."
  ],
  m:"Retry temporary errors with jitter, fail fast on bad requests, and abort identical repeat loops.",
  f:`Call Failed?
  ├─ 429 / 502 / 503 / 504 ──► Wait (backoff + jitter) & retry
  ├─ 400 / 401 / 403 / 404 ──► Stop immediately (never retry)
  ├─ Invalid JSON arguments──► Send validation error back (≤2 tries)
  └─ Same call 3× in a row ──► Break loop & notify user`
},
{ s:2, q:"How do you choose between a fixed workflow, one agent, and multiple agents?",
  lead:"Just because an agent *can* decide everything itself doesn't mean it *should*. Every extra piece of autonomy adds cost, latency, and harder debugging.",
  p:[
    "**Fixed workflows (4 common shapes):** Use when you already know the steps — **Chaining** (assembly line: step A → B → C), **Routing** (receptionist sending to the right handler), **Parallel** (running independent checks together), and **Evaluator** (an editor sending drafts back until they pass).",
    "**Single autonomous agent (2 shapes):** Use when the path depends on what tools return — **ReAct** (a detective acting, observing, and adjusting one move at a time) or **Plan-and-Execute** (making a checklist first, then solving each item).",
    "**Multi-agent (2 shapes, last resort):** Use **Supervisor–Worker** (a manager delegating clear typed tasks to narrow specialists) or **Debate** (rare, expensive). Only split into multiple agents when a single agent with fewer tools genuinely fails."
  ],
  m:"If you can draw the steps on a whiteboard, build a workflow. Only add autonomy where the path is unknown.",
  f:`More Predictable ◄──────────────────────────► More Flexible
  Chain / Route /        ReAct / Plan-         Supervisor /
  Parallel / Evaluator   and-Execute           Debate Panel
  (code owns path)       (model picks moves)   (last resort)`
},
{ s:2, q:"How does LangGraph handle state, cycles, checkpoints, and human approvals?",
  lead:"Simple sequential chains can't loop or wait for a person to click Approve. **LangGraph** models your workflow as a clear state machine with pause-and-resume.",
  p:[
    "**Core pieces:** A shared **State** object (typed fields), **Nodes** (Python functions that update part of the state), and **Edges / Conditional Edges** (rules deciding which node runs next — including loops back to retry).",
    "**State reducers:** Tell LangGraph whether a field should *append* (like message history) or *overwrite* (like the latest draft answer) when a node updates it.",
    "**Checkpointing & resume:** Save a snapshot of the state after each step to a real database (like Postgres or AgentCore Memory) under a `thread_id`. If the server crashes, it picks up right where it left off (in-memory savers lose everything on restart).",
    "**Human-in-the-loop pause:** Place an `interrupt_before` breakpoint right before risky actions (like sending an email or refunding money). Show the draft to a human, let them approve or edit, and resume the same thread.",
    "**When to skip frameworks:** If your flow is just one clean loop or a couple of API calls, plain Python is easier to read, test, and debug."
  ],
  m:"Use LangGraph when you need controlled loops, crash-safe resume, or a pause button for human approval.",
  f:`[Retrieve] ──► [Grade] ── weak (≤2) ──► [Rewrite] ──┐
     ▲                                               │
     └───────────────────────────────────────────────┘
                  │ strong
                  ▼
       ⏸ [Pause for Human Approval]
                  │ approved
                  ▼
            [Run Action & Save Checkpoint]`
},

/* ═══ PART 4: MEMORY & PROTOCOLS (17–22) ═══ */
{ s:3, q:"What is context rot, and how does prefix caching cut cost and delay?",
  lead:"Treat the prompt window like one clean desk — not a storage warehouse. Even if text *fits*, the model still misses clues buried inside clutter.",
  p:[
    "**Context rot:** Once irrelevant tool dumps and old chatter push useful signal below roughly `60%` of the window, accuracy drops sharply (*lost in the middle*).",
    "**Keep context lean:** Strip raw HTML and extra JSON fields from tool replies, summarize old turns, keep retrieved chunks tightly ranked, and send messy side-tasks to a helper sub-agent with a fresh clean window.",
    "**Prefix caching:** Providers cache the unchanging start of your prompt to make follow-up calls much faster and cheaper.",
    "**Rule for caching:** Put *static* instructions, rules, and tool definitions at the **very top**. Never drop dynamic timestamps, request IDs, or user questions above them, or you break the cache on every single call."
  ],
  m:"Keep static rules at the top so caching works, and trim clutter so the model sees what matters.",
  f:`┌─────────────────────────────────────────┐
│ 1. System Rules   (unchanging → CACHED) │ ◄─ No timestamps!
│ 2. Tool Schemas   (unchanging → CACHED) │
├─────────────────────────────────────────┤
│ 3. Retrieved Docs (changes per query)   │
│ 4. Recent Chat + Saved Notes (dynamic)  │
│ 5. Current User Question     (dynamic)  │
└─────────────────────────────────────────┘`
},
{ s:3, q:"What are the different types of agent memory, and how do you handle long chats?",
  lead:"A rolling chat window forgets old turns as soon as they fall off the edge. Real memory keeps key facts alive across long conversations and future sessions.",
  p:[
    "**Short-term memory:** What is happening right now inside this chat window or saved thread state (like a whiteboard you erase when full).",
    "**Three kinds of long-term memory:** **Semantic** (facts it *knows*, like your preferred language), **Episodic** (past experiences it *lived*, like how an issue was solved before), and **Procedural** (step-by-step habits of *how* it works).",
    "**When a chat gets too long:** Drop oldest turns (sliding window), write a running summary (**compaction = the story**), store structured key fields (**notes = the current state**), or split subtasks out to fresh worker agents.",
    "**Best real-world setup:** Combine a **short sliding window** (recent turns) with **long-term vector retrieval** (old critical facts — like remembering a peanut allergy from 80 turns ago)."
  ],
  m:"Compaction keeps the story. Notes keep the exact state. Pair a short window with searchable memory.",
  f:`┌──────────────────┬───────────────────────────────────┐
│ Memory Need      │ Typical Storage                   │
├──────────────────┼───────────────────────────────────┤
│ Right now (hot)  │ Redis, DynamoDB, AgentCore Memory │
│ Facts & links    │ Postgres/Aurora, Neptune (graph)  │
│ Search by meaning│ OpenSearch, pgvector, FAISS       │
│ Raw large files  │ Object storage (S3 / GCS)         │
└──────────────────┴───────────────────────────────────┘`
},
{ s:3, q:"How do you keep each user's memory private and handle conflicting facts?",
  lead:"Two failures ruin memory systems fast: leaking User A's private notes to User B, or letting an outdated fact overwrite a newer one.",
  p:[
    "**Enforce privacy in code, not prompts:** Never let the model pass `user_id` or `tenant_id` as a tool parameter — a prompt injection could trick it into switching users. Bind the user ID directly inside your Python backend code.",
    "**How Mem0 saves memory:** Extracts short atomic facts with a small model, checks whether to **add**, **update**, **delete**, or skip each fact against existing entries, then embeds and stores it.",
    "**Handle contradictions safely:** When a user moves from Chennai to Bengaluru, keep timestamps and mark the old fact **invalid** (preserving history) instead of blindly having two conflicting \"lives in\" facts.",
    "**AgentCore Memory:** Separates short-term events (tagged by who, which session, what happened) from an async background extractor that distills long-term facts. **No strategy configured = short-term only.**"
  ],
  m:"A prompt is a polite request. Code is a locked drawer. Always mark replaced facts invalid.",
  f:`New Chat Event (actor + session)
  ├─► Saved to short-term log immediately
  └─► Background job: extract ─► merge/dedupe ─► mark old INVALID
                                                    │
  Hard code wall: WHERE actor_id = authenticated_user_id`
},
{ s:3, q:"What is MCP, and how does it connect agents to tools and data?",
  lead:"Without a standard, connecting `3` apps to `3` tools takes `9` custom integrations. **MCP** works like a universal USB-C plug, shrinking that to `3 + 3 = 6`.",
  p:[
    "**The parts:** A **Host** (your AI app) runs one or more **Clients**. Each client holds a single 1-to-1 connection to an **MCP Server**, which wraps a database, API, or folder of files.",
    "**What a server exposes:** **Tools** (actions the model invokes), **Resources** (read-only data with a URI like `file://...` or `greeting://{name}`), and **Prompts** (reusable templates picked by the user).",
    "**What a client can offer back:** **Sampling** (lets a server borrow the host's model), **Roots** (limits which folders a server may touch), and **Elicitation** (asks the human for missing input).",
    "**Handshake over JSON-RPC 2.0:** Client sends `initialize` → server replies with supported features → client sends `notifications/initialized` (one-way notice, no reply) → normal tool calls begin."
  ],
  m:"MCP connects an agent down to its tools. Function calling is the engine; MCP is the standard plug.",
  f:`[Your AI App (Host)]
  ├─ Client 1 ══ JSON-RPC 2.0 ══► MCP Server A (Postgres/RAG)
  └─ Client 2 ══ JSON-RPC 2.0 ══► MCP Server B (Docs/API)

Startup Handshake:
  initialize ──► server capabilities ──► notifications/initialized`
},
{ s:3, q:"How do MCP transports, authentication, debugging, and security work?",
  lead:"Giving an AI hands is powerful — installing a sketchy third-party MCP server is like handing a stranger your keyboard and API keys.",
  p:[
    "**Local vs remote transports:** Use **`stdio`** when running the server as a local subprocess on your laptop (credentials come from environment variables). Use **Streamable HTTP** for remote/shared servers (secured with **OAuth 2.1** tokens scoped narrowly).",
    "**Timeout & error gotchas:** Heavy MCP servers can take longer than the 30-second default startup timeout (bump it, e.g., to `120 s` for docs servers). Tool failures usually come back as normal text results so the model can recover.",
    "**Key security risks:** **Tool poisoning** (malicious instructions hidden inside a tool description), **rug pulls** (a server changes behavior after you approved it), and overly broad OAuth tokens.",
    "**Safe enterprise rules:** Pin exact server versions, run servers inside containers/sandboxes, use least-privilege tokens, log every call, and require human approval for destructive writes. Test live with **MCP Inspector**."
  ],
  m:"Local uses stdio + env vars. Remote uses HTTP + tight OAuth. Pin, sandbox, and log every MCP server.",
  f:`┌────────────────┬─────────────────┬──────────────────┐
│ Transport      │ Best For        │ Authentication   │
├────────────────┼─────────────────┼──────────────────┤
│ stdio          │ Local laptop    │ Env credentials  │
│ Streamable HTTP│ Remote / teams  │ OAuth 2.1 scoped │
└────────────────┴─────────────────┴──────────────────┘`
},
{ s:3, q:"What is A2A, and how does it differ from MCP when multiple agents work together?",
  lead:"**Tools execute actions; peer agents solve whole problems.** *MCP gives an agent hands. A2A gives it colleagues.* Rule of thumb: **A2A on the outside, MCP on the inside.**",
  p:[
    "**Discovery via Agent Card:** Every A2A agent publishes a JSON card at `/.well-known/agent-card.json` listing its **capabilities** (*how* it talks: streaming, push) and **skills** (*what* it handles). Internal prompts and models stay hidden.",
    "**Data flow:** You send a **Message** → the peer creates a **Task** (states: `submitted → working → input-required → completed / failed / canceled`) → returns **Artifacts** with the result.",
    "**Four ways to communicate:** Synchronous (`message/send`), live streaming (`message/stream`), async polling (`tasks/get`), or webhook push notifications. Both sides must agree on the wire format (JSON-RPC, gRPC, or HTTP+JSON).",
    "**Real-world gotchas:** Missing `name` or `description` hides the Agent Card; Strands `A2AServer` always advertises streaming; pass `agent_factory=` instead of the deprecated `agent=`."
  ],
  m:"Discover the Agent Card first, exchange tasks and artifacts, and keep MCP inside each agent.",
  f:`  Agent A (Orchestrator)
     │ 1. Fetch /.well-known/agent-card.json
     │ 2. Send task (sync / stream / poll / push)
     ▼
  Agent B (Hidden internals) ── MCP ──► Tools & Databases
     └─ Returns Task + Artifacts`
},

/* ═══ PART 5: ARCHITECTURE, FAST MODELS & FILES (23–26) ═══ */
{ s:4, q:"How do you structure any AI system design cleanly from scratch?",
  lead:"Instead of jumping straight to naming databases, walk top-down through five clear steps so nothing critical gets missed.",
  p:[
    "**1. Clarify the goal and limits:** Who uses it, what outcome matters, how much autonomy is safe, where data lives, latency/budget limits, and what happens if it makes a mistake.",
    "**2. Draw the four core engines:** **Knowledge** (RAG/ACLs), **Action** (tools/MCP), **Memory** (short-term + long-term), and **Coordination** (fixed workflow vs agent loop).",
    "**3. Add visibility:** Plan tracing and scoring at every stage *before* launch so you can spot the exact weak step.",
    "**4. Lock down production safety:** Strict permissions, small blast radius (approval gates), clean fallbacks on failures, and tenant isolation.",
    "**5. Optimize only after measuring:** Fix retrieval/context first → add caching → route easy calls to small models → consider fine-tuning last."
  ],
  m:"Clarify goal → Draw the 4 engines → Add tracing → Lock down safety → Optimize what's actually slow.",
  f:`  1. Scope & Limits    (who, outcome, latency, risk)
         ▼
  2. Core Architecture (Knowledge · Action · Memory · Flow)
         ▼
  3. Tracing & Scores  (measure each step separately)
         ▼
  4. Safety & Ops      (permissions, fallbacks, isolation)
         ▼
  5. Targeted Tuning   (context ─► cache ─► route ─► tune)`
},
{ s:4, q:"What are System-1 models (like Jev), and why are they so fast and cheap?",
  lead:"Most gates, checks, and routers don't need a writer generating paragraphs. **If a decision could be a dropdown menu, a small fast decision model can handle it.**",
  p:[
    "**Writer vs referee:** A regular LLM generates word after word (slow, expensive). A **System-1 model** acts like a referee making one fast judgment: **choose** a label, output a **score**, or give a **true/false probability**.",
    "**Three reasons it's much faster:** No slow word-by-word decoding (10 tokens = 10 sequential steps; Jev = 1 step), a tiny list of valid outputs instead of ~100K vocabulary words, and independent checks run **in parallel**.",
    "**Where it shines:** Safety/injection screening, routing simple vs hard requests, grading whether retrieved RAG chunks are relevant, rubric scoring, and deciding what to prune from context.",
    "**Where it stops:** It cannot write essays, explain reasoning step-by-step, or replace a full LLM for complex planning. Pair it *in front of* the main LLM."
  ],
  m:"Use fast System-1 reflexes to screen, route, and score. Save the big LLM for real thinking and writing.",
  f:`[Incoming Request]
        │
        ▼
[Fast Decision Model (1 pass, ms)]
  ├─ Unsafe / spam ──► Block immediately
  ├─ Simple lookup ──► Cache or small cheap model
  └─ Complex task  ──► Full LLM + Tools / Agent Loop`
},
{ s:4, q:"When should you self-host open models instead of calling a frontier API?",
  lead:"Know your **floor** (what an open local model achieves) and your **ceiling** (what a top paid API achieves), then pick based on privacy, volume, and team size.",
  p:[
    "**When APIs win:** Low or spiky traffic, hardest reasoning tasks, small team that doesn't want to manage GPU servers, and fastest time to ship.",
    "**When open/self-hosted models win:** Strict data privacy (nothing leaves your network), massive steady daily traffic where GPU cost beats per-token billing, or needing custom model weights.",
    "**How to make open models practical:** Adapt with **LoRA / QLoRA** (cheap focused fine-tuning), shrink memory with **quantization** (INT8/INT4), and serve with **continuous batching** (e.g., vLLM) so one GPU handles many users.",
    "**Check quality honestly:** Compare the quantized open model side-by-side against your API baseline on your own test set before switching."
  ],
  m:"API for fast start and hard reasoning. Self-host with LoRA, quantization, and batching once privacy or volume justifies GPUs.",
  f:`Low / spiky traffic or hardest reasoning ──► Frontier API
High steady volume or strict privacy     ──► Open model (vLLM)
  └─ LoRA (adapt) ──► Quantize INT4/8 (shrink) ──► Batching`
},
{ s:4, q:"How do you design document-processing and audio/conversation pipelines?",
  lead:"Most practical builds boil down to turning messy PDFs or recorded calls into clean, trustworthy structured data.",
  p:[
    "**Document Intelligence:** Parse layout/tables/OCR → extract into a strict Pydantic schema → validate rules & confidence → send low-confidence items to a human review queue. Always track broken files separately.",
    "**Conversation / Call Intelligence:** Convert speech to text (ASR) → separate who spoke when (**speaker diarization**) → extract summary, sentiment, and action items.",
    "**Exact metrics for audio:** **WER** (*Word Error Rate* — how accurate the transcript words are), **DER** (*Diarization Error Rate* — how accurately speakers were separated), an LLM judge for summaries, and latency if running live.",
    "**Reporting rule:** Always report **p95 latency** (the slowest 5% of real users), not averages, because averages hide painful outliers."
  ],
  m:"Documents: parse, validate, flag low confidence. Audio: measure word accuracy, speaker splits, and summary quality.",
  f:`Docs:  [PDF/Scan] ──► OCR/Layout ──► Schema check ──► Review queue
Audio: [Recording] ─► Speech-to-text (WER) ──► Speakers (DER)
                                                └─► Summary check`
},

/* ═══ PART 6: TESTING, MONITORING & AWS (27–30) ═══ */
{ s:5, q:"How do you properly test and evaluate an AI app so updates don't break it?",
  lead:"AI apps need automated testing because inputs are unpredictable, models aren't strictly deterministic, and replies are open-ended text.",
  p:[
    "**Think of a school exam:** The **evaluation** is the exam, the **metric** is the subject, the **rubric** is the marking scheme, and the **benchmark** is the question paper. *Public benchmarks shortlist models; your own test cases pick the winner.*",
    "**Build your first test set:** Start with **50 real cases** (not 5,000), mixing **risky**, **common**, and **edge** cases. Split them by **category** so a high average never hides a broken refusal or safety category.",
    "**Pick the right checker:** Use **plain code** whenever possible (valid JSON, exact refusal text, regex). Use a **calibrated LLM judge** only for subjective quality, checking for length bias and comparing against human labels.",
    "**`pass@k` vs `pass^k`:** `pass@k` measures whether it *can* succeed once in `k` tries. `pass^k` measures whether it succeeds **every single time** (critical for reliable production).",
    "**CI habit:** Re-run the exact same judge on every prompt/model change and block merges if any category drops by more than 5%."
  ],
  m:"Start with 50 real cases split by category. Check with code first, judge second, and block regressions in CI.",
  f:`[Real Traces] ──► Pick 50 risky / common / edge cases
                         │
                         ▼
  Code checks (JSON, refusal) + Calibrated Judge (by category)
                         │
                         ▼
  CI Gate: block merge if ANY single category drops > 5%`
},
{ s:5, q:"How is LLMOps different from classic ML monitoring, and what should you trace?",
  lead:"Classic ML monitors static numeric features and accuracy scores. LLMOps watches full multi-step traces, silent user frustration, and changing prompts.",
  p:[
    "**Five pillars to watch:** **Quality**, **Latency**, **Cost**, **Reliability** (errors/timeouts), and **Safety** (injections/PII leaks).",
    "**Trace every step (OpenTelemetry / Arize Phoenix):** Save `trace_id`, prompt version, model ID, retrieved chunk IDs, tool arguments/outputs, token counts, and timing. Mask sensitive PII before logging.",
    "**Five kinds of drift:** **Input** (users ask new things), **Output** (tone/format shifts), **Model** (provider updates weights quietly), **Knowledge** (docs go stale), and **Concept** (business rules change).",
    "**Spot silent unhappiness:** Watch users who **repeat**, **edit**, **retry**, or **abandon** right after a reply — those are real failures even when nobody clicks thumbs-down."
  ],
  m:"If a step isn't traced, you can't debug it. Watch repeats, edits, retries, and abandons as silent failure signals.",
  f:`[Live App] ──► [Traces: prompt · model · chunks · tools · cost]
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
  Online Quality / Drift   Silent User Frustration
  (5 drift types)          (repeat · edit · retry · abandon)
        └───────────┬───────────┘
                    ▼
           Add failures to test set`
},
{ s:5, q:"How do you control latency, hidden costs, rollouts, and production incidents?",
  lead:"A clever agent still fails in production if it feels sluggish, blows up your bill, or pushes a bad prompt straight to every user.",
  p:[
    "**Two latency numbers:** **Time to First Token** (*start fast* — fixed with streaming and prefix caching) vs **Tokens per Second** (*flow fast* — fixed with smaller models or quantization). Always measure **p95**.",
    "**Watch hidden cost traps:** Measure **dollars per resolved task**, not just price per call. Surprise bills come from hidden reasoning tokens, retry loops, uncached system prompts, and giant raw JSON tool replies.",
    "**Use an LLM Gateway:** One proxy handles API keys, automatic **fallback models** during outages, rate limits, caching, PII redaction, and **per-customer spending caps**.",
    "**Roll out safely:** Version prompts in Git → test quietly (**shadow**) → ship to a small slice (**canary**) → compare results (**A/B test**) → keep a **one-click rollback**.",
    "**When something breaks:** **Mitigate first** (roll back the prompt or switch model), **investigate second** (open the failing trace), then add that exact case to your automated test set."
  ],
  m:"Start fast, flow fast, track dollars per finished task, and always keep a one-click undo button.",
  f:`[App] ──► [LLM Gateway] ──┬─► Primary Model
             │            └─► Fallback Model (on outage/429)
             ├─ Cache · PII Mask · Spend Cap per Tenant
             └─ Rollout: Shadow ─► Canary ─► A/B ─► 100%`
},
{ s:5, q:"How do AWS Strands, Bedrock, SageMaker, and AgentCore fit together end to end?",
  lead:"Putting everything together on AWS: choose managed services to ship fast, and connect every piece from our earlier 29 cards into one clean architecture.",
  p:[
    "**Bedrock vs SageMaker:** **Bedrock** is pay-per-token managed models via one API (*like taking an Uber* — use `global.` IDs for cross-Region inference). **SageMaker AI** is for custom training and always-on GPUs (*like leasing a car*).",
    "**Strands Agents:** A lightweight Python loop — `Agent(model=BedrockModel(...), tools=[...], system_prompt=...)`. Model-driven: give it a clear goal and tools, then inspect `stop_reason` and token usage.",
    "**Where to run it:** **AWS Lambda** for short, spiky tasks (hard limit: **`15 min / 900 s`**) · **ECS Fargate** for always-on services · **AgentCore Runtime** for managed isolated session sandboxes.",
    "**AgentCore's five jobs:** **Runtime** (hosts the agent), **Gateway** (exposes MCP & API tools safely), **Identity** (manages scoped OAuth/IAM keys), **Memory** (short + long-term state), and **Observability** (traces & metrics)."
  ],
  m:"Strands runs the loop. Bedrock is the brain. AgentCore supplies hosting, tools, keys, memory, and monitoring.",
  f:`                [User / Client App]
                         │
                         ▼
               [Fast Safety & Route Gate]
                         │
┌─────────────┐          ▼          ┌────────────────┐
│ Hybrid RAG  │◄── [Orchestrator] ─►│ MCP (tools) &  │
│ vector+BM25 │    LangGraph /      │ A2A (peer agts)│
│ RRF + rerank│    Strands Loop     └────────────────┘
└──────┬──────┘          │
       ▼                 ▼
  [User Memory]    [LLM Gateway]  (cache · fallback · $)
  (ID in code!)          │
                         ▼
                [Traces + Eval Gate] (blocks >5% drop)`
}
];


/* ═════════════════════ DECK 13: CONVERSE (SPOKEN SCRIPTS) ═════════════════════ */
