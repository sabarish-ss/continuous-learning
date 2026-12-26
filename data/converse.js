const S13 = [
  "1 · Self Introduction",
  "2 · Document Intelligence Engine",
  "3 · Enterprise RAG Chatbot",
  "4 · Evaluation & AutoML",
  "5 · Forecasting & Vision Systems"
];

const D13 = [
{ s:0, q:"How do I introduce myself? (~75 seconds, natural spoken script)",
  lead:"I'm Sabarish — an AI Engineer and Data Scientist based in Bengaluru with around four years of experience turning messy business problems into reliable, production-ready AI and analytics systems.",
  p:[
    "I started out in construction project controls, where I built an automated analytics and Monte Carlo schedule-risk dashboard covering more than three thousand activities on an INR 2,000 crore development — that cut weekly reporting time by forty percent and taught me how to think carefully about uncertainty, deadlines, and real operational decisions.",
    "From there, I moved into retail analytics and applied AI, where I worked on cold-start demand forecasting using vision embeddings and automated store-to-store stock reallocation with Databricks and linear programming, cutting manual planning effort by ninety percent and picking up two Spot Awards along the way.",
    "Today, I focus heavily on applied AI engineering. Instead of just wiring up basic prompt wrappers, I build complete, testable systems — like a reusable hybrid retrieval stack, a multi-agent Document Intelligence Engine that turns meeting audio, emails, and documents into fully traceable specifications, an Enterprise RAG Chatbot with multi-tenancy and semantic caching, and an automated evaluation framework that tracks accuracy, citations, and cost per run before anything ships."
  ],
  m:"Flow to remember: Who I am → Construction roots (40% saved) → Retail AI (90% saved) → Production AI systems today.",
  f:""
},
{ s:1, q:"How do I explain my Document Intelligence Engine?",
  lead:"The problem we set out to solve was pretty painful: business analysts were spending hours listening to long discovery calls, reading scattered email threads, and sifting through reference documents just to piece together formal requirement documents like BRDs, BPDs, and technical specs — and whenever someone asked where a single requirement came from, nobody could trace it back.",
  p:[
    "So I built a multi-agent Document Intelligence Engine using FastAPI, LangGraph, and MCP tools. Instead of asking one giant prompt to do everything, I split the work across focused roles — a planner, a retriever, a writer, and a critic — all sharing the same structured tool layer. On the ingestion side, we process meeting audio with speaker diarization alongside emails and documents, so every generated requirement links directly back to the exact speaker, document, and timestamp.",
    "Around the agent loop, I focused heavily on making it safe to actually use in a team setting. That meant bounded retries, background jobs for long-running processing, LangSmith tracing so we could inspect every step, role-based access controls, secure signed URLs in cloud storage, and a clean Angular review portal where humans stay in the loop to verify and approve outputs before exporting them."
  ],
  m:"Remember the arc: Scattered calls/emails/docs → multi-agent team over MCP → exact speaker & timestamp proof → review portal with guardrails.",
  f:""
},
{ s:2, q:"How do I explain my Enterprise RAG Chatbot and reusable retrieval stack?",
  lead:"Rather than rebuilding search separately for every new AI product, I built one reusable hybrid retrieval stack first — and then powered both the Document Intelligence Engine and our standalone Enterprise RAG Chatbot on top of it.",
  p:[
    "When a user asks a question, we don't rely on vector search alone because embeddings tend to miss exact product codes, acronyms, and IDs. Instead, the stack combines structured Markdown retrieval, dense chunk-level vector search using Milvus with an IVF_FLAT index, BM25 keyword search, and targeted web search when needed. We merge those candidate lists using rank fusion and then run a cross-encoder reranker so the cleanest, most relevant evidence lands at the top for grounded, cited answers.",
    "On the chatbot product side, two engineering choices made a huge difference in production. First, we built multi-tenancy right into the retrieval layer, so every new team could onboard with its own isolated knowledge base and zero data bleed. Second, we added semantic caching — so repeat and near-duplicate questions returned up to ninety percent faster while significantly cutting our LLM spend. And we backed the whole pipeline with retrieval evaluations so we could measure every change instead of guessing."
  ],
  m:"Remember the arc: One shared stack → dense + BM25 + web → rank fusion + rerank → multi-tenancy + semantic cache (90% faster repeats).",
  f:""
},
{ s:3, q:"How do I explain my Reusable AI Evaluation Framework?",
  lead:"One thing I learned quickly is that an AI app that looks great in five manual demos will still silently break the moment you tweak a prompt, change chunking, or swap a model. So I built a reusable evaluation framework that plugs directly into any new AI workflow as a release gate.",
  p:[
    "Every workflow gets a curated offline golden dataset organized by category — so a nice overall average never hides a broken refusal or citation edge case. For checks that are objective, we run deterministic code assertions; for subjective quality like faithfulness and conflicting facts, we use a calibrated LLM-as-a-judge built with Pydantic Evals and tracked in LangSmith.",
    "We also serialize prompts cleanly in YAML and log exact token cost per run in USD across providers like Gemini and AWS Bedrock. That turned slow, subjective manual reviews into fast, repeatable regression gates that catch bad answers, missing citations, and surprise cost spikes before anything reaches users."
  ],
  m:"Remember the arc: Manual demos lie → golden sets by category → code checks + calibrated judge → cost in USD → automated release gate.",
  f:""
},
{ s:3, q:"How do I explain my Self-Service AutoML Console and earlier AI wins?",
  lead:"Outside of LLM and RAG systems, I also built a self-service AutoML console for tabular classification and regression — so teams could take a raw dataset and move all the way to a deployed model without rewriting the same boilerplate every time.",
  p:[
    "It profiles the data automatically, runs EDA-guided cleaning and feature engineering with bounded retries, performs recursive feature selection, logs features into a feature store, and compares tuned pipelines with full experiment history and clean HTML reports. Once you pick the winner, it registers and deploys straight to Vertex AI for batch or online inference.",
    "That same focus on practical, measurable impact carried through my earlier work in retail — where I solved cold-start demand forecasting for new products by matching image and attribute embeddings to historical analogues and reporting P50, P90, and P95 ranges to capture uncertainty, and automated weekly store-to-store stock reallocation using Databricks and linear programming, cutting manual planning effort by ninety percent."
  ],
  m:"Remember the arc: Raw table → EDA + retries → feature store → Vertex AI deploy. Plus retail cold-start uncertainty (P50/P90/P95) and 90% time saved.",
  f:""
},
{ s:4, q:"How do I explain the Workforce Planning and Hazard Scoring systems?",
  lead:"On the operations and utilities side, I worked on two applied systems that combined classical machine learning with LLMs instead of forcing an LLM to do math or guess numbers.",
  p:[
    "The first was a cloud workforce planning platform. It forecasted work-order demand and recommended monthly staffing by area so planners could act ahead of bottlenecks. Instead of letting a chatbot make up staffing totals, we added a text-to-SQL assistant with strict SQL validation — so every natural-language answer was grounded in real database results, while planners kept full control in the interface to review and adjust plans.",
    "The second was a hazard identification and resolution system for field reports combining text and images. We used computer vision models — SAM 3.0 and ResNet in PyTorch — alongside severity heuristics and Random Forest regression to estimate restoration times at P50, P90, and P95. Then the LLM stepped in only at the end to explain those recommendations clearly in plain language for business and field teams."
  ],
  m:"Key takeaway: Let forecasting and SQL do the math. Let vision/ML score the risk. Let the LLM explain the result clearly.",
  f:""
}
];

const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\n/g,"<br>");


/* ═════════════════════ DECK 14: MCP 2026 ═════════════════════ */
