const S7 = [
  "1 · Foundations & Failure Modes",
  "2 · Chunking & Parsing",
  "3 · Embeddings",
  "4 · Indexes & Vector DBs",
  "5 · Hybrid Retrieval",
  "6 · Reranking",
  "7 · Query Transformation",
  "8 · Advanced Architectures",
  "9 · Evaluation",
  "10 · Production & Security"
];

const D7 = [
/* ───────────── 1. FOUNDATIONS ───────────── */
{ s:0, q:"Walk through a basic RAG pipeline. Where does it fail in practice?",
  lead:"Offline: **parse → chunk → embed → index**. Online: **embed the query → retrieve top-k → (rerank) → put the chunks in the prompt → generate with citations**. It can fail at **every hop**: Barnett et al. (2024) list **seven failure points**, from missing content to incomplete answers. Advanced RAG is about fixing them, one hop at a time.",
  p:[
    "**FP1 Missing content**: the answer isn't in the corpus → the model should say \"I don't know\".",
    "**FP2 Missed top-ranked**: the right chunk exists but ranks below top-k.",
    "**FP3 Not in context**: retrieved, but dropped by truncation or consolidation.",
    "**FP4 Not extracted**: in the context, but the model misses it (noise, contradictions, lost in the middle).",
    "**FP5–7**: wrong format, wrong level of specificity, incomplete answer."
  ],
  f:String.raw`  OFFLINE
  docs → parse → chunk → embed → index
                                   │
  ONLINE                           ▼
  query → embed → retrieve top-k → rerank
                                   │
                                   ▼
          prompt (instructions + chunks + query)
                                   │
                                   ▼
                      LLM → answer + citations

  failure points
  FP1 missing content    FP2 ranked too low
  FP3 cut from context   FP4 not extracted
  FP5 format · FP6 specificity · FP7 incomplete`
},
{ s:0, q:"Naive vs advanced vs modular RAG: what's the difference?",
  lead:"**Naive RAG** = retrieve-then-read in one shot. **Advanced RAG** adds optimizations **before** retrieval (query rewriting, better chunking, metadata), **during** it (hybrid search, filters) and **after** it (reranking, compression). **Modular RAG** (the Gao et al. survey, 2023) treats these as **swappable modules with routing and loops**: search, memory, routing, fusion, iterative or adaptive retrieval.",
  p:[
    "**Pre-retrieval**: chunking strategy, metadata enrichment, **query rewrite / HyDE / multi-query**.",
    "**Retrieval**: **hybrid (BM25 + dense)**, metadata filters, fine-tuned embeddings.",
    "**Post-retrieval**: **cross-encoder reranking**, deduplication, context compression, reordering.",
    "**Modular**: **routers** (which index or tool), **iterative retrieval**, **self-reflection** (Self-RAG, CRAG), agents.",
    "Rule: add a module **only when evals show the failure it fixes**."
  ],
  f:String.raw`  NAIVE      query → retrieve → generate

  ADVANCED   [PRE]      rewrite · HyDE · multi-query
                │
             [RETRIEVE] hybrid · filters
                │
             [POST]     rerank · compress · reorder
                │
             generate

  MODULAR    router ─► index A / index B / web
             loops: retrieve ⇄ judge ⇄ re-query`
},

/* ───────────── 2. CHUNKING & PARSING ───────────── */
{ s:1, q:"How do you choose chunk size and overlap?",
  lead:"It's a **precision vs context** trade-off. **Small chunks** (~128–256 tokens) embed one idea, so retrieval is **precise**, but each carries **little context**. **Large chunks** (~512–1,024) carry more context, but the embedding gets **diluted** by mixed topics. Start around **300–500 tokens with 10–20% overlap**, split on **structure** (headings, paragraphs), then **tune on a retrieval eval** (recall@k).",
  p:[
    "Prefer **structure-aware splitting**: headings, sections, list items, Markdown/HTML elements. Never cut mid-sentence.",
    "**Overlap** protects facts that straddle a boundary, at the cost of index size and duplicate hits.",
    "Respect the **embedding model's max tokens**: 512 for many BERT-based models, 8,192 for text-embedding-3, bge-m3 and jina-embeddings-v3.",
    "**Semantic chunking** splits where the similarity between sentence embeddings drops. Useful for unstructured prose.",
    "Decouple them: **retrieve small, return big** (parent-document) to get both precision and context."
  ],
  c:String.raw`from langchain_text_splitters import RecursiveCharacterTextSplitter
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")
splitter = RecursiveCharacterTextSplitter(
    separators=["\n## ", "\n### ", "\n\n", "\n", ". ", " "],   # structure first
    chunk_size=400, chunk_overlap=60,                         # in tokens
    length_function=lambda t: len(enc.encode(t)))

chunks = splitter.split_text(doc_markdown)

# Tune it: sweep sizes, measure recall@5 on a golden set
for size in (200, 400, 800):
    print(size, recall_at_k(build_index(doc_set, size), golden, k=5))`,
  f:String.raw`  chunk size     precision   context   embedding
  ───────────────────────────────────────────────
  small (~200)   high        low       focused
  medium (~400)  balanced    balanced  ← start here
  large (~1000)  lower       high      diluted

  split on structure (## · ¶ · sentence)
  overlap 10–20% · tune with recall@k`
},
{ s:1, q:"What are parent-document (small-to-big) and sentence-window retrieval?",
  lead:"Both **decouple what you search from what you send**. **Parent-document**: embed **small child chunks** for precise matching, but return the **larger parent** section to the LLM. **Sentence-window**: embed **single sentences**, then expand each hit to the **±k surrounding sentences**. You get precise retrieval **and** enough context to answer.",
  p:[
    "Store a **child → parent ID** mapping, and deduplicate when several children share one parent.",
    "The parent size is bounded by the **context budget**: top-5 parents × 1,500 tokens = 7,500 tokens.",
    "Sentence-window suits **dense factual text** (contracts, manuals). Parent-document suits **sectioned docs**.",
    "Related: **auto-merging** (LlamaIndex) merges children into their parent when most of them are retrieved."
  ],
  c:String.raw`# index the children, keeping a pointer to the parent
for parent in split(doc, size=1500):
    pid = store_parent(parent)
    for child in split(parent, size=200):
        vector_db.add(embed(child), payload={"parent_id": pid, "text": child})

def retrieve(query, k=20, max_parents=5):
    hits = vector_db.search(embed(query), top_k=k)
    parent_ids = list(dict.fromkeys(h.payload["parent_id"] for h in hits))  # dedupe, keep rank
    return [load_parent(pid) for pid in parent_ids[:max_parents]]`,
  f:String.raw`  PARENT-DOCUMENT
  parent section (1,500 tok)
   ├ child 200 ─┐
   ├ child 200 ─┼─ embedded & searched
   └ child 200 ─┘
        hit on a child → send the PARENT

  SENTENCE-WINDOW
  s1  s2  [s3]  s4  s5
           ▲ hit
  send s1 … s5   (window ±2)`
},
{ s:1, q:"Late chunking vs contextual retrieval: how do they fix chunks that lose their context?",
  lead:"Both fix chunks that lose meaning once cut out (\"**the company** grew 3%\": which company?). **Contextual retrieval** (Anthropic, 2024): an LLM writes a **1–2 sentence context** for each chunk from the whole document, prepended **before embedding and BM25 indexing**. **Late chunking** (Jina, 2024): run a **long-context embedding model over the whole document first**, then **pool the token embeddings per chunk**, so each chunk vector has already \"seen\" the document.",
  p:[
    "Anthropic reported top-20 retrieval failures down **35%** (contextual embeddings), **49%** (+ contextual BM25), and **67%** (+ reranking).",
    "Cost is kept low with **prompt caching**: the full document is cached, and each chunk call reuses it.",
    "Late chunking needs **no LLM calls**, but needs a **long-context, mean-pooling** embedding model (for example jina-embeddings-v3, 8,192 tokens).",
    "Contextual retrieval also helps **BM25**, because the added context contains the missing keywords.",
    "Trade-off: contextual retrieval = **ingestion cost**. Late chunking = **a model constraint**, and the doc must fit the window."
  ],
  c:String.raw`CONTEXT_PROMPT = """<document>{doc}</document>
Here is a chunk from the document:
<chunk>{chunk}</chunk>
Give a short context (1-2 sentences) to situate this chunk within the
whole document, to improve search retrieval. Answer with the context only."""

def contextualize(doc, chunks):
    out = []
    for c in chunks:
        ctx = llm.invoke(CONTEXT_PROMPT.format(doc=doc, chunk=c))  # doc prefix cached
        out.append(f"{ctx.content}\n\n{c}")
    return out

texts = contextualize(doc, chunks)
vector_db.add([embed(t) for t in texts], texts)
bm25.add(texts)                       # contextual BM25 too`,
  f:String.raw`  CONTEXTUAL RETRIEVAL
  whole doc ─► LLM ─► "This chunk is from ACME's
  + chunk              Q2 2024 10-Q; revenue ..."
                       + original chunk
                            │
                   embed + BM25 index

  LATE CHUNKING
  whole doc ─► long-context embedder
               (one vector per token)
                  │
           pool tokens per chunk span
                  │
  chunk vectors that "saw" the whole doc`
},
{ s:1, q:"How do you handle PDFs, tables and images in a RAG pipeline?",
  lead:"Parsing quality caps everything downstream. Use **layout-aware parsers** (**Docling**, **Unstructured**, **LlamaParse**, Azure Document Intelligence, AWS Textract) that keep **headings, reading order and tables**. Convert tables to **Markdown or HTML** (or row-level text with the headers repeated). For visually rich pages, use **vision-language retrieval** like **ColPali**, which embeds **page images** directly.",
  p:[
    "**Tables**: never flatten them into whitespace soup. Keep the header with every row chunk, or index a summary of the table plus the raw table.",
    "**Images and charts**: caption them with a vision model (GPT-4o, Claude, Gemini) and index the caption.",
    "**ColPali** (2024): PaliGemma-based **late-interaction** retrieval over page screenshots, with no OCR pipeline.",
    "Keep **page numbers and bounding boxes** in metadata for citations.",
    "**Evaluate the parse itself**: sample pages, and check reading order and table fidelity."
  ],
  f:String.raw`  PDF page
     │
  layout-aware parse (Docling / Unstructured /
                      LlamaParse / Textract)
     ├─ text blocks → chunk by heading
     ├─ tables      → Markdown + header per row
     │                or summary + raw table
     └─ figures     → vision-model caption → index
     │
  metadata: page · bbox · section → citations

  visually dense docs → ColPali (page-image
                         embeddings, no OCR)`
},

/* ───────────── 3. EMBEDDINGS ───────────── */
{ s:2, q:"How do you choose an embedding model?",
  lead:"Shortlist on **MTEB retrieval scores** (nDCG@10), then decide on **your own retrieval eval**. Weigh **quality, max input tokens, dimensions (storage), languages, latency, cost and licence/hosting**. Common choices: **OpenAI text-embedding-3-small / -large**, **Cohere embed-v3 / v4**, **Voyage voyage-3.5 / voyage-3-large**, **Google gemini-embedding-001**, and open-weight **BAAI bge-m3**, **Qwen3-Embedding**, **nomic-embed-text** and **jina-embeddings-v3**.",
  p:[
    "**MTEB** averages many tasks. Look at the **retrieval subset**, in **your language and domain**.",
    "**Dimensions**: text-embedding-3-small = 1,536, -large = 3,072 (both truncatable via `dimensions`). bge-m3 = 1,024.",
    "**Context**: 8K-token models (text-embedding-3, bge-m3, jina-v3) allow larger chunks and late chunking.",
    "**Multilingual**: bge-m3, Cohere multilingual, Qwen3-Embedding, gemini-embedding.",
    "**Open-weight** = data stays in-house and the model is fine-tunable. **API** = zero ops.",
    "Switching later means **re-embedding the whole corpus**, so choose carefully."
  ],
  f:String.raw`  MTEB retrieval (nDCG@10) → shortlist 3–4
             │
             ▼
  YOUR golden set: recall@10 · nDCG@10
             │
  weigh: dims ($ storage) · max tokens ·
         languages · latency · licence
             │
             ▼
  API:  text-embedding-3 · Cohere embed ·
        Voyage · gemini-embedding
  open: bge-m3 · Qwen3-Embedding ·
        nomic-embed · jina-embeddings-v3`
},
{ s:2, q:"Bi-encoder vs cross-encoder vs late interaction (ColBERT): how do they differ?",
  lead:"A **bi-encoder** embeds the query and the document **separately**, one vector each, so document vectors can be **pre-computed** and searched with ANN: fast, but coarse. A **cross-encoder** reads **query + document together** and outputs a relevance score: most accurate, but **nothing can be pre-computed**, so it's used only to **rerank** a shortlist. **Late interaction (ColBERT)** keeps **one vector per token** and scores with **MaxSim**: close to cross-encoder quality at retrieval speed, but with a much bigger index.",
  p:[
    "Bi-encoders: text-embedding-3, bge-m3, e5. **First-stage retrieval.**",
    "Cross-encoders: Cohere rerank-v3.5, bge-reranker-v2-m3, ms-marco-MiniLM-L-6-v2. **Second stage, top 20–100.**",
    "**MaxSim**: for each query token, take the best similarity over the doc tokens, then sum.",
    "ColBERTv2 / PLAID compress the token vectors. jina-colbert-v2 and bge-m3 (multi-vector mode) offer it.",
    "A typical stack: **bi-encoder (+ BM25) → top 50–100 → cross-encoder → top 5**."
  ],
  f:String.raw`  BI-ENCODER        query → [vec]   doc → [vec]
                    cosine(q, d)    fast, pre-computed

  CROSS-ENCODER     [query + doc] → transformer → score
                    most accurate, slow (rerank only)

  LATE INTERACTION  query tokens [q1 q2 q3]
  (ColBERT)         doc tokens   [d1 … dn]
                    score = Σ max_j sim(qi, dj)
                    accurate + fast, big index`
},
{ s:2, q:"What are Matryoshka embeddings and vector quantization? What do they save, and what do they cost?",
  lead:"**Matryoshka Representation Learning (MRL)** trains embeddings so that the **first N dimensions are a usable embedding on their own**, so you can **truncate** (3,072 → 256) with modest quality loss. **Quantization** shrinks each number: **int8 scalar** (4× smaller) or **binary** (1 bit per dimension, **32× smaller**). Combine it with **oversampling + rescoring** against full-precision vectors to recover most of the accuracy.",
  p:[
    "MRL models: **text-embedding-3** (the `dimensions` parameter), **nomic-embed-text-v1.5**, gemini-embedding-001, Cohere embed-v4, Qwen3-Embedding.",
    "After truncating, **re-normalise** before using cosine or dot product.",
    "**Binary quantization** works best on **high-dimensional** models, with Hamming distance as the first pass.",
    "**Rescore**: fetch for example 4× k candidates with binary vectors, then re-rank them with float32 or int8 vectors.",
    "Supported in **Qdrant, Milvus, Weaviate, pgvector (halfvec, bit), OpenSearch**.",
    "Always **measure recall@k before and after**."
  ],
  c:String.raw`# Matryoshka truncation via the API
emb = client.embeddings.create(model="text-embedding-3-large",
                               input=texts, dimensions=256)

# Manual truncation + re-normalisation
import numpy as np
v = np.array(full_vec)[:256]
v = v / np.linalg.norm(v)

# Binary quantization + rescoring (Qdrant)
from qdrant_client import models
qdrant.create_collection("docs",
    vectors_config=models.VectorParams(size=3072, distance=models.Distance.COSINE),
    quantization_config=models.BinaryQuantization(
        binary=models.BinaryQuantizationConfig(always_ram=True)))

hits = qdrant.query_points("docs", query=qvec, limit=10,
    search_params=models.SearchParams(
        quantization=models.QuantizationSearchParams(rescore=True, oversampling=4.0)))`,
  f:String.raw`  float32 3,072-d  ████████████████  12 KB / vector
  MRL → 256-d      ██                 1 KB (12× less)
  int8 scalar      ████               4× smaller
  binary (1 bit)   ▌                  32× smaller

  binary search: top 40 (oversample 4×)
          │
  rescore with full vectors → top 10
  ≈ most of the recall, far less RAM`
},
{ s:2, q:"When and how do you fine-tune an embedding model?",
  lead:"When retrieval evals show the general model **doesn't understand your domain's vocabulary or what counts as relevant** (legal citations, internal product codes, medical terms), and better chunking, hybrid search and reranking haven't closed the gap. Train an open model (for example **bge-base/large**, **e5** or **Qwen3-Embedding**) with **contrastive loss** on **(query, positive, hard negative)** triplets.",
  p:[
    "**Data**: real queries + the clicked or cited chunks. Short on data? **Generate synthetic queries per chunk** with an LLM.",
    "**Hard negatives**: chunks that look similar but are wrong (mined with BM25 or the base model). They matter most.",
    "Loss: **MultipleNegativesRankingLoss** (in-batch negatives, so bigger batches help). Add **MatryoshkaLoss** for truncatable vectors.",
    "Evaluate on a **held-out query set** (recall@10, nDCG@10), and watch for **overfitting** to synthetic phrasing.",
    "Fine-tuning means **re-embedding the corpus** and **owning the model**.",
    "A **fine-tuned reranker** often gives more lift for less effort."
  ],
  c:String.raw`from sentence_transformers import (SentenceTransformer, SentenceTransformerTrainer,
                                   losses)
from datasets import Dataset

model = SentenceTransformer("BAAI/bge-base-en-v1.5")
train = Dataset.from_dict({                  # anchor, positive, hard negative
    "anchor":   queries,
    "positive": positive_chunks,
    "negative": hard_negative_chunks})

loss = losses.MultipleNegativesRankingLoss(model)
# loss = losses.MatryoshkaLoss(model, loss, matryoshka_dims=[768, 256, 64])

trainer = SentenceTransformerTrainer(model=model, train_dataset=train, loss=loss)
trainer.train()
model.save_pretrained("bge-base-ourdomain")`,
  f:String.raw`  chunks ──LLM──► synthetic queries
                      │
  mine hard negatives (BM25 / base model)
                      │
  (query, positive, hard negative) triplets
                      │
  MultipleNegativesRankingLoss (+ Matryoshka)
                      │
  held-out eval: recall@10 ↑ ?
   ├ yes ─► re-embed corpus, deploy
   └ no ──► try a fine-tuned reranker`
},
{ s:2, q:"Why do some embedding models need query/document prefixes or input types?",
  lead:"Retrieval is **asymmetric**: a short question should land near the long passage that **answers** it, not near other questions. Many models were trained with **task markers**, and you must use them exactly, or quality drops silently. **e5** uses `query: ` / `passage: `, **nomic-embed** uses `search_query: ` / `search_document: `, **bge-*-en-v1.5** prepends an instruction to queries, **Cohere** and **Voyage** take an `input_type`, and **Gemini** takes a `task_type`.",
  p:[
    "**e5 family**: `query: ...` and `passage: ...`. e5-mistral uses `Instruct: <task>\\nQuery: ...`.",
    "**bge-en-v1.5**: queries get `Represent this sentence for searching relevant passages: `. Docs get no prefix.",
    "**Cohere embed**: `input_type=\"search_query\"` vs `\"search_document\"` (required in v3).",
    "**Voyage**: `input_type=\"query\"` / `\"document\"`. **Gemini**: `RETRIEVAL_QUERY` / `RETRIEVAL_DOCUMENT`.",
    "**OpenAI text-embedding-3**: no prefixes needed.",
    "A classic bug: indexing documents with the **query** prefix, or forgetting the prefixes entirely."
  ],
  c:String.raw`# e5 / nomic style: the prefix is part of the text
q_vec = model.encode("query: how do I reset my password")
d_vec = model.encode("passage: To reset your password, open Settings ...")

# Cohere: input_type tells the model which side it is embedding
docs = co.embed(texts=chunks, model="embed-english-v3.0",
                input_type="search_document", embedding_types=["float"])
qry  = co.embed(texts=[question], model="embed-english-v3.0",
                input_type="search_query", embedding_types=["float"])`,
  f:String.raw`  query (short question)       document (long answer)
          │                            │
  "query: ..." /               "passage: ..." /
  search_query                 search_document
          │                            │
          └─────────► same space ◄─────┘
          the question lands near its ANSWER,
          not near similar questions

  ✗ wrong / missing prefix → silent recall drop`
},

/* ───────────── 4. INDEXES & VECTOR DBs ───────────── */
{ s:3, q:"How does HNSW work, and how do you tune M, efConstruction and efSearch?",
  lead:"**HNSW** (Hierarchical Navigable Small World) builds a **multi-layer proximity graph**: sparse upper layers for long jumps, dense lower layers for fine search. A query starts at the top, **greedily walks** toward closer neighbours, and drops a layer each time. **M** = links per node (memory + recall), **efConstruction** = the build-time beam (index quality vs build time), **efSearch** = the query-time beam (**recall vs latency**, tunable per query).",
  p:[
    "Typical values: **M 16–64**, **efConstruction 100–400**, **efSearch ≥ k** (for example 64–200).",
    "**efSearch** is the main runtime knob: raise it until recall@k plateaus, and watch p95.",
    "Memory ≈ the vectors + the graph links (about **M × 2 links × 4 bytes per node**, on layer 0). High M → more RAM.",
    "**pgvector defaults**: m = 16, ef_construction = 64, hnsw.ef_search = 40.",
    "HNSW is **approximate**: measure recall against a **flat (exact) search** baseline.",
    "Deletes leave **tombstones**, so plan periodic rebuilds or compaction."
  ],
  c:String.raw`-- pgvector
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 128);

SET hnsw.ef_search = 100;             -- per session / transaction
SELECT id, text FROM chunks
ORDER BY embedding <=> :query_vec     -- cosine distance
LIMIT 10;

# Qdrant
qdrant.create_collection("docs",
    vectors_config=models.VectorParams(size=1024, distance=models.Distance.COSINE),
    hnsw_config=models.HnswConfigDiff(m=32, ef_construct=200))
qdrant.query_points("docs", query=qvec, limit=10,
    search_params=models.SearchParams(hnsw_ef=128))`,
  f:String.raw`  layer 2   ●─────────────●            long jumps
            │             │
  layer 1   ●───●─────●───●            medium
            │   │     │   │
  layer 0   ●─●─●─●─●─●─●─●─●          all nodes, fine

  query: enter at top → greedy walk → drop a layer
  M          links per node   ↑ recall, ↑ RAM
  efConstr.  build beam       ↑ quality, ↑ build time
  efSearch   query beam       ↑ recall, ↑ latency`
},
{ s:3, q:"HNSW vs IVF vs PQ vs flat: how do you pick an index and a vector database?",
  lead:"**Flat** = exact brute force: perfect recall, fine up to ~100K vectors. **HNSW** = the default for low latency and high recall, but **RAM-hungry**. **IVF** clusters the vectors and searches only the nearest **nprobe** clusters: cheaper memory, but needs training. **PQ** (product quantization) compresses vectors for **billion-scale** search (IVF-PQ), with some recall loss. Databases: **pgvector** if you're already on Postgres, **Qdrant / Weaviate / Milvus** for dedicated scale and filtering, **Pinecone** fully managed, **OpenSearch / Elasticsearch** for hybrid search with an existing search stack.",
  p:[
    "**Under ~1M vectors**: pgvector (HNSW) is usually enough, and keeps transactions + vectors together.",
    "**10M–1B**: Milvus / Qdrant / Weaviate, or **IVF-PQ / DiskANN**-style indexes to cut RAM.",
    "**Heavy metadata filtering**: check **filtered-HNSW** support (Qdrant payload indexes, pgvector 0.8 iterative scans).",
    "**Native hybrid search**: Weaviate, Qdrant (sparse vectors), Elasticsearch/OpenSearch, Milvus.",
    "Decide on: **recall@k vs p95 at your scale, RAM cost, filtering, hybrid support, ops burden**."
  ],
  f:String.raw`  index   recall   speed    memory   scale
  ───────────────────────────────────────────
  Flat    exact    slow     high     ≤ ~100K
  HNSW    high     fastest  highest  ≤ ~100M
  IVF     good     fast     medium   large
  IVF-PQ  lower    fast     lowest   billions

  DB pick
  already on Postgres   → pgvector
  big + filters/hybrid  → Qdrant · Weaviate · Milvus
  zero ops              → Pinecone
  existing search stack → OpenSearch / Elasticsearch`
},
{ s:3, q:"How do metadata filters and access control work with vector search?",
  lead:"Three strategies. **Post-filter**: run ANN top-k, then drop the non-matching results, which risks returning **too few results**. **Pre-filter**: restrict the candidate set first, then search: correct, but brute force if the filter is tiny. **Filtered ANN**: apply the filter **during** graph traversal (Qdrant payload indexes, pgvector 0.8 **iterative index scans**, Weaviate). For **access control**, always filter **inside retrieval**, never in the prompt.",
  p:[
    "**Restrictive filter + post-filtering = empty results**: HNSW returns ef candidates, and all of them may fail the filter.",
    "Index the filter fields (**payload / metadata indexes**) for speed.",
    "**ACL**: store the allowed groups/users per chunk, and filter by the **caller's identity** at query time.",
    "**Multi-tenancy**: one collection per tenant (strong isolation) vs a **tenant_id filter** (cheaper). Qdrant and Weaviate have native multi-tenancy.",
    "Never let the LLM see unauthorised chunks and \"just not mention them\"."
  ],
  c:String.raw`-- pgvector 0.8+: keep scanning the HNSW index until enough rows pass the filter
SET hnsw.iterative_scan = relaxed_order;
SELECT id, text FROM chunks
WHERE tenant_id = :tenant AND :user_group = ANY(allowed_groups)
ORDER BY embedding <=> :query_vec
LIMIT 10;

# Qdrant: index the payload fields, then filter during the search
qdrant.create_payload_index("docs", "tenant_id", models.PayloadSchemaType.KEYWORD)
hits = qdrant.query_points("docs", query=qvec, limit=10,
    query_filter=models.Filter(must=[
        models.FieldCondition(key="tenant_id", match=models.MatchValue(value=tenant)),
        models.FieldCondition(key="allowed_groups", match=models.MatchAny(any=user_groups))]))`,
  f:String.raw`  POST-FILTER   ANN top-10 → filter → maybe 0 left ✗
  PRE-FILTER    filter → search the subset
  FILTERED ANN  filter applied DURING traversal ✓

  ACCESS CONTROL
  user → groups ─► filter in retrieval ─► only
                                          allowed chunks
  ✗ never: retrieve all → "LLM, ignore secret ones"`
},
{ s:3, q:"Cosine vs dot product vs Euclidean distance: which should you use?",
  lead:"Use **the metric the embedding model was trained with**. For **normalised** (unit-length) vectors, **cosine = dot product**, and Euclidean gives the same ranking too, so most text models (OpenAI, Cohere, bge, e5) work with cosine or dot. **Dot product without normalisation** also rewards vector **magnitude**, which some models use deliberately.",
  p:[
    "**Cosine**: angle only, ignores length.",
    "**Dot**: angle × lengths. The fastest, and equal to cosine on unit vectors.",
    "**L2**: for unit vectors, ‖a−b‖² = 2 − 2·cos, so the ranking matches cosine.",
    "OpenAI embeddings come **already normalised** → dot and cosine rank identically.",
    "After **Matryoshka truncation**, vectors are no longer unit length, so **re-normalise**.",
    "The index's distance must **match** the query operator (pgvector: `vector_cosine_ops` ↔ `<=>`)."
  ],
  f:String.raw`  normalised vectors (|v| = 1)
  cosine(a, b) = a · b
  ‖a − b‖²     = 2 − 2·cos(a, b)
  → all three give the SAME ranking

  not normalised
  dot = |a| |b| cos θ   (magnitude matters)

  pgvector operators
  <=> cosine · <#> neg. inner product · <-> L2`
},

/* ───────────── 5. HYBRID RETRIEVAL ───────────── */
{ s:4, q:"How does hybrid search work? Explain Reciprocal Rank Fusion.",
  lead:"Run **sparse** retrieval (BM25, or learned sparse like **SPLADE / ELSER / bge-m3 sparse**) and **dense** retrieval in parallel, then **fuse** the rankings. **RRF** ignores the raw scores (which aren't comparable) and uses ranks: **score(d) = Σ 1 / (k + rankᵢ(d))**, with **k ≈ 60**. The alternative is **weighted score fusion** after normalising the scores (α·dense + (1−α)·sparse).",
  p:[
    "BM25 wins on **exact tokens**: SKUs, error codes, names, rare terms. Dense wins on **paraphrase and meaning**.",
    "RRF is **robust and needs no tuning**, which makes it a great default. k dampens the dominance of the very top ranks.",
    "Weighted fusion needs **score normalisation** (min-max or z-score) and a tuned α.",
    "**SPLADE**: a learned sparse model with **term expansion** (it adds related terms, with weights).",
    "Built into **Weaviate, Qdrant, Elasticsearch/OpenSearch, Milvus, Pinecone**."
  ],
  c:String.raw`def rrf(rankings: list[list[str]], k: int = 60, top_n: int = 20):
    scores = {}
    for ranking in rankings:                       # e.g. [bm25_ids, dense_ids]
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)[:top_n]

bm25_ids  = bm25.search(query, top_k=50)
dense_ids = vector_db.search(embed(query), top_k=50)
fused     = rrf([bm25_ids, dense_ids])           # → rerank next`,
  f:String.raw`           query
      ┌──────┴───────┐
      ▼              ▼
  BM25 / SPLADE    dense (bi-encoder)
  exact terms      meaning
      │              │
  A1  B2  C3       C1  A2  D3   (ranks)
      └──────┬───────┘
             ▼
  RRF = Σ 1 / (60 + rank)
  A: 1/61 + 1/62 = .0325
  C: 1/63 + 1/61 = .0323
             ▼
  fused list → reranker`
},
{ s:4, q:"How many chunks should you retrieve, and in what order should they go into the prompt?",
  lead:"Retrieve **wide** for recall (for example **50–100 candidates**), **rerank**, then send **few** to the LLM (**3–8 chunks**) within a token budget. More context isn't free: irrelevant chunks **distract** the model, cost tokens, and suffer from **lost in the middle** (Liu et al., 2023), because models use information at the **start and end** of the context best. So put the **most relevant chunks first (and last)**.",
  p:[
    "Tune k with evals: **recall@k** for the candidate stage, **answer quality** for the final context size.",
    "Use a **relevance threshold** (the reranker score) instead of a fixed k, and allow **zero** chunks → \"I don't know\".",
    "**Deduplicate** near-identical chunks (with MMR or hashing).",
    "**MMR** (Maximal Marginal Relevance) balances relevance against **diversity**.",
    "Ordering: most relevant first, or \"**sandwich**\" the top chunks at the start and the end."
  ],
  f:String.raw`  retrieve 50–100     (recall)
         │
  rerank → keep score > threshold
         │
  dedupe / MMR (diversity)
         │
  3–8 chunks into the prompt   (precision)

  context order (lost in the middle)
  [ best ][ 3rd ][ 5th ][ 4th ][ 2nd ]
    ▲ strong       weak          strong ▲`
},

/* ───────────── 6. RERANKING ───────────── */
{ s:5, q:"Why add a reranker, and which rerankers would you use?",
  lead:"First-stage retrieval (BM25 / bi-encoder) is fast but coarse. A **cross-encoder reranker** reads **query + chunk together** and scores true relevance, and it's usually the **biggest single precision gain** in RAG. Rerank the **top 20–100**, keep the **top 3–8**. Options: **Cohere rerank-v3.5**, **Voyage rerank-2**, **Jina reranker-v2**, open-weight **BAAI bge-reranker-v2-m3**, **mixedbread mxbai-rerank**, **Qwen3-Reranker**, the small **cross-encoder/ms-marco-MiniLM-L-6-v2**, or an **LLM listwise reranker** (RankGPT-style).",
  p:[
    "Cost: **one forward pass per (query, chunk) pair** → latency grows with the candidate count. Budget **~50–300 ms**.",
    "**Multilingual**: bge-reranker-v2-m3, Cohere rerank-v3.5, jina-reranker-v2-base-multilingual.",
    "**LLM rerankers** (listwise / pointwise) are the most flexible but the slowest and priciest, so use them on small candidate sets.",
    "Reranker scores give you a **relevance threshold** → refuse to answer when nothing is relevant.",
    "Measure the lift: **nDCG@5 / precision@5 before vs after**."
  ],
  c:String.raw`from sentence_transformers import CrossEncoder

reranker = CrossEncoder("BAAI/bge-reranker-v2-m3", max_length=512)

def rerank(query, candidates, top_n=5, min_score=0.2):
    scores = reranker.predict([(query, c.text) for c in candidates])
    ranked = sorted(zip(candidates, scores), key=lambda x: x[1], reverse=True)
    return [c for c, s in ranked[:top_n] if s >= min_score]

# Hosted alternative
res = co.rerank(model="rerank-v3.5", query=query,
                documents=[c.text for c in candidates], top_n=5)`,
  f:String.raw`  hybrid retrieval → 50 candidates  (fast, coarse)
            │
  cross-encoder: score(query, chunk) × 50
            │   ~50–300 ms
            ▼
  sorted by true relevance
            │
  keep top 5 with score ≥ threshold
            │
  none pass? → "I couldn't find this"`
},

/* ───────────── 7. QUERY TRANSFORMATION ───────────── */
{ s:6, q:"How do you handle follow-up questions in conversational RAG?",
  lead:"Follow-ups are often **not standalone** (\"what about the second one?\"), so embedding them directly retrieves garbage. Add a **query-condensing step**: an LLM rewrites the latest message + the chat history into a **standalone search query**, which is used for retrieval. The **original** conversation is still used for generation.",
  p:[
    "Use a **small, fast model** for the rewrite (it's on the latency path).",
    "Skip the rewrite when the message is already standalone.",
    "Also resolve **coreferences, relative dates (\"last quarter\") and entities**.",
    "Log the rewritten query: it's the first thing to check when retrieval fails.",
    "Optionally produce **several rewrites** (multi-query) for recall."
  ],
  c:String.raw`CONDENSE = """Given the conversation and a follow-up message, rewrite the
follow-up as a standalone search query. Resolve pronouns, references and
relative dates. Output only the query.

Conversation:
{history}

Follow-up: {message}
Standalone query:"""

def retrieval_query(history, message):
    if not history:
        return message
    return small_llm.invoke(CONDENSE.format(
        history=format_last_turns(history, n=6), message=message)).content`,
  f:String.raw`  history:   "Compare Plan A and Plan B"
  follow-up: "what about the second one's limits?"
            │
  condense (small LLM)
            │
  "What are the usage limits of Plan B?"
            │
  retrieve with the standalone query
            │
  generate with the FULL conversation`
},
{ s:6, q:"What is HyDE, and when does it help or hurt?",
  lead:"**HyDE** (Hypothetical Document Embeddings, Gao et al., 2022): ask an LLM to **write a hypothetical answer passage**, embed **that**, and search with it. A fake answer looks more like real answer passages than a short question does, which **bridges the query–document gap**. It helps with **short or vague queries** and zero-shot domains. It hurts when the LLM **hallucinates in the wrong direction**, and it adds **one LLM call of latency**.",
  p:[
    "The hypothetical answer doesn't need to be correct, only **shaped** like the target documents.",
    "Combine: search with **both** the original query and the HyDE passage, then fuse with RRF.",
    "Weak for **exact-match lookups** (IDs, codes). Use BM25 for those.",
    "Measure on evals: HyDE often helps recall on vague queries, but it can lower precision."
  ],
  c:String.raw`HYDE = "Write a short passage from our documentation that answers:\n{q}"

def hyde_search(query, k=20):
    fake = llm.invoke(HYDE.format(q=query)).content        # hypothetical doc
    ids_hyde  = vector_db.search(embed(fake),  top_k=k)
    ids_query = vector_db.search(embed(query), top_k=k)
    return rrf([ids_hyde, ids_query])                      # fuse both`,
  f:String.raw`  query: "why is my export slow?"
           │
  LLM writes a hypothetical doc
  "Exports slow down when large date ranges ..."
           │
  embed the FAKE answer
           │
  search ──► real docs that look like answers
           │
  (fuse with a plain-query search via RRF)`
},
{ s:6, q:"Multi-query, query decomposition and step-back prompting: when do you use each?",
  lead:"All three **transform the query** before retrieval. **Multi-query**: generate **3–5 paraphrases**, retrieve for each, and fuse (RAG-Fusion uses RRF), which boosts **recall** on ambiguous wording. **Decomposition**: split a **multi-part or multi-hop** question into sub-questions and retrieve for each (sequentially, if later ones depend on earlier answers). **Step-back** (Zheng et al., 2023): ask a **more general** question first (\"what's the policy on X?\") to fetch the background principles, then answer the specific one.",
  p:[
    "Multi-query: \"cancel subscription\" ↔ \"end plan\" ↔ \"stop billing\".",
    "Decomposition: \"Compare 2023 vs 2024 revenue growth for A and B\" → 4 lookups.",
    "Multi-hop: \"Who manages the team that owns service X?\" → find the team → find its manager (sequential).",
    "Step-back helps **reasoning-heavy** questions that need principles plus specifics.",
    "Every transform adds **LLM calls + latency**, so route only the queries that need it."
  ],
  c:String.raw`class SubQs(BaseModel):
    questions: list[str]

def decompose_and_retrieve(question):
    subs = llm.with_structured_output(SubQs).invoke(
        f"Split into minimal standalone sub-questions:\n{question}").questions
    return {q: retrieve(q, k=5) for q in subs}          # parallelisable

def multi_query(question, n=4):
    alts = llm.with_structured_output(SubQs).invoke(
        f"Write {n} different search queries for:\n{question}").questions
    return rrf([vector_db.search(embed(q), top_k=20) for q in [question, *alts]])`,
  f:String.raw`  MULTI-QUERY     q → q1 q2 q3 q4 → retrieve each → RRF
                  (recall on vague wording)

  DECOMPOSITION   "A vs B, 2023 vs 2024"
                  → A23 · A24 · B23 · B24 → combine
                  multi-hop: hop-1 answer → hop-2 query

  STEP-BACK       specific q → general principle q
                  → retrieve both → answer`
},
{ s:6, q:"What is self-querying, and how do you route queries to the right index?",
  lead:"**Self-querying**: an LLM turns natural language into a **semantic query + structured metadata filters** (\"refund policy for EU customers updated after 2024\" → query \"refund policy\", filters region = EU, date ≥ 2024). **Routing**: a classifier or LLM decides **which source** to search (policy docs, tickets, code, a SQL database, the web), or **whether to retrieve at all**.",
  p:[
    "Define the filterable fields with **types and allowed values**, and validate the LLM's output with a schema.",
    "If parsing fails, fall back to **no filter**. Never silently return nothing.",
    "Send **structured questions** (\"how many orders last week?\") to **text-to-SQL**, not vector search.",
    "Route in cost order: **rules → embedding similarity → LLM**.",
    "Log the routing decisions, and measure **routing accuracy** on a labelled set."
  ],
  c:String.raw`class SearchPlan(BaseModel):
    source: Literal["policies", "tickets", "sql", "none"]
    query: str
    region: Literal["EU", "US", "APAC"] | None = None
    updated_after: date | None = None

plan = llm.with_structured_output(SearchPlan).invoke(
    f"Plan the search for: {question}")

if plan.source == "sql":
    return text_to_sql(question)
if plan.source == "none":
    return llm.invoke(question)                  # no retrieval needed
filters = {k: v for k, v in {"region": plan.region,
           "updated_after": plan.updated_after}.items() if v}
return search(plan.source, plan.query, filters)`,
  f:String.raw`  "EU refund policy updated after 2024"
               │
  LLM → SearchPlan (schema-validated)
  source=policies · query="refund policy"
  region=EU · updated_after=2024-01-01
               │
     ┌─────────┼──────────┬──────────┐
     ▼         ▼          ▼          ▼
  policies   tickets  text-to-SQL  no retrieval
  (+ filters)`
},

/* ───────────── 8. ADVANCED ARCHITECTURES ───────────── */
{ s:7, q:"How does GraphRAG work, and when is it worth the cost?",
  lead:"**Microsoft GraphRAG** (2024): an LLM **extracts entities and relationships** from every chunk → builds a **knowledge graph** → runs **Leiden community detection** → writes **hierarchical community summaries**. **Global search** map-reduces over the community summaries to answer **corpus-wide \"sensemaking\" questions** (\"what are the main themes?\"), which vector RAG can't do. **Local search** starts from the matched entities and pulls in their neighbourhood + the source text.",
  p:[
    "Best for: **global/thematic questions, multi-hop relationships**, investigations across many documents.",
    "Cost: **indexing is expensive** (LLM calls over the whole corpus), and it must be refreshed when the data changes.",
    "Cheaper variants: **LazyGraphRAG** (defers the LLM work to query time), **LightRAG** (dual-level retrieval), and DRIFT search (combines local + global).",
    "Not worth it when questions are **local lookups** answerable from 1–2 chunks.",
    "Decide with evals: compare against **hybrid + rerank** on your actual mix of questions."
  ],
  f:String.raw`  chunks ──LLM──► entities + relationships
                        │
                  knowledge graph
                        │
            Leiden community detection
                        │
      hierarchical community summaries (LLM)
           ┌────────────┴────────────┐
           ▼                         ▼
  GLOBAL search               LOCAL search
  map-reduce over             entity → neighbours
  community summaries         + source chunks
  "main themes?"              "how is X linked to Y?"`
},
{ s:7, q:"What is RAPTOR, and what problem does it solve?",
  lead:"**RAPTOR** (Sarthi et al., Stanford, 2024): **recursively cluster** chunks (embeddings → UMAP + Gaussian mixture), **summarise each cluster** with an LLM, embed the summaries, and repeat, building a **tree** from the raw chunks (leaves) up to high-level summaries. At query time it searches the **collapsed tree** (all levels at once), so a question can match a **detail chunk or a theme-level summary**.",
  p:[
    "Solves: questions that need **information spread across many chunks** (\"what's the overall argument of this book?\").",
    "Collapsed-tree retrieval usually beats top-down traversal.",
    "Cost: summarisation calls at ingestion, plus a rebuild when docs change.",
    "Lighter than GraphRAG (no entity graph), but focused on **hierarchy, not relationships**.",
    "A simpler version of the idea: index **document-level summaries** alongside the chunks."
  ],
  f:String.raw`  level 2         [ summary of everything ]
                   ▲                     ▲
  level 1   [summary A]           [summary B]
             ▲      ▲              ▲      ▲
  level 0   c1 c2  c3 c4          c5 c6  c7 c8
            (cluster → summarise → repeat)

  queries search ALL levels (collapsed tree)
  detail Q → leaf chunk · theme Q → summary`
},
{ s:7, q:"Self-RAG vs Corrective RAG (CRAG) vs Adaptive-RAG: what does each add?",
  lead:"All three make retrieval **conditional and self-checking**. **Self-RAG** (Asai et al., 2023) trains the LLM to emit **reflection tokens**: whether to retrieve, whether a passage is relevant, whether the output is supported, and how useful it is. **CRAG** (Yan et al., 2024) adds a **retrieval evaluator** that labels the results **Correct / Incorrect / Ambiguous**: refine the correct ones, **fall back to web search** for incorrect ones, and do both if ambiguous. **Adaptive-RAG** (Jeong et al., 2024) uses a **query-complexity classifier** to pick **no retrieval, single-step or multi-step** retrieval.",
  p:[
    "**Self-RAG**: needs a specially trained model, or you emulate it with prompted grading nodes in LangGraph.",
    "**CRAG**: a lightweight evaluator + **decompose-then-recompose** filtering of the retrieved docs into key strips.",
    "**Adaptive-RAG**: saves cost on easy queries and spends more on hard multi-hop ones.",
    "In practice, build a **LangGraph loop**: retrieve → grade docs → (rewrite / web search) → generate → grade groundedness.",
    "Cap the loops, and log every grading decision."
  ],
  f:String.raw`  ADAPTIVE   classify query: simple · medium · complex
             → no retrieval · 1-step · multi-step

  CRAG       retrieve → evaluator
             ├ correct   → refine strips → generate
             ├ incorrect → web search → generate
             └ ambiguous → both

  SELF-RAG   [Retrieve?] → passages → [IsRel?]
             → generate → [IsSup?] [IsUse?]
             (reflection tokens guide each step)`
},
{ s:7, q:"What is agentic RAG, and when do you need it instead of a fixed pipeline?",
  lead:"In **agentic RAG**, retrieval is a **tool** the agent chooses to call. It decides **whether, where and how** to search, **inspects the results**, **re-queries** with better terms, combines sources (vector DB, SQL, web, APIs), and stops once it has enough evidence. Use it for **multi-hop, exploratory or multi-source** questions. Keep a **fixed pipeline** for simple, high-volume Q&A, where it's cheaper, faster and more predictable.",
  p:[
    "Tools: `search_docs(query, filters)`, `search_tickets`, `run_sql`, `web_search`, `read_document(id)`.",
    "The agent loop: plan → search → read → judge sufficiency → refine → answer with citations.",
    "Risks: **cost and latency blow-ups, loops, inconsistent behaviour** → step limits + traces.",
    "Evaluate both **answer correctness and the trajectory** (searches used, redundant calls).",
    "A hybrid often works best: the **fixed pipeline first**, escalating to the agent when confidence is low."
  ],
  f:String.raw`          question
              │
              ▼
        ┌────────────┐
    ┌──►│   AGENT    │  plan: what do I need?
    │   └─────┬──────┘
    │   ┌─────┼──────┬────────┐
    │   ▼     ▼      ▼        ▼
    │ docs  tickets  SQL     web
    │   └─────┬──────┴────────┘
    │         ▼
    │   enough evidence? ── yes ──► answer + citations
    │         │ no
    └── refine the query (max N steps)`
},
{ s:7, q:"With million-token context windows, do you still need RAG?",
  lead:"Usually yes, but it's a **cost / latency / accuracy** decision. Long context (Gemini 2.5 Pro, GPT-4.1, Claude Sonnet 4: around 1M tokens) is great for **one large document, or reasoning over a bounded set**. RAG wins when the corpus is **large, changing or permissioned**, or when you need **low latency, low cost and citations**. And long prompts still suffer from **lost in the middle** and **diluted attention**.",
  p:[
    "Corpus **bigger than the window**, or growing → RAG.",
    "**Per-user access control** → RAG (filter before the model sees anything).",
    "Repeated questions over the **same fixed docs** → long context + **prompt caching** can compete.",
    "**Hybrid**: retrieve whole relevant **documents** (not tiny chunks) into a long context.",
    "Test with evidence at different **depths** (needle-in-a-haystack style) on **your** data."
  ],
  f:String.raw`  corpus fits + fixed + few users?
   ├ yes → long context + prompt caching
   │       (check lost-in-the-middle on evals)
   ▼ no
  large / changing / permissioned /
  needs citations or low latency?
   └ yes → RAG
             │
  hybrid: RAG selects whole docs →
          a long-context model reads them`
},

/* ───────────── 9. EVALUATION ───────────── */
{ s:8, q:"How do you evaluate the retrieval stage? Explain recall@k, MRR and nDCG.",
  lead:"Build a **golden set** of queries with **labelled relevant chunks**, then compute **ranking metrics**. **Recall@k**: the share of relevant chunks found in the top k (did we get the evidence?). **Precision@k**: the share of the top k that's relevant. **MRR**: the average of 1/rank of the **first** relevant hit. **nDCG@k**: rewards relevant results **ranked higher**, supports graded relevance, and is the MTEB standard.",
  p:[
    "Build the set from **real user queries** + human labels. Bootstrap with **LLM-generated questions per chunk**, but check them.",
    "Track the metrics **per query type** (exact lookup vs conceptual vs multi-hop).",
    "Recall@k for the **candidate stage** (k = 50). nDCG@5 / precision@5 **after reranking**.",
    "**Hit rate@k** = at least one relevant result in the top k.",
    "Re-run on every change: chunking, embeddings, fusion, reranker, filters."
  ],
  c:String.raw`import math

def recall_at_k(ranked, relevant, k):
    return len(set(ranked[:k]) & relevant) / len(relevant)

def mrr(ranked, relevant):
    for i, doc in enumerate(ranked, 1):
        if doc in relevant:
            return 1 / i
    return 0.0

def ndcg_at_k(ranked, gains: dict, k):          # gains: doc -> graded relevance
    dcg   = sum(gains.get(d, 0) / math.log2(i + 1) for i, d in enumerate(ranked[:k], 1))
    ideal = sorted(gains.values(), reverse=True)[:k]
    idcg  = sum(g / math.log2(i + 1) for i, g in enumerate(ideal, 1))
    return dcg / idcg if idcg else 0.0`,
  f:String.raw`  ranked:   d7  d2  d9  d4  d1
  relevant: {d2, d4}

  recall@5    = 2/2 = 1.0
  precision@5 = 2/5 = 0.4
  MRR         = 1/2  (first hit at rank 2)
  nDCG@5      rewards d2 at rank 2 more than
              d4 at rank 4 (log discount)`
},
{ s:8, q:"How do you evaluate the generation stage? Explain the RAGAS metrics and the RAG triad.",
  lead:"Score whether the answer is **supported by the context** and **answers the question**. **RAGAS**: **faithfulness** (the share of answer claims supported by the context), **answer/response relevancy** (does it address the question), **context precision** (are the relevant chunks ranked high), and **context recall** (does the context cover the reference answer). The **TruLens RAG triad**: **context relevance, groundedness, answer relevance**. All of these are LLM-judged, so **calibrate them against human labels**.",
  p:[
    "**Faithfulness ↓** → hallucination: tighten the prompt, require citations, consider a stronger model.",
    "**Context recall ↓** (needs a reference answer) → a retrieval problem.",
    "**Answer relevancy ↓** → a prompt or format problem: the model answered something else.",
    "Also track **correctness vs a reference**, **citation accuracy**, and the **\"I don't know\" rate** on unanswerable questions.",
    "Judges have biases (verbosity, position), so spot-check with humans and **keep the judge model fixed** across runs."
  ],
  c:String.raw`from ragas import evaluate, EvaluationDataset
from ragas.metrics import (Faithfulness, ResponseRelevancy,
                           LLMContextPrecisionWithReference, LLMContextRecall)

data = EvaluationDataset.from_list([{
    "user_input": q,
    "retrieved_contexts": ctxs,
    "response": answer,
    "reference": gold} for q, ctxs, answer, gold in rows])

result = evaluate(dataset=data,
                  metrics=[Faithfulness(), ResponseRelevancy(),
                           LLMContextPrecisionWithReference(), LLMContextRecall()],
                  llm=judge_llm, embeddings=judge_embeddings)
print(result)`,
  f:String.raw`             question
            ╱        ╲
  answer relevance    context relevance
          ╱                  ╲
     ANSWER ◄── groundedness ── CONTEXT
            (faithfulness)

  RAGAS: faithfulness · response relevancy ·
         context precision · context recall
  + citation accuracy · "I don't know" rate`
},
{ s:8, q:"A user reports a wrong answer. How do you debug the RAG pipeline step by step?",
  lead:"Walk the pipeline **backwards using the trace**. **1** Is the answer in the corpus at all (FP1)? **2** Did parsing and chunking keep it intact? **3** Was it in the **top-k candidates** (embedding, query rewrite, filters, hybrid)? **4** Did it survive **reranking and truncation**? **5** Was it in the final prompt but **ignored or misread** (generation)? Fix the **first** broken hop, add the case to the golden set, and re-run the evals.",
  p:[
    "Log per request: **the rewritten query, filters, candidate IDs + scores, reranked IDs, the final prompt, the answer**.",
    "**Filters** are a silent killer: a wrong tenant or date filter → zero relevant results.",
    "Retrievable with the *ideal* query but not with the user's → **query transformation** or an **embedding mismatch** (check the prefixes!).",
    "In the context but ignored → **lost in the middle**, conflicting chunks, or a weak prompt.",
    "Turn every reported failure into a **regression test**."
  ],
  f:String.raw`  wrong answer
       │
  ① in the corpus?          ── no ──► content gap
       │ yes
  ② parsed / chunked OK?    ── no ──► fix parsing
       │ yes
  ③ in the top-50?          ── no ──► rewrite, embeddings,
       │ yes                          filters
  ④ survived rerank/budget? ── no ──► reranker, k
       │ yes
  ⑤ in prompt, still wrong  ───────► prompt, order,
                                     model, conflicts
  → add to golden set · re-run evals`
},

/* ───────────── 10. PRODUCTION & SECURITY ───────────── */
{ s:9, q:"How do you keep a RAG index fresh, and how do you migrate to a new embedding model?",
  lead:"**Freshness**: incremental ingestion on change events (CDC, webhooks) with **content hashes**: re-embed only the changed docs, **delete** the removed ones, and track the **index lag**. **Migration**: vectors from different models **aren't comparable**, so you must **re-embed everything** into a **new index** in parallel (blue/green), **dual-write** new docs to both, **evaluate on the golden set**, then switch an **alias**, keeping the old index for rollback.",
  p:[
    "Store the `embedding_model` + version in every vector's metadata, and never mix models in one index.",
    "Re-embedding cost = corpus tokens × price (for example 1B tokens × $0.02 per 1M = **$20** with text-embedding-3-small), plus compute time. **Batch it**, and respect rate limits.",
    "Deleted documents must vanish from **both** the vector and keyword indexes, and from caches.",
    "Rebuild or compact HNSW after many deletes.",
    "Monitor: index lag, doc counts per source, and the share of answers citing stale docs."
  ],
  c:String.raw`# Blue/green re-embed with an atomic alias switch (Qdrant)
qdrant.create_collection("docs_v2", vectors_config=models.VectorParams(
    size=1024, distance=models.Distance.COSINE))

for batch in iter_corpus(batch_size=256):              # backfill
    vecs = new_model.encode([d.text for d in batch], normalize_embeddings=True)
    qdrant.upsert("docs_v2", points=[
        models.PointStruct(id=d.id, vector=v.tolist(),
                           payload={**d.meta, "embedding_model": "bge-m3"})
        for d, v in zip(batch, vecs)])

assert eval_recall("docs_v2", golden) >= eval_recall("docs_v1", golden)

qdrant.update_collection_aliases(change_aliases_operations=[
    models.DeleteAliasOperation(delete_alias=models.DeleteAlias(alias_name="docs")),
    models.CreateAliasOperation(create_alias=models.CreateAlias(
        collection_name="docs_v2", alias_name="docs"))])`,
  f:String.raw`  FRESHNESS
  change event → hash changed? → re-chunk →
  re-embed → upsert · deleted → remove everywhere

  MIGRATION (blue / green)
  docs_v1 (old model) ◄── alias "docs" ── app
        │
  backfill docs_v2 (new model) + dual-write
        │
  golden-set eval: v2 ≥ v1 ?
        │ yes
  alias "docs" → docs_v2 (keep v1 for rollback)`
},
{ s:9, q:"What security risks are specific to RAG, and how do you mitigate them?",
  lead:"**Indirect prompt injection** (malicious instructions inside retrieved docs, emails or web pages), **access-control leaks** (retrieving chunks the user can't see), **data poisoning** (planted docs that steer the answers), **PII exposure**, and even **embedding inversion** (vectors can be partly decoded back into text, as vec2text showed). Mitigate at **ingestion, retrieval and generation**.",
  p:[
    "**Retrieval-time ACL filters** based on the user's identity, not prompt instructions.",
    "Treat retrieved text as **untrusted data**: delimit it, tell the model never to follow instructions inside it, and keep **tool permissions outside the LLM**.",
    "**Ingestion hygiene**: source allowlists, provenance metadata, review of user-generated content.",
    "**PII**: detect and redact at ingestion (for example Microsoft Presidio). Encrypt vectors at rest and treat them as sensitive.",
    "**Red-team** with planted injection docs, and verify that no unauthorised action happens and no data leaves."
  ],
  f:String.raw`  INGESTION   allowlisted sources · provenance ·
              PII redaction · poisoning review
        │
  RETRIEVAL   ACL / tenant filter by user identity
        │
  GENERATION  chunks = untrusted data (delimited)
              no instructions followed from docs
              tools gated outside the LLM
        │
  TEST        planted injections · leak checks`
},
{ s:9, q:"How do you cut latency and cost in a production RAG system?",
  lead:"Profile each stage first (rewrite, embed, retrieve, rerank, generate). Then: **cache** (a semantic cache for repeat questions, an embedding cache, provider **prompt caching** for the static system prompt), **shrink** (smaller or quantised embeddings, binary + rescoring, fewer rerank candidates), **parallelise** (BM25 ‖ dense ‖ multi-query), **route** (skip retrieval or rewrites for simple queries, use a small model for easy answers), and **stream** the answer.",
  p:[
    "A typical budget: rewrite 150 ms · embed 30 ms · hybrid search 50 ms · rerank 150 ms · generation TTFT 500 ms.",
    "**Fewer, better chunks** = fewer input tokens = cheaper, faster generation.",
    "Reranker latency scales with **candidates × length**: cap at 50, truncate to 512 tokens.",
    "**Semantic cache** only for **generic, non-personalised** answers, and invalidate it when the docs change.",
    "Track the **cost per answered question** and the p95 latency per stage."
  ],
  f:String.raw`  stage          typical   levers
  ─────────────────────────────────────────────
  rewrite        150 ms    skip if standalone
  embed           30 ms    cache · smaller model
  hybrid search   50 ms    parallel · quantised
  rerank         150 ms    cap at 50 · truncate
  generate TTFT  500 ms    fewer chunks · caching
                           · small model · stream

  + semantic cache for repeat generic questions`
}
];

/* Advanced RAG lessons */
const G7 = [
{ s:0, q:"The RAG pipeline and its 7 failure points",
  lead:"RAG = **find the right text, then answer from it**. Offline: parse → chunk → embed → index. Online: query → retrieve → rerank → prompt → answer. Every hop can break, so advanced RAG = **fix the hop that's failing**.",
  p:[
    "FP1 missing content · FP2 ranked too low · FP3 cut from the context.",
    "FP4 not extracted · FP5 wrong format · FP6 wrong specificity · FP7 incomplete.",
    "Naive → Advanced (pre-, mid- and post-retrieval fixes) → Modular (routers, loops)."
  ],
  m:"**Find it, rank it, fit it, use it.** Most bugs are in the first three.",
  f:String.raw`  docs → parse → chunk → embed → index
                                    │
  query → retrieve → rerank → prompt → answer
           FP2        FP3       FP4–7
  FP1: it was never in the docs`
},
{ s:1, q:"Chunking: small to search, big to read",
  lead:"Small chunks = **precise matches**, big chunks = **enough context**. Get both: **split on structure**, start at ~400 tokens with ~15% overlap, and **retrieve small, return big** (parent-document, sentence-window).",
  p:[
    "Split on headings and paragraphs, never mid-sentence.",
    "Respect the embedding model's max tokens.",
    "Parent-document: search the children, send the parent.",
    "Sentence-window: hit one sentence, send ±k neighbours.",
    "Tune with **recall@k**, not by feel."
  ],
  m:"**Search with a magnifying glass, read with a wide-angle lens.**",
  f:String.raw`  parent (1,500 tok)
   ├ child ─┐
   ├ child ─┼─ searched
   └ child ─┘
  hit a child → send the parent`
},
{ s:1, q:"Chunks that remember their document",
  lead:"A chunk like \"revenue grew 3%\" loses **whose** revenue once it's cut out. **Contextual retrieval** (Anthropic) prepends an LLM-written 1–2 sentence context before embedding + BM25 (up to **67% fewer retrieval failures** with reranking). **Late chunking** (Jina) embeds the **whole document first**, then pools per chunk. And parse well: **Docling / Unstructured / LlamaParse**, tables as Markdown, **ColPali** for page images.",
  p:[
    "Contextual retrieval costs LLM calls at ingestion, kept cheap with **prompt caching**.",
    "Late chunking needs no LLM calls, but needs a **long-context embedder**.",
    "Keep page numbers and bounding boxes for citations."
  ],
  m:"**Give every chunk a name tag before it leaves home.**",
  f:String.raw`  CONTEXTUAL  doc + chunk → LLM → "From ACME
              Q2 10-Q: ..." + chunk → embed + BM25
  LATE        whole doc → token vectors →
              pool per chunk span`
},
{ s:2, q:"Embeddings: pick, prefix, shrink",
  lead:"**Pick** on MTEB retrieval + your own eval (text-embedding-3, Cohere embed, Voyage, gemini-embedding, bge-m3, Qwen3-Embedding). **Prefix** correctly (e5 `query:` / `passage:`, Cohere `input_type`). **Shrink** with Matryoshka truncation and int8/binary quantization + rescoring.",
  p:[
    "Switching models later = **re-embedding everything**.",
    "A wrong or missing prefix = a **silent recall drop**.",
    "text-embedding-3 has a `dimensions` parameter (MRL). Re-normalise after truncating.",
    "Binary = 32× smaller: oversample 4× and rescore.",
    "Fine-tune (contrastive, hard negatives) only when domain vocabulary breaks retrieval."
  ],
  m:"**Pick it right, prefix it right, then shrink it.**",
  f:String.raw`  MTEB → shortlist → YOUR eval → pick
  query: "query: …"    doc: "passage: …"
  3,072-d → 256-d (MRL) → binary (1 bit)
              + rescore with full vectors`
},
{ s:2, q:"Bi-encoder, cross-encoder, ColBERT",
  lead:"**Bi-encoder** = embed separately, so it's **fast to search** (first stage). **Cross-encoder** = read query + doc **together**, so it's **accurate but slow** (rerank only). **ColBERT** = one vector **per token** + MaxSim: a middle ground, with a big index.",
  p:[
    "Bi-encoders: text-embedding-3, bge-m3, e5.",
    "Cross-encoders: Cohere rerank-v3.5, bge-reranker-v2-m3, ms-marco-MiniLM.",
    "Late interaction: ColBERTv2, jina-colbert-v2, bge-m3 multi-vector.",
    "The stack: **retrieve 50 with a bi-encoder (+ BM25) → rerank with a cross-encoder → keep 5**."
  ],
  m:"**Bi-encoder = a quick glance. Cross-encoder = reading both side by side. ColBERT = matching word by word.**",
  f:String.raw`  BI       q → [v]   d → [v]   cosine    fast
  CROSS    [q + d] → score               accurate
  COLBERT  q tokens × d tokens
           Σ max sim                     middle
  stack: bi (50) → cross → top 5`
},
{ s:3, q:"Vector indexes: HNSW and friends",
  lead:"**HNSW** = a layered graph you **walk greedily** from the top layer down. Knobs: **M** (links: recall + RAM), **efConstruction** (build quality), **efSearch** (query recall vs latency). **Flat** for small sets, **IVF/PQ** for huge ones. Match the **distance metric** to the model (cosine ≈ dot on normalised vectors).",
  p:[
    "pgvector defaults: m 16, ef_construction 64, ef_search 40.",
    "Raise efSearch until recall plateaus, and watch p95.",
    "Filters: use **filtered ANN** (Qdrant payload indexes, pgvector iterative scan). Post-filtering can return zero results.",
    "Databases: pgvector (Postgres) · Qdrant / Weaviate / Milvus (scale) · Pinecone (managed)."
  ],
  m:"**M = how many friends each point has. efSearch = how many friends you ask before deciding.**",
  f:String.raw`  L2  ●──────────●          long jumps
  L1  ●───●───●──●
  L0  ●─●─●─●─●─●─●─●       fine search
  M ↑ recall + RAM · efSearch ↑ recall + latency`
},
{ s:4, q:"Hybrid search + RRF",
  lead:"**BM25** nails exact terms (SKUs, error codes), **dense** nails meaning. Run both, then fuse with **Reciprocal Rank Fusion**: score = Σ 1/(60 + rank). Retrieve **wide** (50–100), then narrow down.",
  p:[
    "RRF uses ranks, not raw scores, so there's no normalisation headache.",
    "SPLADE / ELSER / bge-m3 sparse = learned sparse, with term expansion.",
    "Send **3–8 chunks**, best first (**lost in the middle**).",
    "Use MMR / dedupe for diversity, and a threshold so the model can say \"I don't know\"."
  ],
  m:"**Keywords for names, vectors for meaning, RRF to make peace.**",
  f:String.raw`  BM25 ranks  ─┐
               ├─► RRF Σ 1/(60 + rank) → top 50
  dense ranks ─┘
  → rerank → 3–8 chunks (best first)`
},
{ s:5, q:"Reranking: the biggest cheap win",
  lead:"Retrieve 50 fast, then let a **cross-encoder** score each (query, chunk) pair and keep the **top 5 above a threshold**. Models: **Cohere rerank-v3.5, Voyage rerank-2, bge-reranker-v2-m3, jina-reranker-v2, Qwen3-Reranker, ms-marco-MiniLM**, or an LLM listwise reranker.",
  p:[
    "Latency ≈ candidates × length → cap at ~50, truncate to 512 tokens.",
    "The threshold lets you **refuse** when nothing is relevant.",
    "Measure nDCG@5 before vs after.",
    "Fine-tuning a reranker often beats fine-tuning the embeddings."
  ],
  m:"**Cast a wide net, then hire a picky judge.**",
  f:String.raw`  50 candidates
       │ cross-encoder × 50  (~50–300 ms)
       ▼
  sorted by true relevance
       │
  top 5 ≥ threshold · none? → "don't know"`
},
{ s:6, q:"Fix the question before you search",
  lead:"Users don't phrase things for search engines. **Condense** follow-ups into standalone queries. **HyDE**: embed a fake answer. **Multi-query**: 4 paraphrases + RRF. **Decompose** multi-part or multi-hop questions. **Step-back** to general principles. **Self-query** to extract filters. **Route** to the right source (vectors, SQL, web, none).",
  p:[
    "Every transform = an extra LLM call → **route only when needed**.",
    "Log the rewritten query: it's the first debugging clue.",
    "Structured questions → **text-to-SQL**, not vectors.",
    "Validate LLM-generated filters with a schema, and fall back to no filter."
  ],
  m:"**C-H-M-D-S-S-R**: Condense · HyDE · Multi-query · Decompose · Step-back · Self-query · Route: \"**C**an **H**er **M**ind **D**ecide **S**mart **S**earch **R**outes?\"",
  f:String.raw`  follow-up    → condense
  vague        → HyDE / multi-query
  multi-part   → decompose
  reasoning    → step-back
  has filters  → self-query
  structured   → SQL · simple → no retrieval`
},
{ s:7, q:"Beyond chunks: GraphRAG and RAPTOR",
  lead:"Plain RAG answers **local** questions. For **global** questions (\"main themes?\") or **relationship** questions, use **GraphRAG** (entities + relationships → graph → Leiden communities → summaries, with global and local search) or **RAPTOR** (cluster → summarise → a tree, searching all levels).",
  p:[
    "GraphRAG: expensive indexing. LazyGraphRAG / LightRAG are cheaper.",
    "RAPTOR: a hierarchy of summaries, with no entity graph.",
    "Use them **only if evals show** hybrid + rerank fails on your mix of questions."
  ],
  m:"**GraphRAG = who's connected to whom. RAPTOR = a table of contents with a summary at every level.**",
  f:String.raw`  GRAPHRAG  chunks → entities → graph →
            communities → summaries
            global: map-reduce · local: neighbours
  RAPTOR    chunks → cluster → summarise →
            tree → search all levels`
},
{ s:7, q:"Self-correcting and agentic RAG",
  lead:"Make retrieval **conditional and checked**. **Adaptive-RAG**: classify complexity → none / single / multi-step. **CRAG**: grade the results → correct (refine) / incorrect (web search) / ambiguous (both). **Self-RAG**: reflection tokens (retrieve? relevant? supported? useful?). **Agentic RAG**: retrieval is a tool the agent calls, judges and refines.",
  p:[
    "Build it as a LangGraph loop: retrieve → grade → rewrite / web → generate → check groundedness.",
    "**Cap the loops**, and trace every decision.",
    "Long context (~1M tokens) **doesn't remove RAG**: size, freshness, ACLs, cost, lost in the middle.",
    "A fixed pipeline for simple high-volume Q&A, an agent for multi-hop exploration."
  ],
  m:"**Retrieve → Grade → Retry → Generate → Verify.**",
  f:String.raw`  retrieve → grade docs
   ├ good → generate → grounded? → answer
   └ bad  → rewrite / web search → retrieve
  (max N loops)`
},
{ s:8, q:"Measure retrieval and generation separately",
  lead:"**Retrieval**: recall@k, precision@k, MRR and nDCG@k on a golden set. **Generation**: RAGAS faithfulness, response relevancy, context precision and recall (or the TruLens triad: context relevance, groundedness, answer relevance). **Debug backwards**: in the corpus → chunked OK → in the candidates → survived the rerank → used by the model?",
  p:[
    "Build the golden set from real queries. Use LLM-generated ones only to bootstrap.",
    "Recall@50 for the candidates, nDCG@5 after reranking.",
    "Calibrate LLM judges against humans, and keep the judge fixed.",
    "Every bug report → a regression case."
  ],
  m:"**Did we FIND it? (retrieval) Did we USE it? (generation)**",
  f:String.raw`  RETRIEVAL   recall@k · precision@k · MRR · nDCG
  GENERATION  faithfulness · relevancy ·
              context precision / recall
  DEBUG       corpus → chunk → top-50 →
              rerank → prompt → answer`
},
{ s:9, q:"Running RAG in production",
  lead:"**Fresh**: incremental re-embedding via hashes, and deletes everywhere. **Migrate** models blue/green with an alias switch. **Secure**: ACL filters at retrieval, retrieved text treated as untrusted (injection), PII redaction, vectors treated as sensitive. **Fast and cheap**: caching, quantization, parallel retrieval, capped reranking, fewer chunks, streaming.",
  p:[
    "Store the embedding model + version in the metadata, and never mix models in one index.",
    "Re-embedding cost example: 1B tokens with text-embedding-3-small ≈ $20.",
    "Red-team with planted injection docs.",
    "Track the cost per answered question and the p95 per stage."
  ],
  m:"**F-M-S-F**: **F**resh · **M**igrate safely · **S**ecure · **F**ast: \"**F**our **M**ust-haves **S**hip **F**aster\".",
  f:String.raw`  FRESH    hash → re-embed changed · delete gone
  MIGRATE  v1 ◄ alias ► v2  (eval, then switch)
  SECURE   ACL filter · untrusted chunks · PII
  FAST     cache · quantize · parallel · stream`
}
];

/* ═════════════════════ DECK 8: SYSTEM-1 MODELS (JEV) — ai7.md ═════════════════════ */
