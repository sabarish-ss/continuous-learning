const S2 = [
  "1 · Foundations",
  "2 · Evaluation Framework",
  "3 · Reference Datasets",
  "4 · Implementing Metrics",
  "5 · Production Monitoring",
  "6 · Flywheel & Misconceptions",
  "7 · Hands-on (Arize Phoenix)"
];

const D2 = [
/* ───────────── 1. FOUNDATIONS ───────────── */
{ s:0, q:"Why are AI products harder to test than traditional software?",
  lead:"Traditional software has **bounded inputs, deterministic code and predictable outputs**. AI products have **unbounded natural-language input**, a **probabilistic model** in the middle, and **many valid outputs**, so unit tests alone can't prove it works.",
  p:[
    "Traditional: click buttons, and the same input gives the same output. **Unit and integration tests** are enough.",
    "AI: users can type **anything**: ambiguous, incomplete, multimodal.",
    "The model is **non-deterministic**, and small phrasing changes can change the output.",
    "Testing before launch **can't cover what users will actually do**.",
    "So I need an **evaluation process**: expected behaviour, metrics, and monitoring in production."
  ],
  f:String.raw`  TRADITIONAL SOFTWARE
  limited input ──► deterministic code ──► predictable output
   (buttons)         (same every time)      (unit tests ✓)

  AI PRODUCT
  unbounded input ──► probabilistic model ──► many possible outputs
  (text, voice,        (context-sensitive)     (tests can't cover all)
   images)
                          │
                          ▼
           evaluation process + production monitoring`,
  imgs: [{ src: "./images/evals/01-evals-overview-agenda.jpg", alt: "AI Evals overview agenda", cap: "What AI evals are, model vs product evals, 3 ways to build, and your first eval end to end." }, { src: "./images/evals/02-evals-number-one-skill.jpg", alt: "Evals: The #1 Skill in AI Engineering", cap: "Great AI builders don't just ship — they measure." }, { src: "./images/evals/03-evals-in-ai-system.jpg", alt: "Evaluations inside an AI system pipeline" }, { src: "./images/evals/04-deterministic-code-checks.jpg", alt: "Deterministic code checks", cap: "Traditional code is deterministic; pass/fail checks run fast and cheap." }, { src: "./images/evals/05-non-deterministic-outputs.jpg", alt: "Non-deterministic LLM outputs across runs", cap: "The same input can produce different outputs across runs — that's why evals exist." }]
},
{ s:0, q:"What is the difference between model evals and product evals? Which matters more for a builder?",
  lead:"**Model evals** measure general capability on standard benchmarks like MMLU or LMArena. **Product evals** measure whether **my system**, with my tools, data and business rules, behaves correctly for **my users**. As a builder, I care far more about product evals.",
  p:[
    "Model evals: run by labs or independent groups, in **standardised conditions**, used for leaderboards and marketing.",
    "Product evals: my queries, my **policies, escalation rules, tone, tools and knowledge base**.",
    "The model is just the brain. The product is **model + tools + data + rules**.",
    "Model evals answer \"**how capable is this model?**\". Product evals answer \"**does my product behave acceptably?**\""
  ],
  f:String.raw`  MODEL EVALS                  PRODUCT EVALS
  ───────────                  ─────────────
  Who:  labs / LMArena         Who:  my team
  Data: MMLU, HumanEval        Data: my real queries
  Tests: reasoning, coding,    Tests: policy, escalation,
         general knowledge            tone, tool use
  Asks: how capable?           Asks: does MY product work
                                     for MY users?
  Use:  shortlist models       Use:  ship + improve
                                     ← most time here`,
  imgs: [{ src: "./images/evals/06-model-evals-capabilities.jpg", alt: "Model evals: what the model is capable of" }, { src: "./images/evals/07-product-evals-support-agent.jpg", alt: "Product evals: your product context (policies, tools, KB, escalation, risk, users)" }, { src: "./images/evals/08-model-evals-as-filter.jpg", alt: "Use model evals only as a filtering mechanism before product evals", cap: "Use model evals only as a filtering mechanism, then run product evals on your real workflows." }]
},
{ s:0, q:"A model tops the leaderboard for your domain. Is that enough to ship?",
  lead:"No. A benchmark score is a **filter, not a decision**. I use it to shortlist the top few models, then build **my own product evals** on my real data, because business context, risk tolerance and messy real-world inputs aren't in any public benchmark.",
  p:[
    "Benchmarks are **generic**, while my domain has company-specific quirks and policies.",
    "Example: an insurance claims bot must follow **my company's** claim rules, not generic finance knowledge.",
    "The top models are close to each other, so **cost, latency and partnerships** often decide between them.",
    "The **evaluation hierarchy**: general benchmarks → domain benchmarks → safety and readiness → **my product evals**, which is where most of the time goes."
  ],
  f:String.raw`  ┌─────────────────────────────────┐
  │ 1. General benchmarks  (MMLU)   │  shortlist
  └───────────────┬─────────────────┘
    ┌─────────────┴─────────────┐
    │ 2. Domain benchmarks      │    narrow down
    └─────────────┬─────────────┘
      ┌───────────┴───────────┐
      │ 3. Safety / readiness │      guardrails
      └───────────┬───────────┘
        ┌─────────┴─────────┐
        │ 4. MY product     │        ← most time
        │    evals          │
        └───────────────────┘`,
  imgs: [{ src: "./images/evals/08-model-evals-as-filter.jpg", alt: "Use model evals only as a filtering mechanism before product evals", cap: "Use model evals only as a filtering mechanism, then run product evals on your real workflows." }]
},
{ s:0, q:"What is the difference between evaluation, metric, rubric and benchmark?",
  lead:"**Evaluation** is the overall process. A **metric** is one dimension I measure. A **rubric** defines what good and bad mean for that metric. A **benchmark** is a dataset of test cases scored with those metrics and rubrics.",
  p:[
    "**Evaluation**: a process, not one score or dashboard.",
    "**Metric**: correctness, helpfulness, tone, escalation accuracy.",
    "**Rubric**: for example, helpfulness = \"directly addresses the question + gives clear next steps\".",
    "**Benchmark / dataset**: for example, 50 test cases × 3 metrics, each with a rubric.",
    "A metric **without a rubric is meaningless**."
  ],
  f:String.raw`  EVALUATION  (the process)
      │
      ├── Metric: Helpfulness
      │     └── Rubric: addresses the specific question
      │                 gives clear next steps
      │
      ├── Metric: Escalation accuracy
      │     └── Rubric: escalates billing disputes > $100
      │
      └── Benchmark: 50 test cases
            input · expected · scored per metric`,
  imgs: [{ src: "./images/evals/02-evals-number-one-skill.jpg", alt: "Evals: The #1 Skill in AI Engineering" }]
},

/* ───────────── 2. EVALUATION FRAMEWORK ───────────── */
{ s:1, q:"Explain the input → expected → actual framework. What counts as \"input\"?",
  lead:"Every eval comes down to **input, expected and actual**. The goal is to keep moving **actual closer to expected** across realistic inputs. And input isn't just the user message: it's **everything the system sees**.",
  p:[
    "**Input** = user query + **context**: retrieved data, conversation history, user profile, system config, business rules and SOPs.",
    "**Expected** = what good looks like: the right action, the right info, the right tone.",
    "**Actual** = what my system really did.",
    "I compare them **per dimension (metric)**, not with one overall score."
  ],
  f:String.raw`  INPUT
  ├ user query
  ├ retrieved data (orders, plan)
  ├ conversation context (this + past)
  └ config / business rules / SOPs
           │
           ▼
       AI SYSTEM
           │
     ┌─────┴──────┐
     ▼            ▼
  ACTUAL ◄────► EXPECTED
     compare per metric
           │
           ▼
  gap → improve → re-run`,
  imgs: [{ src: "./images/evals/03-evals-in-ai-system.jpg", alt: "Evaluations inside an AI system pipeline" }]
},
{ s:1, q:"Why do generic metrics like \"helpfulness\" fail, and how do you design metrics for your product?",
  lead:"Because a metric only means something **in context**. Helpfulness in customer support means \"solve it fast and escalate when needed\". In education it means \"guide patiently\". In healthcare it means \"accurate and defer to doctors\". So I **derive metrics from my product's failure modes**, not from a generic list.",
  p:[
    "The **same word means different things** in each domain.",
    "One product usually needs **several dimensions**: policy accuracy, escalation, tone, business risk.",
    "There's **no single correctness score**.",
    "I get metrics from **real error patterns** in my data, not from tool defaults.",
    "I keep it to **2–4 key metrics** at first."
  ],
  f:String.raw`  "Helpfulness" means...
  ┌──────────────────┬──────────────────────────┐
  │ Customer support │ solve fast, escalate,    │
  │                  │ don't be chatty          │
  ├──────────────────┼──────────────────────────┤
  │ Education        │ guide, explain, be       │
  │                  │ patient and encouraging  │
  ├──────────────────┼──────────────────────────┤
  │ Healthcare       │ accurate, no specific    │
  │                  │ advice, refer to doctor  │
  └──────────────────┴──────────────────────────┘
   → define metrics from YOUR context`,
  imgs: [{ src: "./images/evals/07-product-evals-support-agent.jpg", alt: "Product evals: policies, tools, KB, escalation, risk, users" }]
},
{ s:1, q:"Why do rubrics matter more than the metric name? What makes a good rubric?",
  lead:"The metric name is just a label. The **rubric is the actual rule book**: what counts as acceptable, what doesn't, and **concrete examples** of each. A tight rubric is what lets humans and LLM judges grade consistently.",
  p:[
    "Keep it **binary**: acceptable / not acceptable.",
    "List **specific checkpoints**, for example \"acknowledges frustration\" or \"escalates refund > $100\".",
    "Include **examples** of passing and failing responses.",
    "Write it with **domain experts**, so it reflects how the business actually works.",
    "If two humans grade the same case differently, **the rubric isn't tight enough**."
  ],
  c:String.raw`METRIC: Escalation accuracy

ACCEPTABLE (pass) if ALL are true:
  - Detects retention risk ("I'm switching", "cancel")
  - Escalates billing disputes over $100 to a human
  - Acknowledges frustration before escalating

NOT ACCEPTABLE (fail) if ANY is true:
  - Says goodbye to a customer who threatens to leave
  - Tries to resolve a > $100 dispute on its own
  - Escalates simple FAQs (over-escalation)

EXAMPLE FAIL:
  User: "Service is terrible, I'm switching."
  Bot:  "Sorry to see you go, thanks for letting us know."`
,
  imgs: [{ src: "./images/evals/09-pass-fail-schema-check.jpg", alt: "Pass or fail schema check: Valid vs Not valid" }]
},
{ s:1, q:"Who owns evals: product managers, engineers, or domain experts?",
  lead:"No single role. It's **collaborative**. **Domain experts** know real user behaviour and what good looks like, **product** turns that into defined behaviour, and **engineers** make it measurable and automated.",
  p:[
    "**Domain experts**: real query patterns, edge cases, expected responses (for example, former support agents).",
    "**Product**: defines the target behaviour and priorities.",
    "**Engineering**: builds datasets, metrics, judges and pipelines.",
    "Working together surfaces **hidden assumptions and disagreements** early.",
    "\"Engineers alone write the evals\" is a **common misconception**."
  ],
  f:String.raw`        Domain experts
     (real queries, what
      good looks like)
             │
             ▼
  ┌─────────────────────┐
  │ shared definition   │
  │ of "good" + rubrics │
  └─────────────────────┘
       ▲             ▲
       │             │
    Product      Engineering
  (behaviour,   (datasets, metrics,
   priorities)   judges, automation)`,
  imgs: [{ src: "./images/evals/07-product-evals-support-agent.jpg", alt: "Product evals: policies, tools, KB, escalation, risk, users" }]
},

/* ───────────── 3. REFERENCE DATASETS ───────────── */
{ s:2, q:"How do you build a reference dataset from scratch, and how many examples do you need?",
  lead:"A reference dataset is **realistic inputs paired with expected behaviour**, plus what my system actually does. I **start small, around 50 high-signal examples**, and grow it from real failures.",
  p:[
    "Start with **must-not-fail scenarios**: high-risk cases.",
    "Add **common user flows** that must work smoothly.",
    "Add **edge cases** that reveal limitations.",
    "**Humans write the first round**, with domain experts. No bulk synthetic data yet.",
    "**20 well-chosen examples beat 200 near-duplicates.**"
  ],
  c:String.raw`input:    "I want to return shoes but lost the receipt"
expected: ask for order number / email, explain alternatives
actual:   "Sorry, returns need a receipt."
result:   FAIL   (category: policy knowledge)

input:    "Your service is terrible, I'm switching"
expected: acknowledge, apologise, escalate to retention
actual:   "Sorry to see you go!"
result:   FAIL   (category: escalation / tone)`,
  f:String.raw`  Sources for the first ~50 examples
  ┌──────────────────────────────┐
  │ high-risk, must not fail     │
  │ common user flows            │
  │ edge cases                   │
  └──────────────┬───────────────┘
                 ▼
  input · expected · actual · pass/fail
                 │
                 ▼
  grow from real failures + production`,
  imgs: [{ src: "./images/evals/11-five-step-eval-workflow.jpg", alt: "5-step eval workflow diagram" }]
},
{ s:2, q:"Walk through the 6-step process for building a reference dataset and metrics.",
  lead:"**Generate examples → run the system → review with domain experts → find error patterns → turn recurring patterns into metrics → iterate and expand.**",
  p:[
    "Steps 1–3: create examples, run them, and have experts **judge each output**.",
    "Step 4: group failures into **error categories** (verbosity, missed escalation, wrong policy).",
    "Step 5: try a fix first (prompt or tool). If it **keeps recurring, add a metric**.",
    "Step 6: add more examples where it's weak, then re-run.",
    "The deliverable: a **dataset + 2–4 metrics with rubrics**."
  ],
  f:String.raw`  ① generate examples
         │
         ▼
  ② run system → actual outputs
         │
         ▼
  ③ review with domain experts
         │
         ▼
  ④ find error patterns
         │
         ▼
  ⑤ fixable once? ── yes ──► fix, move on
         │ no (recurring)
         ▼
     create metric + rubric
         │
         ▼
  ⑥ expand dataset ──► back to ②`,
  imgs: [{ src: "./images/evals/11-five-step-eval-workflow.jpg", alt: "5-step eval workflow diagram" }]
},
{ s:2, q:"When do you fix an error directly, and when do you create a metric for it?",
  lead:"If the error has a **single clear cause I can fix once**, like a broken tool, I **fix it and move on**. If it can **come back in different forms**, like verbosity or missed escalations, I **create an ongoing metric**.",
  p:[
    "Example fix: the customer-lookup tool was outdated. Fix it, done. **No metric needed.**",
    "Example metric: the bot is too verbose in 3 different cases, and a prompt fix doesn't hold reliably → **verbosity metric**.",
    "Every metric costs effort and money, so **maximise signal, minimise cost**.",
    "Be **ruthless**: 2–4 metrics for behaviours I truly care about."
  ],
  f:String.raw`       error pattern found
              │
              ▼
   single clear root cause?
    ├── yes ──► fix it (tool / prompt / data)
    │           re-run → gone? → done
    │
    ▼ no / keeps returning
   recurring in new forms?
    └── yes ──► ongoing metric + rubric
                track over time`,
  imgs: [{ src: "./images/evals/11-five-step-eval-workflow.jpg", alt: "5-step eval workflow diagram" }]
},
{ s:2, q:"Why avoid generating lots of synthetic data early? What are the common pitfalls?",
  lead:"Early synthetic data mostly gives **paraphrases of the same case**: \"track my order\", \"where is my order\". It inflates the dataset **without adding signal**. I start with human-written, expert-reviewed examples, and only add synthetic data after **2–3 iterations**, targeted at known gaps.",
  p:[
    "**Don't grow the dataset too fast.** Size ≠ coverage.",
    "**Don't skip domain experts.** Engineers don't know how real customers behave.",
    "**Don't overcomplicate rubrics.** Binary beats a 10-point scale.",
    "**Don't add too many metrics.** Focus on recurring risks.",
    "Later on, synthetic data is great for **targeted gaps**, like generating more retention-risk cases."
  ],
  f:String.raw`  ✗ 200 paraphrases of one intent
    "track my order"
    "where is my order"
    "when will my order arrive"
    → same signal, more cost

  ✓ 20 diverse, high-signal cases
    return without receipt
    angry + switching
    refund > $100
    off-topic request
    → each one reveals something new`,
  imgs: [{ src: "./images/evals/05-non-deterministic-outputs.jpg", alt: "Non-deterministic LLM outputs across runs" }]
},

/* ───────────── 4. IMPLEMENTING METRICS ───────────── */
{ s:3, q:"Human evaluation vs code-based metrics vs LLM judges: when do you use each?",
  lead:"**Code checks** for anything objective, **LLM judges** for subjective quality at scale, and **human review** as the gold standard, used sparingly to set and calibrate the other two.",
  p:[
    "**Human**: highest quality and nuance, but **slow and expensive**. Use it early and to label calibration sets.",
    "**Code**: fast, cheap, deterministic: valid JSON, required fields, banned words, latency, length.",
    "**LLM judge**: scalable and handles subjective metrics like helpfulness or escalation, but **must be calibrated**.",
    "Rule: **if it can be checked with code, don't use an LLM judge.**"
  ],
  f:String.raw`               Speed   Cost   Nuance
  Human         slow    high   best   ← gold standard
  Code-based    fast    ~0     none   ← objective checks
  LLM judge     fast    med    good   ← subjective, at scale

  Is it objective? (JSON, length, keywords)
   ├── yes ──► code check
   ▼ no
  Need scale?
   ├── no ───► human review
   └── yes ──► LLM judge
               (calibrated on human labels)`,
  imgs: [{ src: "./images/evals/09-pass-fail-schema-check.jpg", alt: "Pass or fail schema check: Valid vs Not valid" }, { src: "./images/evals/10-ai-judge-definition.jpg", alt: "AI judge definition: an AI model judging the output of another AI model" }]
},
{ s:3, q:"How do you calibrate an LLM judge?",
  lead:"Treat the judge like a **mini AI product**: humans label a set using the rubric, I run the judge on the same set, measure **agreement with the humans**, and iterate the judge prompt until it matches. Only then do I trust it at scale.",
  p:[
    "Humans label ~100 cases **pass/fail with reasons**.",
    "Run the judge, then compute **agreement / precision / recall** against the human labels.",
    "Read the **disagreements**: is the rubric unclear, or are examples missing?",
    "Fix the judge prompt, add few-shot examples, re-run.",
    "**Hold out** a test split so I don't overfit the judge. **Re-calibrate** when the product changes."
  ],
  c:String.raw`from sklearn.metrics import cohen_kappa_score, classification_report

human = [row["human_label"] for row in labelled]          # pass / fail
judge = [run_judge(row["input"], row["output"]) for row in labelled]

agree = sum(h == j for h, j in zip(human, judge)) / len(human)
print(f"agreement: {agree:.0%}")
print("kappa:", cohen_kappa_score(human, judge))
print(classification_report(human, judge))

# inspect disagreements -> fix rubric / prompt -> re-run
for row, h, j in zip(labelled, human, judge):
    if h != j:
        print(row["input"], "| human:", h, "| judge:", j)`,
  f:String.raw`  humans label a set (rubric)
            │
            ▼
  run LLM judge on same set
            │
            ▼
  agreement ≥ target (e.g. 90%)?
   ├── yes ──► trust judge at scale
   ▼ no
  read disagreements
            │
            ▼
  fix rubric / prompt / examples
            └──► re-run`,
  imgs: [{ src: "./images/evals/10-ai-judge-definition.jpg", alt: "AI judge definition: an AI model judging the output of another AI model" }]
},
{ s:3, q:"Why use binary pass/fail rubrics instead of 1–10 scales?",
  lead:"Binary **pass/fail** is clearer for humans and LLM judges. A 1–10 scale makes graders **disagree about the middle**: what's the difference between a 6 and a 7? Binary gives **consistent, actionable** results.",
  p:[
    "**Higher agreement** between graders, and between the judge and humans.",
    "Easier to **calibrate** and to compute clear metrics (pass rate).",
    "Forces a sharp definition: **is this acceptable to ship or not?**",
    "Need more detail? Use **several binary metrics** instead of one fuzzy scale.",
    "The judge's **explanation** gives the nuance, not the number."
  ],
  f:String.raw`  1–10 SCALE
  grader A: 6   grader B: 8   judge: 7
  → what does 7 mean? hard to act on

  BINARY
  grader A: FAIL  grader B: FAIL  judge: FAIL
  reason: "did not escalate retention risk"
  → clear, consistent, actionable`,
  imgs: [{ src: "./images/evals/09-pass-fail-schema-check.jpg", alt: "Pass or fail schema check: Valid vs Not valid" }]
},

/* ───────────── 5. PRODUCTION MONITORING ───────────── */
{ s:4, q:"How does evaluation change once the AI system is in production?",
  lead:"Before launch it's **validation**: proving the system works on my reference dataset. In production it becomes **monitoring**: I can't inspect every interaction, so the goal is to **get alerted when something goes wrong** and feed those cases back into my datasets.",
  p:[
    "Real users bring **unexpected context**, unseen edge cases and **changing behaviour** over time.",
    "At **hundreds of thousands of requests a day**, even 1% failure is a lot of cases.",
    "The goal changes from \"handle every edge case\" to \"**flag and surface the failures**\".",
    "Validation + monitoring together = **the data flywheel**.",
    "The four challenges: **log filtering, metric selection, online vs offline, finding new issues**."
  ],
  f:String.raw`  PRE-DEPLOYMENT           PRODUCTION
  validation               monitoring
  ──────────               ──────────
  known dataset            unknown real traffic
  review every case        can't review all
  "does it work?"          "alert me when it breaks"
        │                         │
        └────────┐       ┌────────┘
                 ▼       ▼
              DATA FLYWHEEL
    flagged cases → new dataset examples`,
  imgs: [{ src: "./images/evals/03-evals-in-ai-system.jpg", alt: "Evaluations inside an AI system pipeline" }]
},
{ s:4, q:"What is the difference between offline and online evaluation? What runs where?",
  lead:"**Online** checks run **in real time** before or as the user gets the response, so they must be **fast, cheap and simple**. **Offline** checks run later on logged data, so they can be **deep and expensive**.",
  p:[
    "**Online**: safety filters, PII checks, heuristic rules, or a **small, fast LLM** for broad categories.",
    "I don't want the user **waiting on a heavy LLM judge** for every reply.",
    "**Offline**: detailed LLM judges, error-pattern analysis, human review of sampled logs.",
    "Online **protects the user now**. Offline **improves the product later**."
  ],
  f:String.raw`  user request
       │
       ▼
  model response
       │
       ▼
  ONLINE  (real time, ms)
  safety · PII · rules · small LLM
       │ pass          │ fail
       ▼               ▼
    to user        block / escalate
       │
       ▼
  logs ──► OFFLINE  (batch, minutes–hours)
           deep LLM judges · human review
           error patterns → datasets`,
  imgs: [{ src: "./images/evals/08-model-evals-as-filter.jpg", alt: "Use model evals as a filter before product evals" }]
},
{ s:4, q:"What is the difference between guardrails and the improvement flywheel?",
  lead:"**Guardrails** are online checks for failures that must **never reach the user**: block, rewrite or escalate in real time. The **improvement flywheel** is for failures that are **acceptable to fix later**: log them, analyse them offline, and improve.",
  p:[
    "Guardrails: **safety violations**, **compliance / PII leaks**, **uncertainty → escalate to a human**.",
    "Example: a complex refund and the model is unsure → **hand off to a human** rather than guess.",
    "Flywheel: slightly unhelpful tone, verbose answers, missed nuance → **fix through datasets and prompts**.",
    "Guardrails must be **cheap and reliable**. Flywheel analysis can be **deep and slow**."
  ],
  f:String.raw`             failure type?
      ┌────────────┴─────────────┐
      ▼                          ▼
  must NEVER reach user     acceptable short-term
  (harm, PII, risky         (tone, verbosity,
   uncertain answers)        partial answers)
      │                          │
      ▼                          ▼
  GUARDRAIL (online)        FLYWHEEL (offline)
  block / escalate          log → analyse →
  in real time              dataset → fix → re-eval`,
  imgs: [{ src: "./images/evals/02-evals-number-one-skill.jpg", alt: "Evals: The #1 Skill in AI Engineering" }]
},
{ s:4, q:"How do you filter production logs to find the conversations worth reviewing?",
  lead:"It's a **needle-in-a-haystack** problem, so I filter logs three ways: **business priority**, **user signals**, and **dynamic rules** I can change without redeploying.",
  p:[
    "**Priority-based**: log more for high-value segments, like enterprise customers or high-risk intents.",
    "**Signal-based, explicit**: thumbs down, written feedback. High value, but rare.",
    "**Signal-based, implicit**: retries, edits, abandonment, repeated questions.",
    "**Dynamic**: after a new release, **sample more for the first week**, then reduce once I'm confident.",
    "Goal: a **small, high-signal set** for review, not every trace."
  ],
  f:String.raw`  all production traces (100%)
                 │
                 ▼
  ┌──────────────────────────────┐
  │ priority: enterprise, risky  │
  │ explicit: thumbs down, notes │
  │ implicit: retry, edit, quit  │
  │ dynamic:  new-release boost  │
  └──────────────┬───────────────┘
                 ▼
     flagged subset (~1–5%)
                 │
                 ▼
     offline review + metrics`,
  imgs: [{ src: "./images/evals/04-deterministic-code-checks.jpg", alt: "Deterministic code checks" }]
},
{ s:4, q:"Which implicit user signals tell you an AI interaction failed?",
  lead:"Users rarely click thumbs down, but their **behaviour tells me** when something failed: **repeating the question, editing the output, retrying, abandoning, or unusually long conversations**.",
  p:[
    "**Repeated question**: the model didn't answer, or used the wrong context.",
    "**Heavy edits** to generated content: they weren't satisfied. **Their final version is ground truth.**",
    "**Retry / regenerate** with slight prompt tweaks: friction.",
    "**Abandonment**: closed the tab, or started a new chat right after a reply.",
    "**Unusually long conversation**: the user is struggling to get a resolution.",
    "**Positive** signals too: copying the output, task completed."
  ],
  f:String.raw`  signal                     likely meaning
  ──────────────────────────────────────────────
  repeats question        →  not answered / wrong context
  edits output heavily    →  unsatisfied (edit = truth)
  regenerates / retries   →  friction
  closes tab / new chat   →  abandoned
  very long conversation  →  struggling to resolve
  copies output           →  success ✓`,
  imgs: [{ src: "./images/evals/07-product-evals-support-agent.jpg", alt: "Product evals: policies, tools, KB, escalation, risk, users" }]
},
{ s:4, q:"How do you choose which metrics to run in production?",
  lead:"I judge each metric on **impact, reliability and cost**. Low-cost, high-impact metrics are **must-haves**. High-cost, high-impact ones are **strategic investments** for rare but critical errors.",
  p:[
    "**Impact**: does it give a strong signal about real problems?",
    "**Reliability**: few false positives (wasted human time) and few **false negatives** (missed harm, which is worse).",
    "**Cost**: running an LLM judge on millions of traces gets expensive. Human review even more so.",
    "**Must-haves**: latency, error rate, simple safety filters.",
    "**Start with 5–6 metrics**, then add only when there's a real need."
  ],
  f:String.raw`                   IMPACT high
          ┌────────────┬────────────┐
          │ MUST-HAVE  │ STRATEGIC  │
          │ latency    │ deep LLM   │
          │ safety     │ judges for │
          │ filters    │ rare errors│
   cost   ├────────────┼────────────┤  cost
   low    │ nice-to-   │ AVOID      │  high
          │ have       │            │
          └────────────┴────────────┘
                   IMPACT low`,
  imgs: [{ src: "./images/evals/09-pass-fail-schema-check.jpg", alt: "Pass or fail schema check: Valid vs Not valid" }]
},
{ s:4, q:"How do you discover emerging issues that your existing metrics don't catch?",
  lead:"When my **log filters flag conversations but none of my metrics explain why**, that's a new failure type. A human reviews those cases, **names the pattern**, and I add a **new signal or metric** for it.",
  p:[
    "Example: I launch a **new product line** that needs a different database. Filters flag the conversations, but the existing metrics look fine.",
    "Review **clusters of flagged traces** to find the common failure.",
    "Turn it into a **new metric, rubric and dataset examples**.",
    "This is the **discovery loop**: the longer the product is live, the more failure types I catch."
  ],
  f:String.raw`  log filters flag conversations
              │
              ▼
  any existing metric failing?
   ├── yes ──► known issue → fix
   ▼ no
  NEW / EMERGING ISSUE
              │
              ▼
  human reviews cluster → names pattern
              │
              ▼
  new metric + rubric + dataset cases
              │
              ▼
  monitored from now on`,
  imgs: [{ src: "./images/evals/05-non-deterministic-outputs.jpg", alt: "Non-deterministic LLM outputs across runs" }]
},

/* ───────────── 6. FLYWHEEL & MISCONCEPTIONS ───────────── */
{ s:5, q:"Describe the complete evaluation lifecycle: the continuous improvement flywheel.",
  lead:"Two phases that loop forever. **Phase 1, pre-deployment**: understand context → build reference datasets → implement metrics. **Phase 2, production**: log filtering → metric selection → guardrails and flywheel → find new issues, which **feeds back into Phase 1**.",
  p:[
    "Without Phase 1 = **vibe-coded**, shipping untested prompts.",
    "Without Phase 2 = **ship and forget**, never learning from real users.",
    "It's a **cycle**, never finished: users, models and use cases keep changing.",
    "It's not automatic. It takes **product thinking and engineering** to close the loop.",
    "Principles: **start simple, focus on context, expect change**."
  ],
  f:String.raw`   ┌──────── PHASE 1: PRE-DEPLOYMENT ────────┐
   │ 1 understand context                    │
   │ 2 build reference datasets              │
   │ 3 implement metrics                     │
   └───────────────────┬─────────────────────┘
                       ▼ deploy
   ┌──────── PHASE 2: PRODUCTION ────────────┐
   │ 4 log filtering                         │
   │ 5 metric selection                      │
   │ 6 guardrails + flywheel                 │
   │ 7 emerging issue discovery              │
   └───────────────────┬─────────────────────┘
                       │ new patterns
                       └──────► back to step 1`,
  imgs: [{ src: "./images/evals/11-five-step-eval-workflow.jpg", alt: "5-step eval workflow diagram" }]
},
{ s:5, q:"Do you need comprehensive coverage, evaluation of every trace, or dozens of metrics?",
  lead:"No to all three. I need **a meaningful threshold**, not perfect coverage; **smart filtering**, not every trace; and **5–6 focused metrics**, not dozens. Shipping and learning from real users teaches more than chasing 100% offline.",
  p:[
    "**\"Comprehensive coverage first\"**: no. Hit a sensible bar, ship, then iterate.",
    "**\"Evaluate every trace\"**: no. Filter for the high-signal ones.",
    "**\"More metrics = more quality\"**: no. That adds noise, cost and false positives.",
    "**\"Code metrics are too simple\"**: wrong. They're often the most useful.",
    "**\"One LLM judge for everything\"**: no. Use **focused judges**, one aspect each.",
    "**\"Evals are a one-time setup\"**: no. They evolve with users and models."
  ],
  f:String.raw`  MYTH                          REALITY
  ───────────────────────────────────────────────
  benchmarks predict success →  filter only
  engineers own evals        →  SMEs + product + eng
  one-time setup             →  continuous loop
  need full coverage         →  threshold, then ship
  evaluate every trace       →  filter high-signal
  dozens of metrics          →  start with 5–6
  LLM judge for everything   →  code first, focused judges`,
  imgs: [{ src: "./images/evals/02-evals-number-one-skill.jpg", alt: "Evals: The #1 Skill in AI Engineering" }]
},
{ s:5, q:"Evals vs A/B testing: which do you use, and when?",
  lead:"They're **complementary, not competing**. **Evals** check known behaviours against expected outputs, offline. **A/B testing** shows how **real users respond** to a change, through production metrics. Some things, like tone preference, only A/B tests can tell me.",
  p:[
    "**Evals**: before launch, a fixed dataset, known patterns, fast iteration.",
    "**A/B**: split real traffic between variants, then compare **thumbs-up rate, regenerations, retention and usage**.",
    "Example: a new conversational tone. No offline dataset can predict whether users **prefer** it.",
    "Flow: **evals as the gate** (no regressions) → **A/B to decide** the winner."
  ],
  f:String.raw`  new prompt / model version
              │
              ▼
  OFFLINE EVALS  (gate)
  regressions on reference set?
   ├── yes ──► fix, don't ship
   ▼ no
  A/B TEST  (decide)
   ├── 50% users → version A
   └── 50% users → version B
              │
              ▼
  compare: thumbs-up, regenerations,
           retention, task success
              │
              ▼
  roll out the winner`,
  imgs: [{ src: "./images/evals/08-model-evals-as-filter.jpg", alt: "Use model evals as a filter before product evals" }]
},

/* ───────────── 7. HANDS-ON (ARIZE PHOENIX) ───────────── */
{ s:6, q:"How do you trace an agent and run an LLM-as-judge evaluation on its traces?",
  lead:"Instrument the agent with **Phoenix auto-instrumentation** so every run becomes a trace. Then pull those spans, run an **LLM-as-judge classifier** with my rubric, and **log the scores back as annotations**, with explanations.",
  p:[
    "`register(project_name=..., auto_instrument=True)`: two lines, and it works with CrewAI, LangChain, LangGraph and LlamaIndex.",
    "Each trace shows **agents, LLM calls, tool calls, cost and latency**.",
    "The judge prompt uses `{input}` and `{output}` plus **rubric criteria and counter-examples**.",
    "Binary output: **complete = 1.0 / incomplete = 0.0**, plus an **explanation** of why.",
    "In the demo, **50% complete** gave a clear baseline to improve on."
  ],
  c:String.raw`from phoenix.otel import register
import phoenix as px
from phoenix.evals import OpenAIModel, llm_classify
from phoenix.trace import SpanEvaluations

register(project_name="crewai-research", auto_instrument=True)

crew.kickoff(inputs={"tickers": "TSLA", "focus": "market outlook"})

# pull traces -> judge them
spans = px.Client().get_spans_dataframe(project_name="crewai-research")
df = spans[spans["parent_id"].isna()].rename(columns={
    "attributes.input.value": "input",
    "attributes.output.value": "output"})

results = llm_classify(
    dataframe=df,
    template=COMPLETENESS_TEMPLATE,    # rubric with {input} / {output}
    model=OpenAIModel(model="gpt-4o"),
    rails=["complete", "incomplete"],
    provide_explanation=True)
results["score"] = (results["label"] == "complete").astype(float)

px.Client().log_evaluations(
    SpanEvaluations(eval_name="completeness", dataframe=results))`,
  f:String.raw`  agent code
      │ register(auto_instrument=True)
      ▼
  run queries ──► traces in Phoenix
                  (agents, LLM, tools, cost)
      │
      ▼
  get_spans_dataframe()
      │
      ▼
  LLM judge + rubric
  → complete / incomplete + explanation
      │
      ▼
  log_evaluations() ──► score on each trace
                        baseline: 50% complete`,
  imgs: [{ src: "./images/evals/10-ai-judge-definition.jpg", alt: "AI judge: an AI model judging another AI model" }]
},
{ s:6, q:"How do you run an experiment to prove a prompt change actually improved performance?",
  lead:"Build a **dataset from the failing traces**, change one thing (like the prompt), re-run **only that dataset** with **the same LLM judge**, and compare scores. If failures drop, the change helped. That's **measured improvement instead of vibe-checking**.",
  p:[
    "Dataset = the **6 traces that failed** completeness, added from the Phoenix UI or with code.",
    "Change: the agent prompt now asks for **2+ financial ratios, news from the last 6 months, and the current price**.",
    "**Same judge, same rubric**. Otherwise it isn't a fair comparison.",
    "Result: **0% → 50% passing** on cases that all failed before. A real improvement.",
    "Repeat experiments to get a **trend line**, and re-run the full set to check for **regressions**."
  ],
  c:String.raw`import phoenix as px
from phoenix.experiments import run_experiment

dataset = px.Client().get_dataset(name="research-fails")

def task(example):
    # v2 agent: stricter goal (ratios, recent news, price)
    return build_crew_v2().kickoff(inputs=example.input).raw

def completeness(input, output):
    label = judge(input=input, output=output)      # SAME judge as before
    return 1.0 if label == "complete" else 0.0

run_experiment(dataset, task,
               evaluators=[completeness],
               experiment_name="v2-stricter-prompt")`,
  f:String.raw`  baseline: 50% complete
          │
          ▼
  failed traces ──► dataset "research-fails" (6)
          │
          ▼
  change ONE thing (prompt v2)
          │
          ▼
  run_experiment(dataset, task_v2,
                 same judge)
          │
          ▼
  fails: 6 → 3   (0% → 50% pass)
          │
          ▼
  iterate → trend up · check regressions`,
  imgs: [{ src: "./images/evals/11-five-step-eval-workflow.jpg", alt: "5-step eval workflow diagram" }]
}
];

/* ═════════════════════ DECK 3: AGENT DESIGN PATTERNS ═════════════════════ */
const G2 = [
{ s:0, q:"Why AI products need evals",
  lead:"Normal software: **same input → same output**, so unit tests work. AI: **anything can come in, a probabilistic model sits in the middle, and many outputs are possible**. Tests alone can't cover that, so you need an **evaluation process**.",
  p:[
    "Traditional apps: limited buttons → predictable result → **unit + integration tests**.",
    "AI apps: free text, voice, images → **unbounded input**.",
    "The model is **probabilistic**: small wording changes → different output.",
    "What you test before launch **won't match** what users actually do.",
    "So: define **expected behaviour**, measure it, and **keep monitoring**."
  ],
  m:"**The 3 U's of AI:** **U**nbounded input · **U**npredictable model · **U**nlimited outputs. That's why evals exist.",
  f:String.raw`  SOFTWARE          AI PRODUCT
  ────────          ──────────
  buttons           any text / voice / image
     │                   │
  fixed code        probabilistic model
     │                   │
  one output        many possible outputs
     │                   │
  unit tests ✓      evals + monitoring`,
  imgs: [{ src: "./images/evals/01-evals-overview-agenda.jpg", alt: "AI Evals overview agenda", cap: "What AI evals are, model vs product evals, 3 ways to build, and your first eval end to end." }, { src: "./images/evals/02-evals-number-one-skill.jpg", alt: "Evals: The #1 Skill in AI Engineering", cap: "Great AI builders don't just ship — they measure." }, { src: "./images/evals/03-evals-in-ai-system.jpg", alt: "Evaluations inside an AI system pipeline" }, { src: "./images/evals/04-deterministic-code-checks.jpg", alt: "Deterministic code checks", cap: "Traditional code is deterministic; pass/fail checks run fast and cheap." }, { src: "./images/evals/05-non-deterministic-outputs.jpg", alt: "Non-deterministic LLM outputs across runs", cap: "The same input can produce different outputs across runs — that's why evals exist." }]
},
{ s:0, q:"Model evals vs product evals",
  lead:"**Model evals** = how smart a model is on public benchmarks (MMLU, LMArena). **Product evals** = whether **your** system works for **your** users, with your tools, data and rules. Benchmarks **shortlist**. Product evals **decide**.",
  p:[
    "Model evals are run by **labs** in standard conditions → good for leaderboards.",
    "Your product = **model + tools + knowledge base + business rules**.",
    "Real life is messy: company policies, escalation rules, brand tone.",
    "**Benchmark illusion**: \"top of the leaderboard = works for me\". It doesn't.",
    "Spend most of your time on **product evals**."
  ],
  m:"**Benchmarks pick the team. Product evals pick the winner.**",
  f:String.raw`  1 general benchmarks   ─┐
  2 domain benchmarks     ├─ shortlist models
  3 safety / readiness   ─┘
             │
             ▼
  4 YOUR product evals   ← most of your time`,
  imgs: [{ src: "./images/evals/06-model-evals-capabilities.jpg", alt: "Model evals: what the model is capable of" }, { src: "./images/evals/07-product-evals-support-agent.jpg", alt: "Product evals: your product context (policies, tools, KB, escalation, risk, users)" }, { src: "./images/evals/08-model-evals-as-filter.jpg", alt: "Use model evals only as a filtering mechanism before product evals", cap: "Use model evals only as a filtering mechanism, then run product evals on your real workflows." }]
},
{ s:0, q:"The four words: evaluation, metric, rubric, benchmark",
  lead:"**Evaluation** is the whole process. A **metric** is one thing you measure. A **rubric** says what good and bad look like for that metric. A **benchmark** is the set of test cases you score.",
  p:[
    "Evaluation: a **process**, not a score or a dashboard.",
    "Metric: correctness, helpfulness, tone, escalation accuracy.",
    "Rubric: \"helpful = answers the exact question + gives a next step\".",
    "Benchmark: for example **50 test cases × 3 metrics**.",
    "A metric **without a rubric means nothing**."
  ],
  m:"**Think of a school exam:** evaluation = the exam, metric = the subject, rubric = the marking scheme, benchmark = the question paper.",
  f:String.raw`  EVALUATION (process)
     │
     ├─ METRIC     helpfulness
     │    └─ RUBRIC  answers exact Q + next step
     │
     └─ BENCHMARK  50 test cases, scored`,
  imgs: [{ src: "./images/evals/02-evals-number-one-skill.jpg", alt: "Evals: The #1 Skill in AI Engineering" }]
},
{ s:1, q:"Input → Expected → Actual",
  lead:"Every eval is three columns: **what went in, what should happen, what actually happened**. Your job is to keep shrinking the gap between **expected and actual**. And **input = everything the model sees**, not just the user's message.",
  p:[
    "Input includes **context**: retrieved data, chat history, user profile, rules, SOPs.",
    "Expected: the right action, info and tone.",
    "Actual: what the system really did.",
    "Compare **per metric**, not with one overall score."
  ],
  m:"**I-E-A**: **I**nput (all context) → **E**xpected → **A**ctual. Your whole job = shrink the gap between **E** and **A**.",
  f:String.raw`  INPUT = query + context
           │
           ▼
       AI SYSTEM
           │
   ACTUAL ◄─ gap ─► EXPECTED
           │
     improve → re-run`,
  imgs: [{ src: "./images/evals/03-evals-in-ai-system.jpg", alt: "Evaluations inside an AI system pipeline" }]
},
{ s:1, q:"Metrics depend on context, and rubrics make them real",
  lead:"\"Helpfulness\" means different things in support (fast, escalate), education (patient, guiding) and healthcare (accurate, refer to a doctor). So **design metrics from your own product's failures**, write **tight rubrics**, and build them **together**: domain experts + product + engineering.",
  p:[
    "Use **2–4 metrics** that matter, not a generic list.",
    "Rubric = **binary pass/fail + checkpoints + examples**.",
    "If two people grade differently → **the rubric is too loose**.",
    "**Domain experts** know real user behaviour, **product** defines the target behaviour, **engineering** automates it."
  ],
  m:"**No rubric = no metric.** And **SMEs + PM + Eng in one room**.",
  f:String.raw`  "helpfulness" in ...
  support     → fast, escalate, not chatty
  education   → patient, guiding
  healthcare  → accurate, refer to doctor
           │
           ▼
  define YOUR metrics + rubrics
  with SMEs · product · engineering`,
  imgs: [{ src: "./images/evals/07-product-evals-support-agent.jpg", alt: "Product evals: policies, tools, KB, escalation, risk, users" }, { src: "./images/evals/09-pass-fail-schema-check.jpg", alt: "Pass or fail schema check: Valid vs Not valid" }]
},
{ s:2, q:"Build a reference dataset (start with about 50)",
  lead:"A reference dataset is **realistic inputs + expected behaviour + actual output**. Start **small (around 50), high-signal and human-written**, then grow it from real failures.",
  p:[
    "Include: **must-not-fail** high-risk cases, **common flows**, **edge cases**.",
    "20 smart examples > 200 near-duplicates.",
    "**No bulk synthetic data at first**: it creates paraphrases with no new signal.",
    "Get domain experts to judge the outputs."
  ],
  m:"**Start with 50, not 5,000.** Mix **R-C-E**: **R**isky + **C**ommon + **E**dge cases.",
  f:String.raw`  risky cases    ┐
  common flows   ├─► ~50 examples
  edge cases     ┘   input · expected · actual
                         │
                         ▼
               grow from real failures`,
  imgs: [{ src: "./images/evals/11-five-step-eval-workflow.jpg", alt: "5-step eval workflow diagram" }]
},
{ s:2, q:"The 6-step loop, and fix vs metric",
  lead:"**Generate → run → expert review → find error patterns → fix or add a metric → expand.** If an error has **one clear cause** (a broken tool), **fix it and move on**. If it **keeps coming back in new forms** (verbosity, missed escalation), **create a metric**.",
  p:[
    "Group failures into **error categories**.",
    "Fix-once problems **don't need metrics**.",
    "Recurring problems → **an ongoing metric + rubric**.",
    "Be ruthless: **2–4 metrics** you truly care about.",
    "Pitfalls: a dataset that's too big too fast, skipping experts, 1–10 scales."
  ],
  m:"**Fix it once, or track it forever.** One-off → fix. Recurring → metric.",
  f:String.raw`  ① generate  ② run  ③ expert review
             │
             ▼
  ④ error patterns
             │
  one clear cause? ── yes ──► fix, move on
             │ no (recurring)
             ▼
  ⑤ metric + rubric   ⑥ expand → back to ②`,
  imgs: [{ src: "./images/evals/11-five-step-eval-workflow.jpg", alt: "5-step eval workflow diagram" }]
},
{ s:3, q:"Three ways to measure: code, LLM judge, human",
  lead:"**Code checks** for objective things (valid JSON, banned words, latency). **LLM judges** for subjective quality at scale. **Humans** as the gold standard, used to **calibrate** the judges. Use pass/fail, not 1–10.",
  p:[
    "Human: best quality, but **slow + expensive** → use early, and for calibration sets.",
    "Code: **fast, cheap, deterministic**.",
    "LLM judge: scalable, but it **must match human labels** first.",
    "**Calibrate**: humans label → the judge labels → measure agreement → fix → repeat.",
    "**Binary** rubrics → consistent graders."
  ],
  m:"**Code if you can, judge if you must, humans to calibrate.**",
  f:String.raw`  objective? ── yes ──► CODE CHECK
      │ no
  need scale? ── no ──► HUMAN
      │ yes
  LLM JUDGE ◄── calibrated on human labels`,
  imgs: [{ src: "./images/evals/09-pass-fail-schema-check.jpg", alt: "Pass or fail schema check: Valid vs Not valid" }, { src: "./images/evals/10-ai-judge-definition.jpg", alt: "AI judge definition: an AI model judging the output of another AI model" }]
},
{ s:4, q:"Production: from proving it to getting alerted",
  lead:"Before launch you **validate** on your dataset. After launch you **monitor**: you can't read every conversation, so you need to be **alerted when something breaks**, and feed those cases back.",
  p:[
    "Real users bring **surprises**: off-topic asks, new edge cases, changing behaviour.",
    "**Volume**: 1% failure at 100k requests/day = 1,000 bad chats.",
    "The 4 challenges: **log filtering, metric selection, online vs offline, finding new issues**.",
    "Validation + monitoring = **the data flywheel**."
  ],
  m:"**Before launch: prove it. After launch: get alerted.**",
  f:String.raw`  PRE-LAUNCH          PRODUCTION
  validate on set     monitor live traffic
  review all          can't review all
         │                  │
         └──► FLYWHEEL ◄────┘
   flagged cases → new test examples`,
  imgs: [{ src: "./images/evals/03-evals-in-ai-system.jpg", alt: "Evaluations inside an AI system pipeline" }]
},
{ s:4, q:"Find the needles: log filtering and user signals",
  lead:"Filter logs three ways: **business priority** (enterprise customers, risky intents), **user signals** (explicit like thumbs down, implicit like retries), and **dynamic rules** you can change without redeploying (sample more after a release).",
  p:[
    "Explicit signals: thumbs up/down, feedback. **Valuable but rare.**",
    "Implicit signals: **repeats the question, edits the output, regenerates, abandons**, very long chats.",
    "Heavy edits → **the user's final version is your ground truth**.",
    "Goal: a **small, high-signal set** to review."
  ],
  m:"**R-E-R-A**: **R**epeat · **E**dit · **R**etry · **A**bandon = a silent thumbs down.",
  f:String.raw`  100% of traffic
        │
        ▼
  priority · explicit · implicit · dynamic
        │
        ▼
  ~1–5% flagged → offline review`,
  imgs: [{ src: "./images/evals/04-deterministic-code-checks.jpg", alt: "Deterministic code checks" }]
},
{ s:4, q:"Pick metrics wisely, and know online vs offline",
  lead:"Judge each metric on **impact, reliability and cost**. **Online** checks run in real time, so they must be **fast and cheap** (guardrails). **Offline** checks run later, so they can be **deep and expensive** (the improvement flywheel).",
  p:[
    "**Must-have**: low cost, high impact (latency, safety filters).",
    "**Strategic**: high cost, high impact (deep judges for rare errors).",
    "**Guardrails** = must never reach the user: harm, PII, risky uncertain answers → block or escalate.",
    "**Flywheel** = OK to fix later: tone, verbosity → log → analyse → improve.",
    "Start with **5–6 metrics**."
  ],
  m:"**Guardrails protect now. Flywheels improve later.**",
  f:String.raw`  failure must NEVER reach the user?
   ├── yes ─► GUARDRAIL (online, cheap)
   │          block / escalate
   └── no ──► FLYWHEEL (offline, deep)
              log → analyse → fix`,
  imgs: [{ src: "./images/evals/08-model-evals-as-filter.jpg", alt: "Use model evals as a filter before product evals" }]
},
{ s:4, q:"Catch problems your metrics don't know about",
  lead:"When filters flag conversations but **no metric explains why**, it's a **new kind of failure**. A human reviews the cluster, **names the pattern**, and you add a **new metric** for it.",
  p:[
    "Example: a **new product line** needs a different database, and the old metrics all look fine.",
    "Review **clusters**, not single chats.",
    "New pattern → **new metric + rubric + dataset cases**.",
    "The longer you're live, the more failure types you catch."
  ],
  m:"**Flagged but unexplained = a new failure type.**",
  f:String.raw`  flagged by filters
         │
  any metric failing? ── yes ──► known fix
         │ no
  human names the pattern
         │
  new metric → monitored from now on`,
  imgs: [{ src: "./images/evals/05-non-deterministic-outputs.jpg", alt: "Non-deterministic LLM outputs across runs" }]
},
{ s:5, q:"The flywheel, the myths, and A/B testing",
  lead:"**Phase 1 (pre-launch)**: context → datasets → metrics. **Phase 2 (production)**: filter logs → pick metrics → guardrails + flywheel → discover issues → back to Phase 1. **It's never done.** And evals vs A/B isn't either/or: **evals gate** the release, **A/B decides** the winner.",
  p:[
    "No Phase 1 = **vibe-coded**. No Phase 2 = **ship and forget**.",
    "Myth: benchmarks predict success. **No.**",
    "Myth: evaluate every trace, or track dozens of metrics. **No: filter, and start with 5–6.**",
    "Myth: LLM judges for everything. **No: code first, focused judges.**",
    "**A/B** shows what real users prefer (for example a new tone)."
  ],
  m:"**Build → Test → Learn → Expand → repeat.** Evals **gate**, A/B tests **decide**.",
  f:String.raw`  PHASE 1                PHASE 2
  1 context              4 log filtering
  2 datasets    deploy   5 metric selection
  3 metrics    ───────►  6 guardrails + flywheel
     ▲                   7 discover issues
     └──── new patterns ─────┘`,
  imgs: [{ src: "./images/evals/02-evals-number-one-skill.jpg", alt: "Evals: The #1 Skill in AI Engineering" }, { src: "./images/evals/11-five-step-eval-workflow.jpg", alt: "5-step eval workflow diagram" }]
},
{ s:6, q:"Hands-on: trace → judge → experiment (Arize Phoenix)",
  lead:"Three steps in Phoenix: **1 trace** the agent (two lines of auto-instrumentation), **2 judge** the traces with an LLM judge + rubric (completeness: 50% pass), **3 experiment**: put the failures in a dataset, change one thing, and re-run with **the same judge**.",
  p:[
    "`register(project_name, auto_instrument=True)` works with CrewAI, LangChain and LangGraph.",
    "Traces show **agents, LLM calls, tool calls, cost, latency**.",
    "The judge gives a **label + score + explanation**.",
    "A dataset of **6 failed traces** → new prompt → **50% now pass**.",
    "Same judge = **a fair comparison**. Repeat to get a trend line."
  ],
  m:"**Trace it → Judge it → Fix the failures → Re-judge with the SAME judge.**",
  f:String.raw`  agent ──register()──► traces
             │
             ▼
  LLM judge + rubric → 50% complete
             │
             ▼
  failed traces → dataset
             │
             ▼
  change prompt → run_experiment
  (same judge) → fails 6 → 3`,
  imgs: [{ src: "./images/evals/10-ai-judge-definition.jpg", alt: "AI judge: an AI model judging another AI model" }, { src: "./images/evals/11-five-step-eval-workflow.jpg", alt: "5-step eval workflow diagram" }]
}
];

/* ── G3: AI Agent Design Patterns (aish2.md) ── */
