Chapter 1: Intro & Agency-Control Trade-Off
0:000 secondsMost AI engineers today understand concepts like rag, agents, MCP and so on. But when they're actually asked to design an AI system, maybe during an
0:088 secondsinterview or when building a production AI application, most of them struggle with one fundamental question. What design patterns should you use to put
0:1717 secondsall of these concepts together [music] in a real production system? Now, knowing a bunch of concepts is one thing, but knowing how to apply them in
0:2424 secondsa real architecture is a completely different challenge. So, in this video, I'm going to walk you through eight of the most commonly used AI agent system
0:3232 secondsdesign patterns in production applications. Now, I've spent over a decade building AI systems, including my time as a tech lead at AWS, and [music]
0:4040 secondsnow as the CEO of LevelUp Labs, my company, where we build AI solutions for enterprise companies. And across more than 50 production deployments, I've
0:4848 secondsseen these patterns come up again and again. They're literally the building [music] blocks behind most of the AI systems that we deploy in production.
0:5656 secondsAnd instead of just explaining what these patterns are, we look at how they work, what kind of problems each one solves, the tradeoffs involved [music]
1:041 minute, 4 secondsand how to decide which of these architectures to choose. And by the end of this video, you'll have a simple framework to decide between these eight
1:111 minute, 11 secondspatterns and understand what fits for your [music] use case. So you're not just choosing an architecture because it just sounds impressive. All right, let's get started. Now, even before we get
1:201 minute, 20 secondsinto these patterns, I want to introduce a framework that I've coined that you can use when designing AI systems. It's called the agency control trade-off.
1:281 minute, 28 secondsIt's a pretty simple concept, right?
1:301 minute, 30 secondsEssentially, whenever you're designing an AI system, you need to decide how much agency you want to give to the AI versus how much human control you want
1:391 minute, 39 secondsto retain as part of the system. Now, it's so easy today to build a really sophisticated AI agent, give it access to all kinds of tools, and let it make a ton of decisions completely on its own.
1:491 minute, 49 secondsAnd sure, it's pretty impressive to also say that you've built a fully automated autonomous AI system. That's not quite how it works in production. Just because
1:561 minute, 56 secondsyou can give an AI agent complete agency or autonomy doesn't mean that you should. Now, I'll tell you why that's important, right? Think about a customer
2:042 minutes, 4 secondssupport agent that can issue refunds without any human approval. What happens if it's not built enough trust and it starts issuing incorrect refunds that
2:122 minutes, 12 secondscould end up costing a company a lot of money? Or maybe think of an AI agent that is processing health insurance claims. If it's making a ton of decisions about approving or denying
2:202 minutes, 20 secondsclaims without human oversight, a mistake could have serious consequences for the people affected as well as the company that's deploying this agent. And
2:282 minutes, 28 secondsthese are exactly the kinds of things you have to think as an AI engineer or an AI builder that's building production AI systems. So as watchers of this
2:362 minutes, 36 secondsvideo, I want you to know that the goal for a lot of companies is not to build the most autonomous agent possible. It's to give the AI enough agency or autonomy
2:452 minutes, 45 secondsjust to do its job while retaining the right amount of controls based on the stakes involved in that application. And depending on how much agency you're
2:532 minutes, 53 secondswilling to give to the AI, we can broadly categorize AI systems into three categories. On one end of the spectrum, we have workflows which are also
Chapter 2: AI Workflow Patterns
3:013 minutes, 1 secondagentic. But then we define the steps and orchestration ahead of time. And by we I mean the developers or the builders. Next in the middle we have
3:083 minutes, 8 secondsautonomous agents where the model decides what to do next, which tools to call and how to respond to what it discovers. And on the other end we have
3:173 minutes, 17 secondsmulti- aent systems where multiple agents can coordinate towards one shared outcome. And depending on how these are designed, these systems could also
3:243 minutes, 24 secondsintroduce additional coordination and complexity trade-offs. Now, we're going to use these three categories to organize the eight design patterns that
3:323 minutes, 32 secondswe'll talk about today. Four workflow patterns, two autonomous agent patterns, and two multi- aent patterns. All right, let's start with workflows where we retain most control over the execution.
3:423 minutes, 42 secondsNow, workflows might sound like the least exciting category, but for most company real world use cases, this is where talented engineers start. And I'll
3:513 minutes, 51 secondsexplain why that is after we've gone through all of these patterns. Now, remember that with workflows, we as builders control the orchestration. We
3:583 minutes, 58 secondsdefine the steps and branches in code and use LLMs at specific points to interpret information, classify it or generate something. And you generally
4:054 minutes, 5 secondsuse a workflow when you understand the process well enough to map out these steps and possible branches well in advance. Now, many existing business
4:134 minutes, 13 secondsprocesses already have defined approvals and rules. So, you can pretty much map out what happens in each case before you
4:204 minutes, 20 secondsbuild anything. What the model is supposed to do here is still make judgments within the step, but the application code decides what to do next, when to branch and when to stop.
4:304 minutes, 30 secondsThis also makes it much easier to test individual steps and identify exactly where a failure happened. I hope you've been learning from this video so far. I
4:384 minutes, 38 secondswant to take a minute to tell you about our completely free 4-week AI system design boot camp for anyone looking to get AI job ready in 2027. It's taught by
4:464 minutes, 46 secondsmy co-founder Kiriti and me, drawing on over a decade of our experience building real world AI systems at companies like OpenAI, Google, AWS, and more. We'll
4:554 minutes, 55 secondsstart from the basics and work all the way up to building real world AI applications with weekly lectures, hands-on assignments, quizzes, and also
5:045 minutes, 4 secondsa certificate of completion. It starts on December 28, 2026. You can sign up through the link in the description and subscribe here on YouTube for lecture
5:125 minutes, 12 secondsupdates. We are on a mission to help 1 million people get AI job ready in 2027.
5:175 minutes, 17 secondsThat is why we're taking time out of our holiday break to teach this. Please sign up below and spread the word for anybody looking to upskill an AI for 2027. Now,
Chapter 3: Prompt Chaining & Routing
5:265 minutes, 26 secondsthere are four common workflow patterns that you need to know about. The first one is called prom chaining or just chaining. So, prom chaining breaks a
5:335 minutes, 33 secondslarger task into a sequence of LM calls where one call's output becomes the input for the next one. This is super useful when a task needs distinct stages each with a different prompt and a job.
5:445 minutes, 44 secondsWe pretty much define that sequence in code and can add checks in between these stages. Let's take an example right now.
5:505 minutes, 50 secondsThink of generating a sales proposal for a company. One LLM call can extract requirements from discovery notes. The next one can match them with approved
5:595 minutes, 59 secondsofferings and the last one can finally draft the proposal. Now if the proposal goes wrong, you can pretty much inspect whether the problem started in the extraction part, the matching part or
6:076 minutes, 7 secondsthe drafting part. Now, prompt training assumes that every request goes through the same steps. But in a lot of applications, different requests need
6:146 minutes, 14 secondscompletely different handling, which is where our second pattern is useful, and it's called routing. Now, routing makes sense when different types of requests
6:226 minutes, 22 secondsneed different paths through the application. You use this when the category of requests determines which business process should run. For instance, an AI model can categorize a
6:306 minutes, 30 secondsrequest and code selects the corresponding branch. So, the model pretty much only decides the category and the code controls which path runs.
6:376 minutes, 37 secondsAnd in production, you'd also define a fallback for uncertain classifications so that these requests go through an appropriate review path. Maybe it could be a human escalation. Let's take an
6:456 minutes, 45 secondsexample to understand this. Think of a customer support system that could classify a request as maybe billing, shipping, returns, etc. Each one then follows a process you've already
6:546 minutes, 54 secondsdefined. Each route could maybe lead to a bunch of chains that we learned about before. Now, so far both patterns run their steps one after the other. But
7:027 minutes, 2 secondswhen some of these steps don't depend on each other, running them in sequence just adds to your response time. And that is where we can think of our third
Chapter 4: Parallelization & Evaluator-Optimizer
7:107 minutes, 10 secondspattern called parallelization. Now you use parallelization where several pieces of work are independent and can happen pretty much at the same time. And the
7:177 minutes, 17 secondsidea is that you run multiple AI model calls concurrently each with its own job and then collect the results or aggregate the results. Now this is
7:257 minutes, 25 secondsespecially useful when these calls would otherwise add to your response time if done sequentially or one after the other. So the qualifying criteria here
7:337 minutes, 33 secondsis you want to run these steps in parallel or independently. If one call needs another call's output, they pretty much have to run sequentially, right?
7:407 minutes, 40 secondsYou cannot do this parallelization. So you're pretty much trading a more complicated execution step for lower overall latency. Now, as usual, let's take an example. When reviewing a
7:497 minutes, 49 secondscontract, one LLM call could analyze financial terms, another could identify legal obligations, and a third could probably flag compliance issues. Now,
7:587 minutes, 58 secondseach of these models might have access to different tools and different systems in order to do this, but you can run them together and bring the findings into one final review. Now, since these
8:078 minutes, 7 secondschecks are pretty much independent, they don't need to wait on each other.
8:108 minutes, 10 secondsAlthough the final review does need all of their results. All right. Now, all the three patterns that we've learned so far assume that each step gets it right
8:188 minutes, 18 secondsthe first step. But what happens if the output has to meet a specific evaluation bar even before you can use it? Which brings us to our final pattern called
8:268 minutes, 26 secondsthe evaluator. and optimizer loop. Now, this is pretty useful when an output needs to meet specific criteria before
8:348 minutes, 34 secondsyou can even use it. Now, one LLM call generates an output, the other evaluates it, and the application sends it back for revision if it fails. Now, it could
8:418 minutes, 41 secondsbe a separate AI model evaluating the output or a more deterministic check which has a certain set of criteria.
8:478 minutes, 47 secondsRemember that we're still defining the loop in code, including what counts as a pass and how many retries to allow. Now the confusion that most people here can
8:548 minutes, 54 secondshave is the fact that it's very similar to chaining that we spoke about.
8:588 minutes, 58 secondsHowever, it's a little different in the sense that you can define a set of loops to go back and forth between evaluating and optimizing before you get to the
9:069 minutes, 6 secondsfinal state of the response. Now example, you can draft a research report, check its unsupported claims and ask for revisions based on the feedback.
9:139 minutes, 13 secondsAnd you can also through the application cap the retry so that this loop doesn't run forever. that if the evaluator keeps finding the same problem, that's a
9:219 minutes, 21 secondsuseful signal to stop and involve a human rather than assuming that another retry will magically fix it. Now, before we move on, I want to really test if you
9:289 minutes, 28 secondsunderstood all of these patterns and can apply it to a real world problem. Now, say you're building a system to screen job applications. It reviews the resume,
9:369 minutes, 36 secondsthe cover letter, and the portfolio, and then combines the three assessments into one recommendation. Which of the four patterns would you end up using? Let me
9:439 minutes, 43 secondsknow in the comments. A small hint is for you to think that the three reviews do not depend on each other and they can pretty much run at the same time. Only
9:519 minutes, 51 secondsthe final recommendation call needs all of the three results. You can pretty much combine them and there are plenty of other workflow designs that you can
9:589 minutes, 58 secondsend up building. Now, all of these four workflow design patterns come from an anthropic article that I'll tag in the description below. Now, you can combine
10:0510 minutes, 5 secondsthem and there are plenty of other workflow designs that you can build on top. For instance, you could have a router that can select a path. several independent checks could run in parallel
10:1410 minutes, 14 secondsand an evaluator could review the result even before it goes out. So they're pretty much building blocks and all of these four workflow patterns are generally used in production and they come from a very popular anthropic blog.
10:2510 minutes, 25 secondsI'm going to put it in the description below. Now remember I told you that workflows is the place you should be starting if you're building production AI applications. Can you now see why
Chapter 5: Autonomous AI Agents
10:3310 minutes, 33 secondsthat is? Now it's for the simple reason that many companies really care about stakes and reliability in applications and it suits a bunch of different use cases. Now think about it, right?
10:4210 minutes, 42 secondsCompanies already have established business processes, rules, approvals, and all of these. And with workflows, you can see which steps ran, what
10:5010 minutes, 50 secondsdecisions were made, and where something went wrong. And just having that visibility is a big deal when companies need to audit what an AI system did. So
10:5810 minutes, 58 secondsfor a lot of production applications, being able to explain an action is pretty much a compliance requirement. So if you're automating something and a
11:0611 minutes, 6 secondsworkflow can automate it, I would always start there. There's no reason to make the system more complicated than the task requires. Now, let's move to the
11:1311 minutes, 13 secondsnext set of use cases or tasks where you can't really map out every step because the next action probably depends on what the AI agent or the system discovers.
11:2311 minutes, 23 secondsThat is where our second category comes in, which is autonomous agents. And remember that we're also moving up the agency control spectrum. With an autonomous agent, the model can orchestrate more of its own execution.
11:3311 minutes, 33 secondsSo it pretty much chooses what action to take, which tools to call and when to continue or even stop execution. Now what that means is the actual sequence
11:4111 minutes, 41 secondsof actions may be different from one run to another even when the goal or the outcome should be looking very similar.
11:4711 minutes, 47 secondsNow one thing you want to understand is that most autonomous agents work through something called the agent loop. In fact, all autonomous agents. So the
11:5411 minutes, 54 secondsagent pretty much takes an action, sees the result and uses that result to decide what to do next. The result is added to its working context. So when
12:0212 minutes, 2 secondsthe model is called again, it pretty much knows what has happened in the previous steps. And that is what is what gives the model room to adapt as new information comes in. So the execution
12:1112 minutes, 11 secondspath is pretty much decided during the task on the fly instead of doing it up front. So it keeps doing this until the task is complete or it reaches a
12:1912 minutes, 19 secondsstopping criteria. For longer tasks, the system might even summarize older context instead of carrying over everything forever. And your usual
12:2612 minutes, 26 secondsframeworks like langraph, openis, agent SDK, etc. They give you this basic agent loop where you can pretty much define the model, the instructions, the tools
12:3512 minutes, 35 secondsit can use and the framework is the one that executes those tools, feeds the results back and it that pretty much repeats. And remember that you are still
12:4212 minutes, 42 secondsthe one who decides the permissions and stopping criteria even though the model chooses its next action. But the amount of agency the model has is much higher
12:5012 minutes, 50 secondsthan in workflows. Now, autonomous agents usually run this loop in two design patterns. And the difference between these two patterns pretty much comes down to whether it's doing
12:5812 minutes, 58 secondsplanning before acting or it's doing planning on the fly. So these two design patterns are called react and the other one is called plan and execute. So let's
Chapter 6: ReAct & Plan-Execute
13:0613 minutes, 6 secondsunderstand what react is which stands for reason and act. Now in this design pattern the model writes out its reasoning about what to do next. Takes
13:1313 minutes, 13 secondsan action like maybe a tool call looking up a result or doing a retrieval and repeats it. Now this whole idea comes from a 2022 research paper that was
13:2113 minutes, 21 secondspublished by Princeton and Google. And now React works well when the next step depends on what is discovered. Now take an agent investigating maybe a
13:2913 minutes, 29 secondsproduction incident, right? It checks logs, notices say there's an unusual error, looks at recent deployments, and follows the next clue. It doesn't need a
13:3613 minutes, 36 secondsdetailed investigation planned up front because each observation tells it where to look next. Now this kind of react pattern works well for short
13:4413 minutes, 44 secondsinvestigations but on longer tasks an agent that only reacts to its last result can pretty much lose track of what it needs to finish which is why the
13:5213 minutes, 52 secondssecond design pattern comes in which is called plan and execute. Now in this pattern the agent creates a plan for a larger task works through the steps and
14:0014 minutesupdates the plan as needed and the plan pretty much becomes part of what the agent tracks so that it can see what it has completed so far and what still
14:0814 minutes, 8 secondsneeds attention. Think about how we humans would approach tasks ourselves, right? For smaller tasks, you'd probably take an action, look at the result, and
14:1614 minutes, 16 secondsdecide what to do next. That's the react pattern. But imagine you're planning your whole day. That's a longer task with several dependencies. So, you'd usually plan it out up front, make a to-do list for yourself, I guess.
14:2614 minutes, 26 secondsOtherwise, it's very easy to forget and spend time on things that you never probably learned, and you pretty much don't have an anchor of how you're spending time. And if you're a heavy
14:3414 minutes, 34 secondsclot code or a codeex user, you would have probably seen this happen in action as well. When you give them large tasks, they build a to-do list for themselves
14:4214 minutes, 42 secondsand only then start executing. So, they're pretty much using the plan and execute pattern. And like with other design patterns, remember that these both can also work together. An agent
14:5014 minutes, 50 secondscan plan a larger task and use React to execute individual steps of that larger task. And you can introduce planning within the same agent loop when the task
14:5814 minutes, 58 secondsneeds more structure. Now, that's six out of the eight design patterns. The last two are about multi- aent systems, which is the architecture that I would
Chapter 7: Multi-Agent Systems
15:0515 minutes, 5 secondsreach for the last and I'll explain why that is. Right? Now, this is something I see a lot of engineers misunderstand.
15:1115 minutes, 11 secondsSo, I want to first clarify it. Multiple agents is not equal to a multi- aent system. Both are very different things and a lot of engineers get confused. You
15:2015 minutes, 20 secondscould have about five or six agents independently working on five unrelated tasks. So, those are multiple agents, but they're not necessarily part of one
15:2815 minutes, 28 secondsmulti- aent system. Now, what matters when you're building a multi- aent system is whether the agents are working towards a shared outcome and whether their work is coordinated or connected.
15:3715 minutes, 37 secondsThey don't have to communicate directly.
15:3915 minutes, 39 secondsA supervisor can delegate independent parts of a larger task and bring the results together. However, they need to be working towards the same outcome.
15:4715 minutes, 47 secondsRight? If they're not talking to each other, if they're working on unrelated tasks, then it doesn't really count as a multi- aent system. And building multiple agents is pretty
15:5415 minutes, 54 secondsstraightforward, but building a multi- aent system is much harder. All right.
15:5815 minutes, 58 secondsSo, what kind of tasks actually need a multi- aent system? Let's take an example, right? Let's say one agent could research a codebase and the other
16:0516 minutes, 5 secondscould use those findings to implement a change in the codebase. Now see how their work is connected and the information passed between them affects
16:1316 minutes, 13 secondswhat happens next. Now the reason to consider multi- aent systems is when different parts of a task need specialized agents, separate context or
16:2116 minutes, 21 secondsa lot of independent work. Now, I want to remind you again that do not reach for a multi- aent system until you can operationally or empirically prove that
16:3016 minutes, 30 secondsa single agent system cannot do the work. And this is just not me saying it.
16:3416 minutes, 34 secondsThere's literally a lot of resources, even one from anthropic that tells you not to use multi- aent systems prematurely because they can make the AI
16:4216 minutes, 42 secondsapplication a lot more complex than required because of all of the coordination tasks you have to pay between them. Having said that, there are two design patterns for multi- aent
16:5016 minutes, 50 secondssystems. The first one is the hierarchical pattern. Now here you have an orchestrator or a supervisor agent that coordinates the task and delegates
Chapter 8: Hierarchical & Peer-to-Peer Agents
16:5816 minutes, 58 secondsspecific pieces of work to other agents that are called the sub aents. Now the supervisor decides what to delegate and what to do with the results when those
17:0517 minutes, 5 secondssub agents return. Now this is almost similar to having like a manager and have a bunch of reports who report back to the manager with the results. And if you've used agents like plot codeex
17:1417 minutes, 14 secondsagain, you've also probably seen this in action. You can pretty much ask them to spin up sub aents to maybe research a codebase, review a piece of code or
17:2217 minutes, 22 secondsinvestigate a bug. And the important detail that I want you to remember here is that each sub aent has its own instructions, tools, and context. It
17:2917 minutes, 29 secondsdoes its work and returns the findings to the main agent. However, the main agent is still the driver of the application. And the most common reasons why this architecture is used is to keep
17:3817 minutes, 38 secondsthe context of the main agent clean and also to get parallelization benefits.
17:4217 minutes, 42 secondsAnd this pattern is especially useful when the delegated task involves a lot of exploration because it can probably bring back a focus finding without
17:4917 minutes, 49 secondsfilling the main agents entire context with the whole investigation. So it's very useful in search style use cases or research style use cases. Now the next
17:5717 minutes, 57 secondsdesign pattern which is very rarely used in production is the peer-to-peer multi- aent system where the idea is pretty much opposite of the hierarchical
18:0618 minutes, 6 secondspattern right you don't have one supervisor all agents are flat and they are allowed to communicate with each other they have their own set of tools
18:1418 minutes, 14 secondscontext etc and the agents coordinate directly with one another now they can also exchange results or feedback as the task progresses and each agent can
18:2218 minutes, 22 secondspretty much respond to others work. This kind of a pattern is generally useful when agents with different responsibilities need to exchange a lot of feedback repeatedly and it's more of
18:3118 minutes, 31 secondsan exploratory task where bringing in agents with different backgrounds and context can be super useful. For instance, consider a global company that's researching which new markets it
18:4018 minutes, 40 secondsshould expand into. You could have different agents studying maybe customer demand, competitors, and local regulations across dozens of countries.
18:4818 minutes, 48 secondsAnd each of these agents might develop different opinions based on the data that they have seen. So they can pretty much debate with each other in order to come up with a final opinion. And doing
18:5618 minutes, 56 secondsthis with a single agent might not be very helpful because each of them might have access to thousands of documents, specialized code, context, etc. And you
19:0419 minutes, 4 secondsmight want each of the agents to develop a unique perspective based on the data that it's seeing rather than average out different kinds of perspectives. For
19:1219 minutes, 12 secondsinstance, the demand research agent can identify a promising market. and maybe the competition agent can find that a major competitor already dominates it
19:1919 minutes, 19 secondsand the regulations agent can flag restrictions that can make the entry expensive. Now, all of these agents can share their findings and investigate other markets together, adjusting the
19:2819 minutes, 28 secondsresearch as new evidence comes in. And also remember that each agent's findings influence what the others investigate next without a single supervisor that's
19:3619 minutes, 36 secondsdirecting each step. And like I mentioned, this pattern is extremely useful when you're doing an exploratory task where debate and bringing up diverse perspectives can really help.
19:4419 minutes, 44 secondsHowever, it adds an incredible amount of complexity and cost to a system just because there's so much of back and forth happening. So, I would usually
19:5319 minutes, 53 secondsreach out to this only when required or only when the use case demands having so much of debate and back and forth. All right. Now, that brings us to all of the
20:0020 minuteseight patterns that are commonly used in production. And remember that you should use a multi- aent system only when a single agent empirically or
Chapter 9: Choosing the Right AI Architecture
20:0920 minutes, 9 secondsoperationally fails. Which means you can show through your evals that a single agent is not able to perform this task or when operationally you want to
20:1720 minutes, 17 secondsparalyze something. Right? In multi- aent systems, context can often get scattered. Coordination becomes much harder and errors in one agent can
20:2420 minutes, 24 secondsripple through the others. You'll also have to do careful design around what information each agent sees, what it returns, and whether important details
20:3220 minutes, 32 secondsdisappear when one agent summarizes its work for another. And also remember that agents don't have unlimited context, which means you just can't broadcast
20:3920 minutes, 39 secondseverything. Even the most sophisticated agentic systems as of today which are coding agents like clot core or codex don't use peer-to-peer communication.
20:4720 minutes, 47 secondsThey still use scoped sub aents because hierarchical delegation keeps the coordination much easier to understand and trace even when the modules themselves can make unpredictable
20:5620 minutes, 56 secondsdecisions. So that's pretty much the directive when you're building these systems. Build a workflow whenever you can map out the decisions well in
21:0321 minutes, 3 secondsadvance. Build autonomous systems when the result of one action determines what the agent should do next. And you can
21:1021 minutes, 10 secondsgive the agent a lot of autonomy to make decisions on its own to select the right execution path. Build a multi- aent system only when a single agent operationally or empirically fails.
21:2121 minutes, 21 secondsOtherwise, you're pretty much adding a lost of cost and debugging work without much benefit. AI systems are already pretty non-deterministic in nature
21:2921 minutes, 29 secondsbecause of how ALMs or AI models in general work. You don't want to be adding unnecessary complexity if the use case doesn't demand it. Remember these
21:3621 minutes, 36 secondseight design patterns, but most importantly before leaving this video, if there's one thing I want you to take away, it's the agency control trade-off,
Chapter 10: Key Takeaways
21:4421 minutes, 44 secondswhich is how much autonomy to give my agent versus where should I have humans in the loop in order to make decisions, right? And where should I make the
21:5221 minutes, 52 secondsprocess as deterministic as possible so that the agent doesn't mess up. Hope you had a lot of fun understanding these commonly used AI agent design patterns.
22:0022 minutesLet me know in the comments if you have seen other design patterns and if you have use cases where we could discuss how to apply these design patterns. I
22:0822 minutes, 8 secondswill see you in the next video with more productionbacked experiences packaged into learning. Until then, all the very best.

