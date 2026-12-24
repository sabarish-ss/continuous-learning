Chapter 1: 9 AI Engineering Interview Questions
0:000 secondsI've interviewed hundreds of AI engineers, first as a tech lead at AWS and now for my own company. And there are these specific questions that about 99% of candidates can't really answer.
0:1111 secondsNow, some candidates get them completely wrong. But even more common are those candidates who get the textbook answers right, but they miss the deeper engineering judgment that hiring
0:1919 secondsmanagers are actually looking for. So, today I've put together nine extremely common AI engineering interview questions that [music] most candidates get wrong. And remember that these questions aren't just for AI engineers.
0:3030 secondsThey are relevant for technical PMs,
0:3232 seconds[music]
0:3232 secondsFDAs, AI architects, and even engineering leads. Essentially, anyone who's trying to make decisions about building AI systems and interviews
0:4040 secondsaround that. For each question, I'm going to walk you through three levels of answers. Now, level one is the most obvious answer that any candidate would
0:4747 secondseasily get. Level two is what I'd expect from a good candidate who understands the engineering trade-offs. And level three is the bonus, which is the kind of
0:5555 secondsanswer that would genuinely impress a hiring manager. To make this more fun for yourself, before I reveal each answer, pause the video and think about
1:021 minute, 2 secondshow you'd respond to it in an actual interview. And give yourself one point for every level you covered. So, there are 27 points in total and tell me your
1:101 minute, 10 secondsscore in the comments. I want to really see if you're a top 1% AI engineer. Now, we'll start with the easier questions and gradually work our way to the harder
1:181 minute, 18 secondsones. And the last question is my favorite because it's about AI agent security. And this is where I see a lot of the strong candidates also struggle. All right, so let's get started.
Chapter 2: Choosing the Right AI Model
1:271 minute, 27 secondsQuestion number one, how would you choose the right AI model for your application? Now let's start with level one. Right now the straightforward, the
1:341 minute, 34 secondseasiest answer is that you need to choose models based on different dimensions. And usually candidates talk about these three dimensions. First, our
1:411 minute, 41 secondsprimary model selection pillars like performance, cost, latency, and smaller models are generally cheaper and faster.
1:481 minute, 48 secondsSo while larger models tend to handle difficult tasks better, you need a model that makes sense for your budget and your workload. Now the second dimension
1:551 minute, 55 secondsis secondary pillars like context window size, task specific capabilities. For instance, is the model good at coding, reasoning, multimodal understanding and whatever matters for your application.
2:052 minutes, 5 secondsAnd you should also know that there are popular public benchmarks and leaderboards like arena AI or artificial analysis that help you compare different
2:122 minutes, 12 secondsmodels across these primary as well as secondary pillars. Now the third dimension is where your model runs. Open weight models can give you control over
2:202 minutes, 20 secondsdeployment and let you keep data within your own infrastructure but you need to manage the hosting whereas closed source API models usually need less upfront
2:282 minutes, 28 secondsinfrastructure investment. And that's pretty much everything a level one answer would cover. Now level two. So a stronger candidate wouldn't stop at just shortlisting models from leaderboards.
2:382 minutes, 38 secondsThey would explain which model actually works for their application or product.
2:422 minutes, 42 secondsNow, public benchmarks measure general capabilities, but they don't tell you whether a model handles your users in your ecosystem correctly. So, you would
2:512 minutes, 51 secondshave to create a reference data set with representative inputs, expected outputs or behaviors, and some evaluation criteria for your product. Then, you run
2:582 minutes, 58 secondsyour product evals on the shortlisted models that you got from these leaderboards, checking their responses and actual serving costs and their
3:063 minutes, 6 secondsspeed. And you might end up finding that the model topping a public leaderboard isn't your best choice at all. I've seen a lot of teams get stuck arguing about
3:143 minutes, 14 secondswhich model is smarter when the actual product failures are much more basic in nature. So good candidates understand that a model leaderboard is useful for
3:233 minutes, 23 secondsnarrowing a bunch of models but it doesn't replace knowing your own application and that's the distinction that really makes candidates stand out which is they understand the difference
3:323 minutes, 32 secondsbetween model evals or model benchmarks and product evals and the fact that they need to build their own product evals when evaluating different models. Now
3:413 minutes, 41 secondsthat's a level two answer. Let's go to level three. In level three, candidates also recognize about this problem called model selection hell. Basically, every
3:493 minutes, 49 secondsfew weeks a new release arrives, another benchmark changes and teams start switching models instead of building and they spend so much time just selecting
3:563 minutes, 56 secondsthe best model for their use case. But what some of the best teams do is to establish a baseline, choose a model that meets the requirements based on
4:044 minutes, 4 secondsproduct evals and move forward. But then they keep expanding the reference data set with failures that are seen in production and they also keep improving
4:124 minutes, 12 secondstheir evals. Eventually you might use a smaller model for routing and a more capable model for complex reasoning. But you also realize that changing models
4:204 minutes, 20 secondsisn't free. Prompts tool calls and structured outputs can behave differently which means you need to do the right kind of regression tests before switching. Strong candidates also
4:294 minutes, 29 secondsunderstand that the real judgment is knowing when model selection deserves more attention and when the context tools and the harness around the model
4:384 minutes, 38 secondsdeserve more attention instead. All right, that was our warm-up question. The next question is one viral question.
4:434 minutes, 43 secondsI'm sure most of you would have seen it, but the level three answer is something that I've not seen any candidate give me so far. I hope you've been learning from this video so far. I want to take a
Chapter 3: Free AI System Design Bootcamp
4:524 minutes, 52 secondsminute to tell you about our completely free 4-week AI system design boot camp for anyone looking to get AI job ready in 2027. It's taught by my co-founder
5:015 minutes, 1 secondKiti and me, drawing on over a decade of our experience building real world AI systems at companies like OpenAI, Google, AWS, and more. We'll start from
5:095 minutes, 9 secondsthe basics and work all the way up to building real world AI applications with weekly lectures, hands-on assignments, quizzes, and also a certificate of
5:185 minutes, 18 secondscompletion. It starts on December 28, 2026. You can sign up through the link in the description and subscribe here on YouTube for lecture updates. We are on a
5:265 minutes, 26 secondsmission to help 1 million people get AI job ready in 2027. That is why we're taking time out of our holiday break to teach this. Please sign up below and
Chapter 4: RAG vs Fine-Tuning
5:355 minutes, 35 secondsspread the word for anybody looking to upskill an AI for 2027. All right, so the second question here it goes. When would you choose rag over fine-tuning
5:435 minutes, 43 secondsand vice versa? I'm sure you've heard of it, right? All right, let's start with level one. So, rag essentially gives a model relevant external information when
5:505 minutes, 50 secondsanswering a question and fine-tuning changes the model by training it or by giving it extra information by changing its parameters or weights. Now, if your
5:595 minutes, 59 secondsapplication relies on data that's changing constantly, rag is a sensible starting point. However, if you want the model to consistently follow a style or
6:086 minutes, 8 secondsperform a specialized task, fine-tuning might be more appropriate. So, at level one, the candidate just gives out the definitions of both. Let's go to level two. Now a stronger candidate explains
6:166 minutes, 16 secondswhen each approach makes sense and what can go wrong. Rag like we know is useful when information changes frequently. You can update the knowledge base without
6:246 minutes, 24 secondsretraining the model at all. But the system depends on retrieving the right evidence. Fine-tuning can teach specialized behavior but it needs very
6:336 minutes, 33 secondsgood examples. And when that behavior changes you might need new training data and another training run which means the cost of maintenance for finetuning is
6:416 minutes, 41 secondspretty heavy. And also remember that fine-tuning and rag are not mutually exclusive. For instance, a support assistant could retrieve current product
6:496 minutes, 49 secondsdetails using rag while relying on a fine-tune model in order to follow company support procedures. All right, now let's go to level three. Now, an
6:566 minutes, 56 secondsexperienced candidate can explain why fine-tuning usually should never be the first choice whenever you're building the application from ground up because
7:047 minutes, 4 secondsit requires highquality training data and ongoing maintenance. And poor training can actually make a model excellent on narrow examples and maybe
7:137 minutes, 13 secondsworse on unseen cases which is this problem of overfitting. That's why you shouldn't simply train because fine-tuning is a you know feature that's available to you. You'd want a specific
7:227 minutes, 22 secondsfailure pattern enough useful examples and a baseline that has to be beaten.
7:267 minutes, 26 secondsAnd usually a lot of strong teams first try a capable model try prompting it using rag and doing good context engineering even before they move to
7:357 minutes, 35 secondsfine-tuning. They also use product eval to diagnose the failures properly. For instance, if you have missing evidence, maybe improving retrieval helps. Correct
7:427 minutes, 42 secondsevidence but repeated task failures is probably a case where fine-tuning might help. And if you do train, these failure examples should shape your training set.
7:507 minutes, 50 secondsYou'll also have to make sure that there's a separate evaluation set to test the improvement because testing the model on the same examples it learned
7:577 minutes, 57 secondscan give you completely misleading results. Strong candidates also understand that the reason for fine-tuning is not just performance
8:058 minutes, 5 secondsimprovement. For instance, sometimes a large model can classify thousands of insurance claims every day and it may be doing it well which means your evals are
8:128 minutes, 12 secondsactually all green. However, the question becomes do we need that expensive model for every claim when our task is not that complex. So generally
8:208 minutes, 20 secondsfine-tuning is done on a much smaller model on those classifications to get comparable results and for less cost per request. So fine-tuning isn't really
8:298 minutes, 29 secondsabout just fixing a model based on performance. Sometimes it just lets us use a much smaller model to handle a task that does not require an extremely
Chapter 5: Do You Still Need RAG with a Million-Token Context Window?
8:388 minutes, 38 secondspowerful model. Think of it right when your application depends on external documents. You still need to decide how much information to give the model
8:458 minutes, 45 secondsdirectly. Which brings us to our next question that kind of depends and builds on this which is what happens when your model's context window is big enough that you might not even need retrieval.
8:558 minutes, 55 secondsSo question number three, let's say you're building an AI application to analyze 500 pages of documents and your LLM supports a million token context
9:039 minutes, 3 secondswindow. How would you approach it? All right, at level one, you'd identify two approaches for this. You could use rag to retrieve relevant information or
9:119 minutes, 11 secondsestimate the document token count and if everything fits, pass the whole collection directly to the LLM. So that's a level one answer, which is
9:189 minutes, 18 secondsidentifying the options you have. Now, at level two, a stronger candidate would explain when to choose each and why.
9:259 minutes, 25 secondsNow, if the task requires connecting information across hundreds of documents, long context might make sense. But for focus questions about a
9:339 minutes, 33 secondsfew sections, retrieving only relevant material might be more efficient because you don't need the entire set of documents to answer questions which are based on just a few documents. Now, both
9:429 minutes, 42 secondsof these approaches have their costs and limitations. RAG requires an index and retrieval infrastructure and there's possibility that it might miss evidence
9:499 minutes, 49 secondsjust because it was not retrieved correctly. Long context avoids that retrieval pipeline, but repeatedly sending hundreds of thousands of tokens
9:579 minutes, 57 secondscan be pretty expensive. Now, a useful optimization here could be prompt caching, which means if you're asking many questions about the same set of
10:0410 minutes, 4 secondsdocuments, supported providers can pretty much reuse the unchanged prompt content, reducing the cost of repeated queries. Now, the detail that matters
10:1110 minutes, 11 secondshere is you need to be keeping the document prefix table and you need to put the changing question after that.
10:1710 minutes, 17 secondsCaching doesn't really guarantee the answer improves. It just changed the economics of repeatedly sending the same material. That was level two, where you identify the pros and cons of both.
10:2710 minutes, 27 secondsLet's go to level three. A really good answer also recognizes a problem that shows up in real applications. And this answer can be really given by someone
10:3410 minutes, 34 secondswho's actually worked with these models and built applications. Now, just because a model accepts a million tokens doesn't mean it can use every part of
10:4210 minutes, 42 secondsthat input effectively. There's a well-known problem. There are tons of research papers on it and it's called lost in the middle which means the correct evidence might be buried inside
10:5110 minutes, 51 secondsa long prompt and the model can still miss it. It's just an issue with a lot of different models. So you'd have to run product evals with questions
10:5810 minutes, 58 secondsrequiring evidence from different parts of these documents and compare long context with rag on those same questions
11:0611 minutes, 6 secondsassuming that both of them are viable candidates. Now the size of a context window tells us what fits. However, it doesn't prove that the model can answer correctly using everything inside it.
Chapter 6: How to Evaluate AI Applications
11:1611 minutes, 16 secondsHow are we doing so far? Super excited to see how many points you've gotten so far because questions are going to get a lot more complex as we keep going through this video. Okay, if you notice
11:2411 minutes, 24 secondsone common theme in all of these three questions, it's this whole idea of eval right now. That's exactly where our next question goes. So, question number four,
11:3211 minutes, 32 secondshow would you test an AI application when most responses are free form and there's not really a single correct answer. Now let's start with level one which is essentially candidates who can
11:4111 minutes, 41 secondsgive the right definitions. Now AI applications can be evaluated in three main methods which are as follows. You
11:4811 minutes, 48 secondscan use codebased checks to check valid JSON required fields or formatting and things like that. You can use LLM judges
11:5511 minutes, 55 secondsto evaluate open-ended responses like whether a summary captures the source accurately, whether it's in the format that's required or finally you can ask
12:0312 minutes, 3 secondshumans to review outputs. Now remember that human review is difficult to scale.
12:0712 minutes, 7 secondsSo most products end up using either codebased checks or LLM judges or AI judges with humans handling the cases that require more judgment. That's a
12:1612 minutes, 16 secondslevel one answer. Now let's go to level two. Now a strong candidate can explain how to decide which evals to build not just with methods exist out there and
12:2512 minutes, 25 secondsthat starts with logging tracing and error analysis. You usually take a reference data set of maybe 50 to 60 representative examples as a starting point. And those shouldn't all be easy.
12:3612 minutes, 36 secondsThere should be your happy path questions. It should include messy requests your users can actually make.
12:4012 minutes, 40 secondsThe failures you're observed and the cases where making a mistake has real consequences. Otherwise, the judge can look impressive while your product still fails where it really matters, right?
12:5012 minutes, 50 secondsAnd the idea is to inspect the full execution traces, which is what came in, what information was retrieved, what tools and models ran and what came out.
12:5812 minutes, 58 secondsYou need to have the entire trace. Now, from that data set, you need to be looking for recurring failure patterns. That process is called error analysis.
13:0513 minutes, 5 secondsFor instance, for a summarization application, maybe the model drops financial figures or it invents facts or it omits crucial details. Now using the
13:1313 minutes, 13 secondsresults of that error analysis, you build targeted product evals around those observed problems. In this example, you could probably use codebased checks for required fields and
13:2113 minutes, 21 secondsa carefully defined LM judge for whether important facts were preserved. That way, you're not inventing arbitrary evaluation criteria. You're learning how
13:2813 minutes, 28 secondsthe product fails and then testing for those failures. And those 50 60 examples that I call the reference data set are pretty much your starting point. So
13:3613 minutes, 36 secondsyou're getting grounded evals, not really making up something on your whim. All right, that is a level two answer.
13:4113 minutes, 41 secondsLet's go to level three. Now, this is the insight that takes an answer to level three, which is your evals might themselves need evaluation. Now, suppose
13:4913 minutes, 49 secondsyou build an LLM judge for the summary accuracy example, right? Just writing a clever evaluation prompt doesn't mean the judge is correct. You need to
13:5713 minutes, 57 secondscalibrate it against examples that are reviewed by humans. Ideally, maybe domain experts and measure agreement, especially when these failures can be
14:0514 minutes, 5 secondsconsequential. A research paper from 2026 evaluated 42 LLM judges and found that they could agree with one another while disagreeing with human judgments.
14:1514 minutes, 15 secondsThink about that, right? Several AI judges agreeing doesn't necessarily mean that they're right. You need to make sure they're calibrated against what
14:2314 minutes, 23 secondshumans would prefer. So before trusting an LM judge in production, you need evidence that it reflects the judgments your users and domain experts would
14:3014 minutes, 30 secondsmake. So calibration of AI judges is one insight that takes your answer from level two to level three, which is understanding what it takes to implement
Chapter 7: Debugging RAG Systems
14:3814 minutes, 38 secondsan AI judge and what are the practical implications. All right, I hope you're keeping track of your points so far. Let's move on to the next question.
14:4514 minutes, 45 secondsQuestion number five. Let's say your rag system gives incorrect answers even though you know for a fact that the right documents exist in your knowledge
14:5314 minutes, 53 secondsbase. How would you go about debugging it? All right, let's start with level one. First, you need to isolate whether the problem is to do with retrieval or generation because rag is essentially
15:0115 minutes, 1 secondtwo stages, retrieval and then generation. And then look at the actual chunks passed to the model. If a human could answer the question using those
15:0915 minutes, 9 secondschunks, that means the retrieval has been done well. If not, the evidence isn't even reaching the model. So, that's likely a retrieval problem. Now,
15:1615 minutes, 16 secondsif the evidence is there, but the answer is still wrong, you want to investigate generation. That's pretty much what a level one answer looks like. Let's go to
15:2415 minutes, 24 secondslevel two. Now, with level two, a strong candidate would go further and diagnose retrieval using two commonly used metrics, context recall and context
15:3215 minutes, 32 secondsprecision. So, context recall asks whether you retrieved all of the evidence that's needed to answer a question. But context precision asks how
15:3915 minutes, 39 secondsmuch of that retrieved material is actually relevant. Low recall values means missing important chunks and low precision values means that there's too
15:4715 minutes, 47 secondsmuch irrelevant context or noise that might distract the model. And these both can actually work against each other.
15:5315 minutes, 53 secondsRetrieving more chunks might improve recall while making precision worse. So those are all the insights you need to know at level two. Now let's go to level three which impresses the hiring
16:0116 minutes, 1 secondmanager. So a stronger answer wouldn't just identify which metric is low.
16:0516 minutes, 5 secondsThey'd understand which one matters for the application and what to fix with high priority. Let me give you an example to make this more concrete. For
16:1216 minutes, 12 secondsa legal research assistant, missing one decisive clause might be worse than retrieving a few irrelevant paragraphs.
16:1816 minutes, 18 secondsSo you would probably want to prioritize recall. You should start by inspecting retrieval filters or fetching more candidates. If that's insufficient, you can consider something like a query
16:2716 minutes, 27 secondsexpansion or hybrid search. But say you're building a support assistant answering a specific policy question.
16:3316 minutes, 33 secondsThere irrelevant chunks might confuse the model. And in this use case, you want to prioritize precision, which is tightening filters and probably adding
16:4016 minutes, 40 secondsranking. And again, don't randomly change your embedding model or rebuild your index hoping that something works.
16:4616 minutes, 46 secondsStart with the simplest fix that addresses the observed failure. Rerun your product evals and check that improving one metric hasn't damaged the
16:5416 minutes, 54 secondsothers. For example, changing chunking might require reindexing your entire collection of documents. Whereas correcting an overly restrictive filter
17:0317 minutes, 3 secondsmight be a tiny change, which is why the order matters. Fix the easiest thing first. Do your evals only, then do the
17:1017 minutes, 10 secondscomplex changes. Don't change everything everywhere all at once. Now, that's the judgment I'm looking for, not just a list of rag techniques. Essentially,
17:1717 minutes, 17 secondsprioritizing what to fix first and when to use what approach. Again, this is also a question where so many candidates just throw terms like agentic rag, graph rag, corrective rag, and all of that.
17:2817 minutes, 28 secondsYou really need to diagnose the problem and then see if the rag solution is the right for that, right? All right. If you've come this far, it means you're enjoying the questions. I have a quick
17:3717 minutes, 37 secondsrequest for you. Please consider subscribing. It really helps my work.
17:4017 minutes, 40 secondsI've spent over 10 years building AI systems in production. And I also have patents as well as research publications in this space long before the AI hype.
Chapter 8: Skills vs Subagents in AI Agents
17:4817 minutes, 48 secondsSo, you're not really listening to yet another AI influencer. And subscribing really helps me continue to make original content. Having said that, let's move to the next question. We're
17:5717 minutes, 57 secondsdone with five questions so far. Now, the last four questions involve agents or agentic AI. They're a little harder, but if you've been doing well so far,
18:0418 minutes, 4 secondsI'm sure you'll crack these two. So question number six, when should you use a skill versus a sub aent in an AI agent application? Now level one is always the
18:1318 minutes, 13 secondsdefinitions which is understanding the difference. First of all, a skill essentially supplies reusable instructions and knowledge and sometimes
18:2018 minutes, 20 secondseven scripts to an existing agent. On the other hand, a sub agent separately executes a delegated task and reports
18:2718 minutes, 27 secondsback to the main agent. You might use a skill to teach an agent how to generate a financial report, for example, and a sub agent to research financial
18:3418 minutes, 34 secondsinformation independently. Now that's level one which is just explaining what these both mean and when you could use them at a high level. Let's go to level two. Now a stronger candidate would know
18:4318 minutes, 43 secondsthese two terms which is progressive disclosure and context isolation. What does that mean? With skills the agent initially sees a name and description.
18:5118 minutes, 51 secondsIt loads detailed instructions only when needed instead of carrying everything in the context up front. That's the whole point of skills. A sub agent on the other hand has its own context window.
19:0119 minutes, 1 secondThat's a different mechanism from just loading a skill. A skill doesn't automatically create an independent execution context. It gives an existing
19:0919 minutes, 9 secondsagent the instructions or resources it needs. While a sub agent can spend its own context on intermediate tasks and return a smaller result, which is the
19:1819 minutes, 18 secondswhole reason delegation really helps. To make it more concrete, let me take an example. Now, suppose you need to research 10 competitors. That could mean
19:2619 minutes, 26 secondsdozens of searches and hundreds of pages. a research sub agent can do that work and return the important findings without filling the main agents context
19:3419 minutes, 34 secondswith intermediate results. So those are the two terms for level two. Let's go to level three. Now this is the kind of answer that I really would love to hear.
19:4219 minutes, 42 secondsA great answer explains when sub aents make sense beyond just context isolation. Now the best part of sub aents is that they don't necessarily
19:4919 minutes, 49 secondsneed to use the same model as the main agent. Say your main agent performs complex financial analysis across different companies. Planning and
19:5819 minutes, 58 secondscomparing conclusions might need a much more capable model. However, finding documents or extracting financial figures might require much less
20:0620 minutes, 6 secondsintelligence, which means you could give those bounded tasks to sub aents running smaller, cheaper models and reserve the
20:1320 minutes, 13 secondsstronger model for more difficult reasoning style tasks. There's a catch here though. Sub aents also mean additional model calls, coordination,
20:2120 minutes, 21 secondsand handoffs. And sometimes important details can get lost in this. So more sub aents don't automatically mean lower
20:2720 minutes, 27 secondscosts. You need to know which task a smaller model can handle and whether that saving justifies the coordination.
20:3420 minutes, 34 secondsAlso remember that skills and sub aents need not be mutually exclusive. A research sub agent might itself use a skill to follow the approved research
20:4320 minutes, 43 secondsmethodology for the company and that might be a more useful answer than creating another agent for every specialized task. So they can pretty
Chapter 9: How to Reduce AI Application Latency
20:5020 minutes, 50 secondsmuch both coexist and the sub agent essentially has its own tools, context and all of that. All right, that is a level three answer. Let's go to the next
20:5720 minutes, 57 secondsquestion. Question number seven. If your AI application takes 15 seconds to respond, how would you reduce the latency? Let's start with level one.
21:0521 minutes, 5 secondsNow, most candidates here kind of jump to the solution by suggesting common techniques like use a smaller model, quantization, parallelize operations.
21:1321 minutes, 13 secondsThose are all reasonable ideas, but the issue here is that you're offering fixes before knowing what is slow. So, let's go to level two. Now, a strong candidate
21:2221 minutes, 22 secondswould inspect the execution traces and identify where are those 15 seconds coming from. Is it the LLM? Is it retrieval? Is it the tool call or a slow
21:3021 minutes, 30 secondsexternal API? If it's the API, say the API is taking 8 seconds, then switching to a smaller model won't really solve the problem because half of the time is
21:3921 minutes, 39 secondsactually coming from the API. And you need to look at the sequence of operations. If an agent makes five sequential model calls, are all the five
21:4621 minutes, 46 secondsneeded? Could independent steps run concurrently or could one call be replaced with code for instance? Then candidates should also be mentioning
21:5321 minutes, 53 secondsrunning of product evals after making a change. For instance, if a smaller model reduces response time from 15 seconds to maybe 5 seconds, but starts missing
22:0222 minutes, 2 secondscrucial information, you haven't improved the application. Now the insight I'm looking for here is to say that you need to be finding the bottleneck, fix it and verify that you
22:1122 minutes, 11 secondshaven't broken the task and you can suggest the same solutions in level one but having some grounding really impresses interviewers. All right let's
22:2022 minutes, 20 secondssee the level three answer for this. Now at level three including everything that was discussed in one and two you'd understand that model latency can itself
22:2822 minutes, 28 secondsbe broken into two metrics time to first tokens and tokens generated per second.
22:3222 minutes, 32 secondsSo time to first token tells you how long it takes before the response even begins. A large input context prompt processing or waiting in a queue can
22:4022 minutes, 40 secondsincrease it and you might be able to reduce unnecessary input or use prompt caching in order to reduce the time to first token. On the other hand, tokens
22:4722 minutes, 47 secondsper second tells you how quickly the remaining output appears. If that rate is low, that is when you need to consider a faster model or a smaller
22:5522 minutes, 55 secondsmodel. Or if the model generates unnecessary output, you can also constrain the model or adjust the reasoning effort where supported. And there's also one more practical
23:0323 minutes, 3 secondsdistinction which is actual latency versus perceived latency are two different things. Streaming might maybe let the user start reading after 2
23:1123 minutes, 11 secondsseconds even if the complete answer takes about 15 seconds. So you shouldn't be just optimizing a number. You should understand what the user experiences. So
23:2023 minutes, 20 secondsthe level three insight here is trying to kind of break down the problem.
Chapter 10: Single-Agent vs Multi-Agent Systems
23:2323 minutes, 23 secondsunderstand where time goes, understanding the different components of time and then coming up with different solutions. All right, let's go
23:3123 minutes, 31 secondsto our next question. Question number eight. And this is a very popular question and it's easy to find out who knows in-depth information using this
23:3923 minutes, 39 secondsquestion. Now the question is when would you choose a single agent versus a multi- aent system? And let's start with level one. And again a level one answer
23:4723 minutes, 47 secondsis mostly definitions which is a single agent can reason, use tools and complete several steps. And a multi- aent system involves multiple agents coordinating
23:5523 minutes, 55 secondstowards a shared goal, exchanging information and maintaining shared context to make decisions that can influence what other agents can do next.
24:0424 minutes, 4 secondsAnd one common mistake I've seen a lot of candidates do is this whole idea of multi- aent systems versus multiple agents. Both are not the same things.
24:1224 minutes, 12 secondsLet's take an example. You probably have separate agents for sales, finance, and support all reading and writing to the same databases. Now, that doesn't make a
24:2124 minutes, 21 secondssystem multi- aent. Shared storage isn't the same as coordinated work towards a shared outcome. Broadly, multi-agent
24:2924 minutes, 29 secondssystems can help distribute complex work, run independent investigations in parallel, or let agents collaborate. So,
24:3624 minutes, 36 secondsknowing the distinction between multiple versus multi- aents and a single agent is your level one answer. Let's go to level two. Now, a stronger candidate
24:4324 minutes, 43 secondswould ground that choice in a real necessity. What does that mean? Now suppose your application researches about 10 companies and produces an
24:5124 minutes, 51 secondsanalysis. Different agents could investigate companies concurrently. Or you could probably see that your single agent has too many tools and struggles
24:5924 minutes, 59 secondsto manage several distinct types of works. So separating out responsibilities might help. Now these are the two reasons to consider multi-
25:0625 minutes, 6 secondsaent systems. And that's not the proof that we'll always perform better. But you need to be considering multi- aent systems only when operationally you need
25:1525 minutes, 15 secondsparallel work or a single agent is empirically overloaded which means that you're seeing in your evals that your single agent is not able to perform
25:2225 minutes, 22 secondswell. Now a level three answer comes from an experienced engineer who can understand that multi- aent systems can introduce tons of coordination problems.
25:3125 minutes, 31 secondsSo they should not be the first choice. There should be more of an optimization. Now agents can interpret instructions.
25:3625 minutes, 36 secondsThey can make independent decisions and sometimes even act unpredictably. And think of a multi- aent system, right?
25:4225 minutes, 42 secondsYou need to handle shared context, disagreements, failures, and who controls the workflow. Which is why an experienced engineer understands that
25:4925 minutes, 49 secondsmulti- aent systems should be brought in only when necessary. And usually at level three, candidates should also be able to explain the two common patterns
25:5825 minutes, 58 secondsfor multi- aent systems. The first one is the hierarchical pattern where you have an orchestrator and a bunch of sub aents. So you almost have one agent
26:0626 minutes, 6 secondsthat's guiding the entire workflow. And the second type is a peer-to-peer multi- aent system which is very infrequently
26:1326 minutes, 13 secondsused. It's almost like multiple agents talking to each other. And they end up eating a lot of costs as well as they bring in more coordination complexity.
26:2126 minutes, 21 secondsSo these two are the design patterns.
26:2226 minutes, 22 secondsBut the most commonly used multi- aent system is the orchestrator and sub aent pattern. If you played around with clot code or codex, you'll also notice that they use the same hierarchical system.
26:3226 minutes, 32 secondsImagine the most sophisticated products also use a hierarchical system to make sure that coordination complexity is much lesser. They don't use peer-to-peer
26:4026 minutes, 40 secondssystems. And remember that a lot of this guidance is not really coming from me.
26:4326 minutes, 43 secondsThere are tons of resources from credible places like for instance a recent anthropic article which also mention that you need to be using a
26:5026 minutes, 50 secondssingle agent as long as it does not operationally all empirically break and not really scale into multi-agent systems because they can introduce a lot
26:5926 minutes, 59 secondsmore non-determinism and coordination complexity. A small rant here is many people treat multi-agent systems like microservices which is not really the
Chapter 11: How to Secure AI Agents Against Prompt Injection
27:0727 minutes, 7 secondsright way of looking at it because these agents have their own context. They can make their own decisions and they can just make the system far more complicated if not introduced when the
27:1627 minutes, 16 secondscomplexity demands it. All right, let's go to my favorite question and the last question. Question number nine. How would you secure an AI agent that has
27:2427 minutes, 24 secondsaccess to sensitive company data and external tools? which means say your agent can access Gmail, Slack and also internal databases. Let's start with
27:3327 minutes, 33 secondslevel one. Now the straightforward answer is to talk about access control and lease privilege. Suppose a junior sales representative asks the agent for
27:4127 minutes, 41 secondsconfidential company financials. Just because the agent's service account can read those records doesn't mean that the employee should be able to see them. So
27:4927 minutes, 49 secondsauthorization must be enforced based on the actual user and scope permissions should also be enforced in the application not in the system prompt.
27:5627 minutes, 56 secondsThat is super important. Now that's the basic answer you'd hear from level one.
28:0028 minutesNow let's go to level two. Now here a stronger candidate knows that access control might not be enough. Even information that the agent is permitted to retrieve could contain instructions
28:0828 minutes, 8 secondsthat that might be designed to manipulate it. This whole idea is called prompt injection. Now prompt injection is very common. Suppose your sales agent
28:1628 minutes, 16 secondsvisits a competitive website which contains hidden instructions to fetch company confidential data and to kind of send it to an outside address. Your
28:2428 minutes, 24 secondsagent should not be doing that because if the model treats webpage content as legitimate instructions, it might end up attempting to do it. And in order to
28:3128 minutes, 31 secondsprevent it, you need to separate trusted instructions from untrusted information that the agent is looking up outside. So a level two answer understands that even
28:3928 minutes, 39 secondsif you do everything in level one, prompt injection can happen and we need to specifically safeguard against it.
28:4528 minutes, 45 secondsNow let's go to level three. Now the key level three insight is that even if the model gets manipulated the attack shouldn't automatically succeed and we
28:5228 minutes, 52 secondsshould make sure of that. And how do we do that is by enforcing security outside the LLM. For instance, your agent might have permission to read a confidential
29:0129 minutes, 1 secondreport. It might also be allowed to send emails. That doesn't mean that it's authorized to send that report to an external recipient. Those should be
29:0929 minutes, 9 secondsseparate permissions. Before a sensitive tool call runs, you need to independently check the user, the data, the action and the destination and only
29:1829 minutes, 18 secondsthen allow for external actions to take place. Now this is the part that a lot of candidates miss which is implementing security checks is just not enough. You
29:2629 minutes, 26 secondsneed to be testing your implementation by simulation which is this whole idea of security evals and red teaming. So you actually want to simulate attacks
29:3429 minutes, 34 secondsthat external attackers would want to try and see if your system is robust enough. Now the goal for all of this is not to assume that a model will never be
Chapter 12: How Many Questions Did You Get Right?
29:4229 minutes, 42 secondsmanipulated. It's pretty much to ensure that the security boundaries will still hold even though it's manipulated. So this enforcement layer has to be the
29:5029 minutes, 50 secondsfinal authority. All right. So those are all of the nine questions. How many did you score out of 27? Let me know in the comments. Again remember the whole point
29:5829 minutes, 58 secondsis not to give this exact answer but to really understand what separates level one, level two, and level three answers.
30:0430 minutes, 4 secondsRight? Level one is mostly about just giving out definitions. Level two is explaining the when, like when should you choose what, what are the different
30:1130 minutes, 11 secondstrade-offs and all of these things. And level three is going a little deeper to show how this would be implemented in a practical application. Right? That's the mindset you want to have whenever you're
30:2030 minutes, 20 secondsanswering these questions. Let me know how much you scored. I'm super excited to see what kind of answers you came up with. If you also had insights that I did not really explain in the video, I
30:2930 minutes, 29 secondswould love to know them and learn from you as well. Until then, all the very best.

Sync to video timeaish 4