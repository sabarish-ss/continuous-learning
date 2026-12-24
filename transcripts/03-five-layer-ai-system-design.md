Chapter 1: A Five-Layer Framework for AI System Design
0:000 secondsI have interviewed hundreds of people for AI roles. First when I was a tech lead at AWS and now for my own company and the candidates who don't get hired often have the same thing in common.
0:1010 secondsYes, they know what rag is, MCP is or even tool calling is but struggle to apply those concepts in a real business
0:1818 secondsproblem or explain what it takes to scale an AI system to production. That's the skill of AI system design. So, in this video, we're going to learn a five
0:2727 secondslayer framework for AI system design that you can apply to pretty much any real production AI system all the way from scoping the problem to optimizing
0:3636 secondsit in production. And by the end, you'll know how to approach a real world AI problem and explain your decisions, helping you stand out in interviews
0:4343 secondsinstead of all of those people who are just throwing around terms. We'll use the example of a customer support agent, one of the most common AI system design problems in order to walk through the
0:5252 secondsframework. I've also put together a book where I use the exact framework across nine other common AI system design problems which you can practice after
1:001 minuteyou watch this video. So let's get started. Let's say we have an e-commerce company that wants to build an AI customer support system. It should answer questions from the help center,
1:091 minute, 9 secondslook up orders, create support tickets and all of that. And most importantly, it should also be able to escalate [music] to a human when it's not sure.
1:161 minute, 16 secondsOur job is to pretty much design this system and think through what it would actually take to scale it to production.
Chapter 2: Layer 1: Scope, Assumptions and Agent Autonomy
1:221 minute, 22 secondsNow, when most beginners hear a problem like this, they immediately start throwing terms like rag, models, tools, agents, and sometimes even maybe
1:301 minute, 30 secondsmulti-agent systems. But before you do any of that, remember that you need to understand the scope of the problem very
1:371 minute, 37 secondswell before going into solutioning. A lot of people get confused in this, but a huge part of system design is simply scoping the problem and making your
1:461 minute, 46 secondsassumptions explicit. That is our first layer, which is scope and assumptions.
1:501 minute, 50 secondsNow, you want to start by answering four questions here. Who is the user and what problem are they having? What is the outcome that we're trying to improve?
1:581 minute, 58 secondsWhich part of this problem or workflow should the AI handle? And how much agency should the system have? Now, for our example, the user is a customer who
2:072 minutes, 7 secondsneeds support. And the main problem is that a lot of these requests are repetitive and [music] still require a human to answer them. The outcome we
2:142 minutes, 14 secondswant is to resolve more of those routine requests without needing a support agent every time. And the part AI should handle is answering common questions for
2:232 minutes, 23 secondsthe help center. It should also look up orders, create support tickets, and escalate to humans when it's not confident. And the fourth point is something a lot of beginners don't think
2:312 minutes, 31 secondsof at all, which is what I call the agency control trade-off, which is we need to decide how much autonomy do [music] we actually want to give our
2:392 minutes, 39 secondssystem. Should it only draft responses for a human to approve or can it answer to the customer directly? Can it also take actions on their behalf? Now,
2:472 minutes, 47 secondsthinking through and working through all of these questions will directly shape the architecture that you build around it. For this use case, let's assume the
2:542 minutes, 54 secondssystem can autonomously answer routine questions and take lower risk actions like looking up an order or creating a ticket. And when it isn't confident, it
3:023 minutes, 2 secondsescalates to a human. Higher risk actions like issuing a refund should require a policy check or a human approval. Now, the second part of scoping is making your assumptions
3:113 minutes, 11 secondsexplicit. Now, you can think about assumptions in four different buckets for an AI system. It's basically data, the types of inputs, the operating constraints, and the risk of actions.
3:203 minutes, 20 secondsAnd if you're answering a system design interview question, this is where you want to ask your interviewer as many questions as possible because the more assumptions you make up front, the
3:293 minutes, 29 secondsbetter your system design or your architecture design will get and you're not really designing against something that exists only in your head. You're making it very explicit. Okay, we spoke
3:373 minutes, 37 secondsabout four buckets, right? Let's go through those four buckets. Now, remember that these are the assumptions I'm making for my product and we'll walk through it, but you'll have to translate
3:453 minutes, 45 secondsit into your own use case. For our system, the data is probably a few thousand help center articles, mostly in English. The requests are usually short.
3:543 minutes, 54 secondsSome are semantic questions. For instance, a customer might say something like, "Can I return this product?" while others contain explicit things like say
4:024 minutes, 2 secondsorder IDs or error quotes. And let's also assume that usually one article is enough to answer one question. And operationally, we need to be serving about thousands of customers per day.
4:124 minutes, 12 secondsAnd users tend to expect an answer within a few seconds. and the actions have different levels of risk. For instance, looking up an order can be
4:194 minutes, 19 secondspretty safe, but issuing a refund is not. Now, these are the assumptions that we'll use for the rest of the design decisions. Now that you understand the
Chapter 3: Layer 2: Architecture with Know, Act, Remember, Coordinate
4:274 minutes, 27 secondsscope and you've made a bunch of assumptions about this problem, you want to go to the next layer, which is designing the architecture. And in order to do this, you can use a simple
4:354 minutes, 35 secondsframework that I created called Kark K A R C which is know, act, remember, and coordinate. What that means is you want to design what the system has to know.
4:454 minutes, 45 secondswhat should it be able to act on? What does it need to remember? And how should all of these pieces coordinate with each other so that I can build an
4:534 minutes, 53 secondsarchitecture? All of this put together should give you the starting architecture. Now remember, a lot of this will be determined by how you made the assumptions in the first layer for
Chapter 4: Know: Design the RAG and Retrieval Pipeline
5:025 minutes, 2 secondsour use case. Let's start with the no, which is what does the customer support agent actually need to know. Now given the problem we scoped a lot of the
5:095 minutes, 9 secondsinformation the system needs probably lives in unstructured documents like return policies, shipping rules, cancellation policies, troubleshooting
5:175 minutes, 17 secondssteps and all of that. So think of this as a set of documents that have the standard operating procedures that the agent has to be aware of in order to
5:245 minutes, 24 secondscomplete its task. Now the first job here is to make sure that the system can retrieve the right information before it answers anything. Now given the data
5:335 minutes, 33 secondsthat we described earlier, a reasonable first version is a simple knife rack pipeline. We parse and chunk the documents that we have create embeddings
5:405 minutes, 40 secondsand store them in a vector database. Now here's where you have to think a bit based on the assumptions we made, right?
5:455 minutes, 45 secondsSome questions are semantic. For instance, someone might say, can I send this back? While the document can say something like a return policy, which means I need vector-based retrieval
5:545 minutes, 54 secondshere. But I also know that in my data, some questions can contain exact [music] things like for instance SKUs, right? or unique ids given to the products in
6:036 minutes, 3 secondswhich case a BM25 like keyword search might help. So I need to probably think of something like a hybrid retrieval to make sure that both these buckets of
6:126 minutes, 12 secondsquestions get answered. Then we can use a reanker on top of the results and pass only the most relevant chunks in order to get the right answer from the model.
6:196 minutes, 19 secondsAnd remember that we made this assumption that one article is usually enough to answer a question because of that I wouldn't start with a graph rag
6:276 minutes, 27 secondsor a complicated retrieval flow. If our evals later show that many questions actually need information across several documents then we can revisit that
6:356 minutes, 35 secondsdecision but do not over complicate your solution. Now next piece of the car framework is act right. What should this system actually be allowed to do? Now
Chapter 5: Act: Tools, Permissions and Trust Boundaries
6:436 minutes, 43 secondsthe way an agent can take action is through tools or functions that can let it interact with external systems. Now for our customer support system we
6:516 minutes, 51 secondsprobably need four core tools which is look up order, create ticket, check refund eligibility and escalate [music] to human. Notice that here I'm
6:596 minutes, 59 secondsspecifically saying that we need a tool called refund eligibility but not issuing a refund because based on the agency decision we made earlier. The
7:077 minutes, 7 secondsagent can only gather information but for a high-risk action it needs more control. Now once you know what kind of tools are required think about four things for each of these tools, right?
7:177 minutes, 17 secondsOne is permissions, two is blast radius, three is failure handling and four is trust boundaries. So for one permissions pretty much follow least privilege.
7:267 minutes, 26 secondsEvery tool should get only the access to the information that it requires. For instance, lookup order only needs read access to the database and it should
7:347 minutes, 34 secondsonly be able to access orders belonging to the authenticated customer. Second, for blast radius ask what happens if the tool does the wrong thing, right? For
7:437 minutes, 43 secondsinstance, looking up an order is pretty low risk, but issuing a refund is not.
7:477 minutes, 47 secondsSo, higher consequence actions like refunds or cancellations should sit behind a deterministic policy and should require human approvals. Now the third
7:567 minutes, 56 secondsthing is failure handling which is tools will time out and APIs will probably go down and you need to find a way to handle failures. So you'll have to think
8:038 minutes, 3 secondsabout fallback policies if a particular tool does not function in the way it was designed. For instance, if the lookup order service keeps failing, we have to
8:108 minutes, 10 secondsretry it within a certain limit and [music] then escalate to a human. So you have to design the right failure handling techniques. And finally [music] designing trust boundaries. Now user
8:198 minutes, 19 secondsmessages, retrieve documents and tool outputs should all be treated as untrusted data. For instance, just because your system sees an instruction
8:278 minutes, 27 secondsinside a document, it shouldn't just go and execute it, especially once the agent has access to private data and tools that can take actions. Now, these
8:358 minutes, 35 secondsare all aspects you want to focus on when you're designing tools. Now, let's go to the third piece, which is remember. What does the system need to actually remember and how would you
Chapter 6: Remember: Four Types of Agent Memory
8:438 minutes, 43 secondsdesign it? Now, this is usually called as memory in AI systems. And there are four useful types of memory that you want to think through and contextualize
8:518 minutes, 51 secondsit to your use case. The four types are working memory, semantic memory, episodic memory and procedural memory.
8:578 minutes, 57 secondsNow working memory is what the system needs for the current task. That includes say conversation history, retrieved information, any intermediate tool results that your system needs and
9:069 minutes, 6 secondsall of that. And sematic memory is persistent facts about the user or the account. For instance, their preferences or relevant customer information,
9:159 minutes, 15 secondstransaction information that is required for the support agent, etc. And episodic memory is pretty much what happened before. Maybe this customer contacted
9:239 minutes, 23 secondssupport yesterday and the order was already escalated. Or maybe this is a customer with a history of refunds, so you want to handle the case well.
9:309 minutes, 30 secondsProcedural memory, which is information about how the system should behave based on previous patterns or preferences. Now remember that just because these four
9:399 minutes, 39 secondsexist doesn't mean you have to use all of them. You want to be mindful about what is useful based on the assumptions that you fixed. Now working memory is
9:479 minutes, 47 secondsclearly required for our use case so that we can follow the current conversation. Episodic memory can also be useful in this context so that we don't repeat the same actions that have
9:559 minutes, 55 secondsalready happened. Some semantic memory might help with relevant customer information and procedural memory is probably not very necessary in the first
Chapter 7: Coordinate: Connect Knowledge, Tools and Memory
10:0310 minutes, 3 secondsversion. Now finally the last part of the framework is coordinate which is how do knowledge tools and memory actually work together in order to build this
10:1110 minutes, 11 secondssystem. Now based on everything we saw, the most simple starting version of this system is a single agent that has access to help center articles through hybrid
10:2010 minutes, 20 secondsdrag and also has access to a small set of scope tools for things like order lookup, ticket creation, and for memory, it needs to keep track of the current conversation and relevant past actions.
10:3010 minutes, 30 secondsSo here's what our system looks like.
10:3210 minutes, 32 secondsWhen a request comes in, the user is authenticated. The retrieval knowledge and memory are pulled in, and the agent gets access only to the tools that it's
10:4010 minutes, 40 secondsallowed to use. And the agent can then answer, call a tool, ask for more information, or escalate to human. And the agent should be specifically
10:4710 minutes, 47 secondsprompted that high-risk actions should go through a policy check or human approval. And the whole loop has limits around retries, steps, and timeouts. So
10:5410 minutes, 54 secondsthe agent cannot keep running indefinitely. Now, that's our first iteration that we designed for this problem. But we really need to build the
11:0211 minutes, 2 secondsobservability layer around it in order to understand how this is working and how we can keep improving it over time.
Chapter 8: Layer 3: Observability, Logging and AI Evals
11:0811 minutes, 8 secondsWhich brings us to layer three, which is observability. So like I mentioned, observability is how you understand what your system is doing after you've built
11:1611 minutes, 16 secondsit. If something goes wrong in production, you shouldn't just know the final answer was bad. You should be able to trace where it went wrong and have
11:2411 minutes, 24 secondsenough information to actually fix it in the next go. Now you want to use three questions here, which is what should be logged, what eval should be built on top
11:3211 minutes, 32 secondsof those logs, and which of those eval should run online versus offline. Let's start with logging, right? At a high level, you need to log all of the
11:4011 minutes, 40 secondsimportant inputs, outputs, and decisions across every component of the system.
11:4411 minutes, 44 secondsAnd for our use case, that includes what went into the model, what came out, what was retrieved, which tools were called, and what arguments were passed to these
11:5211 minutes, 52 secondstools, how many retries happened, how long every step took, and how much it cost. Now, once you've decided what to log, the next question is what eval
12:0112 minutes, 1 secondshould you build on top of it? And the most important thing about eval is they need to be actionable. So just for the record, evaluations are essentially
12:0912 minutes, 9 secondsmetrics that tell you how well your system is performing in a particular dimension so that you can actionably improve that metric. It's almost like
12:1712 minutes, 17 secondstesting in software, but the way it's done in AI systems is a little different. Now, designing evals in itself is a skill that's expected out of
12:2512 minutes, 25 secondsgood AI engineers. I've made a previous video on evals. Do check it out. But remember that you need to be building evals that can give you actionable insights on how to improve your system.
12:3512 minutes, 35 secondsSo let's go back to the customer support agent that we designed, right? And try to ask what can go wrong in each one of these components. For instance, in the
12:4312 minutes, 43 secondsknowledge layer, it's possible that we retrieved irrelevant context or missed information required in order to answer the question. Now, metrics like context
12:5112 minutes, 51 secondsprecision and context recall can help us measure that. Or maybe retrieval was good, but the final answer still wasn't satisfactory. In which case, metrics
13:0013 minuteslike groundedness or faithfulness can help us catch it. For tools, maybe the agent selected the wrong tool or passed the wrong arguments or the tool failed.
13:0913 minutes, 9 secondsSo we need metrics like tool selection accuracy, argument accuracy, tool success rate and also retry rate. And for the overall agent flow, you want to
13:1713 minutes, 17 secondsbe looking at whether it escalated when it should have and whether the task was actually successfully completed. So you're probably looking at metrics like
13:2513 minutes, 25 secondsresolution rate, latency, cost per resolution, and even customer satisfaction. There are different ways to implement these evals. If something
13:3313 minutes, 33 secondshas an objective answer, you want to use codebased metrics. For instance, did we call the right tool? Were the arguments valid? Did the returned schema make
13:4113 minutes, 41 secondssense? And these kind of things, they [music] can be checked programmatically.
13:4513 minutes, 45 secondsBut for something more subjective like whether an answer is grounded in its context, whether it's useful, whether it's matching the brand voice of the
13:5213 minutes, 52 secondscompany, those are the cases where you need AI judges or LLM judges and you need to be designing good quality rubrics for those. So the observability
14:0014 minuteslayer pretty much gives you the feedback loop. You will log what happened, evaluate where the system is failing and use those signals to improve the
Chapter 9: Layer 4: Production Scaling, Reliability and Security
14:0714 minutes, 7 secondsarchitecture. [music] Now let's go to layer four which is production and ops.
14:1114 minutes, 11 secondsHow do you take everything that we design and scale it to production? Now again go back to the assumptions that we started with and ask what has to change when this system starts serving real
14:2014 minutes, 20 secondsusers reliably. And I want you to think about five dimensions here. Scale, latency, reliability, [music] freshness and security. Now let's see
14:2914 minutes, 29 secondshow all of these five matter for our use case. First scale. You want to keep the agent service stateless. Store conversation state and memory externally
14:3814 minutes, 38 secondsand put multiple replicas behind a load balancer given that we need to be answering thousands of customers at once. Now that gives us horizontal
14:4614 minutes, 46 secondsscaling as traffic grows. [music] Second is latency. Right? Remember that in the observability part we already log how long retrieval takes, [music] model
14:5414 minutes, 54 secondscalls, tools etc. take. So now you should be able to use those traces to find the bottleneck. And for production,
15:0115 minutes, 1 secondyou should be able to set an overall latency budget and break it across these components [music] and then optimize the slowest stage first. For instance, if
15:0915 minutes, 9 secondsorder lookup takes 3 [music] to 5 seconds, that's where we start. We can also add timeouts. So one slow dependency doesn't really end up holding
15:1715 minutes, 17 secondsthe whole request. Now the third thing you want to think about in production is reliability. Think about retries, fallback mechanisms, cues and graceful
15:2515 minutes, 25 secondsdegradation. If a particular tool temporarily fails, retry it within a limit. If it keeps failing, it has to escalate. Now, these are the kind of
15:3215 minutes, 32 secondspolicies that you need to set up so that your system works reliably in production. [music] And say the traffic spikes, then you need to cue requests instead of letting the whole system fall
15:4015 minutes, 40 secondsover. And the fourth thing that matters in production is freshness. For instance, in our use case, it's possible that help center [music] articles change. So you need to design a cadence
15:4915 minutes, 49 secondson when injection should happen or the injection pipeline should be designed in a way that it detects updates, repasses
15:5615 minutes, 56 secondscontent, regenerates embeddings where needed and updates the index. Otherwise, it's possible that the agent is retrieving information correctly, but
16:0416 minutes, 4 secondsjust the document it's retrieving it's outdated. And finally, something you need to think about in production is security and auditability. At production
16:1116 minutes, 11 secondsscale, we want authentication and authorization around every request, encryption for data in transit and at rest and secrets to be kept outside the
16:1916 minutes, 19 secondsprompts and code and an audit trail for sensitive actions which we already designed in the observability section.
16:2416 minutes, 24 secondsAnd for our support system, we should be able to answer questions like which customer triggered the request, what information did the agent access, what
16:3116 minutes, 31 secondstools did it call, and who approved a risky action because all of this is super important in order to audit a production application that runs at
Chapter 10: Layer 5: Optimize Latency, Cost and Quality
16:3816 minutes, 38 secondsscale. The final layer is about how you would optimize the architecture when you see special circumstances, when you see outliers etc. So I also built this last
16:4816 minutes, 48 secondslayer specifically for interviews because that's where interviewers are really looking for signal as to how well you can understand different design decisions and make architecture
16:5616 minutes, 56 secondstrade-offs. Now that layer is what separates your great candidates from good candidates. So let's talk about layer five, optimization. Now, like I said, optimization is pretty much how
17:0517 minutes, 5 secondsyou take a base system that's already working and improve it based on the patterns and problems that you're actually seeing. Now, the four most
17:1217 minutes, 12 secondscommon dimensions of optimization in production systems are latency, cost, quality, and specific failure patterns,
17:1917 minutes, 19 secondsthen identifying the bottleneck. Now, let's say latency is a problem. If the retrieval is too slow, maybe we need a faster index, fewer retrieved
17:2717 minutes, 27 secondscandidates, or a lighter reanker. If the model call is taking up most of your time, then the optimization here could just be moving to a smaller model while
17:3617 minutes, 36 secondskeeping the same evaluation bar. If tools are slow, we can remove unnecessary tools or run independent tool calls in parallel and these kind of
17:4317 minutes, 43 secondsthings. Usually in interviews, you're given scenarios where some of these problems are mentioned and you need to come up with the right optimization. Now let's go to the next optimization
17:5217 minutes, 52 secondsdimension which is cost optimization which is your system is working well but you need to think about ways to reduce the cost. Now here you can use concepts
18:0018 minuteslike model routing which is routing easier requests to smaller models and reserving the larger models for more complicated requests. You can also think
18:0918 minutes, 9 secondsabout designing your application to use benefits of prompt caching where stable parts of the prompt like say system instructions, tool definitions, etc. can
18:1718 minutes, 17 secondsbe reused and you're charged much lesser. Or you can implement semantic caching, which means if you get repetitive questions or questions that are already being asked, you can cache
18:2618 minutes, 26 secondsthose answers and not even call the LLM again and pretty much serve the previous result to the customer. And then finally, let's say you want to do
18:3318 minutes, 33 secondsquality optimizations. For instance, if your eval show that the system is not good enough, you need to be figuring out where the quality loss is happening.
18:4118 minutes, 41 secondsMaybe the model isn't strong enough for one class of requests or maybe the tool flow itself has to change, right? Moving to a stronger model can be one of the
18:4818 minutes, 48 secondsoptions, but that's only if the model is your bottleneck. Finally, the other dimension of optimization is around specific failure patterns. Let's say the
18:5618 minutes, 56 secondssupport system expands into billing, returns, account security, technical troubleshooting, and all of this. Right now, one agent might have too much
19:0319 minutes, 3 secondscontext and too many tools. In which case, having specialist agents behind an orchestrator might actually earn its complexity. And this is pretty much what
19:1219 minutes, 12 secondsinterviewers are looking for. Not someone who says at the first shot that they'll use a multi- aent system. Every complexity has to be earned and you need to explain why you made those decisions.
19:2219 minutes, 22 secondsSo someone who really understands the base system well enough will understand how to justify that complexity. So that's pretty much it for this video. I
Chapter 11: Practice AI System Design Interview Questions
19:3119 minutes, 31 secondsdon't really want you to memorize this customer support architecture or what exactly I went over for it. Right? You want to take the questions from each of
19:3919 minutes, 39 secondsthe layer that we discussed and work on a different use case and practice this entire thing so that you get better at system design over time. Like I
19:4719 minutes, 47 secondsmentioned in the beginning, I've used the same framework for nine other commonly asked AI system design interview questions. Walk through the
19:5419 minutes, 54 secondssame framework and see how you're landing. The solution is also there in the book. It's also on my GitHub repository and I am definitely sure
20:0220 minutes, 2 secondsyou'll be ready to tackle any AI system design interview question. The book I have is far more comprehensive than this and far more technical because there's
20:0920 minutes, 9 secondsonly so much I can cover in a small video. But hopefully this was helpful and I will see you in the next one. If you haven't already, please do
20:1620 minutes, 16 secondssubscribe. It really helps support my work. All the very best.

Sync to video time