/* ═════════════════════ DECK 18: 21 AI CONCEPTS ═════════════════════ */
const S18 = [
  "1 · Foundations & Retrieval (1–8)",
  "2 · Agents, Tools & Safety (9–14)",
  "3 · Scale, Speed & Serving (15–19)",
  "4 · Evaluation & Observability (20–21)"
];

const G18 = [
{ s:0, q:"01–04 · Tokenization, RAG, Semantic Chunking & Query Rewriting",
  lead:"The first 4 concepts turn messy text into clean context your LLM can actually understand and pay less for.",
  p:[
    "**01 · Tokenization:** LLMs read chunks of text (tokens), not characters or whole words. Budget = input + output.",
    "**02 · RAG:** Fetch relevant docs first, paste into prompt, then answer (grounds the LLM in your data).",
    "**03 · Semantic Chunking:** Split documents by *meaning*, not fixed character counts.",
    "**04 · Query Rewriting:** Rewrite vague user questions into sharp search queries before retrieval."
  ],
  m:"Tokens drive cost. Good chunks + rewritten queries drive RAG accuracy.",
  f:String.raw`  User query ──► Query Rewrite ──► Retrieve (Semantic Chunks) ──► LLM (Tokens)`,
  imgs: [
    { src: "./images/concepts21/01-tokenization.jpg", alt: "Tokenization budget diagram" },
    { src: "./images/concepts21/02-rag.jpg", alt: "RAG pipeline overview" },
    { src: "./images/concepts21/03-semantic-chunking.jpg", alt: "Semantic chunking diagram" },
    { src: "./images/concepts21/04-query-rewriting.jpg", alt: "Query rewriting diagram" }
  ]
},
{ s:0, q:"05–08 · BM25, Hybrid Search, Reranking & Recall@K",
  lead:"Keywords catch exact terms; embeddings catch meaning. **Combine both, rerank the top hits, and measure with Recall@K.**",
  p:[
    "**05 · BM25:** Classic keyword ranking (exact IDs, SKUs, error codes).",
    "**06 · Hybrid Search:** BM25 + vector search fused together.",
    "**07 · Reranking:** A sharper cross-encoder re-sorts the top candidates and keeps only the best few.",
    "**08 · Recall@K:** Did the *right* document land inside your top K results?"
  ],
  m:"BM25 + Dense → Hybrid → Rerank → Measure Recall@K.",
  f:String.raw`  BM25 (keywords) ─┐
                   ├──► Hybrid Fusion ──► Reranker ──► Top K (Recall@K)`,
  imgs: [
    { src: "./images/concepts21/05-bm25.jpg", alt: "BM25 keyword ranking" },
    { src: "./images/concepts21/06-hybrid-search.jpg", alt: "Hybrid search diagram" },
    { src: "./images/concepts21/07-reranking.jpg", alt: "Reranking candidates" },
    { src: "./images/concepts21/08-recall-at-k.jpg", alt: "Recall@K metric" }
  ]
},
{ s:1, q:"09–14 · Structured Outputs, MCP, ReAct, Checkpointing, Circuit Breaker & Prompt Injection",
  lead:"How agents stay reliable, connected, resumable, and safe in production.",
  p:[
    "**09 · Structured Outputs:** Force the model to reply in a strict JSON/schema format.",
    "**10 · MCP:** Standard protocol for connecting agents to external tools and data.",
    "**11 · ReAct:** Reason → Act → Observe → Repeat loop.",
    "**12 · Checkpointing:** Save state after each step so long runs can resume after crashes.",
    "**13 · Circuit Breaker:** Stop hammering a failing external service so errors don't cascade.",
    "**14 · Prompt Injection:** Untrusted text tries to hijack instructions — isolate data from system prompts."
  ],
  m:"Structure + standard tools + loops + recovery + isolation = safe agents.",
  f:String.raw`  ReAct Loop: [ Reason ──► Act (MCP) ──► Observe ] + Checkpoint + Circuit Breaker`,
  imgs: [
    { src: "./images/concepts21/09-structured-outputs.jpg", alt: "Structured outputs" },
    { src: "./images/concepts21/10-mcp.jpg", alt: "MCP diagram" },
    { src: "./images/concepts21/11-react.jpg", alt: "ReAct loop" },
    { src: "./images/concepts21/12-checkpointing.jpg", alt: "Checkpointing" },
    { src: "./images/concepts21/13-circuit-breaker.jpg", alt: "Circuit breaker" },
    { src: "./images/concepts21/14-prompt-injection.jpg", alt: "Prompt injection" }
  ]
},
{ s:2, q:"15–19 · Model Routing, MoE, KV Cache, Speculative Decoding & Continuous Batching",
  lead:"The 5 core levers that cut inference cost and speed up token generation.",
  p:[
    "**15 · Model Routing:** Send easy requests to small models, hard ones to frontier models.",
    "**16 · Mixture of Experts (MoE):** Only a few specialized experts activate per token (fast + strong).",
    "**17 · KV Cache:** Save attention math for previous tokens and reuse it.",
    "**18 · Speculative Decoding:** Small draft model guesses tokens; big model verifies them together.",
    "**19 · Continuous Batching:** Pack requests dynamically as slots free up so GPUs stay busy."
  ],
  m:"Route smart · Activate sparse experts · Reuse KV · Draft fast · Batch continuously.",
  f:String.raw`  Request ──► Router ──► MoE Model [ KV Cache + Speculative + Continuous Batch ]`,
  imgs: [
    { src: "./images/concepts21/15-model-routing.jpg", alt: "Model routing" },
    { src: "./images/concepts21/16-mixture-of-experts.jpg", alt: "Mixture of Experts" },
    { src: "./images/concepts21/17-kv-cache.jpg", alt: "KV cache" },
    { src: "./images/concepts21/18-speculative-decoding.jpg", alt: "Speculative decoding" },
    { src: "./images/concepts21/19-continuous-batching.jpg", alt: "Continuous batching" }
  ]
},
{ s:3, q:"20–21 · LLM as a Judge, Distributed Tracing & Full Map",
  lead:"Measure answer quality at scale with **LLM as a judge**, and debug slow multi-step calls with **distributed tracing**.",
  p:[
    "**20 · LLM as a Judge:** Use a strong calibrated model to grade outputs against a rubric.",
    "**21 · Distributed Tracing:** Follow one request across every retrieval, tool, and model span with timing."
  ],
  m:"Grade outputs automatically + trace every millisecond across hops.",
  f:String.raw`  Request Trace: [ Retrieve 120ms ] ──► [ Tool 340ms ] ──► [ LLM 800ms ] ──► Judge ✓`,
  imgs: [
    { src: "./images/concepts21/20-llm-as-a-judge.jpg", alt: "LLM as a judge" },
    { src: "./images/concepts21/21-distributed-tracing.jpg", alt: "Distributed tracing" },
    { src: "./images/concepts21/22-all-21-concepts-map.jpg", alt: "All 21 concepts map" }
  ]
}
];

const D18 = [
{ s:0, q:"What is the difference between BM25, Hybrid Search, and Reranking?",
  lead:"**BM25** finds exact keyword matches. **Hybrid Search** combines BM25 + semantic embeddings. **Reranking** uses a sharper model to re-sort those candidates and keep only the best top K.",
  p:["Measure retrieval itself with **Recall@K** before blaming the LLM."],
  f:String.raw`  BM25 + Dense ──► Hybrid ──► Rerank ──► Top K`
},
{ s:1, q:"Why do agents need Checkpointing and Circuit Breakers?",
  lead:"**Checkpointing** saves state per step so long runs resume cleanly after failures. **Circuit Breakers** stop calling a broken downstream tool so latency and errors don't cascade.",
  p:["Together they turn fragile demos into resilient production agents."],
  f:String.raw`  Step OK ──► Save Checkpoint   |   Tool failing ──► Open Circuit Breaker`
},
{ s:2, q:"Name 3 inference speedups (KV Cache, Speculative Decoding, Continuous Batching).",
  lead:"**KV Cache** reuses past attention states. **Speculative Decoding** drafts fast with a tiny model and verifies in parallel. **Continuous Batching** keeps GPUs packed by inserting new requests the moment slots free up.",
  p:["All three boost throughput and lower latency without hurting output quality."],
  f:String.raw`  KV Cache (reuse) + Speculative (draft+verify) + Batching (full GPU)`
},
{ s:3, q:"How do LLM-as-a-Judge and Distributed Tracing work together?",
  lead:"**Distributed Tracing** shows *where time and errors happened* across spans; **LLM-as-a-Judge** scores *whether the final answer was actually good*.",
  p:["Always calibrate your judge against human labels first."],
  f:String.raw`  Trace (latency & errors) + Judge (quality score)`
}
];
