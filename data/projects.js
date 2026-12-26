const S6 = [
  "1 · Document Intelligence",
  "2 · Enterprise Search",
  "3 · Conversation Intelligence",
  "4 · Sovereign AI (Open Models)",
  "5 · Multi-step Autonomous Agent",
  "6 · Targeted Projects"
];

const D6 = [
/* ───────────── 1. DOCUMENT INTELLIGENCE ───────────── */
{ s:0, q:"How would you build a document intelligence pipeline that turns messy contracts into structured JSON?",
  lead:"Messy documents in, **clean validated JSON** out. Four stages: **parse/extract** (OCR or a multimodal model), **prompt + context engineering** for varied phrasing and domain vocabulary, **schema validation** to catch wrong shapes and hallucinations, and **evals** (field-level precision and recall) to drive every choice.",
  p:[
    "Why it matters: **70–90% of company data is unstructured** (Gartner): contracts, claims, invoices.",
    "Dataset: **CUAD**, commercial contracts **with labels**, so I can measure accuracy.",
    "Each choice (parser, model, how much context, where validation sits) is decided **by evals, not gut feel**.",
    "Output: records a downstream system can actually use."
  ],
  f:String.raw`    messy docs (PDF, scans)
             │
             ▼
  ┌──────────────────┐
  │ PARSE / EXTRACT  │  OCR vs multimodal LLM
  └────────┬─────────┘
           ▼
  ┌──────────────────┐
  │ PROMPT + CONTEXT │  varied phrasing,
  │ ENGINEERING      │  domain vocabulary
  └────────┬─────────┘
           ▼
  ┌──────────────────┐
  │ SCHEMA VALIDATION│  shape + no hallucination
  └────────┬─────────┘
           ▼
       clean JSON
           │
           ▼
  EVALS: field precision / recall`
},
{ s:0, q:"OCR pipeline or multimodal model for document extraction: how do you choose?",
  lead:"I **benchmark a few parsers** on my labelled sample: **OCR-style pipelines** (cheap and mature, but they lose layout and need a second step) versus **multimodal models** that read the document directly into structured output (better on messy layouts, but pricier). I pick on **accuracy vs cost**, and I can explain why.",
  p:[
    "**OCR + LLM**: OCR text → LLM extracts the fields. **Cheap at volume**, but struggles with tables, handwriting and complex layouts.",
    "**Multimodal**: page image → JSON in one step. **Handles layout**, but costs more per page.",
    "**Prompt for variation**: the same field appears **five different ways** across documents → give examples and synonyms.",
    "**Context engineering**: documents carry **their own vocabulary** → add a glossary or definitions to the context.",
    "The decision is made on **field-level accuracy per dollar**."
  ],
  f:String.raw`                OCR + LLM          Multimodal LLM
  ─────────────────────────────────────────────────
  input         OCR text           page image
  layout/tables weak               strong
  cost / page   low                higher
  steps         2 (OCR → extract)  1
  best for      clean, high volume messy, complex

  pick by: field accuracy per $ on MY labelled sample

  prompt must survive variation:
  "Effective Date" = "commencement" = "start date"
  + glossary of domain terms in the context`
},
{ s:0, q:"How do you validate extracted output and catch hallucinated fields?",
  lead:"Two checks after extraction: **schema validation** (right fields, right types, right formats) and **grounding** (each extracted value must **actually appear in the source**). Failures get a **retry with the error**, then go to **human review**.",
  p:[
    "**Pydantic schema**: required fields, types, date formats, enums.",
    "**Grounding check**: the value's source quote must exist in the document text, which catches **hallucinated values**.",
    "Ask the model to return a **source quote for each field**, so it can be verified.",
    "Missing ≠ invented: allow **null when the field isn't in the document**.",
    "Low confidence or repeated failure → **human review queue**."
  ],
  c:String.raw`class ContractFields(BaseModel):
    parties: list[str]
    effective_date: date | None        # null if not in the document
    governing_law: str | None
    renewal_term: str | None
    evidence: dict[str, str]           # field -> exact quote from the doc

def validate(raw_json: str, doc_text: str) -> ContractFields:
    rec = ContractFields.model_validate_json(raw_json)       # shape + types
    for field, quote in rec.evidence.items():
        if quote and quote not in doc_text:                  # grounding
            raise ValueError(f"{field}: quote not found in source")
    return rec

feedback = None
for attempt in range(2):
    try:
        record = validate(extract(doc, feedback), doc.text)
        break
    except (ValidationError, ValueError) as e:
        feedback = str(e)                                    # retry with error
else:
    send_to_human_review(doc)`,
  f:String.raw`  model output (JSON)
          │
          ▼
  schema valid? (fields, types, formats)
   ├── no ──┐
   ▼ yes    │
  every value grounded in source text?
   ├── no ──┤
   ▼ yes    ▼
  accept   retry with the error (max 2)
                 │ still failing
                 ▼
            human review queue`
},
{ s:0, q:"How do you evaluate a document extraction system?",
  lead:"Take a labelled subset and measure **field-level precision** (of the fields I extracted, how many were right) and **recall** (of the fields in the document, how many I found), then **break it down by field type**. The breakdown is where the insights are: which fields are hard, and why.",
  p:[
    "**Precision ↓** → the model invents or mis-assigns values.",
    "**Recall ↓** → the model misses fields (unusual phrasing, buried clauses).",
    "**Per field type**: dates may be 98% while \"renewal terms\" sit at 70% → focus the effort there.",
    "Use evals to choose the **parser, model, context size, and where validation goes**.",
    "Track **cost per document** alongside accuracy."
  ],
  c:String.raw`from collections import defaultdict
tp, fp, fn = defaultdict(int), defaultdict(int), defaultdict(int)

for doc in labelled_docs:
    pred, gold = extract(doc), doc.labels          # dicts: field -> value
    for field in set(pred) | set(gold):
        p, g = pred.get(field), gold.get(field)
        if p and g and normalise(p) == normalise(g):
            tp[field] += 1
        else:
            if p: fp[field] += 1                   # extracted but wrong/extra
            if g: fn[field] += 1                   # in the doc but missed/wrong

for f in sorted(set(tp) | set(fp) | set(fn)):
    prec = tp[f] / max(tp[f] + fp[f], 1)
    rec  = tp[f] / max(tp[f] + fn[f], 1)
    print(f"{f:16s} precision={prec:.0%}  recall={rec:.0%}")`,
  f:String.raw`  field            precision  recall
  ────────────────────────────────────
  parties          97%        95%
  effective_date   95%        92%
  governing_law    93%        88%
  renewal_term     78%        64%   ← hard
  ────────────────────────────────────
  precision = correct extracted / all extracted
  recall    = correct extracted / all in doc

  insight: renewal terms are phrased many ways
  → add examples + glossary → re-measure`
},

/* ───────────── 2. ENTERPRISE SEARCH ───────────── */
{ s:1, q:"How would you build an enterprise search system that answers questions with citations?",
  lead:"A **question-answering system over internal data** (Slack, email, Jira, Confluence, wikis) that answers **with citations** back to the source. Three parts: **ingestion** (chunk → embed → store), **retrieval** (keyword → semantic → hybrid, plus reranking), and **generation with enforced citations**, all tuned with evals.",
  p:[
    "The problem: answers are spread across **five different apps**.",
    "Dataset: **Enterprise RAG Bench**, which simulates a company's Slack, email, Jira and Confluence data.",
    "**Citations** are what make it trustworthy at enterprise scale.",
    "Advanced step: **deploy it**, which brings **latency (p95/p99)** into scope.",
    "Real systems also need **access control**: only retrieve what this user is allowed to see."
  ],
  f:String.raw`  Slack · email · Jira · Confluence · wikis
               │
               ▼
  INGESTION: chunk → embed → vector DB
               │
               ▼
  question ──► RETRIEVAL
               keyword · semantic · hybrid
               └─► rerank top chunks
               │
               ▼
  GENERATION with enforced citations
               │
               ▼
  answer + [source links]
               │
               ▼
  EVALS: factuality · context recall /
         precision · p95/p99 latency`
},
{ s:1, q:"How do you make the chunking, embedding and vector-store decisions during ingestion?",
  lead:"Ingestion has three decisions, each tested with evals: **chunking** (how to split), **embedding** (how to represent meaning), and **storage** (the vector DB and its index settings). There's no universal best, so I **experiment on my own data**.",
  p:[
    "**Chunking**: from fixed-size with overlap → structure-aware (by heading, Slack thread, ticket) → semantic chunking. Threads and tickets have **natural boundaries**.",
    "Keep **metadata**: source, author, date, permissions. That's needed for filters and citations.",
    "**Embedding model**: compare a few on retrieval evals, and weigh quality vs cost vs dimension size.",
    "**Vector DB parameters**: index type (HNSW), distance metric, filtering support.",
    "Changing chunking or embeddings means **re-indexing everything**, so decide with evals early."
  ],
  f:String.raw`  raw document
       │
       ▼
  CHUNKING   fixed + overlap · by structure
             (heading / thread / ticket) · semantic
       │
       ▼
  + metadata: source · author · date · ACL
       │
       ▼
  EMBEDDING  compare models on retrieval evals
             quality vs cost vs dimensions
       │
       ▼
  VECTOR DB  HNSW index · cosine · filters
       │
       ▼
  re-chunk / re-embed = full re-index
  → decide early, with evals`
},
{ s:1, q:"Keyword vs semantic vs hybrid search, and when do you add a reranker?",
  lead:"Start with **keyword search** (exact terms, cheap), add **semantic search** (matches meaning), and in most real systems use **hybrid** (both, results merged). For complex cases, add a **reranker** that re-orders the top chunks with a separate, more precise model.",
  p:[
    "**Keyword (BM25)**: great for **names, IDs, error codes, ticket numbers**.",
    "**Semantic (vectors)**: great for **paraphrases**, like \"time off policy\" ↔ \"PTO\".",
    "**Hybrid**: covers both, merged with something like **reciprocal rank fusion**.",
    "**Reranker (cross-encoder)**: slower but more precise, so run it on the top 20–50 only.",
    "Add each step **only if evals show it helps** (context precision and recall)."
  ],
  f:String.raw`  KEYWORD   exact terms     "JIRA-4521", names
  SEMANTIC  meaning         "PTO" ≈ "time off"
  HYBRID    both, merged    most real systems
                │
                ▼
       top 50 candidates
                │
                ▼
  RERANKER (cross-encoder)  precise re-ordering
                │
                ▼
       top 5 → LLM

  add each layer only if evals improve`
},
{ s:1, q:"How do you enforce citations in a RAG system?",
  lead:"Through **prompt and context engineering**: give each chunk an **ID**, instruct the model to **cite IDs for every claim** and to **say \"I don't know\" when the sources don't cover it**, then **verify in code** that every cited ID exists and was actually retrieved.",
  p:[
    "Format the context as **[S1] ... [S2] ...**, with the source title and link.",
    "Rule: **no claim without a citation**, and no answer without a supporting source.",
    "**Post-check**: the cited IDs must be a subset of the retrieved IDs, and the answer must cite something.",
    "Optional: an LLM judge checks that each cited chunk **actually supports** its sentence.",
    "Render citations as **clickable links** to Slack, Jira or Confluence."
  ],
  c:String.raw`def answer_with_citations(question, chunks):
    context = "\n\n".join(f"[S{i}] ({c.source}) {c.text}"
                          for i, c in enumerate(chunks, 1))
    prompt = (
        "Answer using ONLY the sources below. Cite like [S1] after every claim.\n"
        "If the sources don't contain the answer, reply exactly: "
        "\"I couldn't find this in the company docs.\"\n\n"
        f"{context}\n\nQuestion: {question}")
    answer = llm.invoke(prompt).content

    cited = set(re.findall(r"\[S(\d+)\]", answer))
    valid = {str(i) for i in range(1, len(chunks) + 1)}
    if not cited and "couldn't find" not in answer:
        raise ValueError("Answer has no citations")
    if not cited <= valid:
        raise ValueError(f"Cited unknown sources: {cited - valid}")
    return answer, [chunks[int(i) - 1].url for i in sorted(cited)]`,
  f:String.raw`  retrieved chunks → label [S1] [S2] [S3]
             │
             ▼
  prompt: cite every claim · "I don't know"
          if not covered
             │
             ▼
  answer: "PTO accrues monthly [S2] ..."
             │
             ▼
  verify in code
   ├ every claim cited?
   ├ cited IDs ⊂ retrieved IDs?
   └ (judge) source supports the claim?
             │
             ▼
  render clickable source links`
},
{ s:1, q:"How do you evaluate an enterprise RAG system?",
  lead:"Two groups of quality evals, plus latency. **Generation**: **factuality**, meaning is the answer supported by the retrieved context, or did the model fill gaps? **Retrieval**: **context recall** (did we get what was needed?) and **context precision** (how much is relevant, and are useful chunks **ranked near the top**?). **Latency**: **p95 / p99**.",
  p:[
    "Factuality ↓ with good retrieval → a **prompt or model** issue.",
    "Recall ↓ → chunking, embeddings, hybrid search, filters.",
    "Precision ↓ → reranker, tighter filters, fewer chunks.",
    "**p95 / p99** = the time within which 95 or 99 of every 100 requests return: **what your slowest users experience**.",
    "Averages hide the tail, so **always report percentiles**."
  ],
  f:String.raw`  RETRIEVAL                  GENERATION
  context recall             factuality
  (got what's needed?)       (supported by context?)
  context precision
  (relevant + ranked high?)
            │                       │
            └───────────┬───────────┘
                        ▼
  LATENCY   p50 1.2 s · p95 3.1 s · p99 5.8 s
                                     ▲
                     slowest users live here`
},

/* ───────────── 3. CONVERSATION INTELLIGENCE ───────────── */
{ s:2, q:"How would you build a conversation intelligence system that turns meeting audio into a structured summary?",
  lead:"Audio in, **structured, speaker-attributed summary** out: decisions, action items and owners. Three stages: **transcription** (compare speech-to-text models), **diarization** (who said what), and **structured extraction** into a record. Then optionally **real time** and **spoken output**.",
  p:[
    "Why: conversational AI is expected to handle **over half of contact-center volume by 2027** (Gartner).",
    "Dataset: **AMI**, about **100 hours of real recorded meetings** (scenario-based and natural).",
    "STT models behave differently on **accents, crosstalk and jargon**, so benchmark them.",
    "Output schema: decisions, action items {owner, task, due}, open questions."
  ],
  f:String.raw`  meeting audio
       │
       ▼
  ┌─────────────────┐
  │ TRANSCRIPTION   │  compare STT models
  └────────┬────────┘
           ▼
  ┌─────────────────┐
  │ DIARIZATION     │  who said what
  └────────┬────────┘
           ▼
  ┌─────────────────┐
  │ STRUCTURED      │  decisions · action items
  │ EXTRACTION      │  · owners · due dates
  └────────┬────────┘
           ▼
  JSON record ──► (optional) spoken summary`
},
{ s:2, q:"What is speaker diarization, and why does a meeting summary need it?",
  lead:"**Diarization** labels **who spoke when**. Many transcription models give you the words but **not the speakers**, so I add a diarization step (or pick a model that does it natively) and **align speaker turns with the transcript**. Without it, action items can't be attributed to the right person.",
  p:[
    "Pipeline: speech segments → speaker embeddings → **cluster into speakers** → align with word timestamps.",
    "Hard cases: **overlapping speech**, short interjections, similar voices.",
    "Map \"Speaker 2\" → a real name using **meeting metadata** or self-introductions.",
    "It adds **latency**, so account for it in enterprise budgets.",
    "Metric: **Diarization Error Rate (DER)**."
  ],
  f:String.raw`  transcript only:
  "I'll send the deck Friday."
  "Okay, I'll book the room."
          │   (who said what?)
          ▼
  DIARIZATION
  speech segments → speaker embeddings
  → cluster → align with word timestamps
          │
          ▼
  [Speaker A / Priya] I'll send the deck Friday.
  [Speaker B / Tom]   Okay, I'll book the room.
          │
          ▼
  action items with the RIGHT owners`
},
{ s:2, q:"Batch vs real-time voice processing: what changes when you go live?",
  lead:"**Batch** processes the full recording after the meeting: simpler, more accurate, latency barely matters. **Real time** processes **audio in chunks as it arrives** (like ChatGPT's voice mode), which brings **streaming STT, incremental diarization and strict latency budgets**. Adding **speech output (TTS)** closes the loop, and that's what mature voice systems do.",
  p:[
    "Real time trades some **accuracy for speed**: each chunk has less future context.",
    "Need **incremental updates**: partial transcripts get corrected as more audio arrives.",
    "Operational metrics become critical: **time to first output, words per second, time to first audio**.",
    "Both directions (speech in → speech out) = a **full voice system**."
  ],
  f:String.raw`  BATCH
  full recording → STT → diarize → summary
  (after the meeting · most accurate)

  REAL TIME
  audio chunks (~1 s each)
         │
         ▼
  streaming STT → partial text (self-corrects)
         │
         ▼
  incremental diarization
         │
         ▼
  rolling summary
         │
         ▼
  TTS spoken output   ← closes the loop`
},
{ s:2, q:"How do you evaluate a voice / conversation intelligence pipeline?",
  lead:"Layered evals: **Word Error Rate** on the transcript, **Diarization Error Rate** on speaker attribution, and **calibrated LLM judges** with a rubric for the summary, since there's no single right answer. For real time, add **operational metrics**: time to first output, words per second, time to first audio.",
  p:[
    "**WER** = (substitutions + deletions + insertions) ÷ reference words.",
    "**DER** = the share of time with the wrong speaker, missed speech or false speech.",
    "**Summary judge**: a rubric (decisions captured? owners correct? nothing invented?) → **calibrated against human ratings**.",
    "**Time to first output**: how fast anything appears. **Words/sec**: keeping pace with speech. **Time to first audio**: for spoken summaries.",
    "The operational metrics decide whether it **feels natural** in real use."
  ],
  f:String.raw`  layer          metric
  ───────────────────────────────────────────
  transcript     WER  (word error rate)
  speakers       DER  (diarization error rate)
  summary        LLM judge + rubric
                 (calibrated vs humans)
  real time      time to first output
                 words per second
                 time to first audio (TTS)

  WER = (subs + deletions + insertions)
        ÷ words in the reference`
},

/* ───────────── 4. SOVEREIGN AI ───────────── */
{ s:3, q:"What is sovereign AI, and how would you build a system on a self-hosted open-weight model?",
  lead:"**Sovereign AI** means running models **inside the company's own infrastructure** instead of depending on an external vendor, for data control, compliance and cost at scale. I'd build a **summarization or QA system on an open-weight model**, measure the gap to a frontier API, then close it with **fine-tuning, quantization and inference optimization**.",
  p:[
    "A hot topic with executives: **data never leaves**, no vendor lock-in.",
    "Datasets: **BillSum** (US congressional bills + reference summaries). Harder: **PubMedQA** (biomedical QA, with fine-tuning data).",
    "Models: a small open-weight model (**Qwen 3, Gemma**, 2–4B parameters) runs on a laptop or a free Colab GPU.",
    "Steps: baseline → frontier upper bound → optimize → deploy."
  ],
  f:String.raw`  ┌──────── company infrastructure ────────┐
  │                                        │
  │  open-weight model (Qwen / Gemma 2–4B) │
  │        │                               │
  │        ▼                               │
  │  baseline ··· gap ··· frontier API     │
  │        │      (upper bound)            │
  │        ▼                               │
  │  fine-tune (LoRA/QLoRA)                │
  │  quantize (8/4-bit)                    │
  │  serve (batching, KV cache)            │
  │                                        │
  └────────────────────────────────────────┘
       data never leaves the company`
},
{ s:3, q:"Why benchmark the open-weight model against a frontier API first?",
  lead:"Run the same task on the **open-weight model** (the starting point) and a **frontier API with a good prompt** (OpenAI, Anthropic, Gemini; the upper bound). The **gap between them drives the whole project**: every optimization is measured by how much of that gap it closes, and at what cost.",
  p:[
    "Same eval set, same metrics (for example ROUGE or an LLM judge on BillSum, accuracy on PubMedQA).",
    "Without an upper bound, you **don't know when you're good enough**.",
    "Report the **% of the gap closed** by each optimization.",
    "Also compare **latency and cost per request**."
  ],
  f:String.raw`  FRONTIER API (good prompt)    85  ← upper bound
            ▲
            │  GAP = 23 points
            │  (drives the project)
            ▼
  OPEN-WEIGHT BASELINE          62  ← start
            │
  + QLoRA fine-tune             78  (70% of gap)
  + 4-bit quantization          76  (-2, ¼ memory)
  + continuous batching         76  (5× throughput)

  (illustrative numbers)`
},
{ s:3, q:"What are LoRA and QLoRA, and how do they differ?",
  lead:"Both are **parameter-efficient fine-tuning**: freeze the base model and train **small low-rank adapter matrices**, a tiny fraction of the weights. **QLoRA** also **loads the base model in 4-bit**, so it fits on much cheaper hardware, at a small accuracy and speed cost. I'd try both and measure.",
  p:[
    "**LoRA**: base model in 16-bit + trainable adapters. Better fidelity, more GPU memory.",
    "**QLoRA**: base model quantized to **4-bit (NF4)** + adapters. A 7B model fits on a single consumer GPU.",
    "Adapters are **small files** (MBs), easy to swap per task.",
    "Train on the **fine-tuning split** (for example PubMedQA), and evaluate on a **held-out set**.",
    "Watch for **overfitting**: better on training-like inputs, worse on unseen ones."
  ],
  c:String.raw`from transformers import AutoModelForCausalLM, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training

# QLoRA: load the frozen base model in 4-bit (drop this for plain LoRA)
bnb = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4",
                         bnb_4bit_compute_dtype="bfloat16")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-4B",
                                             quantization_config=bnb)
model = prepare_model_for_kbit_training(model)

lora = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05,
                  target_modules=["q_proj", "k_proj", "v_proj", "o_proj"],
                  task_type="CAUSAL_LM")
model = get_peft_model(model, lora)
model.print_trainable_parameters()     # typically well under 1% of weights
# ...train with an SFT trainer, then evaluate on a held-out split`,
  f:String.raw`  LoRA
  ┌───────────────────┐   ┌──────────┐
  │ base model 16-bit │ + │ adapters │
  │ FROZEN            │   │ TRAINED  │
  └───────────────────┘   └──────────┘
  more memory · best fidelity

  QLoRA
  ┌───────────────────┐   ┌──────────┐
  │ base model 4-bit  │ + │ adapters │
  │ FROZEN            │   │ TRAINED  │
  └───────────────────┘   └──────────┘
  ~¼ memory · cheap GPU · small quality cost

  both: train < 1% of weights · adapters are MBs`
},
{ s:3, q:"What is quantization, and what does it cost you?",
  lead:"**Quantization** stores model weights at **lower precision** (16-bit → 8-bit or 4-bit), so the model uses **less memory** and often runs **faster or on cheaper hardware**. The cost can be **some quality loss**, and my experiments measure exactly how much, and on which kinds of inputs.",
  p:[
    "Weights are **floating-point matrices**. Fewer bits per number = a smaller model.",
    "Rough memory for a 7B model: **FP16 ≈ 14 GB, INT8 ≈ 7 GB, 4-bit ≈ 3.5–4 GB**.",
    "Methods: GPTQ, AWQ, bitsandbytes, GGUF (llama.cpp).",
    "Measure the quality drop **per category**: reasoning and rare facts often degrade first.",
    "The decision: **memory and latency saved vs quality lost**, against my eval bar."
  ],
  f:String.raw`  precision   memory (7B)   quality
  ───────────────────────────────────────
  FP16        ~14 GB        baseline
  INT8        ~7 GB         ≈ same
  4-bit       ~3.5–4 GB     small drop
              ▲             ▲
         fits cheaper   measure WHERE
         hardware       it drops (evals)

  weight 0.123456789  (16-bit)
     → ≈ 0.12          (4-bit bucket)`
},
{ s:3, q:"How do you serve an open-weight model to many users efficiently?",
  lead:"Serving one or two requests is easy. Serving hundreds needs **inference optimization**: **continuous batching** (group incoming requests on the fly so the GPU stays busy) and **KV caching** (store attention state so the model **doesn't recompute everything for each new token**). Serving engines like **vLLM** or TGI do both.",
  p:[
    "**Static batching** waits for a batch to fill. **Continuous batching** adds and removes requests **every step**, for much higher throughput.",
    "**KV cache**: keeps the keys and values of previous tokens, so each new token only computes **its own** attention.",
    "**PagedAttention** (vLLM) manages KV-cache memory efficiently → more concurrent requests.",
    "**Prefix caching**: a shared system prompt reuses its KV cache.",
    "Measure **throughput (tokens/sec), p95 latency, concurrent users per GPU**."
  ],
  c:String.raw`# vLLM: continuous batching + paged KV cache out of the box
# $ vllm serve Qwen/Qwen3-4B --max-num-seqs 128 --enable-prefix-caching

from openai import OpenAI        # vLLM exposes an OpenAI-compatible API

client = OpenAI(base_url="http://localhost:8000/v1", api_key="local")

resp = client.chat.completions.create(
    model="Qwen/Qwen3-4B",
    messages=[{"role": "user", "content": "Summarise this bill: ..."}])
print(resp.choices[0].message.content)`,
  f:String.raw`  NO OPTIMIZATION (one at a time)
  req1 ████████
  req2         ████████
  req3                 ████████

  CONTINUOUS BATCHING
  req1 ████████
  req2   ██████████     join / leave
  req3     ██████       every step
  → GPU always busy, far higher throughput

  KV CACHE
  token n: reuse K,V of tokens 1 … n-1
           compute only the new token`
},
{ s:3, q:"When does it make sense to move from a closed API to a self-hosted model?",
  lead:"At the **volume crossover**: the request volume where **self-hosting becomes cheaper than paying per token** for an API. Below it, APIs win (no idle GPUs, no ops). Above it, a self-hosted model that meets the quality bar wins, **plus** you get data control.",
  p:[
    "API cost **scales linearly** with tokens. Self-hosting is roughly a **fixed cost** (GPUs + engineering + ops) until you need more capacity.",
    "Include the **hidden costs**: MLOps people, monitoring, upgrades, redundancy, idle capacity.",
    "**Quality must meet the bar** first. Cheap but wrong isn't a saving.",
    "Non-cost reasons can justify it earlier: **data sovereignty, compliance, latency, vendor independence**."
  ],
  c:String.raw`# Rough monthly comparison (illustrative numbers)
tokens_per_request = 2_000
api_price_per_1m   = 1.00          # $ blended input + output
gpu_monthly        = 2 * 1_500     # 2 GPUs incl. redundancy
ops_monthly        = 4_000         # share of an engineer, monitoring

api_cost_per_request = tokens_per_request / 1e6 * api_price_per_1m
fixed_self_host      = gpu_monthly + ops_monthly

crossover = fixed_self_host / api_cost_per_request
print(f"crossover ≈ {crossover:,.0f} requests / month")   # ≈ 3,500,000`,
  f:String.raw`  $ / month
   │                         ╱ API
   │                       ╱   (pay per token)
   │ ━━━━━━━━━━━━━━━━━━━━╳━━━━━━━━━ self-hosted
   │                   ╱ ↑           (≈ fixed)
   │                 ╱   crossover
   │               ╱
   │             ╱
   └─────────────────────────────────► requests
     below crossover: API cheaper
     above crossover: self-host cheaper`
},

/* ───────────── 5. MULTI-STEP AUTONOMOUS AGENT ───────────── */
{ s:4, q:"How would you build a multi-step autonomous agent for customer support?",
  lead:"A **ReAct-style agent** that loops (**reason → call a tool → observe → decide again**) over **multiple turns** toward a higher-order goal, where **every decision changes the next ones**. Dataset: **τ-bench** (customer support for retail, airline and telecom, each with its **own tools and policies**). What makes it production-worthy: **observability, guardrails and human sign-off**.",
  p:[
    "Companies deploy these **carefully**: agents can take **irreversible actions**, so governance is the hard part.",
    "Give it **tools + domain policy + a goal** (for example \"change this flight within the fare rules\").",
    "**Trace every step** to debug mid-run failures.",
    "**Guardrails + human-in-the-loop** for actions you can't roll back.",
    "Evals: **task success, tool accuracy, escalation rate, pass@k / pass^k**."
  ],
  f:String.raw`  user goal + domain policy (τ-bench)
             │
             ▼
      ┌─────────────┐
   ┌─►│  REASON     │
   │  └──────┬──────┘
   │         ▼
   │  ┌─────────────┐   irreversible?
   │  │  ACT (tool) │──► guardrail +
   │  └──────┬──────┘    human sign-off
   │         ▼
   │  ┌─────────────┐
   │  │  OBSERVE    │
   │  └──────┬──────┘
   │         │  every step traced
   │   goal reached? ── yes ──► done
   └─────────┘ no`
},
{ s:4, q:"Why are observability and tracing critical for multi-step agents?",
  lead:"Because failures happen **mid-run**, deep inside a chain of decisions. In a simple system, latency tells me *that* it's slow. In an agent, a **full trace of every reasoning step and tool call** tells me **where and why** a run went wrong, for example a bad tool choice in step 3 that poisoned steps 4 to 9.",
  p:[
    "Log per step: **the reasoning, the tool + args, the tool result, state changes, tokens, latency**.",
    "**Replay** failed runs to reproduce them.",
    "Spot patterns: **loops**, repeated tool calls, policy violations, premature claims of success.",
    "Cluster the failures → **targeted fixes** (tool descriptions, policy prompt, guardrails).",
    "Tools: LangSmith, Langfuse, Phoenix, OpenTelemetry."
  ],
  f:String.raw`  run #482  ✗ failed (goal not met)
  ├─ step 1  reason → get_reservation   ✓
  ├─ step 2  reason → search_flights    ✓
  ├─ step 3  reason → picks wrong fare  ✗ ← root cause
  ├─ step 4  change_flight (bad fare)   executed
  ├─ step 5  policy check fails ...
  └─ step 9  tells user "done"          ✗

  without trace: "it fails sometimes"
  with trace:    "step 3 misreads the fare rules"`
},
{ s:4, q:"How do you design guardrails and human-in-the-loop for agent actions that can't be rolled back?",
  lead:"Classify every tool by **reversibility and impact**. Reads run freely. Reversible writes run with **policy checks in code**. **Irreversible or high-impact actions** (refunds, cancellations, payments) **pause for human sign-off**, with the exact action shown. Enforcement lives **outside the model**.",
  p:[
    "**Policy as code**: for example \"no refund above $200 without approval\", \"no cancellation within 24h of departure\".",
    "The **approval request shows** the tool, arguments, reason and policy-check result.",
    "The human can **approve, edit or reject**, and the decision is logged for audit.",
    "Add **confirmation with the user** before irreversible changes.",
    "Measure the **escalation rate**: too high = a useless agent, too low = a risky agent."
  ],
  c:String.raw`IRREVERSIBLE = {"issue_refund", "cancel_booking", "charge_card"}

def guarded_call(tool, args, session):
    ok, reason = policy_engine.check(tool, args, session.user)   # rules in code
    if not ok:
        return {"error": f"Blocked by policy: {reason}"}

    if tool in IRREVERSIBLE:
        decision = request_human_approval(              # pauses the run
            tool=tool, args=args, reason=session.last_reasoning)
        audit_log(session, tool, args, decision)
        if decision.action == "reject":
            return {"error": "Rejected by human reviewer"}
        args = decision.args or args                    # reviewer may edit

    return TOOLS[tool](**args)`,
  f:String.raw`  agent proposes an action
           │
           ▼
  policy check (code) ─✗─► blocked + reason
           │✓
           ▼
  reversible?
   ├── yes ──► execute
   ▼ no (refund · cancel · charge)
  HUMAN SIGN-OFF
  shows tool · args · reason
   ├── approve ──► execute
   ├── edit ─────► execute edited args
   └── reject ───► tell agent / user
           │
           ▼
  audit log (who approved what)`
},
{ s:4, q:"How do you evaluate a multi-turn autonomous agent? What are pass@k and pass^k?",
  lead:"**Task success rate**: at the end of all the turns, was the goal achieved, and is the final state correct? Plus **intermediate evals**: **tool accuracy** and **escalation rate**. And because agents are non-deterministic, run each task **k times**: **pass@k** (succeeded at least once) and **pass^k** (succeeded **every** time, which measures reliability).",
  p:[
    "τ-bench checks the **final database state** against the expected state, which is objective.",
    "**Tool accuracy**: right tool, right args, at each step.",
    "**Escalation rate**: escalated when it **should**, didn't when it shouldn't.",
    "**pass@k** is optimistic (\"can it ever do it?\"). **pass^k** is what production needs (\"does it do it every time?\").",
    "Reliability usually **drops sharply as k grows**, and that's the real signal."
  ],
  c:String.raw`def run_eval(tasks, k=5):
    report = []
    for task in tasks:
        results = [run_agent(task).final_state == task.expected_state
                   for _ in range(k)]
        report.append({"task": task.id,
                       "success_rate": sum(results) / k,
                       "pass@k": any(results),      # at least once
                       "pass^k": all(results)})     # every single time
    n = len(report)
    print("success rate:", sum(r["success_rate"] for r in report) / n)
    print(f"pass@{k}:", sum(r["pass@k"] for r in report) / n)
    print(f"pass^{k}:", sum(r["pass^k"] for r in report) / n)`,
  f:String.raw`  each task run k = 5 times
  run:   1  2  3  4  5
  A      ✓  ✓  ✓  ✓  ✓   pass@5 ✓   pass^5 ✓
  B      ✓  ✗  ✓  ✓  ✗   pass@5 ✓   pass^5 ✗
  C      ✗  ✗  ✗  ✗  ✗   pass@5 ✗   pass^5 ✗

  pass@k = succeeds at least once  (capability)
  pass^k = succeeds every time     (reliability)

  + task success · tool accuracy · escalation rate`
},

/* ───────────── 6. TARGETED PROJECTS ───────────── */
{ s:5, q:"How do you work backwards from a company's real problems to choose an AI project to build?",
  lead:"Pick the companies you want to work for, **research what they're building and what they say is hard**, and build a **2-week project that mirrors one of those problems** on public or synthetic data. A grounded research prompt does the heavy lifting: use cases, stated pain points **with quotes**, project ideas and matching datasets.",
  p:[
    "Sources: **job listings, engineering blogs, open-source repos, product announcements**.",
    "The prompt asks for: (1) AI use cases with evidence; (2) what they call **hard, slow or unresolved**, **quoted**; (3) **two projects per company** buildable in 2 weeks, with what to measure; (4) **public datasets** close to the problem.",
    "**Anti-hallucination**: \"If they've published little, say so rather than filling the gap.\"",
    "Companies want people **already solving the problems they'd bring them in to solve**."
  ],
  c:String.raw`I'm targeting these companies: {Company A}, {Company B}, {Company C}
for these roles: AI Engineer, Applied AI Engineer.

Look up their current openings for these roles and what their engineering
teams have published (blogs, open-source repos, talks).

For EACH company:
1. AI use cases they're building now. Be specific about the problem, and
   say which part of the listing or business led you to each one.
2. What they've said is hard, slow or unresolved. Quote the line and where
   you saw it. If they've published little, say so. Don't fill the gap.
3. Two projects I can build in under 2 weeks: the problem it mirrors,
   what I'd measure to show it works, and a one-sentence pitch.
4. Public datasets close to each problem: what they contain, labels,
   size, licence. Or how to generate a realistic synthetic version.`,
  f:String.raw`  target companies
        │
        ▼
  research: listings · eng blogs · repos
        │
        ▼
  use cases + stated pain points (quoted)
        │
        ▼
  2-week project mirroring a real problem
        │
        ▼
  public / synthetic data close to theirs
        │
        ▼
  evals + measured results
        │
        ▼
  proof you already solve their problems`
},
{ s:5, q:"What decisions and insights should you be able to explain about any AI project you've built?",
  lead:"Not the code. AI can generate code. What matters is **judgment**: the **decisions** (which model, parser, chunking, fine-tuning method), the **trade-offs** (accuracy vs cost vs latency), the **eval-driven insights** (which categories failed, and why), and the **guardrails** (how risky actions are controlled).",
  p:[
    "Doc pipeline: the **parser/model trade-off**, which fields were hard, how schema validation works.",
    "Enterprise search: **chunking and embedding choices**, citation enforcement, recall/precision, p95.",
    "Voice: **model choices, overlapping speakers**, judging output with no single right answer, batch vs real time.",
    "Sovereign: **why fine-tune, which method, what quantization cost, the volume crossover**.",
    "Agent: **HITL design, evals, debugging insights from traces, guardrails**."
  ],
  f:String.raw`  project       decisions & insights to explain
  ─────────────────────────────────────────────────
  doc intel     parser vs cost · hard fields ·
                schema validation
  ent. search   chunking · embeddings · citations
                · recall/precision · p95
  voice         STT choice · overlapping speakers
                · judge calibration · batch vs live
  sovereign     why fine-tune · LoRA vs QLoRA ·
                quantization cost · crossover
  agent         HITL · guardrails · traces · pass^k

  common thread: every choice backed by evals`
}
];

/* ═════════════════════ DECK 7: ADVANCED RAG ═════════════════════ */
const G6 = [
{ s:0, q:"Document intelligence: messy docs → clean JSON",
  lead:"The pipeline: **parse/extract** (OCR vs multimodal) → **prompt + context engineering** (varied phrasing, domain vocabulary) → **schema validation** → **evals**. Dataset: **CUAD** (labelled contracts). **70–90%** of company data is unstructured.",
  p:[
    "OCR + LLM: cheap, but weaker on layout.",
    "Multimodal: page → JSON directly. Better on layout, pricier.",
    "Decide by **accuracy per dollar** on labelled samples.",
    "The same field appears **5 different ways** → examples + a glossary."
  ],
  m:"**Parse → Prompt → Validate → Measure.**",
  f:String.raw`  PDF / scan
      │ parse (OCR or multimodal)
      ▼
  prompt + glossary
      │
      ▼
  schema validation
      │
      ▼
  JSON → field precision / recall`
},
{ s:0, q:"Trust but verify: validation and extraction evals",
  lead:"**Schema check** (fields, types, formats) + **grounding check** (each value has a **quote that exists in the doc**). Then measure **precision** (extracted values that are right) and **recall** (fields in the doc that you found), **per field type**.",
  p:[
    "Allow **null** when a field truly isn't there. Missing ≠ invented.",
    "Failures → **retry with the error** → human review.",
    "The per-field breakdown shows **which fields are hard** (renewal terms: 64% recall).",
    "Those insights are the real result of the project."
  ],
  m:"**Precision = were my answers right? Recall = did I find them all?**",
  f:String.raw`  extracted value
   ├ schema ok?
   └ quote found in source?
         │
  per field:  precision · recall
  renewal_term  78% · 64%  ← hard`
},
{ s:1, q:"Enterprise search: ingestion + retrieval",
  lead:"Answer questions over Slack, email, Jira and Confluence **with citations**. **Ingestion**: chunk → embed → vector DB (keep the metadata). **Retrieval**: keyword → semantic → **hybrid**, plus a **reranker** for precision. Dataset: **Enterprise RAG Bench**.",
  p:[
    "Chunk by **natural boundaries**: threads, tickets, headings.",
    "Keep **source, author, date, permissions** metadata.",
    "BM25 for IDs and names, vectors for meaning, hybrid for both.",
    "Re-chunking = **a full re-index** → decide early, with evals."
  ],
  m:"**Chunk → Embed → Store → Search (hybrid) → Rerank.**",
  f:String.raw`  docs → chunk → embed → vector DB
                              │
  question → hybrid search ───┘
                 │
              rerank → top 5 → LLM`
},
{ s:1, q:"Citations, RAG evals and p95 latency",
  lead:"Label the chunks **[S1], [S2]**, require a **citation for every claim** and **\"I couldn't find it\"** when there's no support, then **verify in code**. Evaluate **factuality** (generation), **context recall + precision** (retrieval), and **p95/p99 latency**.",
  p:[
    "Cited IDs must be a **subset of the retrieved IDs**.",
    "Factuality ↓ with good chunks → prompt/model.",
    "Recall ↓ → chunking, embeddings, hybrid.",
    "Precision ↓ → reranker, filters.",
    "p95 = what **your slowest 5% of users** feel."
  ],
  m:"**No source, no claim.** And **report p95, not the average.**",
  f:String.raw`  answer "... monthly [S2]"
      │ verify: [S2] retrieved? ✓
      ▼
  retrieval:  recall · precision
  generation: factuality
  latency:    p95 · p99`
},
{ s:2, q:"Voice: transcribe, diarize, structure",
  lead:"Meeting audio → **transcription** (compare STT models) → **diarization** (who said what) → **structured record** (decisions, action items, owners). Dataset: **AMI** (100 hours of meetings).",
  p:[
    "Many STT models give the words but **not the speakers**.",
    "Diarization: speaker embeddings → cluster → align with timestamps.",
    "Hard cases: **overlapping speech**, similar voices.",
    "Without speakers, **action items have no owners**."
  ],
  m:"**Hear it → Who said it → What was decided.**",
  f:String.raw`  audio
    │ STT
    ▼
  transcript
    │ diarization
    ▼
  [Priya] I'll send the deck
    │ extract
    ▼
  action items + owners`
},
{ s:2, q:"Batch vs live, and voice evals",
  lead:"**Batch** = after the meeting, most accurate. **Live** = audio chunks as they arrive (streaming STT, incremental diarization), with **TTS output** closing the loop. Evaluate with **WER, DER, a calibrated LLM judge**, and live metrics: **time to first output, words/sec, time to first audio**.",
  p:[
    "WER = (substitutions + deletions + insertions) ÷ reference words.",
    "DER = the time with the wrong, missed or false speaker.",
    "Summary judge: a rubric + **calibration against humans**.",
    "The live metrics decide whether it **feels natural**."
  ],
  m:"**WER for words, DER for speakers, a judge for the summary, speed for live.**",
  f:String.raw`  BATCH  record → STT → diarize → summary
  LIVE   chunk → stream STT → rolling
         summary → TTS

  evals: WER · DER · judge ·
         time to first output · words/s`
},
{ s:3, q:"Sovereign AI: the open-model vs frontier gap",
  lead:"Run an **open-weight model on your own infrastructure** (data never leaves). First measure a **baseline** (Qwen 3 / Gemma, 2–4B) and an **upper bound** (a frontier API). The **gap** drives everything: each optimization is scored by how much of the gap it closes.",
  p:[
    "Datasets: **BillSum** (bill summaries), **PubMedQA** (harder, with fine-tuning data).",
    "It runs on a laptop or a free Colab GPU.",
    "Use the same eval set for both models.",
    "Report the **% of the gap closed** + cost + latency."
  ],
  m:"**Know your floor (the open model) and your ceiling (the frontier API).**",
  f:String.raw`  frontier API  85  ← ceiling
         ▲ gap 23
  open model    62  ← floor
         │
  fine-tune · quantize · serve → close gap`
},
{ s:3, q:"Fine-tune, quantize, serve, and the crossover",
  lead:"**LoRA/QLoRA**: train tiny adapters (QLoRA = a 4-bit base → a cheap GPU). **Quantization**: fewer bits per weight → less memory, with some quality risk. **Serving**: **continuous batching + KV cache** (vLLM). Self-host once you pass the **volume crossover**, where it gets cheaper than API tokens.",
  p:[
    "7B model memory: FP16 ~14 GB, INT8 ~7 GB, 4-bit ~4 GB.",
    "Measure **where** quantization hurts (per category).",
    "Continuous batching = requests join and leave every step → the GPU stays busy.",
    "KV cache = **don't recompute past tokens**.",
    "Crossover = fixed self-host cost ÷ API cost per request."
  ],
  m:"**Adapt (LoRA) → Shrink (quantize) → Share the GPU (batching) → Switch at the crossover.**",
  f:String.raw`  LoRA/QLoRA → better on the task
  quantize   → ¼ memory
  vLLM       → batching + KV cache
  crossover  → where the API $ line meets
               the fixed self-host $`
},
{ s:4, q:"Multi-step agent: ReAct + traces",
  lead:"Build a **ReAct agent** (reason → tool → observe → repeat) on **τ-bench** (retail, airline, telecom, each with tools + policies). **Trace every step**: failures hide mid-run, like a wrong fare picked at step 3 that poisons everything after it.",
  p:[
    "Give it **tools + policy + a goal**.",
    "Log the reasoning, tool + args, result, tokens and latency for every step.",
    "**Replay** failed runs.",
    "Look for loops, repeated calls, policy violations, and fake \"done\" messages."
  ],
  m:"**If you can't see the steps, you can't fix the agent.**",
  f:String.raw`  goal + policy
      │
  reason → tool → observe → (loop)
      │
  trace: step 3 picks wrong fare ✗
         ← root cause`
},
{ s:4, q:"Guardrails, human sign-off and pass^k",
  lead:"Classify tools by **reversibility**. Irreversible (refund, cancel, charge) → **a policy check in code + human sign-off**, logged. Evaluate with **task success** (correct final state), **tool accuracy**, **escalation rate**, and run each task k times: **pass@k** (ever succeeds) vs **pass^k** (always succeeds).",
  p:[
    "The approval shows the **tool, args and reason** → approve / edit / reject.",
    "Escalation rate: too high = useless, too low = risky.",
    "τ-bench checks the **final database state**.",
    "**pass^k** is the production-reliability number, and it **drops as k grows**."
  ],
  m:"**pass@k = CAN it? pass^k = WILL it, every time?**",
  f:String.raw`  irreversible? → policy + human ✓
  ──────────────────────────────────
  run:  1 2 3 4 5
  A     ✓ ✓ ✓ ✓ ✓   pass@5 ✓  pass^5 ✓
  B     ✓ ✗ ✓ ✓ ✗   pass@5 ✓  pass^5 ✗`
},
{ s:5, q:"Work backwards, and show your judgment",
  lead:"Pick your target companies, **research what they build and what they say is hard** (with quotes), and build a **2-week project that mirrors it** on public or synthetic data. In every project, what matters is the **decisions, trade-offs, eval insights and guardrails**, not the code.",
  p:[
    "Sources: job listings, engineering blogs, repos.",
    "Prompt rule: **\"if they've published little, say so\"** (no hallucinated research).",
    "Ask for datasets close to the problem.",
    "AI writes code. **Judgment** is what's rare."
  ],
  m:"**Their problem → your project → your evals → your story.**",
  f:String.raw`  companies → research (quoted pain points)
         │
  2-week mirror project
         │
  evals + decisions + trade-offs
         │
  proof of judgment`
}
];

/* ───────────── RENDER ───────────── */
const $ = id => document.getElementById(id);

/* ═════════════════════ DECK 12: MASTER CHEAT SHEET (ALL 11 TILES) ═════════════════════ */
