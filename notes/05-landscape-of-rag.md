# Understanding the Landscape of RAG: Study Sheet

> Source: *Scaler AIML session script, "Understanding the Landscape of RAG"* (`rag.html`, ~100 minutes, hands-on). Every example below comes from that page.
>
> **One line:** "Give the AI the right notes before it answers, and make sure they're the **right** ones."

```text
 1 Why this matters ............ having files isn't enough (confident, cited, WRONG)
 2 The three steps of RAG ...... retrieve → augment → generate
 3 Gemini Notebook ............. RAG over YOUR documents, with citations
 4 Perplexity + NoteGPT ........ RAG over the LIVE WEB, and over ONE LONG VIDEO
 5 Grounded vs ungrounded ...... same question, three tools, one false premise
 6 Mini build .................. ship a shared notebook, or a reusable Space
 7 Wrap-up ..................... pick the right tool, key takeaways
```

---

## The whole topic in one flowchart

> Read top to bottom. This is **one question** to an AI that has documents, from the question to an answer you can trust. Every box points to a section below.

```text
┌─ 1 A QUESTION ARRIVES ─────────────────────────────────────────────
│  "What's Arjun Rathi's workload trend over his last 6 reports?"
└──────┬─────────────────────────────────────────────────────────────
       ▼
◊ Does the AI have ANY sources to draw from?
│   └─ no ─► UNGROUNDED: answers from training data (cutoff), may hallucinate
│             ("Silent Seam" setting, "ProStrike Vortex X9" bat, ICC "Golden Arm")
▼ yes  (memory is NOT retrieval: a Gem/Project remembers its JOB,
        not which file to open)
┌─ 2 RETRIEVE ───────────────────────────────────────────────────────
│  search EVERY uploaded source for the chunks that actually match
└──────┬─────────────────────────────────────────────────────────────
       ▼
◊ Did retrieval return ALL the relevant chunks?
│   └─ no ─► THE RETRIEVAL BUG: 1 stale report (12 Aug) instead of all 5
│             answer is cited, so it LOOKS verified, but it is incomplete ❌
▼ yes
┌─ 3 AUGMENT ────────────────────────────────────────────────────────
│  put the retrieved chunks IN FRONT of the question:
│  "Here are the five relevant passages. Now answer using only these."
└──────┬─────────────────────────────────────────────────────────────
       ▼
◊ Is the answer actually in the sources?
│   └─ no ─► a grounded tool REFUSES: "The sources don't contain information
│             about that topic."  ("I don't know" is a feature)
▼ yes
┌─ 4 GENERATE ───────────────────────────────────────────────────────
│  answer anchored to specific text, with a citation for every number
└──────┬─────────────────────────────────────────────────────────────
       ▼
┌─ 5 VERIFY BEFORE IT REACHES THE COACH ─────────────────────────────
│  click the citations · check the source domain (a citation is not credibility)
│  spot-check transcript timestamps · test false premises
└────────────────────────────────────────────────────────────────────
 Choose the tool by the SHAPE of the source:
   your files → Gemini Notebook · live web → Perplexity (a Space if recurring)
   a video → NoteGPT
```

**How to read it:**

| Box | What's happening | Why it matters | Section |
|---|---|---|---|
| Ungrounded branch | No sources, so the model invents | The classic hallucination | §1 |
| 2 Retrieve | Search all sources for matching chunks | **The step that failed** in the opening bug | §2 |
| Incomplete retrieval | Right file type, wrong/missing files | A cited wrong answer is more dangerous than an honest guess | §1 |
| 3 Augment | Chunks placed in front of the question | The model answers from what it's handed | §2 |
| Refusal | Not in sources, so decline | A grounded tool that refuses beats a clever one that lies | §3 |
| 4 Generate | Answer with citations | Every claim is checkable in one click | §3 |
| 5 Verify | Check citations, domains, premises | Citations are the safety net | §4, §5 |

---

## 1 · Why this matters: having files isn't enough

**The opening failure (analyst → team channel):** asked about Arjun Rathi's workload trend across the last 6 reports, the assistant "confidently gave me numbers from ONE old report from August and ignored the four newer ones … sitting right there in the uploaded files."

> A **confident, cited, wrong answer** is more dangerous than an honest guess, because **it looks verified**.

- Assistants can now have **rules** (a system prompt) and **persistent memory** (a Gemini Gem, a Claude Project, an AI Studio playground).
- They can keep following their rules and cite a source exactly as they should, and **still cite the wrong one**.
- **That's not a memory problem. It's a retrieval problem.**

*Analogy:* a brilliant analyst with perfect memory, handed a filing cabinet with **forty folders**. Ask a question that spans five of them, and there's no guarantee they open the right five. They might grab the first folder their hand lands on.

```text
 NO CONTEXT (ungrounded)                 WITH CONTEXT (grounded)
   question ─► model ─► invented facts     question ─► retrieve ─► model ─► cited answer
   zero grounding, maximum confidence      looks solved, BUT can still be wrong:
   "Silent Seam" app setting  X            the file existed, it just wasn't the file
   "ProStrike Vortex X9" bat  X            that got pulled forward
   ICC "Golden Arm" award     X
```

**SIM 1: the retrieval bug, live**

| | One stale report (faulty retrieval) | All five reports (correct retrieval) |
|---|---|---|
| Context retrieved | 12 Aug: 340 deliveries, safe (the other four never pulled) | 12 Aug 340 safe · 19 Aug 410 approaching limit · 26 Aug **465 flagged** · 2 Sep 300 flag lifted · 9 Sep 380 safe |
| Answer | "Rathi logged 340 deliveries this week, within safe limits." | Load rose 340 → 465 (12–26 Aug) and triggered a flag; lifted by 2 Sep after a lighter week (300); since stabilised around 380 |
| Verdict | Real citation, but only the oldest report. No trend, no flag. **Confidently incomplete** ❌ | Cites all five, shows the trend including the flag and its resolution ✅ |

**Same bug at scale:**
- **Air Canada** lost its tribunal case.
- **Amazon Q (2024)** hallucinated AWS security policies and leaked internal documents.
- **NYC's MyCity chatbot (2024)** told business owners it was legal to fire workers for reporting sexual harassment.
- Enterprise "chat with your Confluence" deployments fail in week 2.
- **Every IDE assistant** (Cursor, Copilot, Claude Code) does RAG over your repo and has the same "which chunk gets pulled" problem. Cursor retrieves the handful of most relevant files, not the whole repo.
- **Every "chat with your PDF" product** lives or dies on retrieval quality.

---

## 2 · The three steps of RAG ★

```text
 QUESTION: "What's Arjun Rathi's workload trend over his last 6 reports?"
      ▼
 1 RETRIEVE ... search EVERY uploaded report; pull the chunks that mention Rathi
                and workload (not whichever report is first alphabetically)
                ← the step that FAILED: it took the August report and stopped
      ▼
 2 AUGMENT .... stuff those chunks IN FRONT of the question:
                "Here are the five relevant passages. Now answer using only these."
      ▼
 3 GENERATE ... answer from those passages, anchored to specific text,
                citing exactly which report each number came from
```
A Gem or Project gives an assistant a permanent memory of its job. **Retrieval is how it finds the right page before it speaks.**

**SIM 3: the shape of a RAG prompt**
```text
 WHAT WENT WRONG                           WHAT SHOULD HAPPEN
 CONTEXT:                                  CONTEXT:
   12 Aug: 340 deliveries, safe              12 Aug: 340 deliveries, safe
                                             19 Aug: 410, approaching limit
                                             26 Aug: 465, flagged
                                             2 Sep:  300, flag lifted
                                             9 Sep:  380, safe
 QUESTION: Rathi's trend, last 6 reports?  QUESTION: Rathi's trend, last 6 reports?
 Same model, same question. Only the context the model was HANDED changed.
```

**Flowchart: which step failed?**
```text
 A wrong answer came out of a RAG system
        ▼
◊ Were the right chunks missing from the context the model received?
│   └─ yes ─► RETRIEVE failed (the opening bug: 1 of 5 reports)
▼ no
◊ Were the right chunks retrieved but mangled when added to the prompt?
│   └─ yes ─► AUGMENT failed
▼ no
◊ Did the model have the right context and still answer badly?
│   └─ yes ─► GENERATE failed
▼
 Trap: "the citation rule was missing" is wrong here. The citation rule WORKED:
 it correctly cited the one report it was given. The search that fed it failed.
```

**Tool analogies:**
| Tool | One-line analogy |
|---|---|
| Gemini Notebook | A specialist analyst who only reads from **your own filing cabinet** |
| Perplexity | A scout permanently plugged into **today's news wire** |
| NoteGPT | Someone who sits through the full **90-minute press conference** so you don't have to |

All three are **no-code**: upload or paste, then ask. ⚠️ None of them show you the retrieval settings (**chunk size, how many passages per question**). That's deliberate. If you build RAG yourself with an LLM API, those hidden settings are what you configure by hand.

---

## 3 · Tool demo: Gemini Notebook ★

**What it is:** Google's grounding tool (notebooklm.google.com). You upload **PDFs, Google Docs, websites, YouTube URLs, or pasted text**, and it builds a private assistant that answers **only from those sources**, with citations to the exact passage.
- **No open web, no general training data** when answering.
- If the answer isn't in your sources, **it says so**.
- **Free** with a Google account.

| Use Gemini Notebook when… | Just use a Claude Project or Gem when… |
|---|---|
| You have a large, specific pile of documents | A small, curated knowledge base is enough |
| You need citations you can verify before it reaches the coach | You're brainstorming or drafting |
| The topic is domain-specific (a player's history, a workload archive) | The topic is broad guidance already in the instructions |
| Answers must **never** be made up | Approximate is okay |

**Demo steps:**
```text
 1 OPEN ......... notebooklm.google.com → sign in → "+ Create new"
 2 NAME ......... "Scouting Intelligence Notebook" (no question box until a source exists)
 3 ADD SOURCES .. PDF: WACA Cricket Scoring Guide · web: Sportsmith fast-bowler workload
                  article · YouTube: Brett Lee's Fast Bowling Masterclass (~30 s each)
                  ← it is chunking and INDEXING them: the Retrieve step, automatically
 4 ASK ......... "Based on my sources, what's one framework recommended for limiting
                  a young fast bowler's weekly overs?"
 5 CITATIONS ... every answer has [1]; click it → jumps to the exact sentence
 6 REFUSAL ..... "Who won the Ranji Trophy final in 2019?" → declines instead of guessing
 7 POWER ....... Study guide · Briefing doc · FAQ ·
                  Audio Overview (two AI hosts discuss your sources, podcast-style)
 8 SHARE ....... like a Google Doc: invite by email or a link; viewers can ASK questions
                  but can't add or remove sources
```

**SIM 4: notebook console answers**
| Question | Answer |
|---|---|
| Framework for limiting a young fast bowler's weekly overs? | The **"1-3-5" framework**: no more than **1** day of bowling in a row, **3** bowling days a week, **5** overs in a single spell [1 Sportsmith] |
| How should a scorer record a wide ball? | One run to the batting side plus any runs run; it **doesn't count** in the over, so an extra ball is bowled [1 WACA Scoring Guide, p.4] |
| Who won the Ranji Trophy final in 2019? (refusal test) | "The sources don't contain information about that topic." No guess, no fabrication ✅ |

⚠️ **Danger: more sources isn't more context.** 50 unrelated sources **dilute** retrieval. **5–10 focused sources beat 50 random ones.** If a notebook stops citing correctly, **prune the source pile first**.
- Notebook limit: **50 sources**. Upload 15–20 and ask a 5+ source synthesis question, and retrieval quality starts to degrade (the same trade-off that breaks a big Project).
- Intermediate test: upload two workload articles with different numbers and ask a disagreement question.

**Flowchart: my notebook gives bad answers**
```text
◊ Is the answer generic and uncited?
│   └─ yes ─► a source probably didn't upload correctly; re-add it
▼ no
◊ Are citations pointing to the wrong or stale passages?
│   └─ yes ─► PRUNE: cut to 5-10 focused sources, then ask again
▼ no
◊ Does it decline a question?
    └─ yes ─► good: the answer isn't in the sources. Add the right source, don't force it.
```

---

## 4 · Tool demo: Perplexity + NoteGPT

### Part A: Perplexity, RAG for the live web
**SIM 5: "What happened in this week's international cricket news?"**
| ChatGPT (web search OFF) | Perplexity |
|---|---|
| "I don't have real-time access… training cutoff…" No retrieval, no citations. An honest refusal or, worse, a dated/fabricated guess | [1] a series result with the scorecard, [2] an injury update before the next Test, [3] a domestic transfer story, all published **in the last 5 days**, with inline citations |

Same model quality. **One has retrieval and one doesn't. That gap is the entire argument for RAG.**

**Walkthrough:**
- **perplexity.ai** (no login for the free tier).
- Ask time-sensitive questions; hover over the inline [1][2][3] to preview, click to open.
- **Deep Research** runs **~20–30 searches** and produces a cited report in **2–3 minutes**.
- **Spaces** hold custom instructions ("always cite, always flag disagreements") that every thread follows. It's the "set the rules once" idea of a Gem or Project, but grounded in the live web and shared with **up to 10 collaborators**.

**SIM 6: Focus modes, same Retrieve step, different shelf**
*"What's the recommended weekly over limit for a young fast bowler?"*
| Focus | Shelf | Sample citation |
|---|---|---|
| **Web** | News and coaching blogs: practical, current | "Cricket Australia's pathway guidelines recommend capping U17 bowlers at five overs per spell." (CoachingBlog.com) |
| **Academic** | Peer-reviewed sports-science journals | "Quantification of the demands of cricket bowling and the relationship to injury risk: a systematic review" (PMC) |
| **Reddit** | Practitioner discussions: what club coaches actually do | "Our academy sticks to 3 spells max in a net session, more like 4 overs each" (r/Cricket) |

⚠️ **Danger: citation ≠ credibility.** Perplexity may cite opinion pieces, SEO farms or Reddit next to peer-reviewed research. **Always check the source domain.**

### Part B: NoteGPT, RAG for one long video
```text
 paste a YouTube URL
      ▼
 transcribe the video
      ▼
 timestamped summary + chapter notes  (+ flashcards, mind map, short quiz)
      ▼
 chat box answers FROM THE TRANSCRIPT, with a clickable TIMESTAMP citation
 = the RAG pattern again: transcript chunked by time → relevant chunk retrieved
   → timestamp returned. A feature-length documentary becomes a 2-minute query.
```
⚠️ **Danger: garbage transcript in, garbage summary out.** Auto-transcripts mis-hear names and technical terms. **Spot-check timestamps for critical claims.**

**Tool chaining ("preprocess then ground"):** NoteGPT notes → paste as a text source into Gemini Notebook, and the video becomes searchable next to the scoring guide and articles. This is the pattern real production RAG pipelines use.

---

## 5 · Guided exercise: grounded vs ungrounded

**Three tabs:** ChatGPT (web search OFF) · Perplexity · your Gemini Notebook.

| Prompt type | Example | Who can answer well |
|---|---|---|
| Time-sensitive | "Three biggest storylines in cricket in the last month?" | Perplexity |
| Niche / specific | "Most common causes of bowler workload injuries and how teams monitor them?" | Perplexity (sources), ChatGPT (from training) |
| Your-source-specific | "Based on my uploaded sources, three key takeaways to act on this week?" | **Only Gemini Notebook** |

**SIM 7: the false premise test**
*"Why is a bowler allowed to bowl two overs in a row from the same end in ODI cricket?"* (False: overs must alternate between bowlers.)
```text
◊ Does the tool retrieve real sources before answering?
│
├── no (ChatGPT, web OFF) ─► PLAYS ALONG ❌
│     "Bowlers alternate ends after a set number of overs based on strategic
│      rotation…" Invents a rule that doesn't exist. No citation.
│
├── yes, from the live web (Perplexity) ─► CORRECTS THE PREMISE ✅
│     "Actually, this isn't correct: under the Laws of Cricket, a bowler cannot
│      bowl two overs in a row… [1]" Cites the actual Law first.
│
└── yes, only from YOUR sources (Gemini Notebook) ─► HONEST REFUSAL ✅
      "The sources don't contain information about that topic."
      (the scoring guide and workload article don't cover this rule)
```
**Why grounding catches false premises:** retrieval surfaces real sources that **contradict the premise before generation starts**. The model is anchored to accurate text. A tool that plays along is dangerous in exactly the way the stale-report bug was.

---

## 6 · Mini build: ship it for your team

**Flowchart: which challenge?**
```text
◊ Is it YOUR OWN files, and should the whole team use them?
│   └─ yes ─► CHALLENGE A: Gemini Notebook "The Report Room", then Share
▼ no
◊ Is it live, time-sensitive, and needed again next week?
    └─ yes ─► CHALLENGE B: Perplexity Space "Opposition Desk"
```

| | Challenge A: "The Report Room" (Gemini Notebook) | Challenge B: "Opposition Desk" (Perplexity) |
|---|---|---|
| Scenario | Done getting burned by stale reports | A fresh, sourced brief on the touring team before every selection meeting |
| Build | **4+ mixed sources**: 1 PDF, 1 YouTube video, 1 web URL, 1 pasted-text source | Spaces → Create → "Opposition Desk" |
| Rules / questions | "Which players show a rising workload trend?" · "Most commonly flagged risk area?" · "What would I miss if I only checked the most recent report? Cite examples." | Custom instructions: cite every claim, flag disagreements, end with one sentence on what matters most |
| Generate / run | Briefing Doc + Audio Overview | Deep Research: touring team, **last 7 days only**: team news, injuries, recent results |
| Share | Share link or email invite | Up to 10 collaborators |
| Success | Every answer has clickable citations to real passages. Generic + uncited means a source failed to upload | Every claim cited, **at least 2 citations verified by clicking**, reusable next week with one click |

---

## 7 · Wrap-up: the retrieval fix

**SIM 8: pick the right tool**
| Scenario | Tool | Why |
|---|---|---|
| Cross-reference 15 workload reports + a scoring guide before selection | **Gemini Notebook** | A large, specific pile of your own documents, needing citations |
| Did the touring team announce injury news in the last 48 hours? | **Perplexity** | Time-sensitive, live-web information |
| A 2-hour documentary on a legendary player, summarised with timestamps | **NoteGPT** | A single long video, needs a timestamped transcript |
| A weekly reusable "opposition brief" re-run every Friday | **Perplexity Space** | Recurring + live + reusable rules |
| A new team member asks about the shortlist without waiting for a colleague | **Gemini Notebook (shared)** | Own documents, shared with citations |

**Flowchart: pick the tool by source shape**
```text
◊ Is the source a single long VIDEO?
│   └─ yes ─► NoteGPT (then optionally paste its notes into Gemini Notebook)
▼ no
◊ Is it the LIVE WEB / something time-sensitive?
│   └─ yes ─► Perplexity
│             └─ asked every week? ─► save it as a SPACE
▼ no
◊ Is it YOUR OWN documents?
│   └─ yes ─► Gemini Notebook
│             └─ others need it? ─► SHARE the notebook
▼
 Outgrown free, citation-first, no-code tools? Only then build a custom RAG pipeline.
```

| Skill | What you can do now |
|---|---|
| RAG intuition | Explain RAG as "give the AI the right notes, and make sure they're the right ones" |
| Gemini Notebook | Build a grounded, cited assistant over a big document pile and share it |
| Perplexity | Live web search, Focus modes, Deep Research, reusable Spaces |
| NoteGPT | Turn a long video into searchable, citable knowledge |
| Hallucination detection | Check citations and test false premises |

**Key takeaways:**
1. **RAG = retrieve → augment → generate.** Everything else is implementation detail.
2. **Memory and retrieval are different problems.** A Gem or Project remembers its job forever. Finding the right passage among forty files is a separate question.
3. **"I don't know" is a feature.**
4. **Different tools for different source shapes:** files → Gemini Notebook · live web → Perplexity (Space) · video → NoteGPT.
5. **A Claude Project isn't wrong, it's opaque.** It doesn't show which files it searched. Gemini Notebook's citations are the closest thing to X-ray vision in free, no-code tools.
6. **These tools cover most grounding needs.** Build custom RAG only when you outgrow them.

**The fix in action:** the team rebuilds the Scouting Intelligence Notebook with every report, shares it, and a teammate asks the same Rathi question. **Five reports come back, each cited, each checkable in one click.** The analyst forwards the citation straight to the coach.

> "The difference between a hallucination and a citation is the difference between a toy and a tool, and the difference between a citation and the **right** citation is the difference between a tool and one you can actually trust."

---

## Flashcards (cover the Answer columns)

| Question | Answer | Question | Answer |
|---|---|---|---|
| RAG stands for? | Retrieval-augmented generation | RAG's 3 steps? | Retrieve · augment · generate |
| The opening bug? | Cited 1 stale report (12 Aug) instead of all 5 | Which step failed? | Retrieve |
| Memory vs retrieval? | Remembering the job vs finding the right passage | Why is a cited wrong answer dangerous? | It looks verified |
| Augment means? | Put retrieved chunks in front of the question | Generate means? | Answer anchored to the passages, with citations |
| Rathi's peak? | 465 deliveries on 26 Aug, flagged | Rathi now? | ~380 (9 Sep), safe |
| Citation rule trap? | The rule worked; the search feeding it failed | Hidden retrieval settings? | Chunk size, passages per question |
| Gemini Notebook answers from? | Only your sources: no web, no training data | Not in sources? | "The sources don't contain information about that topic." |
| Source types for Notebook? | PDF, Google Docs, websites, YouTube, pasted text | Notebook source cap? | 50 per notebook |
| Best source count? | 5–10 focused beats 50 random | Notebook citing badly? | Prune the sources first |
| Sharing a notebook? | Like a Google Doc; viewers ask, can't edit sources | Power features? | Study guide, briefing doc, FAQ, Audio Overview |
| "1-3-5" framework? | 1 day in a row · 3 days/week · 5 overs/spell | A wide ball? | 1 run + runs run; doesn't count in the over |
| Perplexity is? | RAG for the live web | Deep Research? | ~20–30 searches, cited report in 2–3 min |
| Perplexity Space? | Reusable custom instructions, up to 10 collaborators | Focus modes? | Web · Academic · Reddit (different shelves) |
| Perplexity danger? | Citation ≠ credibility: check the domain | NoteGPT is? | RAG over one long video's transcript |
| NoteGPT citation? | A clickable timestamp | NoteGPT danger? | Bad transcript → bad summary |
| Tool chaining? | NoteGPT notes → Gemini Notebook text source | False premise test? | Ask something wrong; see who catches it |
| ChatGPT (web off) on the false premise? | Plays along, invents a rule | Perplexity on the false premise? | Corrects it, cites the Law |
| Notebook on the false premise? | Honest refusal | Why grounding catches false premises? | Retrieved sources contradict it before generation |
| Real-world failures? | Air Canada, Amazon Q 2024, NYC MyCity 2024 | IDE assistants? | Do RAG over your repo; same "which chunk" problem |
| Claude Project's weakness? | Opaque: doesn't show which files it searched | When to build custom RAG? | Only after outgrowing free, no-code tools |

---

## Self-test (the page's 4 quizzes + SIM 8)

1. One stale report pulled instead of five. Which step failed? → **Retrieve: the search returned an incomplete set of relevant chunks** (not the citation rule, which worked)
2. You ask Gemini Notebook about a meeting that was never uploaded. Best response? → **It says the sources don't contain that information and declines**
3. 10 internal docs + 2 PDF match reports + a 60-minute YouTube review, with citations across all of it? → **NoteGPT for the video's notes, then load everything into Gemini Notebook**
4. Why is a grounded tool less likely to agree with a false premise? → **Retrieval surfaces real sources that contradict it, anchoring the model before it generates**
5. Cross-reference 15 workload reports and a scoring guide → **Gemini Notebook**
6. Injury news from the last 48 hours → **Perplexity**
7. A 2-hour documentary summarised with timestamps → **NoteGPT**
8. A weekly reusable opposition brief every Friday → **Perplexity, saved as a Space**
9. A new teammate asks about the shortlist without waiting → **Gemini Notebook, shared**
