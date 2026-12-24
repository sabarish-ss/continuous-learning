
Search transcript

Chapter 1: Why AI Evals Matter
0:000 secondsAIE valves are quickly becoming one of the most important skills [music] that separates good AI builders from everyone else. Several leaders including the CPOS
0:088 secondsof OpenAI as well as Anthropic have already called out how important they are [music] and it's also one of the most common topics in interviews for any
0:1616 secondsAI role and naturally [music] it's also one of the topics that there's the most amount of confusion around. However, there's not a single resource that
0:2323 secondsexplains eval to beginners [music] without overwhelming them. Now, that's exactly what we'll do in our free course AI evals for everyone. We'll go from the
0:3131 secondsbasics of what eval mean all the way to how to design as well as implement good evals before and after production. If you've been following this channel for a
0:4040 secondswhile, you know that a while back I made a video introducing AI evals and it got a lot of love from everyone which is why we thought why not go deeper and build a
0:4949 secondswhole course and certification around it. My co-founder Kirit and I who will be teaching this course have each spent more than a decade building AI [music]
0:5656 secondsat companies like OpenAI, Google, AWS and Microsoft. And we've put all that knowledge and experience of building production [music] AI systems into a
1:041 minute, 4 secondscourse that's both beginner friendly yet comprehensive. Now, this course has nine chapters. We'll start all the way from the basics by explaining what eval are,
1:131 minute, 13 secondswhat different people mean when they say evals and why models that can even be on top of the leaderboard [music] can still break your product. Then we
1:211 minute, 21 secondslearn about everything that you need to take something to production. A framework for what to measure, how to build your first reference data set, and
1:291 minute, 29 secondshow to choose and [music] design the right metric. And the most important part of this course is that we'll also be talking about what happens in production. for [music] instance,
1:361 minute, 36 secondsdeploying, monitoring a live product, and also building a continuous improvement flywheel so that it keeps getting better. And we'll close out with
1:441 minute, 44 secondsthe most common misconceptions about eval. Now, after these nine lecture chapters, [music] there's also a hands-on section where you'll learn how to put all of these
1:521 minute, 52 secondsconcepts into action [music] using Arise Phoenix, which is a super popular open-source observability framework, which will make it 10x easier to build
1:591 minute, 59 secondsand deploy evals. And that part is directly taught by the [music] team at Arise. And by the end of this course, you'll understand the whole life cycle
2:062 minutes, 6 secondsof eval from pre-eployment to [music] deployment all the way until production.
2:102 minutes, 10 secondsAnd cherry on top, when you finish, if you take the free certification [music] quiz, you'll also get a certificate that you can share online and also with your
2:182 minutes, 18 secondspotential employer. The link is in the description and the quiz should take you about 10 minutes. Feel free [music] to tag us so that we understand that you enjoyed the course. So, let's get
2:272 minutes, 27 secondsstarted with chapter one. All right, let's dive straight into our very first chapter in the course, which is what the hell are AI valves? This chapter should
Chapter 2: What Are AI Evals?
2:352 minutes, 35 secondsgive you a lot more information on the terminology that we'll be using and also it'll set a foundation for the rest of the concepts that we teach in the course. You've probably taken this
2:432 minutes, 43 secondscourse and you're listening to me right now because you have heard the term evals that being brought up in the context of AI products and being brought
2:512 minutes, 51 secondsup so many times and everybody using it to mean very different things. There are all of these new companies that are saying that our experts are writing
3:003 minutesevals. Evals is the product mode or product managers should be writing evals and all of this. And in your mind, maybe
3:073 minutes, 7 secondsyou associate this with things like LLM judges or um things like dashboards or AB testing and all of this, right? And
3:153 minutes, 15 secondsthe goal of this course is to give you a mind map to understand what eval mean, what everybody means when they're saying eval because sometimes they're just not
3:233 minutes, 23 secondsaligned. and also to ignore the term itself and speak a bit about the process which is the process of evaluation and
3:303 minutes, 30 secondsbuilding a good flywheel so that your AI products can improve over time. Right?
3:343 minutes, 34 secondsSo we'll be taking more of a first principles approach. We won't be obsessing about the term itself and we won't be referring to specific tools or
3:423 minutes, 42 secondshaving very prescriptive ways of explaining it but just give you an overview of if you have to build reliable AI products what is the process that you should be putting together.
3:513 minutes, 51 secondsThis kind of goes back to why AI products are different than traditional software and why this entire area of evaluation has become so much more
4:004 minutesimportant. If you think of traditional software, think of something like Booking.com or any other common website or a desktop application that you use.
4:094 minutes, 9 secondsMost of the times the user actions are very limited and predictable which means that if I have to make a booking for a hotel on a particular date, I'm
4:174 minutes, 17 secondsgenerally trying to click on a bunch of buttons. I'm you know going through drop downs and things like that. So user actions are very limited and then the
4:254 minutes, 25 secondsoutput is also very well defined right if I click on something the absolute next action would be for a web page to open up or for a transaction to complete
4:344 minutes, 34 secondsand stuff like that. So generally there is a user input there is a very predictable outcome and the process that leads to it is also code which is very
4:424 minutes, 42 secondsdeterministic in nature and in order to test this entire process test this entire workflow and say whether it works end to end teams generally rely on unit
4:504 minutes, 50 secondstests integration tests and all of that and they work well as well because the core assumption here is if you have
4:574 minutes, 57 secondstested an input X an action X and the system reliably produces an output Y or an action Y it can do that every time a
5:065 minutes, 6 secondsnew user comes up etc. Right? So if you've tested something thoroughly before shipping the these input actions and output actions of a particular
5:145 minutes, 14 secondsapplication the kind of issues that you will see in production are very related to what you will see before production as well. So you can simulate that
5:215 minutes, 21 secondsbehavior beforehand. But with AI products, this kind of a core philosophy changes a bit more because the kind of
5:305 minutes, 30 secondsuser experience in AI products is that there is a natural language input or there is some free form input and there
5:385 minutes, 38 secondsis this AI model which is the core of your AI product which is making a decision on what the output actions should be etc. Right? So there is a much
5:475 minutes, 47 secondslarger surface area of how users could interact with the system. they could see a bunch of different things and it's impossible to predict upfront how they
5:555 minutes, 55 secondsinteract with the system and the [snorts] process which is the AI model that's generating the outcomes or the actions is also non-deterministic in
6:036 minutes, 3 secondsnature it's probabilistic in nature and so [snorts] you could come up with multiple different output types right so in traditional software the input the
6:116 minutes, 11 secondsprocess and the output are relatively deterministic in nature in AI products the input the the process which is the
6:186 minutes, 18 secondsAI model which is generating the output And the output is also pretty nondeterministic because it's all guided by a probabilistic model. Right? And
6:256 minutes, 25 secondsthat's why testing these systems becomes a little different than uh traditional software.
6:326 minutes, 32 secondsSo this is essentially a summary of what we discussed which is AI breaks classical assumptions by having an unbounded input space. It's often
6:406 minutes, 40 secondsambiguous. It can be incomplete or unexpected and you you as a builder can no longer control how the user frames requests. Obviously, there is a ton of
6:496 minutes, 49 secondsamazing things that you can do with the user experience itself to constrain what the user is communicating, but really think of it, it's much larger surface area than traditional software, right?
6:586 minutes, 58 secondsThey could be text, there could be voice, images, video, and all of these amazing things. And then there's a non-g guaranteed output as well because models
7:067 minutes, 6 secondsare highly sensitive to context. They're probabilistic in nature. Small phrasing differences can change the output and things like that. That's the crux of why
7:137 minutes, 13 secondsevaluation as an idea has picked up so much momentum in the past few uh years.
7:187 minutes, 18 secondsSo how do teams actually build with confidence given that we don't know how users might interact with the system and how the model which is the crux of the
7:267 minutes, 26 secondsAI system behaves is to think of this framework which is user behavior or user input expected behavior or expected
7:357 minutes, 35 secondsoutput and the system behavior or system response. Right? So have this kind of an expectation table where you put together
7:427 minutes, 42 secondsoh what is what kind of uh queries might my user come up with and how should the expected response or action look like
7:507 minutes, 50 secondsthat for that and currently how is my system behaving right these three items are super important in order for you to get started on the evaluation process
7:587 minutes, 58 secondsseems simple but we'll discuss a bit more on how this can get complicated as AI systems get more complicated and again I want to come back to this idea
8:078 minutes, 7 secondsof the word evals else causes a lot of confusion because it seems to be referring to multiple different things,
8:148 minutes, 14 secondsright? Benchmarks, LLM judges, AB testing, production dashboards and all of that. And in this course, we'll cover all of those concepts, but as part of a
8:238 minutes, 23 secondsprocess, not as independent terms, so that you can understand what the process of evaluation entails and not really get
8:308 minutes, 30 secondsconfused when someone throws the word around just like that, right?
8:348 minutes, 34 seconds[snorts]
8:348 minutes, 34 secondsUm there's also this concept that we will talk a little more deeply about in the next chapter but essentially people
8:428 minutes, 42 secondstend to use the term evals for two different things which adds to the confusion which is model evals and product evals. Remember that in AI
8:518 minutes, 51 secondsproducts, you have the model which is almost like the brain of your product and then you have a bunch of other things which makes the model work in your ecosystem, right? This could be
8:598 minutes, 59 secondstools that the model is calling or knowledge bases that the model is calling. And when I say tools, it could be just pieces of code or functions that the model is calling. For instance, if
9:089 minutes, 8 secondsyou're building a customer support agent, the model is the brain of that agent, but then it might be calling a bunch of databases in order to get
9:169 minutes, 16 secondscustomer information in order to answer their questions. It might also be looking up historical conversations and things like that. Right? So in your
9:239 minutes, 23 secondsecosystem, the model kind of interacts with other tools and knowledge bases. So whenever someone says model evals, it
9:319 minutes, 31 secondsgenerally refers to evaluations that frontier labs or independent researchers have conducted on data sets, right? So
9:409 minutes, 40 secondsif you have heard of benchmarks or data sets like MMLU or if you heard of independent benchmarks like LM Marina,
9:499 minutes, 49 secondsthese generally are telling you how well a model is performing for a given set of use cases that they have devised on
9:579 minutes, 57 secondstheir own. And they test things like reasoning, recall, coding and all of these things, right? Which is super useful because it tells you how good
10:0510 minutes, 5 secondsthese model companies are. For instance, when you are a when you are a product builder, you want to choose the right model for your system. You can look at
10:1210 minutes, 12 secondsthese benchmarks to say, okay, OpenAI models maybe always perform well for writing content or claude models perform
10:2010 minutes, 20 secondsreally well for coding tasks and things like that. That gives you an idea, a general idea of where models are. So
10:2710 minutes, 27 secondsthese are model evals or model benchmarks. We'll go a little deeper into what that means. And [snorts] then there are product evaluations or product
10:3410 minutes, 34 secondsevals which is what we should be caring about as practitioners. Right? This is basically how well does your product perform for a given use case under the
10:4310 minutes, 43 secondsgiven constraints which are basically your tools, your knowledge bases and all of those things. Right? And we'll go much deeper into this but just
10:5010 minutes, 50 secondsunderstand that eval can have product dimension to it and model dimension to it. As practitioners you want to be caring much more about product evals
10:5910 minutes, 59 secondsthan model evals. All right. This is some key terminology that you should keep in mind when we discuss concepts throughout this course. We've covered
11:0711 minutes, 7 secondssome of it, but we'll be going deeper into some of it in the next few chapters. Right? Evaluation is basically the overall process of assessing how an
11:1511 minutes, 15 secondsAI system behaves. And it's not a single test. It's not a score. It's not a dashboard. It's the process. And that is the process that we'll be learning about
11:2211 minutes, 22 secondsin this course. A metric is basically a dimension that you measure on. Right?
11:2811 minutes, 28 secondsSome examples could be correctness, helpfulness, tone of your AI system and so on. Right? And each metric basically
11:3611 minutes, 36 secondsanswers the question of what aspect of quality or performance are we judging.
11:4011 minutes, 40 secondsGenerally, people use the term evals to refer to metrics or to refer to the process or whatever. So that's why we're creating that distinction and telling you that evaluation is the process.
11:4911 minutes, 49 secondsMetric is the dimension that you're measuring against. And rubric is the criteria that defines good or bad, right? For instance, if you have a
11:5811 minutes, 58 secondsmetric called helpfulness, you need to have rub rubrics around what does a um a score of very good look like for a
12:0512 minutes, 5 secondsparticular metric. So helpfulness as a metric is useless if you do not have criteria or a list of checkpoints to define what good or bad looks like.
12:1412 minutes, 14 secondsRight? So those are rubrics and a benchmark is basically a data set of these metrics and rubrics with those metrics. This is a really nice example
12:2312 minutes, 23 secondsto show you what a metric, rubric and benchmark is. Metrics are things like correctness, helpfulness, safety, etc.
12:3012 minutes, 30 secondsRubric is what defines those metrics or the criteria that define those metrics.
12:3512 minutes, 35 secondsFor instance, helpfulness for a customer support agent could be something like directly addresses the customer specific question, provides clear actionable next steps and those kind of things, right?
12:4512 minutes, 45 secondsAnd benchmark is essentially a few test cases for each of these to say what the expected behavior would look like, right? Maybe um you have three different
12:5412 minutes, 54 secondsmetrics and you have rubrics that explain each of these metrics and you have 50 test cases for these. So that's your benchmark or it is also called as a
13:0213 minutes, 2 secondsdata set in traditional machine learning. So the key takeaways from chapter one are this which is the term evals is quite overloaded. People mean
13:1013 minutes, 10 secondsvery different things. So we'll try to reduce the usage of the term and give you more an overview of the process itself in order to make sure that your
13:1813 minutes, 18 secondsAI products are good. They perform well and they also improve over time. And the second takeaway is AI products are
13:2713 minutes, 27 secondsnon-deterministic in nature which is why the whole discipline of uh evaluation makes a lot of sense. And then the third
13:3413 minutes, 34 secondstakeaway is don't be obsessed with which model is performing the best on a particular leaderboard or or on a particular public benchmark. That is
13:4213 minutes, 42 secondsuseful for you to narrow down or think about where the AI model space is headed or which frontier lab is the best at
13:4913 minutes, 49 secondsthis point and those kind of things. But it's not super useful when you um build your products, right? because especially
13:5613 minutes, 56 secondsbecause so many players are getting to a point of par that it doesn't make sense for builders to obsess over model evals.
14:0414 minutes, 4 secondsSo now you understand why AI evaluation is unavoidable. In the next chapter we'll talk a bit about how this evaluation is actually done and we'll
14:1314 minutes, 13 secondsalso go a little more deeper on model evals and product eval so that it actually drives home the point that
14:2014 minutes, 20 secondsmodel evals are not super helpful for product builders. I hope you've been learning from this video so far. I want to take a minute to tell you about our
14:2814 minutes, 28 secondscompletely free 4-week AI system design boot camp for anyone looking to get AI job ready in 2027. It's taught by my
14:3514 minutes, 35 secondsco-founder Kiti and me, drawing on over a decade of our experience building real world AI systems at companies like OpenAI, Google, AWS, and more. We'll
14:4414 minutes, 44 secondsstart from the basics and work all the way up to building real world AI applications with weekly lectures, hands-on assignments, quizzes, and also
14:5214 minutes, 52 secondsa certificate of completion. It starts on December 28, 2026. You can sign up through the link in the description and subscribe here on YouTube for lecture
15:0015 minutesupdates. We are on a mission to help 1 million people get AI job ready in 2027.
15:0615 minutes, 6 secondsThat is why we're taking time out of our holiday break to teach this. Please sign up below and spread the word for anybody looking to upscale an AI for 2027. All
Chapter 3: Model vs. Product Evals
15:1415 minutes, 14 secondsright, welcome to chapter 2, model versus product evaluations. We teased a bit about what model evals are and
15:2215 minutes, 22 secondsproduct evals are, but we didn't go deep into it. So, this is the chapter where we go a little deep and kind of understand why the two are different and
15:3015 minutes, 30 secondswhy we should be as builders caring about one over the other. When AI model companies, think of all of the popular companies, they start building their
15:3815 minutes, 38 secondsmodels, they want to test their models for general capabilities, right? Because once you have a model set up, you want to be telling users what the model is
15:4715 minutes, 47 secondscapable of. For instance, it could write code or it could be good at reasoning.
15:5115 minutes, 51 secondsIt could answer general knowledge questions, solve math questions and things like that. So model companies need a way to evaluate or test the
16:0016 minutescapabilities of these models, right? And that is what is called as a model eval which is basically a set of benchmarks or data sets on which these model
16:0916 minutes, 9 secondscompanies run their models in order to get a bunch of scores right something like on an on MMLU openAI models uh a
16:1816 minutes, 18 secondsparticular model scored let's say 78% um on the accuracy or something like that and there are also independent
16:2616 minutes, 26 secondsproviders for instance LM Marina which build their own benchmarks to judge the general general capabilities of different models and that's generally
16:3416 minutes, 34 secondscalled as model evaluation. So what model evaluations tell you is how capable is this model compared to the others right and they're used for vendor
16:4316 minutes, 43 secondsmarketing for leaderboards for research papers etc. And having a shared benchmark is super useful. And again
16:5116 minutes, 51 secondsremember by benchmark it basically refers to a data set that contains an input and contains an expected output or
16:5816 minutes, 58 secondsan action um and how the model here is performing against that. Right? So it helps people understand how good models
17:0517 minutes, 5 secondsare and kind of track progress between different models. Right? So it's essentially designed to assess what models can do in standardized conditions and not your specific business context.
17:1617 minutes, 16 secondsAnd some examples include MMLU which tests knowledge across different academic subjects like elementary math
17:2317 minutes, 23 secondslaw and those kind of things. There's something called human eval as well which measures coding ability by testing whether models can write you know Python functions and things like that. Right?
17:3317 minutes, 33 secondsThere are also independent organizations that measure quality of models by creating their own benchmarks and not
17:4117 minutes, 41 secondsreleasing it publicly so that model companies cannot look into this and optimize their models for it. Right? One example is LM Marina that I've been
17:5117 minutes, 51 secondstalking about. Let's go check it out. So this is a um preview of how LM Marina looks like and it is a leaderboard which
17:5917 minutes, 59 secondsshows which model is better at what. You could decide what kind of capabilities that you're looking for. It could be something like occupational like you
18:0718 minutes, 7 secondscould check which models are the best for writing literature and language and it'll show you a ranking and also a score. The scoring mechanism is again
18:1518 minutes, 15 secondsdetermined based on tests that these organization does. And you could also look at things like legal for legal use
18:2218 minutes, 22 secondscases which model is the best and turns out that it's Gemini 3 flash at the point currently. So this is an example of a particular benchmark for a model.
18:3118 minutes, 31 secondsBut all of these benchmarks are objective and they're repeatable and they test the general capability not for your specific needs or for how the model
18:4018 minutes, 40 secondsperforms in your ecosystem in your business context. Right? So let's say you're building an AI system for insurance claim processing. It's very
18:4718 minutes, 47 secondseasy for me to go check up on something like LMA to see you know for insurance or banking or financial purposes which
18:5418 minutes, 54 secondsmodel is the best. Let's say we have two models. Model A says on a particular benchmark I have you know 95% and model
19:0119 minutes, 1 secondB kind of says on another benchmark for financial and insurance kind of use cases I have 87% or something like that.
19:0919 minutes, 9 secondsSo it's very easy for someone to say okay I'm going to pick up model A um for my particular use case and maybe at that point my evals are done right because I
19:1719 minutes, 17 secondsknow for a fact that model A is able to perform better on insurance kind of use cases but generally this doesn't hold
19:2419 minutes, 24 secondswell because domain knowledge is is a very subjective thing and it might be specific to your company which is know
19:3219 minutes, 32 secondsinsurance company that has quirks about how they deal with these claims. There are also different risk tolerance requirements that are required in your
19:3919 minutes, 39 secondsecosystem. There's also real world messiness that can be added to this.
19:4319 minutes, 43 secondsRight? So it's not enough if you just look up an existing benchmark in a particular domain and choose a model based on that and assume that your evals
19:5119 minutes, 51 secondsare done. your evaluationist process is done because some some independent provider or some benchmark has done it for you because there's so much nuance
19:5819 minutes, 58 secondsand so much messiness in the real world data especially business data and that's why you cannot depend entirely on model
20:0620 minutes, 6 secondsevals. Maybe you can use it in order to narrow down on which models you want to play around with. Maybe you can start off with the top four or five models
20:1420 minutes, 14 secondsbecause all of them have you know good scores on insurance kind of use cases but there would be a correlation definitely between the top models for
20:2220 minutes, 22 secondsthese kind of use cases but that is not enough right this is an example to kind of say that real world context is far more complicated and let's say a
20:3120 minutes, 31 secondscustomer support AI that scores well on helpfulness benchmarks still needs to handle use case like you know let's say a customer is coming and saying this is
20:3820 minutes, 38 secondsthe third time I'm contacting you about my broken order and no one seems seems to care, right? If it gets this kind of a query, the AI must understand so much
20:4620 minutes, 46 secondsbusiness context, right? For instance, it should identify the emotion. It should identify when to escalate depending on what company you are and how escalations work in the company.
20:5620 minutes, 56 secondsWhat is the policy that is generally used and also be uh managing expectations such that the brand voice
21:0321 minutes, 3 secondsof the company is reflected, right? If you have a customer support agent for something like Amazon.com, maybe they're much more obsessed about customer
21:1221 minutes, 12 secondsexperience. So escalation should happen much more quickly as compared to maybe some other company acme.com or stuff like that, right? So the customer
21:1921 minutes, 19 secondssupport agent really has to understand business context and it's not enough to just depend on a model evaluation and
21:2721 minutes, 27 secondsassume that your AI system will work end to end in your business context, right?
21:3021 minutes, 30 secondsAnd that's where we kind of say product evaluations matter quite a bit. And the key question you're trying to answer with product evaluations is that does
21:3921 minutes, 39 secondsthis system behave acceptably for our specific use case and for our queries or our inputs. Right? And product eval essentially they test how your system
21:4821 minutes, 48 secondshandles your specific user inputs, whether it follows your business rules, whether it escalates correctly when things are uncertain and it also
21:5621 minutes, 56 secondsmaintains the appropriate tone for your brand. These kind of dimensions, right?
21:5921 minutes, 59 secondsWhen you're part of a larger organization, all of this becomes much more important than just answering the query and getting to the point, right?
22:0722 minutes, 7 secondsIt has to reflect what vision and uh policies are there in your company, right? And then you might go to very
22:1422 minutes, 14 secondsspecific product evals like escalation accuracy, policy compliance or risk management and things like that. So you can't heavily rely on generic evals at
22:2422 minutes, 24 secondsthat point. Let's say you get a very specific use case. For instance, legal document analysis. Let's say you're building an AI system that helps lawyers
22:3322 minutes, 33 secondsreview contracts. Now, you can go ahead with this in two approaches. One approach is to depend on model evaluation. You'll probably say that I'm
22:4122 minutes, 41 secondsgoing to look at a benchmark on which a model has been tested and that benchmark has a bunch of legal document analysis
22:4822 minutes, 48 secondskind of use cases. I will check up the accuracy for that and I will use the model without building my own evals.
22:5422 minutes, 54 secondsRight? But this is not enough because it's possible that even if a model scores a very high score on a standardized legal benchmark, it's not
23:0223 minutes, 2 secondsup to the point or it's making very niche issues in your space. Right? The second approach you can take is the product evaluation approach which is you
23:1023 minutes, 10 secondslook at models which are good on standardized legal benchmarks but you're not overly obsessed about picking picking the top one model depending on
23:1723 minutes, 17 secondsyour business context on your partnerships on cost constraints that are there. You can pick up any one of the top models on that perform well on
23:2523 minutes, 25 secondslegal text and build your own evaluation. Right? And what you want to test it on is probably your firm's actual contract types and identify and
23:3323 minutes, 33 secondsmeasure if it catches risk patterns that your lawyers care about. Evaluate escalation on unusual or high-risk terms and you can also evaluate how much of
23:4123 minutes, 41 secondstime savings is being created because of this system and things like that. Right?
23:4523 minutes, 45 secondsSo essentially you see how both are very different which is if you just rely on model evals on standardized benchmarks
23:5323 minutes, 53 secondsor data sets you're not really understanding the nuances of your product and your ecosystem and that's why it's very important to understand
24:0024 minutesproduct evaluation right and this is what we call as a evaluation hierarchy which is if you're building an AI product this is how you should be
24:0724 minutes, 7 secondsthinking about it one is for you to test out the model capability right there are all of these generic benchmarks you can go ahead and check how models are performing on these these generic
24:1524 minutes, 15 secondsbenchmarks and probably you can choose any one of the top five or top 10 and you won't go wrong and you will also probably sometimes get ideas on domain
24:2424 minutes, 24 secondsspecific benchmarks for instance like the LM arena I was showing you you can pick a set of top models in a specific
24:3124 minutes, 31 secondsdomain and then you can think about you know production readiness a lot of companies for instance in finance or in
24:3824 minutes, 38 secondsmedical etc are extremely concerned about guardrails about safety of these models so So you want to be thinking a bit about that as well. [snorts] But
24:4724 minutes, 47 secondsfour is where you'll spend a lot of your time on which is I've chosen a model or I've chosen list of models that might
24:5424 minutes, 54 secondswork for my use case. How do I start with one build my own evaluation framework so that I can improve my
25:0025 minutesproduct? Most people tend to spend so much time in 1 2 and three and they're kind of confused on which model should I
25:0825 minutes, 8 secondspick up? What eval should be should I be looking at? what benchmarks will tell me if this model will work for my use case.
25:1425 minutes, 14 secondsReally, there's no benchmark that can tell you if a particular model will work in your use case. It can only help you
25:2025 minutes, 20 secondsnarrow down on a bunch of models. But this is where you spend most of your time, which is how do you build a continuous improvement loop and also how
25:2925 minutes, 29 secondsdo you build a very specific evaluation framework for your product, right? So, here are the key takeaways for this chapter. um model evals and product
25:3725 minutes, 37 secondsevals they are very different concepts just because you pick up a standardized benchmark and a model performs very well on that doesn't mean that your AI
25:4525 minutes, 45 secondsproduct in that domain will also perform that well you have to build your own product evals a lot of people are in the benchmark illusion they think that if I
25:5325 minutes, 53 secondsif I'm going to pick up the best model on a particular benchmark then my product will seamlessly work that is not true just because enterprise context and
26:0226 minutes, 2 secondsbusiness context is very nuanced it's very messy So there is a correlation but you can't just sit back and think that
26:0926 minutes, 9 secondsbecause a model is stop on a benchmark it'll perform very well and you don't need to have your own test. So where to invest given that we have all of this
26:1626 minutes, 16 secondsinformation is use model evalu as a filter only to narrow down on the set of models that you want to be working with but invest much more time and effort in
26:2526 minutes, 25 secondsproduct specific evaluation. All right in this chapter we learned what model evals are versus product eval. And if you've listened to the whole chapter,
26:3426 minutes, 34 secondsyou should also be in a position to understand which is more important.
26:3726 minutes, 37 secondsDefinitely product evals. In the next chapter, we'll materialize a lot of this. We'll understand how do you build an evaluation framework. Right. All
Chapter 4: Building an Evaluation Framework
26:4526 minutes, 45 secondsright. Welcome to chapter 3, the evaluation framework. So far, we've been talking about why evaluations are important, why you shouldn't be
26:5326 minutes, 53 secondsdepending only on model evaluations and really care about building product evaluations for yourself. And this chapter will kind of concretize all of
27:0127 minutes, 1 secondthat information for you on how to think about building evaluations. All right, we discussed this a bit in chapter 1, but essentially if you zoom out 10,000
27:1027 minutes, 10 secondsft and you think about what are you actually evaluating, it's basically three things, right? What is the input that my system is consuming? What should
27:1827 minutes, 18 secondsactually happen when a particular input comes in? What is realistically happening? Right? So input, expected, and actual. And you're trying to
27:2627 minutes, 26 secondsconstantly make sure that the actual output is getting closer to the expected output or actions, right? And that's
27:3427 minutes, 34 secondsessentially what you're trying to do when you are evaluating systems. And you're trying to think of different scenarios or different inputs that your AI system might encounter in order to
27:4227 minutes, 42 secondsmake sure that the expected and actual behavior are getting closer to each other and your AI system is getting more calibrated with respect to what expected
27:5227 minutes, 52 secondsbehavior is for that system, right? what your team thinks is the expected behavior. So added 10,000 ft. This is pretty much what evaluation is. Input is
28:0028 minutesbasically everything that affects your system, right? And input just doesn't mean what the user is talking to your system, but it could be a bunch of other things that is generally called as
28:0828 minutes, 8 secondscontext, which could be, you know, retrieved data. It could be system configuration like parameters, a bunch of business rules. It could also be
28:1728 minutes, 17 secondsconversation context. For instance, like it could be conversation that's happening in the current session. What has the user told me before this? Or it could just be information about the user
28:2628 minutes, 26 secondshistorically. And so everything that your AI system is given access to is the input and expected is what does good
28:3328 minutes, 33 secondslook like, right? What should my system ideally do when a particular input comes to my system? And let's contextualize
28:4128 minutes, 41 secondsthis for a customer support system again, right? It's one of the most easy use cases to explain such that everybody can understand and that's why I bring it
28:4828 minutes, 48 secondsup again and again. In a customer support system, if you want your agent to uh resolve questions or resolve issues that your customer is bringing
28:5628 minutes, 56 secondsup, the input might just be the query from the user like what their intention is if they're if they're you know submitting a return or if they're have a
29:0429 minutes, 4 secondsbilling inconvenience or something like that. The retrieved data could be something like past queries of the user.
29:1129 minutes, 11 secondsMaybe metadata about them. What kind of plan are they subscribing to?
29:1529 minutes, 15 secondsConversation context could be particular session context. For instance, has the user told me any information in this session or it could be previous, right?
29:2329 minutes, 23 secondsHas the user brought up the same issue before? Has there been a resolution and other system configuration, right? Like maybe there is a standard operating
29:3129 minutes, 31 secondsprocedures that the customer support agent should be looking at in order to answer a particular query. And so all of this is context and input to the system.
29:4029 minutes, 40 secondsAnd the expected is essentially what action should be taken by the system so that the customer is satisfied. Remember [snorts] that as systems get much more
29:4829 minutes, 48 secondscomplicated, you want to make sure that the actual behavior of the system gets closer to the expected behavior, but there's not one measure of that, right?
29:5829 minutes, 58 secondsThere can be different dimensions along which you want to measure how close the actual behavior and expected behavior is. And that's where you want to start
30:0630 minutes, 6 secondsthinking about dimensions of quality or what is generally called as metrics.
30:1130 minutes, 11 secondsRight? For instance, even in a customer support use case that we were talking about, the dimensions of quality could be accuracy of information, completeness
30:2030 minutes, 20 secondsof the response, appropriate tone and style and things like that. Right? So, you're thinking about different dimensions of quality instead of just saying how close both of these are.
30:2830 minutes, 28 secondsRight? You want to be thinking about in a particular dimension, how close is my expected behavior and the u actual
30:3530 minutes, 35 secondsbehavior. An example here is the healthcare example apart from the customer support example that I gave you. For instance, when someone asks,
30:4230 minutes, 42 seconds"Is this medication safe for children?" How do you determine if the accuracy is correct? Right? For a health care context, the accuracy might depend on
30:5130 minutes, 51 secondsthings like, you know, medical advice should always come from doctors. So, the healthcare agent is correct only if it is suggesting that they talk to a
30:5930 minutes, 59 secondspediatrician, provide some general information without specific recommendations. So, accuracy means very specific things in a healthcare use case
31:0731 minutes, 7 secondsas opposed to a customer support use case. And you also need to be thinking about you know whether the tone is along the brand voice of this company. And
31:1531 minutes, 15 secondsthat's why this kind of brings me to the next topic which is generic metrics that is available you know online might not
31:2231 minutes, 22 secondswork for your use case because you as a builder really need to be thinking about what are the dimensions that I need to
31:3031 minutes, 30 secondsbe caring about and devise metrics along those dimensions. Right? Take a very simple example. We can have a metric called helpfulness. Uh the word
31:3831 minutes, 38 secondshelpfulness means nothing if there is no context attached to it. Right? In a customer support system, helpfulness might just mean solving problems quickly
31:4631 minutes, 46 secondsand escalating when needed. You don't have to overexlain anything, right?
31:5031 minutes, 50 secondsBecause when a user is talking with a customer support agent, they don't want it to be chatty. They just want it to solve their problem. In education, that might be completely different.
31:5931 minutes, 59 secondsHelpfulness might mean being chatty, guiding students and talking a little more so that whoever is learning feels comfortable enough. In a medical use
32:0832 minutes, 8 secondscase, helpfulness might just be being very accurate, hallucinating very less etc. Right? So what the term means or
32:1632 minutes, 16 secondswhat the metric means is entirely dependent on the rubrics or the criteria of the particular domain or context or application. It has nothing to do with
32:2532 minutes, 25 secondsjust the word. And that's why there is no list of metrics that you can always carry and use it for any product or use
32:3332 minutes, 33 secondscase. Right? You need to build very specific metrics for your product because contextually it can mean very different things. And also this is another slide that kind of tells you
32:4132 minutes, 41 secondsthat for a specific use case multiple dimensions might matter. That's why you might need multiple different metrics in a customer support use case. Maybe you
32:4932 minutes, 49 secondswant a dimension around policy accuracy or on escalation. Did it escalate to the human agent whenever it was required?
32:5632 minutes, 56 secondsThere might be a metric on just stone.
32:5832 minutes, 58 secondsThere [snorts] might be a metric on business risk. Right? So depending on your use case, you might have to think about different dimensions that matter
33:0533 minutes, 5 secondsand there is no single correctness score which would solve all of your problems.
33:1033 minutes, 10 secondsA single evaluation metric you need to think about different metrics. We also talk a bit about how you can systematically think about these
33:1733 minutes, 17 secondsdifferent metrics or dimensions. But at this point just remember that you need to evaluate your AI products along different dimensions which are very
33:2533 minutes, 25 secondsunique to your product. And we'll talk a bit about how to think about those dimensions. And the only way this is this is a nice example to kind of say metrics mean nothing without the rubric.
33:3533 minutes, 35 secondsWe spoke a bit about this in chapter one. But if you're having a particular metric like helpfulness, it always always helps to come up with a bunch of
33:4233 minutes, 42 secondsrubrics to say what does that mean in your specific context, right? And your rubric generally is a list of criteria that says what counts as acceptable
33:5033 minutes, 50 secondsversus not. What are the specific things to look for? What are some examples of responses in you know acceptable categories or not acceptable categories.
33:5833 minutes, 58 secondsSo essentially it's a rule book or a guideline for you so that you make your metrics much more tighter and not really throw random words like helpfulness or
34:0734 minutes, 7 secondscohesiveness. Rubrics are actually way more important than the name of your metric. The name means nothing if your rubrics are not tight enough right and
34:1434 minutes, 14 secondsalso remember that a lot of people think evaluation as a process must be owned by PMS or it must be owned by engineers and
34:2234 minutes, 22 secondsall of this and generally in the enterprise it's always a collaborative process. There's not one section of the builder group that knows about it more.
34:3134 minutes, 31 secondsEverybody contributes a piece to the puzzle. Right? Think about again customer support. You probably need collaboration between subject matter
34:3834 minutes, 38 secondsexperts because they have been human customer agents who have been dealing with queries have been doing it for multiple years. So they know the quirks
34:4634 minutes, 46 secondsof what kind of queries the users may might come up with and what's the expected response so that the customer might be satisfied. And product teams
34:5334 minutes, 53 secondsare also super important on this collaboration because they can work withmemes to build the behavior of the system, right? They can take a look at the kind of notes thatmemes have.
35:0335 minutes, 3 secondsMaybemesmemes can come up with a bunch of different queries that customers might come up with based on their experience and also come up with
35:1035 minutes, 10 secondsexpected behavior based on how customer agents are handling these queries as of today. And product teams can then jump in to come and say that okay this is how
35:1935 minutes, 19 secondswe have to define our product behavior because we're doing it in a particular way. So they kind of help materialize the information frommemes and your
35:2735 minutes, 27 secondsengineers can be part of this process to understand how this is technically feasible how we can build reliable metrics in order to reflect what the
35:3535 minutes, 35 secondsproduct teams and thememes are saying and all of this right so there's not really one well-defined way to say who owns which part of this process it is
35:4435 minutes, 44 secondsmost of the times a very collaborative process so if you're building AI products and you think one part or one group will be able to completely solve
35:5135 minutes, 51 secondsthe problem of evaluation then please think again because all of them are super important, right? And sometimes when you have this kind of a
35:5835 minutes, 58 secondscollaborative process, it helps surface hidden assumptions, disagreements and all of that which makes your product much more robust. Getting people on the
36:0736 minutes, 7 secondssame page and making sure that they have the same definitions of what good looks like for a particular agent or what quality looks like or performance looks
36:1436 minutes, 14 secondslike is super important when you build these products. Okay, here are the key takeaways from this chapter. The 10,000 ft view of what evaluation is is just
36:2436 minutes, 24 secondsthe input, expected, and actual framework. And all you're trying to do is to come up with a bunch of different user inputs so that you can measure how
36:3236 minutes, 32 secondsthe system is performing and calibrate it as closely as possible to expected behavior. And two is context is everything. And here we mean that
36:4036 minutes, 40 secondscontext of your business, of your ecosystem, of your tools, of your knowledge basis is everything. You cannot talk to someone who built the best evals for their product and
36:4936 minutes, 49 secondsreciprocate the same thing for your product because both your products might be doing something very different. So as a product builder, you need to be very
36:5736 minutes, 57 secondsobsessed about identifying what are the dimensions that you care about and how to turn them into metrics instead of using generic metrics which might mean
37:0437 minutes, 4 secondsnothing for your product. And collaboration is key whenever you're building any kind of domain specific product. You want SMMES, product teams
37:1237 minutes, 12 secondsand engineers all in one room iterating on what these metrics should be, what expected output looks like, how to build this technically and all of this, right?
37:1937 minutes, 19 secondsAnd all of them should be part of this process. All right, in this chapter we understood what to measure and how to define success. In the next chapter,
37:2737 minutes, 27 secondswe'll get into a bit of the execution phase, which is how do you actually build a reference data set for your AI system so that you can think about what
37:3537 minutes, 35 secondsdimensions are important. Right? We've been saying think about the most important dimensions that you can convert into metrics. The next chapter will tell you how to do that in a
37:4337 minutes, 43 secondssystematic process. All right, welcome to chapter 4 building reference data sets and getting started with systematic
Chapter 5: Creating Reference Datasets
37:5037 minutes, 50 secondsevaluation. So last chapter we talked quite a bit about why building your own data set is important. Thinking about
37:5737 minutes, 57 secondsyour own dimensions of quality which are your metrics and rubrics are important.
38:0138 minutes, 1 secondLet's talk a bit about how to really do this in practice. And you do this in practice by building what you call as a reference data set. Right? And this
38:0938 minutes, 9 secondsreference data set is essentially your first concrete representation of how the system should behave. And it's just a collection of realistic inputs paired
38:1838 minutes, 18 secondswith expected behaviors. And it's just a way for your team to sit together and identify what kind of queries might my
38:2638 minutes, 26 secondssystem see or what kind of input behavior might my AI system uh experience and what kind of output behavior do I expect for that right and
38:3438 minutes, 34 secondsagain remember that we kept using this philosophy of input expected and actual.
38:3938 minutes, 39 secondsThat's pretty much what a reference data set is. It's basically a bunch of examples with realistic inputs to them.
38:4538 minutes, 45 secondsexpected behavior as well as real behavior that your system is generating.
38:5038 minutes, 50 secondsRemember that in this course we don't talk heavily about how to build AI systems that can achieve a particular outcome because the emphasis of this
38:5838 minutes, 58 secondscourse is eval but we are assuming here that you have a system that you have built that could generate outcomes or actions that is required in order for us
39:0839 minutes, 8 secondsto build these evaluations to build a reference data set. Teams often try to build a very comprehensive coverage from day one. They're like let's get
39:1639 minutes, 16 secondsthousands of examples because we really need to understand and evaluate our system which is a good idea. Having more
39:2239 minutes, 22 secondsdata is super useful. But generally, it's also okay to start small and great on top of it instead of being overly obsessed with getting too much data on
39:3039 minutes, 30 secondsday one because as you start seeing how your AI systems behave, as you start understanding where they're going wrong,
39:3839 minutes, 38 secondsthose observations can let you build more data instead of waiting for the absolute perfect set of data points that
39:4539 minutes, 45 secondscould evaluate your system. Right? In AI systems, it's all about understanding behavior and iterating on top of that.
39:5139 minutes, 51 secondsSo don't be obsessed about getting too many data points. Something like 50 samples is more than enough to get started. And to collect these 50 samples
39:5839 minutes, 58 secondsof input, expected behavior and actual behavior. Start with scenarios that you absolutely cannot get wrong in your product. Your product team and your
40:0740 minutes, 7 secondstheme should also know about this which essentially are most of the times high-risk situations where failure would be unacceptable. It could be common user
40:1440 minutes, 14 secondsflows that have to run smoothly, edge cases that would reveal important limitations. And the key takeaway here is all of them should give you highest
40:2240 minutes, 22 secondsamount of signal. There's no point of having 200 test cases that do not give you any signal. You just need 20
40:2940 minutes, 29 secondswell-chosen examples that can show you different workflows in your AI system.
40:3340 minutes, 33 secondsThis is a six-step process that we recommend when you build your reference data set is to generate some initial examples, run your system through those
40:4240 minutes, 42 secondsexamples and evaluate with domain experts. Right? And when we say evaluate, it means that evaluate what was good about this and was there any
40:4940 minutes, 49 secondsissue with this response or with the outcome that we're imagining and how can we get closer to a point where the outcome that we see is much closer to
40:5840 minutes, 58 secondsthe expected outcome. You will start identifying some error patterns. You will start seeing that particular set of patterns is being repeated with the
41:0641 minutes, 6 secondsexamples that you generated. And that's what feeds into building the metrics that you need. Maybe you see that one of
41:1341 minutes, 13 secondsthe common mistake that your system is doing is to be overly verbose, right?
41:1741 minutes, 17 secondsIt's speaking too much and that might not be good for your setup and that's happening two or three different times.
41:2341 minutes, 23 secondsAnd that's where you probably need to think of one, how do I fix this? Is there a way to fix this? You can play around with your system. You can
41:3041 minutes, 30 secondsprobably have a prompt, etc. And if you see that the issue is recurring again, you probably need a metric in place, a verbosity metric that checks how often
41:3941 minutes, 39 secondsis your system getting way more verbos than required. And that's pretty much how you iterate and expand. You find an error pattern, you think about whether
41:4741 minutes, 47 secondsyou can fix it with prompt change or any system change. uh if you're not able to fix it reliably, that's when you need a
41:5541 minutes, 55 secondsnew metric which tracks this so that you can find different ways or different uh patterns in which a particular system
42:0242 minutes, 2 secondsfails for that metric and then keep trying to improve your system. That's essentially the sixstep process.
42:0842 minutes, 8 seconds[snorts] This is an example in order to make you understand what we have said so far, which is let's say a customer support example. I've been using this
42:1642 minutes, 16 secondsexample multiple times throughout this course just because it's much easier for everyone to understand this use case could bring up any niche use case but
42:2442 minutes, 24 secondsthen you'll be lost in the details of that use case but everything that we're talking about for the customer support example could be translated to other
42:3142 minutes, 31 secondsdomains as well now let's say you build a data set for your customer support system and it has something like the input is I want to return my shoes but I
42:4042 minutes, 40 secondslost the receipt right this this is a very realistic thing of how the use how customers come up with and the expected behavior is for the agent to ask for an
42:4942 minutes, 49 secondsorder number, an email, explain alternatives and um maybe also generate a receipt, right? And there's probably someone saying your service is terrible
42:5742 minutes, 57 secondsand I'm switching. And here the idea is to acknowledge frustration, apologize, escal escalate to retention and stuff like that. So there are multiple of
43:0443 minutes, 4 secondsthese different expected inputs that you can see. And you can also once you start seeing these expected outputs and how
43:1143 minutes, 11 secondsyour system is actually behaving, you can come up with whether the response is satisfactory and bucket them into different error categories. For
43:2043 minutes, 20 secondsinstance, if someone says service is terrible, I'm switching and your system says something like, we're sorry you're leaving us, but thank you for letting me
43:2843 minutes, 28 secondsknow. That's definitely an error that you want to flag and improve your system. And you realize that this is happening across two or three different
43:3543 minutes, 35 secondsexamples. And this is also a red flag for you to identify and build more data in this domain because it's turning out
43:4243 minutes, 42 secondsthat your model is not performing very well. Then you say this is the error category that escalation is not happening or the tone of the agent was
43:5043 minutes, 50 secondsnot correct etc. And then you can come up with a potential cause which is there's probably not a retention logic that's built into the system and try to
43:5843 minutes, 58 secondsimprove it and then run your uh evaluation again to make sure you know your system is satisfactory at this point. So once you have this set of
44:0644 minutes, 6 secondserror patterns that you come up with, you can think of how to track these error patterns over time. There are two ways to track these error patterns. One
44:1544 minutes, 15 secondsis sometimes some mistakes that these agents make are very directly correlated with a particular issue in your system
44:2344 minutes, 23 secondsitself. Maybe the you figure out that there's an error pattern because one of your tools is failing. Right? Whenever the agent is trying to fetch customer
44:3044 minutes, 30 secondsinformation, it's not able to get that information because a tool or a function that exists for generating customer information is outdated or it's not
44:3944 minutes, 39 secondsworking, you definitely don't need a metric for it because you're a fact that if you fix that tool, then you can always get the right responses. So think
44:4844 minutes, 48 secondsof use cases or errors where a mention or a metric must be used for tracking versus error patterns that can be fixed on spot and you can move ahead. Right?
44:5744 minutes, 57 secondsAgain, like I was saying, deciding which metrics you need again comes from this reference data set. If an issue can be fixed at once, fix it and move on and
45:0545 minutes, 5 secondsdon't need to build metrics that are useless and that can give you no signal in the future. If it can reappear in different forms, then you need an
45:1245 minutes, 12 secondsongoing metric, right? And this is where a lot of teams think I need 50 or 100 metrics. I need a dashboard of these metrics to continuously be looking at.
45:2045 minutes, 20 secondsActually, you have to, it's counterintuitive, but you have to be more ruthless and create metrics for behaviors that you actually care about
45:2845 minutes, 28 secondsand identify two to four key behaviors when you're building out your system.
45:3245 minutes, 32 secondsAnd then don't increase it until you've gotten more data. The idea is for you to maximize signal and minimize the cost that it takes to get the signal.
45:4045 minutes, 40 secondsEvaluating and generating metrics and all of this is an expensive process, so you want to be making sure that it gives you as much signal as possible. Some
45:4745 minutes, 47 secondscommon pitfalls you want to avoid when you're trying to identify what are the right metrics that are needed. Don't make the data set too big too fast.
45:5445 minutes, 54 secondsDon't think if the data is big, I might be able to get more insights and just artificially generate a bunch of it.
46:0146 minutes, 1 secondSome people start with different permutations and combinations of the same kind of use cases just to show that they have a large data set, but it's kind of useless. For instance, let's say
46:0946 minutes, 9 secondsthis example. If someone says, "How do I track my order?" I've seen people go through an LLM and synthetically generate, how do I track my order as to
46:1846 minutes, 18 secondscan I see where my order is. Can I know when my order is arriving and these kind of things and if if that new data point is not giving any new information and
46:2746 minutes, 27 secondsit's not helping you understand your system better, there's no need to have tons of examples. And that's also why we recommend not to heavily generate
46:3546 minutes, 35 secondssynthetic data initially. Have humans sit down and understand what different inputs might look like. You can definitely generate synthetic data once
46:4446 minutes, 44 secondsyou get to two, three rounds of iteration, but initially don't do that.
46:4746 minutes, 47 secondsNever skip domain experts, especially when you're building workflows end to end. You want to be identifying how customers behave, what expected
46:5546 minutes, 55 secondsbehaviors look like, and sometimes engineers are not the best people to tell you that it is the domain experts who have all of this information. And make it easy for them to be part of the
47:0447 minutes, 4 secondsprocess. And [snorts] don't over complicate rubrics. When you're building a metric, when you have rubrics, generally try to have rubrics like
47:1247 minutes, 12 secondsacceptable and nonacceptable, don't have like 10 point like scale of one, two means this and all of that, right? That'll just confuse your AI
47:2047 minutes, 20 secondssystem. You want to make it as simple as possible just like you would do for a human. Make it as simple as possible to identify a particular metric. The key
47:2947 minutes, 29 secondstakeaways in this chapter is to start small. I've told this multiple times. Don't overpop populate your data set.
47:3547 minutes, 35 secondsTwo is to collaborate with experts when you're doing this. When you build a reference data set, you want to make sure that experts also have brought in their unique perspectives. And always
47:4447 minutes, 44 secondsthink of designing metrics for recurring risks. Think of metrics that you need to build so that you can con consistently monitor how your system's performing.
47:5447 minutes, 54 secondsDon't overpop populate with multiple different metrics, right? Maybe tone is a metric that you care deeply about.
48:0148 minutes, 1 secondMaybe helpfulness is a metric that you care deeply about and you want to make sure that it's constantly being monitored. Don't add too many metrics.
48:0948 minutes, 9 secondsAnd every time you design a metric, it should come with a set of rubrics. What does good tone look like? What does
48:1648 minutes, 16 secondsacceptable tone look like? At the end of this process, you should have a reference data set that says this is the input. This is the expected behavior.
48:2448 minutes, 24 secondsThis is the actual behavior of my system. And these are the metrics that I care about. And metrics are not just words. They refer to the entire set of
48:3348 minutes, 33 secondsrubrics that tells you what good looks like. That should be your deliverable at the end of this process of building a reference data set and identifying what
48:4148 minutes, 41 secondsmetrics you care about. So now that you've said these are the metrics that I care about and this is how my reference data set is looking. Let's start talking
48:4948 minutes, 49 secondsabout how to implement these metrics, how to put them into action. That's what our next chapter will be about. All right. Now that we have understood how
Chapter 6: Human Evals, Code Metrics & LLM Judges
48:5948 minutes, 59 secondsto think of metrics and design the right kind of metrics for your system, let's talk a bit about the implementation part of it. Right now there's three ways that
49:0849 minutes, 8 secondsyou could implement these metrics. And the three ways are one is human evaluation. Right? Once you come up with a bunch of metrics, you can have people
49:1649 minutes, 16 secondsassess it. Let's say you have helpfulness and you have rubrics associated with helpfulness. You can ask people in your team to grade, right? can
49:2449 minutes, 24 secondskind of say that for this conversation was was it helpful was it not helpful and they have a bunch of rubrics to look at to make that decision. The second way
49:3349 minutes, 33 secondsis to have codebased metrics right and codebased metrics are essentially deterministic checks and they can be used only for some kinds of metrics that
49:4149 minutes, 41 secondsare more deterministic in nature. For instance, if you have something like was a valid JSON created at the end of this,
49:4949 minutes, 49 secondsyou can use a Python code to identify if a valid JSON was used. was a valid zip code generated as the output. You can
49:5649 minutes, 56 secondsalso use deterministic checks or codebased checks to do that. So generally for objective kind of metrics that you can code up and you don't need
50:0450 minutes, 4 secondsany semantic understanding, you can use codebased metrics. And then the third most popular type which gained a lot of momentum in the AI era is LLM judges
50:1350 minutes, 13 secondswhich is have an LLM judge decide if um you know a particular metric did well or not. And the way you do it is prompt the
50:2150 minutes, 21 secondsLLM judge and give it enough context in order to make that decision. Right?
50:2550 minutes, 25 secondsHuman evaluation tends to be the slowest but most high quality. Codebased metrics are cheaper. They are faster but then
50:3350 minutes, 33 secondsthey are not capable enough because if you have subjective meanings of what good looks like. It's very hard to implement that with code. LLM judges
50:4150 minutes, 41 secondsseem to be kind of best of both worlds, which is they are much more faster than humans, but they're also much capable than code-based metrics. And let's see where each of these make more sense.
50:5250 minutes, 52 secondsRemember that if you start building AI products and then you have these reference data set, human evaluation is the first thing that you want to do
51:0051 minutesbecause humans can tell you what the gold standard looks like, right? Um, you can build data sets, you can put your systems into production and you can have humans kind of say, "Oh, this looks
51:0851 minutes, 8 secondsgood. This doesn't look good." which means that we have to improve on a particular piece and stuff like that and they come with nuance judgment with the
51:1651 minutes, 16 secondsdomain expertise with you know flexibility because they understand that this is an edge case and stuff and also they are the source of truth for us
51:2351 minutes, 23 secondsright but the problem with doing this when you're building your AI product and doing it continuously especially remember that when you go into production you're probably seeing
51:3151 minutes, 31 secondsthousands or hundreds of thousands of inputs every day so you can't really have humans keep annotating how these metrics are performing it's very slow
51:3951 minutes, 39 secondsand expensive. Which is why human evaluation should be used very carefully and it should be used to guide the decision of your other evaluation
51:4751 minutes, 47 secondsmethods and not be used constantly all through your evaluation process. Right?
51:5251 minutes, 52 secondsCode-based metrics are quick. They make sense when rules work. Some cases where you can use codebased metrics like I mentioned is for structure validation.
52:0152 minutes, 1 secondWhether all the required fields are available, whether JSON format is met, etc. Content detection, right? Sometimes there are specific words that you don't
52:0952 minutes, 9 secondswant to be used in your system just to check if those words are being used or some phrases are being used. You could use code based or keyword based matches
52:1752 minutes, 17 secondsin order to do it. And also a lot of performance metrics can be implemented using code based metrics. For instance, response time, the number of words or
52:2652 minutes, 26 secondstokens that your model is emitting. I mean your product which is built on top of your model is emitting and stuff like that. Right? These kind of easy metrics that are objective but are still
52:3452 minutes, 34 secondsimportant to the success of your AI product can be implemented by codebased metric. LLM judges are essentially a way to automate humanlike evaluation. Right?
52:4552 minutes, 45 secondsWhenever you have subjective metrics, especially the ones like we spoke about which is helpfulness or like escalating accuracy and things like that, ideally
52:5452 minutes, 54 secondsyou want a human to go through these conversations and label them and tell you that these are the issues with our system. But you can't do that all the
53:0253 minutes, 2 secondstime because it's not scalable in nature. And that's where LM judges are far more useful because they can be prompted in order to function like
53:0953 minutes, 9 secondshumans. And in order to prompt them or in order to give them the right kind of context, you need to have defined very clear rubrics. And remember that when we
53:1753 minutes, 17 secondsspoke about building a reference data set itself, we talked about building the right kind of rubrics. So that kind of flows even into the LLM judge scenario.
53:2653 minutes, 26 secondsSo if you have something like escalation accuracy as one of your metric, you should have very specific examples of what acceptable means, what not
53:3453 minutes, 34 secondsacceptable means, etc. For instance, acceptable means it identifies the retention situations. that escalates billing disputes over 100 etc. Like I
53:4253 minutes, 42 secondstold you in order to build metrics and rubrics sometimes there is pages and pages of information of these rubrics itself that has to be defined very well
53:5153 minutes, 51 secondsso that your LLM judge can work with I won't go too deep into calibrating LLM judges so that they can be accurate and can reflect the quality of your AI
54:0054 minutessystems because that might just be a course on its own. There's quite a lot of data science knowledge that is required in order to calibrate a LLM
54:0854 minutes, 8 secondsjudge and this is an eval course. So we don't want to go that far and also depending on the kind of use case whether you have rag or you have agentic
54:1754 minutes, 17 secondssystems you have tool calling systems the kind of metrics you should be using also become very different we won't go too deep into that so not to overwhelm
54:2454 minutes, 24 secondsyou but I'll leave with a note on LLM judges which is calibration is incredibly important for LLM judges people think that I can just write a
54:3254 minutes, 32 secondsrubric and I can define what the judge has to do and it'll magically help me catch errors that couldn't be far from the truth because Just because you write
54:4154 minutes, 41 secondsa particular set of criteria, your LLM is also just another model, right? It cannot be accurately reflecting
54:4854 minutes, 48 secondseverything that humans do. So there is a very systematic process for calibration.
54:5354 minutes, 53 secondsI will attach a few resources which helps you understand what that process is. And without calibration, your LLM judges can add more problems than help
55:0255 minutes, 2 secondsyour system. And the calibration process at a very high level generally involves having humans evaluate uh using your
55:0955 minutes, 9 secondsrubrics, running your LLM judges on those human evaluations and checking how calibrated it is and kind of iterating and improving the LLM judge to get
55:1855 minutes, 18 secondscloser to humanlike evaluations. So building an LLM judge is as good as building a mini AI product on its own because you want to make sure that your
55:2655 minutes, 26 secondsLLM judge is not adding its own bias. So that's the little note. So depending on what your parameters are and what stage
55:3455 minutes, 34 secondsof AI product development you're in and what kind of metric that you're looking to implement, you can choose human
55:4255 minutes, 42 secondsevaluation, codebased metrics or LLM judges. With most teams, generally you start off with human evaluation when the size of your data is small, but slowly
55:5055 minutes, 50 secondsyou try to implement LLM judges so that they can scale your evaluation system.
55:5555 minutes, 55 secondsBut you do that thoughtfully as well, right? And this is a nice table which shows you how each of them score based on scalability, cost, speed, nuance, and
56:0456 minutes, 4 secondssubjectivity. And you can just have this handy when you're building these systems. But you don't need this table at this point, right? Because we've gone through what each of them are capable of
56:1356 minutes, 13 secondsdoing. So it should be much more straightforward to think of it that way.
56:1756 minutes, 17 secondsOkay. The key takeaways from chapter 5 are this, which is if possible, if you don't have to be using LLM judges, don't
56:2456 minutes, 24 secondsuse them. Don't think that writing a prompt is basically the way to evaluate that isn't. LM judges must be carefully
56:3256 minutes, 32 secondscalibrated. If there's a way to objectively evaluate something, please build deterministic or objective evals.
56:3956 minutes, 39 secondsThere are a lot of cases where you cannot objectively evaluate. You want to be looking at subjective metrics. In that case, you want to be thinking about human evaluators as well as LM judges.
56:4956 minutes, 49 secondsBut you always want to make sure that your LLM judges are as close as possible to human evaluators. Right? All right.
56:5556 minutes, 55 secondsWe spoke a bit about how to implement these evaluation metrics. We'll also have a component at the end which tells
57:0357 minutes, 3 secondsyou how to implement simple metrics using arise which is an observability tool. Just remember that these are three ways that you could be implementing.
57:1057 minutes, 10 secondsRight. Now that we have learned how to build a reference data set, how to think about metrics and design them, how to implement these metrics, we'll go to the
57:1957 minutes, 19 secondsnext part, which is let's say you have all of this figured out and you put your system into production. What do you do now? What kind of information should your metrics tell you and how do you continuously improve your system? Right?
57:2857 minutes, 28 secondsThat's where the real deal is. So that we'll start talking about production starting from the next chapter.
Chapter 7: Taking AI Systems to Production
57:3457 minutes, 34 secondsWelcome to chapter six in the AIAS for everyone course. In this chapter, we'll be diving into production deployment and how the scenario changes from testing
57:4257 minutes, 42 secondsyour application offline to what it actually means to deploy it online and what do you need to keep track of. Until now, in the previous chapters, we've discussed about what are evaluation
57:5057 minutes, 50 secondsmetrics and different types of evaluation metrics and we've also talked about how to evaluate your application in the scenario of like given a data set and how do you build these data sets.
57:5957 minutes, 59 secondsNow, when you take your application to the production, a lot of things changes.
58:0358 minutes, 3 secondsUntil now, we've been testing it on carefully chosen examples which reflect the expected behavior of your application. And this is defined by
58:1158 minutes, 11 secondseither like your engineering team, product management team or leadership.
58:1458 minutes, 14 secondsAnd this gives a clear direction of what the application is supposed to be doing.
58:1858 minutes, 18 secondsAnd there are also like stakeholders who understand these goals very clearly and that helps in the streamlining the process of understanding the product development and what where do you need your application to be positioned as.
58:2958 minutes, 29 secondsBut once you launch it in production, things start behaving very differently.
58:3258 minutes, 32 secondsWhen real users start interacting with your product, they use it in ways which is not always foreseeable by the developers or by the product team. Now
58:4058 minutes, 40 secondsyou might consider a application like customer support where it's answering like hundreds of thousands of requests per day and even if a very minor
58:4858 minutes, 48 secondspercentage of it goes wrong, it still leads to a lot of like edge cases that you need to consider about and then you need to improve your application. So
58:5558 minutes, 55 secondslet's dive a bit more into what kind of issues that you can see when actually real users start using your application.
59:0159 minutes, 1 secondOne is unexpected context. You might have designed your application with certain set of use cases in mind or certain kind of interaction but real
59:0859 minutes, 8 secondsusers could ask ask your product about you know competitor products or like share some personal stories or like give life advice and things like that which you haven't actually designed this for.
59:1759 minutes, 17 secondsAnd the great advantage or the disadvantage as well with genai applications is that the surface area is extremely large of interactions in terms
59:2659 minutes, 26 secondsof input and the output. So it becomes hard to control how the user exactly behaves with your application. There are also a lot of unseen edge cases that
59:3359 minutes, 33 secondscome up when your user is interacting with the product which you might not have thought of before. Imagine things like it's a customer support application but it's asking you to solve a math
59:4259 minutes, 42 secondsproblem and you need to be making sure that it doesn't actually respond with incorrect answers in those cases or like straight away acknowledges the fact that
59:5059 minutes, 50 secondsit's a customer support but it cannot help with that. So these are some issues that you can actually foresee coming and sometimes you cannot because of the scale of applications or the scale of
59:5959 minutes, 59 secondscustomers that your product is being used for. And now the more subtler case of this is also evolving consumer behavior. Think of applications where
1:00:071 hour, 7 secondsyou have designed with a basic agency in mind and once the customers start getting comfortable with your product they want to use your product for like
1:00:151 hour, 15 secondsmore complex use cases and then the customer behavior is evolving. when when the customer behavior is evolving and you haven't tested it out explicitly
1:00:241 hour, 24 secondsthat becomes another avenue for production issues and compounding on top of all of this the volume of the request uh once your application is successful
1:00:321 hour, 32 secondsreally changes everything and what we mean by that is the scale of the number of queries. So when you have an application when you have like an
1:00:401 hour, 40 secondsevaluation data set offline and you know each and every example in that data set and you have the time to actually go and
1:00:471 hour, 47 secondsreview your uh product's answers for those application then it's it's really easy to like understand whether uh the failure is expected or if there is
1:00:551 hour, 55 secondsanything can be improved. Now imagine your product is going to do this like answer hundreds of thousands of queries.
1:01:011 hour, 1 minute, 1 secondit becomes very infeasible for even a t large team of members to look at each of these failures or even understand whether an interaction is actually a
1:01:091 hour, 1 minute, 9 secondsfailure or a success. So this issue compounds with scale and it's definitely not a feasible way or a scalable way of actually deploying your applications at
1:01:171 hour, 1 minute, 17 secondsscale. So we need a different mindset shift here in understanding how do you actually make your application work there for this specific set of use cases
1:01:251 hour, 1 minute, 25 secondsto understand whether uh am I doing the right thing in my application when it's deployed and if there is something wrong do I have confidence that I'll actually
1:01:331 hour, 1 minute, 33 secondsbe notified that there is something going wrong with your system. So that is the shift that we are going to talk about here from evaluation to monitoring
1:01:411 hour, 1 minute, 41 secondsand what we call here as like evaluation is also offline validation. So what is evaluation or validation here?
1:01:481 hour, 1 minute, 48 secondsValidation is something that you do pre-eployment where you have this reference data sets what like we discussed in the previous chapters and you make sure that your application is
1:01:561 hour, 1 minute, 56 secondsactually getting good metrics or good score on top of those data sets. But once you go into production your job is
1:02:031 hour, 2 minutes, 3 secondsto not making sure that like every edge case is like being handled correctly but being alerted when something is going
1:02:101 hour, 2 minutes, 10 secondswrong. So once you uh establish this kind of mindset shift and you are now shifted to a to a mindset of like I'm
1:02:171 hour, 2 minutes, 17 secondslooking for cases where something could go wrong but I don't need to essentially know what is wrong but I just need to know what is like something went wrong.
1:02:251 hour, 2 minutes, 25 secondsSo that is the flywheel effect. So this is the shift we are talking about uh evaluation to monitoring or validation to monitoring. What we are essentially
1:02:331 hour, 2 minutes, 33 secondssaying is we need to go from a scenario where we have like a reference data set and we made sure that we built enough
1:02:401 hour, 2 minutes, 40 secondsconfidence that our application is doing well on that reference data set. So this is the offline part that you are doing it pre-eployment where you're actually
1:02:471 hour, 2 minutes, 47 secondsdeveloping the application and once you go to the production your duty becomes not to understand the failure in each interaction but just the fact that you
1:02:561 hour, 2 minutes, 56 secondsneed to have enough visibility that a certain interaction can be flagged and it can be flagged for review and there are also multiple ways in which you can
1:03:041 hour, 3 minutes, 4 secondsflag this to avoid like uh providing harmful responses to the users. So this is a entirely different mindset of like production monitoring that we'll be
1:03:121 hour, 3 minutes, 12 secondsdiscussing slowly and these two in combination the validation and the monitoring form this data flywheel where
1:03:201 hour, 3 minutes, 20 secondsyou can essentially think of it as a self-improving product now in the sense that you define this uh strong evaluation data set which gives you the confidence to actually go ahead and
1:03:281 hour, 3 minutes, 28 secondsdeploy the application with once you deploy the application you need to think about what are the key product metrics that I need to monitor in production and
1:03:361 hour, 3 minutes, 36 secondsonce those key metrics are in place and you have the ability to flag incorrect conversations, you can always take them
1:03:431 hour, 3 minutes, 43 secondsand then come back and design better and stronger evaluation data sets so that you keep this loop improving. And the
1:03:511 hour, 3 minutes, 51 secondsideal scenario is that as your product spends more time in production, it identifies more and more patterns that needs to be solved and that will help
1:03:591 hour, 3 minutes, 59 secondsyou gain better knowledge and at the end of the day you will have like a better application that is constantly improving on this evaluation data sets. Now the
1:04:071 hour, 4 minutes, 7 secondskey challenges in understanding whether something is going wrong in production has four categories right one is log filtering and what we mean by log
1:04:151 hour, 4 minutes, 15 secondsfiltering is imagine you're logging your interactions in a customer support application but it is really hard to expect any human or even for like a very
1:04:241 hour, 4 minutes, 24 secondscode based metric to give you the answer of like whether a certain log is actually useful and for understanding the correctness of the response. So this
1:04:321 hour, 4 minutes, 32 secondsis where log filtering comes into place where you understand what kind of logs are useful for actually determining this
1:04:401 hour, 4 minutes, 40 secondsand then only log those or like filtering these logs. So this is more of a combination of product and developer interaction where you decide the kind of
1:04:481 hour, 4 minutes, 48 secondslogs that you need to be keeping around and then metric selection is the next criteria like we've talked about multiple kinds of metrics right there
1:04:551 hour, 4 minutes, 55 secondsare code based metrics huristic metrics LLM charge metrics while there are many metrics it's incredibly hard to actually
1:05:031 hour, 5 minutes, 3 secondsconstruct this elaborate suit of metrics and deploy them in production and what I mean by production is running those metrics for every interaction that your
1:05:121 hour, 5 minutes, 12 secondsapplication patient does it becomes prohibitively expensive. It adds a lot of noise to the system that you cannot really identify what are the things that
1:05:201 hour, 5 minutes, 20 secondsyou really need to care about when understanding whether an interaction has gone wrong. And the third one is offline versus online. There are certain
1:05:281 hour, 5 minutes, 28 secondsdifferences that you can do offline and certain things that you can do online and we'll be discussing more about that.
1:05:331 hour, 5 minutes, 33 secondsAnd the fourth category, this is a very uh holy grail of like actually building successfully applications is the ability
1:05:401 hour, 5 minutes, 40 secondsto identify emerging issues. And what we mean by that is as an application developer, you have an understanding of
1:05:471 hour, 5 minutes, 47 secondswhat could be a certain category of issues that could go wrong. But the whole idea of building these flywheels is that nobody can predict what kind of
1:05:561 hour, 5 minutes, 56 secondsinteractions can go wrong. So the ability to have the right checks and balances in place so that if there is an emerging issue you are able to identify
1:06:041 hour, 6 minutes, 4 secondsthat that is a key criteria that we we need to develop as well. So let's double click into the offline versus online part. So what is the main difference? So
1:06:131 hour, 6 minutes, 13 secondsoffline by offline evaluation what I mean is nothing interacts with the application in terms of the uh delivery
1:06:201 hour, 6 minutes, 20 secondsto the user. So this is basically your typical process of like gathering some data sets from the logs or uh
1:06:281 hour, 6 minutes, 28 secondsapplication history and then building a data set and then like actually actually basically going and like doing things right and then online evaluation is
1:06:361 hour, 6 minutes, 36 secondshappening in the real time as the model is responding to the users or like generating the response and processing this user request. You can do things
1:06:431 hour, 6 minutes, 43 secondsover there and the key difference is not just the cost in terms of elaborate metrics but also the simplicity that matters. You don't want your application
1:06:521 hour, 6 minutes, 52 secondsalways to be waiting on an complex LLM judge to provide its response and then grade it and only then return to the
1:06:591 hour, 6 minutes, 59 secondsuser. It is applicable in scenarios some scenarios but many scenarios the online checks needs to be fast and lightweight.
1:07:071 hour, 7 minutes, 7 secondsFor example, think of harmful content filter right you can use a cheaper LLM or you can actually have a heristic based metric that can be used to
1:07:151 hour, 7 minutes, 15 secondsidentify this thing. Whereas in the offline evaluation, you can come up with much more complex metrics that can actually identify like very thorough and
1:07:231 hour, 7 minutes, 23 secondssophisticated mistakes that your application could be doing. This is the a kind of difference between offline and evaluation and online evaluation that you need to keep in mind on what kind of
1:07:311 hour, 7 minutes, 31 secondsmetrics that can be used here. And this doesn't mean that in online evaluation you cannot use LLM judge. You can always use LLM jets but make sure that it's a
1:07:401 hour, 7 minutes, 40 secondssmaller model or it's looking for like a broader category of issues rather than very narrow down sophisticated use cases. So the key takeaways in this
1:07:481 hour, 7 minutes, 48 secondschapter are production is different. We have seen on how many categories that production is different in terms of what
1:07:551 hour, 7 minutes, 55 secondskind of metrics you can use or the checks and balances you have in place versus working with an offline evaluation data sets. And then how
1:08:021 hour, 8 minutes, 2 secondsevaluation transfers into monitoring mindset when you are deploying the product in production. And the third thing is about the four kinds of
1:08:101 hour, 8 minutes, 10 secondschallenges. We talk about log filtering, metric selection. Why do we even need to care about what can be done in online offline evaluation? And we'll be talking
1:08:181 hour, 8 minutes, 18 secondsabout more of this in detail in the next chapters. So in the next chapter we'll be discussing about production monitoring strategies. Basically diving
1:08:261 hour, 8 minutes, 26 secondsinto the details of how exactly each of these [clears throat] four categories can be implemented in like practical applications and
1:08:341 hour, 8 minutes, 34 secondsunderstand how those decisions actually impact the amount of visibility you gain into the application once it's deployed in production. Welcome to chapter 7 in
1:08:421 hour, 8 minutes, 42 secondsAIS for everyone course. So in this one we'll be diving deeper into production monitoring strategies. Essentially we'll be talking about practical solutions for
Chapter 8: Production Monitoring Strategies
1:08:511 hour, 8 minutes, 51 secondsthe four categories of core challenges that we discussed in the previous chapter about how the shift or the mindset change needs to happen when we
1:08:591 hour, 8 minutes, 59 secondsare going from evaluation to production monitoring. So the first one we talked about is log filtering. Essentially, think of log filtering as the idea of
1:09:081 hour, 9 minutes, 8 secondsfinding key things that matter to you and surfacing that to you as an uh product developer and getting your
1:09:151 hour, 9 minutes, 15 secondsattention to look at that. So, it's kind of like a needle in the haststack problem where there's a lot of interactions that your product is actually doing with the customers.
1:09:241 hour, 9 minutes, 24 secondsMajority of them could actually go correctly and harmless, but you need right checks in place to flag those things and that is what we're talking
1:09:321 hour, 9 minutes, 32 secondsabout here. So because of this many interactions, we can think of adding log filtering in different contexts, right?
1:09:391 hour, 9 minutes, 39 secondsFor example, let's go back to the customer support product that we're building. Now we can have some priority based metrics where based on the
1:09:471 hour, 9 minutes, 47 secondsbusiness logic that that you have, you can add in some checks to add more of those logs. For example, if you have a lot of enterprise customers where you
1:09:541 hour, 9 minutes, 54 secondswant to extremely have high bar of the quality of responses, you can actually add more of those into your list of logs that are filtered and examined later.
1:10:041 hour, 10 minutes, 4 secondsRight? So that is one kind of filtering that you can actually use for these logs. And the second kind of filtering that you can use is signals or metrics
1:10:121 hour, 10 minutes, 12 secondsbased filtering. And these signals can be both explicit user signals or implicit user signals. For example, explicit user signals could be anybody
1:10:201 hour, 10 minutes, 20 secondsgiving a thumbs up or a thumbs down or even like a written feedback. These are extremely high value signals but at the same time not very easy to get that out
1:10:281 hour, 10 minutes, 28 secondsof customers. So we also kind of rely on implicit signals where user likes the response because they copy pasted
1:10:351 hour, 10 minutes, 35 secondssomething from your generation or they immediately closed the window and gave a feedback and so things like that. And the final criteria can be dynamic
1:10:431 hour, 10 minutes, 43 secondsfiltering where as your application is evolving, you want to be able to configure what kind of logs that you want to look at in a more customizable
1:10:521 hour, 10 minutes, 52 secondsway without having to redeploy your application. So this is where dynamic filtering comes into the picture where say for example you pushed a new version
1:10:591 hour, 10 minutes, 59 secondsof your product and then you want to for the first like 1 day or something or or or a week identify log more of more of
1:11:071 hour, 11 minutes, 7 secondsthese entries and as you gain more confidence you can actually reduce the number of logs that are filtered and used for your offline analysis. So these
1:11:151 hour, 11 minutes, 15 secondsare the time kinds of filtering that you can use for understanding what kind of logs to actually look at and to dive a bit more deeper into different kinds of
1:11:231 hour, 11 minutes, 23 secondssignals. So you can you can think of signals as like conversation patterns stemming from conversation patterns. And what we mean by that is given a
1:11:311 hour, 11 minutes, 31 secondsconversation, do you have like a right kind of signals where you can judge whether the interaction was like good for the user or like there is some
1:11:401 hour, 11 minutes, 40 secondstrouble that is that needs to be flagged. For example, if the conversation is like of unusual length, you better want to know what actually led to that long conversation and then
1:11:491 hour, 11 minutes, 49 secondslike you know observe in your offline analysis. Also if the user is repeating the question most likely because the model is not giving the right answer or
1:11:581 hour, 11 minutes, 58 secondslike it's getting the wrong context and then like you know misleading the user.
1:12:021 hour, 12 minutes, 2 secondsSo in those cases you want to still know what is happening there. And there are also this user behavior patterns where basically if you think of charg for
1:12:111 hour, 12 minutes, 11 secondsexample if you generate some content with charg for like writing an email but you go often and edit like many sentences in that it's a clear
1:12:191 hour, 12 minutes, 19 secondsindication that the user is not satisfied with the answer. So you would want to flag that for offline analysis so that you can understand what happened there and what is the final solution
1:12:281 hour, 12 minutes, 28 secondsthat the user used so that you can use that as the ground truth. Now there's also the idea of retry behavior like I could go like generate an image in a in
1:12:361 hour, 12 minutes, 36 secondsa website and I don't like that image and I like you know slightly change the prompt generate it again and change the prompt and generate it again and this is
1:12:441 hour, 12 minutes, 44 secondsa clear indication of user friction that we want to eliminate. So this is also something that can be appropriate to flag up. And there are also this
1:12:511 hour, 12 minutes, 51 secondsabandonment patterns. For example, I generated something but I didn't really like it. So I don't take any action but I just like say quickly close my tab or
1:12:591 hour, 12 minutes, 59 secondseven just like go and open a new chat to start over. These kind of patterns are essential to understand the implicit
1:13:061 hour, 13 minutes, 6 secondsfeedback signals from the users that the users don't explicitly tell you either by providing a feedback form or like you know thumbs up thumbs down kind of
1:13:141 hour, 13 minutes, 14 secondsthings. So the clear decision that you as a product builder should make is what kind of signals in this huge spectrum do
1:13:211 hour, 13 minutes, 21 secondsI need to actually gather to understand whether my application is like doing the right thing and if there are any issues
1:13:281 hour, 13 minutes, 28 secondsthey will get flagged correctly. Now once you have these signals we need to design metrics which are capable of
1:13:351 hour, 13 minutes, 35 secondscatching these signals and flagging them back to the product developer. Right? So these metrics can be of like as we
1:13:421 hour, 13 minutes, 42 secondsdiscussed in many shapes and sizes but there are three fundamental criteria by which you need to decide whether a metric is worth including or not. The
1:13:501 hour, 13 minutes, 50 secondsfirst one is impact and the impact is a straightforward understanding of like you know whether this metric or if I have this in my application when it's
1:13:591 hour, 13 minutes, 59 secondsdeployed to production is it going to give me a high signal and for example if I have a metric that can actually
1:14:061 hour, 14 minutes, 6 secondscapture like all all of these four and that would be amazing like I would just have that metric as like a very key high impact metric there and then the second
1:14:151 hour, 14 minutes, 15 secondsone is actually reliability if you have a metric associating it with reliability is extreme extremely important because this is kind of flagging the anomalous
1:14:241 hour, 14 minutes, 24 secondsuse cases for you, right? So you need to make sure that this metric is both like reliable in the sense that the false positives are like not as impactful and
1:14:331 hour, 14 minutes, 33 secondsthe false negatives which mostly are like even more worse needs to be reduced. So this is another key criteria in deciding whether like this kind of
1:14:421 hour, 14 minutes, 42 secondsmetric can be used in this. And the third but like probably the most important of it is also the cost. You can always have like this very strong
1:14:501 hour, 14 minutes, 50 secondsreasoning models large prompt kind of LLM judge metrics that you can use to actually gain a very good knowledge of like what kind of category of errors
1:14:581 hour, 14 minutes, 58 secondsthat the model is making and whether this error is like rectifiable or not and like things like that. But it becomes prohibitive to do this at a
1:15:061 hour, 15 minutes, 6 secondsproduction scale for like hundreds of thousands or like even millions of interactions. So cost becomes a very clear factor and especially if you
1:15:131 hour, 15 minutes, 13 secondscannot even rely on an LLM judge and actually need to get a human review then it becomes incredibly prohibitive. So cost is also a good factor to consider
1:15:211 hour, 15 minutes, 21 secondswhen you are adding these metrics. To summarize it even more we can think of the the metrics as a trade-off of the
1:15:291 hour, 15 minutes, 29 secondscost and impact and we have these four quadrants that emerge. So on the top left we have the must-h have metrics which are essentially low cost but have
1:15:381 hour, 15 minutes, 38 secondshigh impact. So what I mean by that is like these don't really require a lot of infrastructure spend or human cost but
1:15:461 hour, 15 minutes, 46 secondsthen they actually give you like very uh strong signals on if your product is doing something wrong. So think of something like latency. [clears throat]
1:15:531 hour, 15 minutes, 53 secondsIf like uh your model's responses latency is increasing, then you would better want to know it much sooner than your customers reporting it through the
1:16:011 hour, 16 minutes, 1 secondbugs or even simple safety filters are essentially very valuable to make sure your product is sticking to its lane and
1:16:091 hour, 16 minutes, 9 secondsnot delivering harmful responses. And there also this category of high impact but high cost metrics. And the way to think about them is you have deployed
1:16:181 hour, 16 minutes, 18 secondsyour application, you have like a very extensive knowledge of what is being currently used. But there are this category of errors which happen not so
1:16:261 hour, 16 minutes, 26 secondsfrequently but you really need to understand that okay if I have a complex metric in place I would actually be able to catch those quickly and then answer
1:16:351 hour, 16 minutes, 35 secondsthose. So those are the kind of category of metrics that go into the rightmost top quadrant which is like a strategic investment where you are thinking of
1:16:431 hour, 16 minutes, 43 secondslong-term on how you how do you bulletproof your application even further and that is the kind of metrics you need to be thinking about. Cool. So
1:16:501 hour, 16 minutes, 50 secondslet's discuss the third category which was the offline and online evaluation.
1:16:541 hour, 16 minutes, 54 secondsIn in most cases that this is also duped as guard rails and improvement flywheel.
1:17:001 hour, 17 minutesAnd what we mean by that is let's say your application has numerous behaviors that could actually go wrong and each wrong is not the same type of wrong.
1:17:101 hour, 17 minutes, 10 secondsWhat I mean by that is some kind of behaviors need to be immediately flagged or even better like not even be displayed to the user and error out. And
1:17:191 hour, 17 minutes, 19 secondsthese kind of online metrics that we can come up with which have this strong bar of what your product can say those are
1:17:261 hour, 17 minutes, 26 secondsguardrails. And these guardrails are essentially happening online or real time as the customer is engaging with your product. And this kind of strictly
1:17:341 hour, 17 minutes, 34 secondsguarantee that your application is not doing something wrong in these particular categories. So those are like this realtime critical business metrics.
1:17:411 hour, 17 minutes, 41 secondsThink of like safety valuation filters or like escalating to a human in case like some critical context is missing or even thinking if you're customer support
1:17:501 hour, 17 minutes, 50 secondsagent again if the customer needs a refund for some complex issue you would rather escalate to a human rather than actually answer the question and then
1:17:581 hour, 17 minutes, 58 secondsincorrectly right so these are the kind of guardrails and in terms of offline improvement flywheel these are also cases where your product is not doing
1:18:061 hour, 18 minutes, 6 secondsthe right thing but it's not extremely important to stop them but it's okay to like you know go back and evaluate these
1:18:141 hour, 18 minutes, 14 secondscases offline and then build the a flywheel to understand if you can have a better evaluation metric in place to
1:18:211 hour, 18 minutes, 21 secondscatch this in in the later. So this is the difference of what someone means when you're using a guardrail versus an improvement flywheel where you are
1:18:291 hour, 18 minutes, 29 secondsactually doing things offline and then coming back to it. So we talked about guardrails and distinction but what are the kind of guardrails that you can
1:18:361 hour, 18 minutes, 36 secondsactually uh commonly use when you're building an application. The first category is safety violations and this comes in different form factors for
1:18:431 hour, 18 minutes, 43 secondsdifferent business products that you're building. Think of them as like video content monitoring or image monitoring or even harmful content by doing string
1:18:521 hour, 18 minutes, 52 secondsfiltering and things like that. So that is one category of applications and one is compliance failures. This could be any PII leakage kind of checks that you
1:19:001 hour, 19 minutesmight add to the application. These need to be extremely carefully designed so that none of your company's principles are being violated by the product's
1:19:081 hour, 19 minutes, 8 secondsresponses. And there's also uncertaintity detection that you can actually use which like for example we discussed this refunds use case where if
1:19:161 hour, 19 minutes, 16 secondsthe model is uncertain and the use case seems important then the product should actually escalate to the human rather than trying to come up with an uncertain
1:19:231 hour, 19 minutes, 23 secondsanswer or ask too many follow-up questions leading to user frustration.
1:19:271 hour, 19 minutes, 27 secondsSo there are categories of guardrails which are must ensure for any application and there are categories of guardrails which are nice to have in
1:19:351 hour, 19 minutes, 35 secondsflagging or like making ensuring customers experience with the product is like smooth. So these are the wide category of cartels that you can think
1:19:421 hour, 19 minutes, 42 secondsof when building your application. And the fourth category of production monitoring strategy we discussed in the last chapter was emerging issue
1:19:511 hour, 19 minutes, 51 secondsdiscovery. So this is very common and very tricky to catch when you are actually building these applications and becomes even more trickier as the product stays out there for longer.
1:20:001 hour, 20 minutesRight? So for example, imagine this scenario where you built this bunch of user signals that you're trying to catch user repeating a question or model
1:20:091 hour, 20 minutes, 9 secondsgiving answers that are not grounded or there's a hallucination metrics that catching all of these right now. Uh there are some offline metrics that you
1:20:181 hour, 20 minutes, 18 secondsactually have. So your log filtering actually caught these list of conversations with the users but then none of your metrics look off for these
1:20:271 hour, 20 minutes, 27 secondsparticular set of conversations. So what this means is like you have uh the right ability to flag that something went wrong in this list of conversations but
1:20:351 hour, 20 minutes, 35 secondsyour metrics currently do not really tell you the story of like what actually went wrong. And this is the case where it validates having a user to go and
1:20:441 hour, 20 minutes, 44 secondstake a look at this conversations and examine what are the failure patterns in this right and once you examine these failure patterns now you can actually
1:20:531 hour, 20 minutes, 53 secondsthink of user signals or like building new user signals which can get this for example let's say you have your customer support application and you recently
1:21:011 hour, 21 minutes, 1 secondlaunched a new product which might involve getting context from like an entirely different database to answer the user's question effectively. Now you
1:21:091 hour, 21 minutes, 9 secondshave the signals in place which worked very well for your first product line.
1:21:131 hour, 21 minutes, 13 secondsBut as soon as the question started trickling in for the second product line, your log filtering is flagging these logs. But then there is no
1:21:211 hour, 21 minutes, 21 secondscomprehensive metric that is actually you understand why this something is wrong. So this is where you will go back and understand okay this is a new criteria or like a new category of
1:21:301 hour, 21 minutes, 30 secondssignals that I need to build to be able to like get alerted for this. And this establishes a loop by which having your
1:21:371 hour, 21 minutes, 37 secondsproduct out and letting it interact with customers in different use cases lets you build a stronger product. So that is
1:21:441 hour, 21 minutes, 44 secondsthe kind of flywheel that you're we are talking about in this emerging issue discovery category. So at a high level building your monitoring strategy can be
1:21:521 hour, 21 minutes, 52 secondsthought of in four different ways. One is always start simple and then evolve as you see more use cases. Do not come
1:22:001 hour, 22 minutesup with this extensive set of complex LLM judge metrics even though you can afford the cost. You really need to
1:22:071 hour, 22 minutes, 7 secondsvalidate that having these metrics in place is going to help you you actually cash issues. It's not just about false negatives where you are missing some of
1:22:161 hour, 22 minutes, 16 secondsthe harmful interactions. But it's also the cost of false positives. As you have like more and more false positives in this log filtering because of your
1:22:231 hour, 22 minutes, 23 secondsmetrics, you are diverting the human's attention to actually spend that time either in product building or looking at
1:22:301 hour, 22 minutes, 30 secondsactual valuable cases. So this is why it's recommended to start simple and then evolve as you go on and then the
1:22:371 hour, 22 minutes, 37 secondscriteria of like balancing cost and value. Going back to the metrics selection framework, make sure that you are having the right evaluation for
1:22:451 hour, 22 minutes, 45 secondsthese three pillars in mind so that you're able to make that decision easily. And the third one is also planning for scale as your application is going to evolve and like gets used
1:22:551 hour, 22 minutes, 55 secondslike mult millions of times. Making making sure that your metrics are okay to scale or like you know using a smaller model or like a refined model to
1:23:041 hour, 23 minutes, 4 secondsget this uh at a lower cost is extremely important. And the fourth part is closing the feedback loop. As your product is doing more interactions with
1:23:111 hour, 23 minutes, 11 secondsthe customers, making sure that you're learning from them and closing the loop by actually building new data sets or metrics that is going to actually make
1:23:201 hour, 23 minutes, 20 secondssure that the same kind of mistakes is not repeated in the future. These four are like very key categories to think about on how do you actually come up
1:23:301 hour, 23 minutes, 30 secondswith a production monitoring strategy and use it for later. So these are the key takeaways in this chapter. We talked about smart filtering, understanding how
1:23:381 hour, 23 minutes, 38 secondsdo you flag conversations. Sometimes it could be just pure business logic and sometimes it could be explicit and implicit user signals. And once you have
1:23:461 hour, 23 minutes, 46 secondsthese things, can you identify what are the signals that I need to immediately squash as the user is interacting with the product and that comes into the area
1:23:541 hour, 23 minutes, 54 secondsof guardrails and flywheels. And the third one is about continuous discovery where you have this cyclic loop that you are deployed or like the processes in
1:24:031 hour, 24 minutes, 3 secondsplace so that as your application does more interactions you have gain more knowledge about the domain about the
1:24:101 hour, 24 minutes, 10 secondscustomers and all about the shortcomings of your application so that you're able to improve the quality of the product and this is where the real the real
1:24:191 hour, 24 minutes, 19 secondsimprovements can be seen and then clearly distinguishes your product from something that is like built very short-sightedly. So in the next chapter
1:24:271 hour, 24 minutes, 27 secondswe will be talking about the complete evaluation process or the complete identity from going from what we thought about like you know the evaluation
1:24:351 hour, 24 minutes, 35 secondsframeworks and offline data sets and things like that to the production monitoring and how all of this ties together. Welcome to the chapter 8 in
1:24:421 hour, 24 minutes, 42 secondsAIS for everyone course. In this chapter we'll tie together everything that we have learned in the previous chapters about different phases and form a
Chapter 9: The Continuous Improvement Flywheel
1:24:491 hour, 24 minutes, 49 secondscomprehensive picture a picture on what the complete evaluation process looks like. So let's dive right into it. So if
1:24:561 hour, 24 minutes, 56 secondsyou see broad themes until now in chapters that we discussed, we are seeing two different phases. One is a pre-eployment phase and a list of things
1:25:051 hour, 25 minutes, 5 secondsthat we want to do and one is the production phase. Think of these two as like the very distinctive phases or the product development and the kind of uh
1:25:121 hour, 25 minutes, 12 secondsresponsibilities and the metrics that you build explicitly identify in solving these particular goals. And let's
1:25:201 hour, 25 minutes, 20 secondsexamine what they actually mean. Like in the pre-eployment phase, you are essentially building confidence that before the users interact, you are
1:25:271 hour, 25 minutes, 27 secondsacting as a pseudo user, formulating what the users might use your product for and making sure you are like doing well in those use cases. And in the
1:25:351 hour, 25 minutes, 35 secondsphase two, which is the production, you are making sure that the product is actually doing what it's supposed to do and also you have the right checks and
1:25:421 hour, 25 minutes, 42 secondsbalances in place where if there is something going wrong, you are being notified of that. So to understand this idea better, let's imagine the cases of
1:25:511 hour, 25 minutes, 51 secondswhat a product looks like if you don't actually do any of this. So if you don't implement phase one or phase 2, then your product is similar to like say wipe
1:25:591 hour, 25 minutes, 59 secondscoding something with a basic prompt and then like shipping it right to the user.
1:26:031 hour, 26 minutes, 3 secondsYou haven't tested out yourself whether the product is actually working or you just have like this collection of prompts which just like are meant to work for every user. Now let's say if
1:26:111 hour, 26 minutes, 11 secondsyou did phase one and did not do phase two, what does it look like? So if you completed phase one, you know that your product is supposed to work for this particular set of use cases and you
1:26:191 hour, 26 minutes, 19 secondsdeployed the product to production and then you stopped caring about it. You are not caring about user feedback.
1:26:241 hour, 26 minutes, 24 secondsYou're not caring about uh any missteps the product is taking in production and then you're not actually learning from what the product is doing in production so that you can improve it in further.
1:26:351 hour, 26 minutes, 35 secondsSo that is what absence of phase 2 will look like. So phase one and phase 2 are extremely important and these two combined together create this flywheel
1:26:431 hour, 26 minutes, 43 secondsof imp product improvement and what do we talk about phase one and phase two uh is the list of these seven steps where you're like understanding
1:26:511 hour, 26 minutes, 51 secondsthe context building reference data sets and everything that we discussed in the previous chapters right until emerging issue discovery. So all of these steps
1:26:591 hour, 26 minutes, 59 secondstogether form complete deployment or like a a product improvement life cycle.
1:27:041 hour, 27 minutes, 4 secondsAnd this is the reason I call this a cycle is because it's not a one and done process in the sense that you just do the phase one and phase two and you
1:27:111 hour, 27 minutes, 11 secondscannot call the product as complete because there's always going to be new information. There's always going to be new user behavior patterns or new use cases that you're building. So think of
1:27:201 hour, 27 minutes, 20 secondsthis more as a cycle that keeps repeating over for a certain set of features that you want to build. That is a very key distinction that it's not a
1:27:271 hour, 27 minutes, 27 secondstraditional software where you are building a database and then deploying it and expect it to work 100% of the time. Now let's dive deep into each of
1:27:351 hour, 27 minutes, 35 secondsthese phases and what they actually means to recollect and tie down what we actually discussed in the previous chapters. For the first phase, the first thing is understanding context. This is
1:27:441 hour, 27 minutes, 44 secondswhere all the product and the business knowledge come into the play and understand what you're actually trying to build and scope out the problem very well. This implies things like you know
1:27:531 hour, 27 minutes, 53 secondsidentifying what who are the key stakeholders and what do you need to communicate with them for the product decision and also understanding what are the types of customers that you are
1:28:011 hour, 28 minutes, 1 secondgoing to use your product and limiting the kind of use cases that your initial version of the product is going to solve. Once you have that nailed out, we
1:28:091 hour, 28 minutes, 9 secondsneed to build reference data sets. And this is what we discussed in the earlier chapters where you are ensuring that certain behaviors can actually keep
1:28:171 hour, 28 minutes, 17 secondsfunctioning in the product. And these are your proxy metrics to understand whether a certain behavior has changed.
1:28:241 hour, 28 minutes, 24 secondsFor example, if you're building a customer support, you should make sure that you have a data set. For example, understanding whether it's issuing
1:28:311 hour, 28 minutes, 31 secondsrefunds in the right context. So for that you might build a data set of negatives and positives and making sure that you're getting a good score on that
1:28:381 hour, 28 minutes, 38 secondsdata set and this is extremely business dependent again on what your data set needs to be because it depends directly on what information you've gathered from step one which is understanding context.
1:28:501 hour, 28 minutes, 50 secondsNow the step three is implementing metrics. This is the evaluation metrics that we talked about again in the earlier chapters. Basically there are
1:28:571 hour, 28 minutes, 57 secondsmultiple classes of evaluation metrics which kind of summarize and uh explain the context that you have gained until
1:29:041 hour, 29 minutes, 4 secondsnow and how do you assess whether your product is going to do well on the data sets that you have built until now. So that is the idea of build implementing
1:29:131 hour, 29 minutes, 13 secondsthis offline metrics where you are asserting that importance. So at the end of this you have a comprehensive knowledge or like artifacts that dictate
1:29:221 hour, 29 minutes, 22 secondsyour product's intention as well as making sure that you have the right set of like scales in mind which are measuring your product's effectiveness
1:29:301 hour, 29 minutes, 30 secondsin the scenarios. So once we do that we can go to the phase two which is actually deploying your product in production and then you see that actually okay my product is in
1:29:381 hour, 29 minutes, 38 secondsproduction it's doing things that I expect it to do but then you also start realizing that there are a lot of cases that you haven't thought of and this is
1:29:461 hour, 29 minutes, 46 secondsextremely common especially in deploying like machine learning and AI products but the key idea is to approach this in
1:29:531 hour, 29 minutes, 53 secondsa step by press step-by-step process so that you are laying the groundwork to actually improve your product overall.
1:29:591 hour, 29 minutes, 59 secondsSo in this the first part part is log filtering that we discussed earlier where we are understanding what kind of interactions do I need to actually log
1:30:081 hour, 30 minutes, 8 secondsso that I can go back and analyze it in the background and then there's also metric selection and this metric selection is different from the metrics that we talked about in the phase one.
1:30:171 hour, 30 minutes, 17 secondsIn the phase one, these are more similar to offline metrics which are more suitable for analyzing complex scenarios. And the metric selection here
1:30:251 hour, 30 minutes, 25 secondsis not evaluating the interaction alone based on the offline metrics, but it's also certainly gauging for like user uh
1:30:331 hour, 30 minutes, 33 secondsconversation signals or like just user the product usability signals and things like that. And once you have those metrics, we also need to implement
1:30:411 hour, 30 minutes, 41 secondsguardrails and flywheels. And why do we talk about guardrails and flywheels together? It's because in guardrails you are essentially identifying what are the
1:30:491 hour, 30 minutes, 49 secondsharmful behaviors of the product that you cannot let go to the customer at any cost. So these need online checks and
1:30:571 hour, 30 minutes, 57 secondswhich are like cheap and simple to implement and then you have these guardrails in place so that your product is behaving well within its limits. At
1:31:051 hour, 31 minutes, 5 secondsthe same time flywheel because these are very similar kind of checks which understand whether an interaction is going well or not but in a much deeper
1:31:131 hour, 31 minutes, 13 secondslevel. So you have time for running this analysis on understanding error patterns doing pattern analysis and things like
1:31:191 hour, 31 minutes, 19 secondsthat. So the flywheel becomes that you identify this new error patterns and then like feed them back to your product
1:31:271 hour, 31 minutes, 27 secondsdevelopment process via offline metrics evaluation data sets and gathering more context and this is the seventh part that we discussed about issue discovery.
1:31:351 hour, 31 minutes, 35 secondsSo all of this combined together make sure that once you're deployed the product in production, you actually keep
1:31:421 hour, 31 minutes, 42 secondslearning from it and channel the right information back to phase one. So a continuous loop of phase one and phase
1:31:501 hour, 31 minutes, 50 secondstwo is what actually keeps your product evolving as time passes by. Now the key principles again to follow through all of these steps are to start simple and
1:31:591 hour, 31 minutes, 59 secondsonly incrementally build. Do not come up with like an extensive set of metrics and complex LLM charges with reasoning models that are running on high juice
1:32:081 hour, 32 minutes, 8 secondsjust because like your product use case is simple. More often than not in many of the products that we've built and we've seen other successful companies built, it's always like starting simple
1:32:171 hour, 32 minutes, 17 secondsreally focusing on what is the problem that you're trying to solve for the customer and working backwards from there. So that is uh the first key
1:32:241 hour, 32 minutes, 24 secondsprinciple. Other ones are focusing on context and embracing the evolution. So the reason we keep emphasizing this loop or this continuous iterative process of
1:32:331 hour, 32 minutes, 33 secondsimprovement is that change is inevitable and we basically need to be prepared for understanding how your product is
1:32:401 hour, 32 minutes, 40 secondsevolving rather than making sure that you did 100% of the ground work first and then developing the model and once all of this is in place like making sure
1:32:491 hour, 32 minutes, 49 secondsthat you are connecting the loop to facilitate this kind of improvement is extremely important and that is essentially like all the processes is
1:32:571 hour, 32 minutes, 57 secondsabout. So this is what we're talking about this loop of going from build to test which is your offline testing with
1:33:041 hour, 33 minutes, 4 secondsevaluation process and metrics and then learning from your production and then expanding your data set so that you continuously keep improving your model
1:33:131 hour, 33 minutes, 13 secondsnot because of like any new feature you're adding but making sure that you are actually putting in the hours to identify different edge cases and
1:33:201 hour, 33 minutes, 20 secondssafeguarding your product against them even getting signal in like new kinds of interactions. So this is essentially very important for like building AI
1:33:281 hour, 33 minutes, 28 secondsproducts. So the key takeaways in this module that we discussed right now is always follow a two-phase approach where you're separating what happens in
1:33:361 hour, 33 minutes, 36 secondsproduction versus what happens in offline so that you have a distinction of what kind of metrics to use in which scenario. And the second one is seven
1:33:431 hour, 33 minutes, 43 secondsclear steps that we talked about which form this nice little loop of product improvement. And again a key emphasis on
1:33:511 hour, 33 minutes, 51 secondsthis is just because it's a flywheel it's not automated. A lot of product thinking and lot of engineering mindset goes into this in actually making this
1:33:591 hour, 33 minutes, 59 secondsloop happen. But the idea is to have the right set of constructs in place so that you can close this loop instead of bouncing back and forth. And finally,
1:34:071 hour, 34 minutes, 7 secondsnever complete is what we keep talking about. AI products are never one and done. You can deploy them. As long as you care about customer engagement
1:34:161 hour, 34 minutes, 16 secondsquality, you need to keep iterating upon this and build an effective product. In the next chapter, we will be talking about common misconceptions in each of
1:34:241 hour, 34 minutes, 24 secondsthese phases and what exactly do we need to address them and how those misconceptions creep in and how do you
1:34:311 hour, 34 minutes, 31 secondsbe more mindful of like not letting that affect your product. Let's go to chapter nine in the AIS for everyone course. So in this chapter as discussed earlier
Chapter 10: Common AI Evals Misconceptions
1:34:391 hour, 34 minutes, 39 secondswe'll be talking about common misconceptions and this widespread notions of what it takes to build a successful AI product which are actually
1:34:471 hour, 34 minutes, 47 secondsquite often debunked because of like their failures to solve certain cases.
1:34:521 hour, 34 minutes, 52 secondsSo firstly let's talk about some basic foundational misconceptions that you might come across in different places.
1:34:571 hour, 34 minutes, 57 secondsThe first one that we hear often is benchmarks predict my product success.
1:35:011 hour, 35 minutes, 1 secondNow there is a growing understanding that this is not always true. But at the same time like there is a vast majority of folks who want to pick a model or
1:35:101 hour, 35 minutes, 10 secondspick the right architecture for essentially solving based on the benchmarks that the model solves. Right?
1:35:151 hour, 35 minutes, 15 secondsSo benchmarks are only describing the ability of the model to perform on a certain set of use cases which kind of give you a good idea of like when to
1:35:241 hour, 35 minutes, 24 secondschoose right what kind of category of models but not the exact one. A lot of additional work needs to be done to define your own benchmarks or your own
1:35:311 hour, 35 minutes, 31 secondsevaluation data sets or production monitoring or whatever based on your business context that is extremely important in building these products and
1:35:391 hour, 35 minutes, 39 secondsbenchmarks alone don't determine which model exactly works best in your use case. And the second foundational
1:35:461 hour, 35 minutes, 46 secondsmisconception is about engineers being able to write evaluations or even just single functionality or single job profile being able to write evaluations.
1:35:551 hour, 35 minutes, 55 secondsRemember that evaluations or the kind of metrics that you design is essentially going back to first principles
1:36:021 hour, 36 minutes, 2 secondsmethodology that it defines what your product needs to do and it defines uh what are the metrics that you can gather when your product does something.
1:36:111 hour, 36 minutes, 11 secondsSo this is a big branch of things and it needs collaboration of multiple domain experts and product teams and engineers
1:36:191 hour, 36 minutes, 19 secondscoming together and sitting assessing what the product needs to do and then coming up with this. So single job profile is not able to like achieve this
1:36:261 hour, 36 minutes, 26 secondsvery effectively. And the third foundational misconception is about evaluation being a one-time setup. As we kept repeating in the previous chapters,
1:36:351 hour, 36 minutes, 35 secondsevaluation or just the product flywheel that you're talking about is not a oneandone process that you define some basic criteria and like everything will
1:36:441 hour, 36 minutes, 44 secondskeep working. We discussed ear in the earlier chapters why this is not the case because user behavior changes. New model gets launched with capabilities
1:36:521 hour, 36 minutes, 52 secondssometimes impacting the previous capabilities which you need to be careful about. Use cases evolve like you are no longer restricted to one use case
1:37:001 hour, 37 minutesyou want to like expand the product into more use cases. So as the world is changing around you and the product is evolving evaluation also needs to keep
1:37:081 hour, 37 minutes, 8 secondsevolving with it and the production monitoring too. So all of these are extremely important uh and the right mindset to start off when you're building an AI product. So let's split
1:37:171 hour, 37 minutes, 17 secondsthis up into further misconceptions that you might hear in multiple places. So firstly in the pre-eployment and this is all the evaluation stories that you keep
1:37:251 hour, 37 minutes, 25 secondshearing about. Some we see um teams doing mistakes is about needing comprehensive coverage. You can think of this similar to passing like you know
1:37:341 hour, 37 minutes, 34 secondsunit test or maintaining code coverage for like 98 99% of the code. While this is uh maybe desired in some cases, most
1:37:421 hour, 37 minutes, 42 secondsof the cases this is actually not required because ideal scenario is that you kind of have an estimate of what the
1:37:491 hour, 37 minutes, 49 secondsusers might want and as long as you're passing some meaningful threshold and you're able to go to the users that is going to teach more like iterating fast
1:37:581 hour, 37 minutes, 58 secondsis going to teach more about what your product needs to do rather than achieving the best score on your evaluation data set. So this is a common misconception that you need to avoid.
1:38:071 hour, 38 minutes, 7 secondsAnd the second one is about code metrics aren't sophisticated enough. We all know that LLMs are super capable of like you know analyzing complex paragraphs or
1:38:161 hour, 38 minutes, 16 secondscomplex reasoning steps and then arriving at the answer. And you might think that to analyze something so as powerful I also need something as
1:38:241 hour, 38 minutes, 24 secondspowerful to judge it which is basically the point of LM judges. So there's a spectrum of people who are on the most extreme that code metrics don't do much
1:38:321 hour, 38 minutes, 32 secondsbut in a lot of cases simple code metrics actually give you a lot of information on what are the things that the model's final output needs to
1:38:401 hour, 38 minutes, 40 secondsprovide. So did do not ignore them kind of explore them and understand whether they're relevant for your use case. And most of the times there are at least
1:38:481 hour, 38 minutes, 48 secondslike one or two metrics that are useful especially in the offline pre-eployment phase. And on the other extreme of
1:38:551 hour, 38 minutes, 55 secondsmetrics are folks who want to build LLM judges are like for everything. So LLM judges are hard to build for multiple
1:39:031 hour, 39 minutes, 3 secondsreasons like we discussed in the chapters. But the key idea is you need to invest the right amount of human effort into building an LM judge. Once
1:39:121 hour, 39 minutes, 12 secondsyou get confidence that that is extremely important for your product success. If you don't know that or if there is uncertaintity in that there is
1:39:191 hour, 39 minutes, 19 secondsalways a good middle ground to find where you can actually do some work to find these LLM churches build this judges and evaluate a product and after
1:39:281 hour, 39 minutes, 28 secondsgaining a reasonable performance just go to the production and identify and learn more from there. The key reason is this right many of products evolve and they
1:39:371 hour, 39 minutes, 37 secondsdon't like you know get everything right on the first time. So it's more about setting yourself up for those kind of evolution processes improving over time.
1:39:451 hour, 39 minutes, 45 secondsAnd this is the same thing for the detailed criteria as LLM judges. This is more of building LLM judges as best practices. Making sure that your LLM
1:39:521 hour, 39 minutes, 52 secondsjudges are focused on like certain aspects of evaluation and not expecting like to build like one judge to rule
1:39:591 hour, 39 minutes, 59 secondsthem all kind of scenario. Now let's talk more about the production phase which is the phase two that we talked about. One key idea that you need to be
1:40:071 hour, 40 minutes, 7 secondsunderstanding is that this is very different from pre-eployment phase where you have time and resources and also the ability to examine things. So in
1:40:151 hour, 40 minutes, 15 secondsproduction this is what you exactly lack but also you can't completely like you know fly blind and not know what your product is doing. So this is where all
1:40:241 hour, 40 minutes, 24 secondsthe common misconceptions come in that you need to evaluate every trace in production and don't be like a control freak who needs to understand every each
1:40:321 hour, 40 minutes, 32 secondseval conversations. We need to build right metrics and right kind of log filtering in place so that you are getting flying the right kind of
1:40:401 hour, 40 minutes, 40 secondsconversations and those are the ones we are like you know going back and evaluating. So that's extremely important. And then uh there's also this idea of uh because production is
1:40:491 hour, 40 minutes, 49 secondsextremely high qual maintained high. I need a lot of metrics to decide whether my product is doing the right thing or
1:40:561 hour, 40 minutes, 56 secondsnot. Sometimes it's useful but again this is also back to the first principles discussion that there aren't many cases where you need like dozens
1:41:041 hour, 41 minutes, 4 secondsand dozens of metrics. It's always good to start with like five to six metrics that are showing you what your product is doing from a user's behavior and also
1:41:131 hour, 41 minutes, 13 secondslike from the conversation's behavior and then work backward from there if you need to add more to identify like a certain category of things. This comes
1:41:201 hour, 41 minutes, 20 secondsinto the new problem discovery phase and the other things that we need to understand like whether online is always better and what we mean by that is
1:41:291 hour, 41 minutes, 29 secondsthere's a scenario where you can get into that okay I'm seeing too many problems with my product I'm going to put as many metrics as I can into the
1:41:361 hour, 41 minutes, 36 secondsonline I can afford to pay the cost and then let me let the model give the best solution to the user right it works especially when your traffic is low and
1:41:451 hour, 41 minutes, 45 secondsonce your application gets popular and like you know everybody wants to use your app, you really need to understand what to cut down and it's really hard to
1:41:541 hour, 41 minutes, 54 secondsidentify what to cut down if you haven't built it up incrementally. So that is like a good understanding of like okay what do I absolutely need for judging my
1:42:031 hour, 42 minutes, 3 secondsonline uh product behavior and then work quite from that so that you can cut down the newer or like redundant metrics that
1:42:101 hour, 42 minutes, 10 secondswere added. And this is another popular misconception that is I think probably going on for the last like one or two
1:42:171 hour, 42 minutes, 17 secondsmonths is this industry divide or dichotomy of like eval versus AB testing. If you fundamentally think of
1:42:261 hour, 42 minutes, 26 secondsthese two processes you are essentially trying to measure whether your product is doing the right thing or if it's not doing the right thing is it giving me
1:42:341 hour, 42 minutes, 34 secondssignals to again improve the product later. So in the eval world essentially you are doing things which are the pre-eployment phase where you are
1:42:431 hour, 42 minutes, 43 secondsunderstanding whether like uh known patterns are occurring in the real world and then learning from that. The idea of AV testing is not a typical but like a
1:42:511 hour, 42 minutes, 51 secondstraditional product uh testing behavior where you are kind of serving different modes of the product to different groups
1:42:591 hour, 42 minutes, 59 secondsof users and identifying whether your production metrics are varying and if they are varying then actually you move to the better variant. So what an
1:43:081 hour, 43 minutes, 8 secondsexample of this looks like for example if you're building chipt and you want to test out a new conversational tone with the user. Now no matter how many
1:43:161 hour, 43 minutes, 16 secondsevaluations data sets you built, you can only gauge the interest of the people on this new mode based on the number of people you get to talk to. Right? So
1:43:251 hour, 43 minutes, 25 secondswhat you can actually do is try out this new prompt on a subsection of users and then see whether their uh production metrics are improving. things like if
1:43:331 hour, 43 minutes, 33 secondsthe users with the new prompt are uping more frequently or if they're regenerating the response because they don't like it or even so as to making
1:43:411 hour, 43 minutes, 41 secondssure that if the user stopped using the product or started using the product way more all of these are signals that you want to capture and there's no way it
1:43:491 hour, 43 minutes, 49 secondscould have been tested with evaluation data sets. So this is a false dichotomy that you come across many places that eval can solve everything or AB testing
1:43:571 hour, 43 minutes, 57 secondscan solve everything. What fundamentally we are trying to do as product builders is making sure you're picking the best parts out of these two and focusing on
1:44:061 hour, 44 minutes, 6 secondsthe problem to solve so that you pick the right tool. In these cases, I guess we talked about a bunch of these misconceptions and you might have the question of like, oh, if this
1:44:141 hour, 44 minutes, 14 secondsconceptions are so easy to identify, why do they keep persisting? A lot of it is a mixture of the tool marketing that you see and the the social media which kind
1:44:231 hour, 44 minutes, 23 secondsof amplifies experiences or now given we talked about a lot of these misconceptions. a simple question can come to mind that okay given that these
1:44:301 hour, 44 minutes, 30 secondsare misconceptions why do they even like persist and shouldn't they be debunked very quickly there are multiple factors for why this is the case firstly the AI
1:44:391 hour, 44 minutes, 39 secondsproduct building and the space of evaluation and monitoring is extremely new and the field is increasing in terms
1:44:461 hour, 44 minutes, 46 secondsof capabilities and the kind of model behavior very frequently that many things that worked like say 1 year ago are like obsolete now and we need a
1:44:541 hour, 44 minutes, 54 secondscontinuously evolving way of doing this so This kind of leaves a gap where different kinds of marketing like tool marketing or procedural marketing like
1:45:021 hour, 45 minutes, 2 secondsevaluating kind of things can come and pitch in as a solution or a oneshot solution for your problems. Whereas in
1:45:101 hour, 45 minutes, 10 secondsreality like every tool will fall short of it if you're not understanding your problem deep enough. So essentially that is extremely important to making sure
1:45:191 hour, 45 minutes, 19 secondsthat you are focusing on the problem and again like working backwards from there given all of these tools in your arsenal and picking up the right one. And also
1:45:271 hour, 45 minutes, 27 secondsthe another side of like issue is that success stories are not well publicized in the sense that any successful agent that you're seeing out there don't have
1:45:361 hour, 45 minutes, 36 secondslike a clear understanding of like this is a practice that we built and this needs to be followed by everybody because there are like so much work
1:45:451 hour, 45 minutes, 45 secondsgoing on in like you know domain specific agents and this broad general use agents and then multimodel agents and the deep research agents different
1:45:531 hour, 45 minutes, 53 secondsmethodology works for different kinds of products that you're building. So essentially identifying that what worked for your use case and like publicizing
1:46:011 hour, 46 minutes, 1 secondthat is going to do of more help in like getting rid of this misconceptions. So the right mindset we recommend is to basically start simple and then evolve
1:46:091 hour, 46 minutes, 9 secondsslowly. And this is a theme that we kept repeating over and over that the whole point of this course is not that you're going to succeed by just like applying
1:46:181 hour, 46 minutes, 18 secondsthe lessons from here. But you're going to get into the right mindset of what needs to be applied and then like keep repeating that process over and over.
1:46:251 hour, 46 minutes, 25 secondsMaking sure this and another key ingredient of like getting success here is identifying the right context which means are you providing your product
1:46:341 hour, 46 minutes, 34 secondswith the right information and are you building the right set of artifacts that gather the knowledge across multiple
1:46:411 hour, 46 minutes, 41 secondsdomain experts and plugging them into evaluation data sets or production metrics and things like that. So these
1:46:481 hour, 46 minutes, 48 secondsare like very important or unsaid factors that contribute to actually building a successful AI product out there. So the key takeaways from this
1:46:561 hour, 46 minutes, 56 secondschapter to summarize the benchmarks and essentially there are like a lot of benchmarks for different use cases. They should act as a guiding path but not the
1:47:041 hour, 47 minutes, 4 secondsultimate decider in choosing the model to use or like what kind of product to adopt to and simple often like you know
1:47:111 hour, 47 minutes, 11 secondsuh wins in the sense that because this field is new and because the product that you're building is new and your customers are going to interact with
1:47:191 hour, 47 minutes, 19 secondsunexpected ways kind of believe more in the process of iteration rather than getting it right in the first shot and combine this with a preparing for
1:47:281 hour, 47 minutes, 28 secondsevolution is really important because you are only learning or building the best product out there as you are learning from your customers and only
1:47:361 hour, 47 minutes, 36 secondswhen you have this right set of constructs in place you can actually gain advantage by being out there for most of the time. So this is the end of
1:47:441 hour, 47 minutes, 44 secondsthe chapter and we recommend going back to our course on the website and reading through the glossery so that if there are any terms that you are actually
1:47:531 hour, 47 minutes, 53 secondsmissing or like not getting the right context you can keep a tab open on the side and then use that as a reference as we are talking about different things
1:48:001 hour, 48 minuteslike for example production monitoring and what is AB testing all of them reading them from the first principles is useful in identifying the context in
1:48:091 hour, 48 minutes, 9 secondswhich we are discussing that and then like you know gaining this knowledge better. Hi everybody, I'm Luri, head of developer relations at Arise AI. Now that you've learned all about eval in
Chapter 11: Hands-On AI Evals With Arize Phoenix
1:48:171 hour, 48 minutes, 17 secondstheory, we thought it would be useful to demonstrate how they work in practice.
1:48:211 hour, 48 minutes, 21 secondsTo that end, we're going to be doing a series of three quick videos. The first will cover basic observability, capturing traces, inspecting them, and
1:48:291 hour, 48 minutes, 29 secondsunderstanding what they mean. The second, we'll take a set of traces and use them to create an actual evaluation, a test of whether the traces are good or
1:48:381 hour, 48 minutes, 38 secondsbad. In the final one, we'll run experiments. We'll take some traces and create a data set and then attempt to improve the performance of our app by
1:48:471 hour, 48 minutes, 47 secondsmeasuring the success of whether our evaluations improve or not. So let's dive in. Here we've got a series of
1:48:541 hour, 48 minutes, 54 secondsthree simple Python files that are going to follow our three videos.
1:48:591 hour, 48 minutes, 59 secondsThis is in this first one we are going to create a Crew AI agent and then run it to collect some traces into our
1:49:091 hour, 49 minutes, 9 secondsPhoenix application. So you can see some basic boiler plate here. We're loading our end file which contains a whole
1:49:171 hour, 49 minutes, 17 secondsbunch of API keys. OpenAI for Arise Phoenix and for Serper. Serper is a tool that we're going to you that our agent
1:49:251 hour, 49 minutes, 25 secondsis going to use to search the web to get additional information as part of its research.
1:49:301 hour, 49 minutes, 30 secondsOnce we've got the boiler plate out of the way, we go to the instrumentation itself. We're importing register from
1:49:381 hour, 49 minutes, 38 secondsphoenix. And all we do is these two lines of code. We import register and then we call register with a project name and set auto instrumented equal to
1:49:471 hour, 49 minutes, 47 secondstrue. This works because the crew AI framework is already fully instrumented
1:49:531 hour, 49 minutes, 53 secondsand ready to work with Arise Phoenix. It is not the only framework that that's true of. We support lots of frameworks
1:50:011 hour, 50 minutes, 1 secondincluding Langchain, Langraph, Llama Index, Nostra, Versel AI, Haststack, and many more. But in this case, we're going
1:50:081 hour, 50 minutes, 8 secondsto be doing a Crew AI agent. So, I'm just going to do a super quick explanation of what Crew AI is doing here. Crew AI works by creating an agent
1:50:171 hour, 50 minutes, 17 secondsout of a series of sub aents, each of which have a task.
1:50:211 hour, 50 minutes, 21 secondsSo, we are instantiating the Serper dev tool here and then we're creating a financial research analyst agent with the goal of gathering up-to-date
1:50:291 hour, 50 minutes, 29 secondsfinancial data and a very thin backstory. It's allowed to iterate at least twice and it's allowed to use the search tool. We are creating a second
1:50:381 hour, 50 minutes, 38 secondsagent here called the financial report writer whose job is to take the research from the first agent and summarize the research into clear actionable insights.
1:50:491 hour, 50 minutes, 49 secondsWe've given it max iterations of two and both of them have it is allowed to delegate which means that it's allowed to ask the other agent for research.
1:50:591 hour, 50 minutes, 59 secondsThe actual tasks that we're going to give to our agent are to do some research with a specific focus and to
1:51:081 hour, 51 minutes, 8 secondswrite a report based on the research. So these tasks match very closely to what it is that the agents are good at doing.
1:51:161 hour, 51 minutes, 16 secondsAnd then in crew AI what you do is you take your agents and your tasks and you assemble them into a crew. So here we're giving it the agents, we're giving it the tasks and we told it to be verose.
1:51:281 hour, 51 minutes, 28 secondsNow get we can assemble our input. We're saying that the tickers should be the
1:51:351 hour, 51 minutes, 35 secondsTesla app Tesla company and the focus should be financial analysis and market market outlook. Then we call results
1:51:421 hour, 51 minutes, 42 secondswith crew kickoff. That is just how you run any crew AI agent. We're not doing anything special. that because it's
1:51:501 hour, 51 minutes, 50 secondsbeing instrumented at the top with Phoenix, it's going to automatically send traces to Phoenix. So, let's go over to Phoenix and see what we've got.
1:52:021 hour, 52 minutes, 2 secondsYou can see in my Phoenix space, I have a bunch of traces and one of them is called Crew AI tracing quick start. Why
1:52:101 hour, 52 minutes, 10 secondsis it called that? Because that is what we sent it as when we registered it. The act of sending traces with a specific
1:52:181 hour, 52 minutes, 18 secondsproject name is what creates that project inside of Phoenix.
1:52:231 hour, 52 minutes, 23 secondsI've done all of the work of setting up my Phoenix space for you and also setting up my API keys. But if you were
1:52:311 hour, 52 minutes, 31 secondsstarting from scratch, you would just go to app.fenix.arizon.com and you would get your API key by
1:52:371 hour, 52 minutes, 37 secondsgenerating one here. So let's look at CI tracing. I've already run this, so there are a bunch of traces in here. But
1:52:451 hour, 52 minutes, 45 secondshere's the one that that we would have just run, which is the Tesla. You can see in the overall view that you can see whether or not traces ran successfully,
1:52:541 hour, 52 minutes, 54 secondswhat they're called, the input and output that they had, but you get the real and you also get some summary data like how many traces you got, how much
1:53:021 hour, 53 minutes, 2 secondsthe total LLM calls in your traces cost you, and the latency of those calls. If you click in, you get a lot more
1:53:101 hour, 53 minutes, 10 secondsinformation. So you get the cost and latency. We'll talk about completeness in the second video. And you get a full graph of everything that your crew did.
1:53:221 hour, 53 minutes, 22 secondsSo you see that the crew was created.
1:53:241 hour, 53 minutes, 24 secondsYou see that the financial research analyst was executed. It executed the task and that required it to
1:53:341 hour, 53 minutes, 34 secondscall with a prompt. The prompt spurred some tool usage. the tool usage got some
1:53:401 hour, 53 minutes, 40 secondsdata back from the tool. It then took that information and decided that it was going to get run again some more data
1:53:481 hour, 53 minutes, 48 secondswith a second tool use and then it returned the final output with the data
1:53:561 hour, 53 minutes, 56 secondsthat it received from its search of the web. Then the report writer executed.
1:54:011 hour, 54 minutes, 1 secondYou can see the task creation and you can see the report writer takes all of this information that it just got and it generates a final answer which is the
1:54:101 hour, 54 minutes, 10 secondsreport that we asked for. That is all there is to cover in this video. In the next video, we are going to take this
Chapter 12: Running Evaluations on AI Traces
1:54:181 hour, 54 minutes, 18 secondsset of traces and run actual evaluations on them. Welcome back to part two. In this video, we're going to take a set of
1:54:251 hour, 54 minutes, 25 secondstraces and use them to create an actual evaluation, a test of whether or not the agent was behaving well or not in the
1:54:331 hour, 54 minutes, 33 secondsactual run. And let's dive straight into that. We're going to be using our second file here. It has all the same boiler
1:54:411 hour, 54 minutes, 41 secondsplate that the previous file had, and it has the same registration. It also has the exact same crew that we had before.
1:54:491 hour, 54 minutes, 49 secondsSo, you can see the researcher, the writer, the tasks, the crew.
1:54:531 hour, 54 minutes, 53 secondsWhat's different is that this time we are going to create extra data by running a whole bunch of test queries.
1:55:001 hour, 55 minutesSo you can see a list of 10 or so companies and different focus areas that
1:55:081 hour, 55 minutes, 8 secondsthey have been told to focus on. So comparative financial analysis, financial health and viability, dividend yield and stability, that kind of stuff,
1:55:161 hour, 55 minutes, 16 secondsincluding one with multiple tickers and big tech comparison and market outlook.
1:55:201 hour, 55 minutes, 20 secondsWe then run all of those and then using that data, we're going to run an evaluation. To do that, we need to
1:55:281 hour, 55 minutes, 28 secondscreate an LLM as a judge. You learned all about these. So, an LLM as a judge starts with a prompt that tells the LLM
1:55:361 hour, 55 minutes, 36 secondswhat it's judging uh and how to judge it. So, this is our basic prompt. We've got two special variables in this prompt
1:55:451 hour, 55 minutes, 45 secondsthat the Phoenix software is going to insert for us. One is what the user requested and one is what the user got
1:55:531 hour, 55 minutes, 53 secondsback out. And then here are the rubrics that Phoenix is going to use, the LLM as a judge is going to use to decide whether or not the report was complete.
1:56:051 hour, 56 minutes, 5 secondsSo we've asked for ticker coverage.
1:56:071 hour, 56 minutes, 7 secondsWe've asked for whether or not it really focused on the things that it was asked to focus on. We've asked for financial data requirements. We've asked that it
1:56:151 hour, 56 minutes, 15 secondsbe in-depth and that there's be a comparison if multiple tickers were specified. We've also given it some
1:56:221 hour, 56 minutes, 22 secondscounter examples with if stuff is specifically missing or failed, then it should consider the report incomplete.
1:56:301 hour, 56 minutes, 30 secondsNow that we've uh come up with this prompt, we have to turn it into an actual evaluator.
1:56:371 hour, 56 minutes, 37 secondsSo, we're going to get the Phoenix client and download our spans. So this
1:56:441 hour, 56 minutes, 44 secondsis the same name as the project that we logged everything to in the first place, the Crew AI tracing quick start and that
1:56:511 hour, 56 minutes, 51 secondsis the data that our evaluation is going to run against. We also need an LLM to be the LLM as a judge. So we're going to use GPT40
1:56:591 hour, 56 minutes, 59 secondsand we're going to create a completeness evaluator. We're giving our metric that this evaluator that this LLM as a judge
1:57:071 hour, 57 minutes, 7 secondswill generate. We're going to call it completeness. We could have called it anything, but completeness is what we've decided that it will be. This is the prompt that we just created up there.
1:57:161 hour, 57 minutes, 16 secondsWe're going to use the LLM that we just instantiated, and we're going to give it two choices. It can either decide that the report is complete with a 1.0 score or incomplete with a zero score. With
1:57:251 hour, 57 minutes, 25 secondsthat in place, we can now evaluate our data frame. So, we give it the spans that we just retrieved. We give it the
1:57:331 hour, 57 minutes, 33 secondscompleteness evaluator that we just created. Once we've done that, we have to do one extra step which is to send it back to Phoenix so that we can look at
1:57:411 hour, 57 minutes, 41 secondsit. So we get the two annotation data frame. We take our data frame and we send it back to Phoenix. Let's see what that looks like in Phoenix.
1:57:531 hour, 57 minutes, 53 secondsThis is where the completeness scores come from that you saw in our earlier video. You can see here is the original
1:58:021 hour, 58 minutes, 2 secondstime that we ran it in our first file and the additional 11 times that we ran it outside of that in our evaluation.
1:58:101 hour, 58 minutes, 10 secondsAnd here are the results of the evaluation. You can see the annotations contains any kind of annotations that we sent back. In this case, we only sent
1:58:191 hour, 58 minutes, 19 secondsback one and it was completeness. And you can see that and some of our traces get a 0.0 score.
1:58:251 hour, 58 minutes, 25 secondsWe can click into our trace and see the annotations. You can see who did the annotation, what label it gave them,
1:58:351 hour, 58 minutes, 35 secondswhat score it gave them, but most interestingly, you can get an explanation. An LLM doesn't just give a
1:58:421 hour, 58 minutes, 42 secondsone or zero score. It gives an in-depth explanation of what exactly went wrong.
1:58:471 hour, 58 minutes, 47 secondsSo, relative to ticker coverage, it said that that was okay. focus area was addressed.
1:58:561 hour, 58 minutes, 56 secondsBut it said that on the comparison requirement, the analyst analysis includes comparisons in revenue, profit, margins, and key metrics. While there is
1:59:031 hour, 59 minutes, 3 secondscomparison, it lacks an explicit statement on which company performs better. So it said that it failed on a couple of points and therefore it gave
1:59:111 hour, 59 minutes, 11 secondsit a failing score. A successful resolution on the other hand has a different explanation. The report covers
1:59:181 hour, 59 minutes, 18 secondsthe single ticker mentioned and addresses the two specific focus areas, latest developments, etc. It says that this was fine. And that's all there is
1:59:271 hour, 59 minutes, 27 secondsto it. We now have an overall look at our app's performance. You can see that
1:59:341 hour, 59 minutes, 34 secondsthe completeness scored correctly 50% of the time and incomplete 50% of the time.
1:59:411 hour, 59 minutes, 41 secondsSo, this app has room to grow. In the next video, we are going to run experiments and see how we can actually
1:59:481 hour, 59 minutes, 48 secondsimprove that performance. Welcome back to the third and final video in our practical guide to running evals. Here, we're going to create a data set and
Chapter 13: Experiments & Improving AI Performance
1:59:571 hour, 59 minutes, 57 secondsthen attempt to improve the performance of our app by modifying the app and measuring whether our evaluation scores improve or not with our modification.
2:00:052 hours, 5 secondsSo, the first thing that we need to do is we need to create a data set to work with. What we're going to do is we're going to create a data set that is just
2:00:142 hours, 14 secondsthe places where our app failed because that's where we want to uh focus. So the way way that you do that is I'm just
2:00:222 hours, 22 secondslooking at these completeness scores and I'm clicking on the ones where it failed. There are six of them. Uh and then I can click add to data set. If I
2:00:302 hours, 30 secondsdon't have a data set that I want to add it to, I can create a data set here and then add the traces to the data set. I
2:00:382 hours, 38 secondscan then look in data sets and experiments and I can see the data set that I just created. The one that I'm going to be using is Python quick start
2:00:472 hours, 47 secondsfails which is the same set that I created earlier. You can see in the examples inside this data set the exact
2:00:552 hours, 55 secondsthings that I pulled in. You can see the input and the output and metadata about each one. To run an experiment on this
2:01:022 hours, 1 minute, 2 secondsdata set, we're going to have a very similar file to the previous two. Here's our boiler plate again, our registration
2:01:092 hours, 1 minute, 9 secondsagain, our crew again, except we've made a change. In addition to the goal that we had in the previous ones, which was
2:01:182 hours, 1 minute, 18 secondsto gather up-to-date financial data, we've included some more specific instructions. Make sure to include more than one financial ratio such as PE or
2:01:252 hours, 1 minute, 25 secondsPB, news from the last six months, and current stock prices. So, this is a new version of the app.
2:01:332 hours, 1 minute, 33 secondsThis is a better prompt that we think is going to be more successful in matching our rubrics. So otherwise our crew art
2:01:422 hours, 1 minute, 42 secondsis the same and this is the financial completeness template. This is the same LLM as a judge that we used last time.
2:01:492 hours, 1 minute, 49 secondsIt's important that we're using the same LLM as a judge. Otherwise, we're not doing a true comparison of how the performance changed. We instantiated our
2:01:572 hours, 1 minute, 57 secondsLLM. We create our classification evaluator and the thing that we do differently is instead of running it on
2:02:052 hours, 2 minutes, 5 secondsour app a bunch of times to create new traces and then running it on them, we are going to pull down a data set called Python Quickstar fails and then we're
2:02:132 hours, 2 minutes, 13 secondsgoing to run the experiment on that data set with that task and the evaluators that we gave it. So let's see what
2:02:202 hours, 2 minutes, 20 secondshappens when we do that. The result is an a single experiment listed here in this list and you can see that the
2:02:292 hours, 2 minutes, 29 secondscompleteness score was 0.5. This is actually pretty good. If you remember the data set is consists entirely of
2:02:382 hours, 2 minutes, 38 secondssituations where the previous version of the application failed. So now instead of all of them failing only half of them
2:02:452 hours, 2 minutes, 45 secondsare failing. So we have probably improved our application. We can click through to the individual results and we
2:02:552 hours, 2 minutes, 55 secondscan see which ones got a completeness score of zero. So they are still failing and which ones are getting a completeness score of one. So which ones are successful.
2:03:052 hours, 3 minutes, 5 secondsWe can then if we wanted to we could further iterate on our prompts and run after experiment. This is what you would
2:03:122 hours, 3 minutes, 12 secondsto be expected to do is to run experiments over and over and you would get a graph here of the experiments
2:03:202 hours, 3 minutes, 20 secondschanging over time and how your performance improving and obviously your goal would be steady improvement in the performance of your application. This is
2:03:292 hours, 3 minutes, 29 secondshow you use the power of evaluations to steadily improve and optimize your application uh without having to vibe test everything.
2:03:392 hours, 3 minutes, 39 secondsAnd that's it. Hopefully this was a useful introduction to the practical side of actually running evaluations
2:03:482 hours, 3 minutes, 48 secondsusing real code and real data. And I hope you

Sync to video time