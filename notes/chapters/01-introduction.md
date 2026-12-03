# Chapter 1. Introduction to Building AI Applications with Foundation Models

## Overview

AI after 2020 is defined by **scale**. Models became so large and capable that a few companies build them, and everyone else builds applications on top of them. This chapter explains how we got here (language models → LLMs → foundation models), what people build with them, how to decide whether and how to build an AI product, and how **AI engineering** differs from traditional ML engineering.

## From language models to foundation models

```mermaid
flowchart TD
  A[Language model<br/>predicts tokens in text] -->|scaled up with self-supervision| B[LLM<br/>large language model]
  B -->|more data modalities| C[Foundation model<br/>LLMs + LMMs, general-purpose]
  C -->|easy access via APIs| D[AI engineering<br/>building apps on top]
```

### Language models

A **language model** encodes statistical information about a language: how likely a token is in a given context. Given "My favorite color is __", it should predict "blue" more often than "car".

- **Token**: the basic unit of a language model. It can be a character, a word or part of a word. GPT-4 splits "can't" into "can" + "'t". For GPT-4, 100 tokens ≈ 75 words.
- **Vocabulary**: the set of all tokens a model can use. Mixtral 8x7B has 32,000 tokens, and GPT-4 has 100,256. These numbers are small because tokens combine into any word, the same way letters do.

**Why tokens instead of words or characters?**
1. They carry meaning ("cook" + "ing"), which characters don't.
2. There are fewer unique tokens than unique words, so the model is more efficient.
3. They handle unknown words: "chatgpting" → "chatgpt" + "ing".

### Masked vs autoregressive

| | Masked (e.g., BERT) | Autoregressive (e.g., GPT) |
|---|---|---|
| Task | Fill in the blank: "My favorite __ is blue" | Predict the next token: "My favorite color is __" |
| Context used | Tokens before **and** after | Only tokens **before** |
| Used for | Classification, sentiment, understanding tasks | **Text generation** (the default today) |

In this book, "language model" means **autoregressive** unless stated otherwise.

::: info Added context
BERT is hard to use for generation because it was trained to fill gaps with context on both sides. Generation has no right-side context, and BERT never learned when to stop.
:::

### Language models as completion machines

A model that produces open-ended outputs is **generative**. A language model is a **completion machine**: given a prompt, it continues it. Many tasks can be framed as completion:

- "How are you in French is …" → translation
- "Is this email spam? … Answer:" → classification

Completions are **probabilistic predictions, not guaranteed facts**. Completing text is also not the same as holding a conversation: asked a question, a raw model might continue with another question instead of answering. Post-training (Chapter 2) fixes this.

### Self-supervision: why language models could scale

- **Supervision**: humans label data. It's slow and expensive. Labeling 1M images at 5 cents each costs $50,000.
- **Self-supervision**: the labels come from the data itself. Every text sequence is training data.
- Self-supervision is **not** unsupervised learning. Unsupervised learning needs no labels at all. Self-supervised learning infers its labels from the input.

"I love pizza" becomes several training samples:

| Input (context) | Label (next token) |
|---|---|
| `<BOS>` | I |
| `<BOS>` I | love |
| `<BOS>` I love | pizza |
| `<BOS>` I love pizza | `<EOS>` |

`<EOS>` teaches the model **when to stop generating**.

### What "large" means

Model size is measured in **parameters**, the values updated during training. "Large" keeps shifting: GPT-1 (2018) had 117M parameters and was considered large, GPT-2 (2019) had 1.5B, and at the time of the book, about 100B counts as large. **Larger models need more data**, because they have more capacity to learn. Training a large model on a small dataset wastes compute.

### LLMs, LMMs and foundation models

- **Multimodal model**: works with more than one data modality (text, image, audio…).
- **LMM (large multimodal model)**: a *generative* multimodal model. It predicts the next token conditioned on text **and** image tokens, or whatever modalities it supports.
- **CLIP** is multimodal but **not** an LMM. It's an embedding model, not a generator.
- **Foundation model**: the book's umbrella term for LLMs and LMMs.
  - "Foundation" means they're **important** to AI applications and can be **built upon** for different needs.
  - They are **general-purpose**: one model can do sentiment analysis *and* translation, where earlier models were task-specific.
  - They break the old split between research fields: NLP handled only text, computer vision only images.

::: info Added context
ChatGPT is a **product**, not a model. The model inside it only predicts tokens. The application around it adds tools, memory, retrieval and guardrails. When it "searches the web", the model writes a tool call as text, the application runs the search, and the results go back into the model's context.
:::

::: info Added context
Diffusion models such as Stable Diffusion are generative multimodal models (text in, image out) but are **not** next-token predictors. They start from noise and refine the whole image over many steps. LLMs and LMMs generate one token at a time and can't revise earlier tokens.
:::

## Adapting foundation models

Adapting an existing model is far cheaper than building one: the book contrasts **ten examples and a weekend** with **1M examples and six months**. Task-specific models still have advantages: they can be smaller, faster and cheaper. Whether to use an existing model or train your own is a classic **buy-or-build** decision.

| Technique | What changes | Retailer example (product descriptions) |
|---|---|---|
| **Prompt engineering** | Only the input (instructions, examples) | Write detailed instructions with sample descriptions |
| **RAG** (retrieval-augmented generation) | The input, plus data retrieved from a database | Connect the model to customer reviews |
| **Finetuning** | **The model's weights** | Train further on high-quality descriptions |

Two families:
- **Prompt-based** (no weight updates): easy to start, needs little data, makes it easy to try many models. May not be enough for complex tasks or strict requirements.
- **Finetuning** (weight updates): more complex and needs more data, but can significantly improve quality, latency and cost. Some things, such as a task the model never saw in training, need weight changes.

::: tip
To finetune you need the **weights**, not just the code. Open-weight models (Llama, Mistral, Qwen) can be finetuned yourself. Closed models can only be finetuned if the provider offers a finetuning API.
:::

### Training terminology

| Term | Meaning |
|---|---|
| **Pre-training** | Training from scratch (random weights). By far the most expensive phase: about 98% of InstructGPT's compute and data. |
| **Finetuning** | Continuing to train an already-trained model. Done by **application developers**. |
| **Post-training** | Conceptually the same as finetuning, but done by **model developers** (e.g., making a model follow instructions before release). |

::: warning
Putting examples or documents into the prompt is **prompt engineering, not training or finetuning**. Training always changes weights. Not every weight change is training, though: **quantization** lowers weight precision and isn't training.
:::

## Why AI engineering, and why now

**AI engineering** is building applications on top of foundation models. Traditional ML engineering *develops* models. AI engineering *uses existing* ones.

Three factors drove its growth:
1. **General-purpose capabilities**: models do more tasks, including ones previously impossible.
2. **More AI investment**: cheaper, faster development made returns more attractive.
3. **Low barrier to entry**: **model as a service** (call a powerful model through an API), AI writes code, and you can work in plain English.

Building foundation models is limited to big tech, governments and well-funded startups. For most people, the opportunity is **adapting** these models.

**Why "AI engineering" and not ML engineering or "-Ops" terms?** Working with foundation models differs from traditional ML in important ways. And while there are operational components, the focus is on **engineering the model's behavior**, not operations.

::: info Added context
**Operational components** cover running the system in production: deployment, serving, monitoring, logging, versioning, CI/CD and cost control.
:::

## Use cases

The book groups common use cases into eight categories (Table 1-3):

| Category | Consumer example | Enterprise example |
|---|---|---|
| Coding | Coding | Coding |
| Image & video production | Photo/video editing, design | Presentations, ad generation |
| Writing | Email, social posts | Copywriting/SEO, reports |
| Education | Tutoring, essay grading | Onboarding, upskill training |
| Conversational bots | General chatbot, AI companion | Customer support, product copilots |
| Information aggregation | Summarization, talk-to-your-docs | Summarization, market research |
| Data organization | Image search, Memex | Knowledge management, document processing |
| Workflow automation | Travel & event planning | Data extraction/entry, lead generation |

Patterns worth knowing:
- **Coding** is the most popular use case. AI helps most on simple tasks (about 2× faster on documentation, 25–50% on code generation and refactoring) and least on highly complex ones.
- **Enterprises prefer lower-risk apps**: internal-facing (knowledge management) before external-facing (customer chatbots), and **close-ended** tasks like classification, which are easier to evaluate.
- **Information aggregation and distillation**: AI condenses information and routes it to the right people, which reduces the load on middle management. One example is Instacart's popular "Fast Breakdown" prompt, which turns meetings, emails and Slack threads into facts, open questions and action items.
- **Content farms**: junk sites filled with AI-generated, SEO-optimized content to earn ad revenue. One produced 1,200 articles a day.
- **AI exposure** (Eloundou et al., 2023): a task is "exposed" if AI can cut its time by at least 50%. Translators, writers, tax preparers and web designers are highly exposed. Cooks, stonemasons and athletes aren't exposed.

## Planning AI applications

It's easy to build a cool demo and hard to build a profitable product.

### 1. Use case evaluation: why build it?

Reasons, from highest to lowest risk:
1. **Existential threat**: competitors using AI could make you obsolete. Highest priority, and best built **in-house**.
2. **Missed opportunity**: AI could boost profits and productivity. **Buying** may be enough here.
3. **Exploration**: you're not sure where AI fits yet, but don't want to be left behind (think Kodak, Blockbuster).

### 2. Role of AI in the product

| Dimension | Options | Implication |
|---|---|---|
| **Critical vs complementary** | Face ID (fails without AI) vs Gmail Smart Compose (optional) | The more critical AI is, the more accurate and reliable it must be |
| **Reactive vs proactive** | Chatbot (responds to requests) vs Google Maps traffic alerts | Reactive needs low latency. Proactive can be precomputed but needs **higher quality**, because unrequested suggestions feel intrusive when they're bad |
| **Dynamic vs static** | Face ID (updated continually per user) vs Google Photos object detection (updated with app releases) | Dynamic can mean per-user models or memory-based personalization |

### 3. Role of humans

**Human-in-the-loop** means humans take part in AI's decisions. For a support bot, AI can (a) suggest replies to human agents, (b) handle simple requests and route complex ones to humans, or (c) handle everything.

Microsoft's **Crawl-Walk-Run**:
1. **Crawl**: human involvement is mandatory.
2. **Walk**: AI interacts directly with internal employees.
3. **Run**: more automation, including direct interaction with external users.

Increase automation as quality is proven. For example, if 95% of AI-suggested replies are used unedited, let AI handle those requests directly.

### 4. Defensibility

A low barrier to entry cuts both ways: what's easy for you to build is easy for competitors too. The risk: if the underlying model gains your app's capability, your layer gets absorbed (e.g., a PDF parser built on a model that later parses PDFs well).

Three competitive advantages:
- **Technology**: mostly similar across companies, since everyone uses foundation models.
- **Distribution**: usually belongs to big companies.
- **Data**: a startup that gets to market first can build a **data flywheel**, where usage data keeps improving the product.

### 5. Setting expectations

- **Business metrics come first**: % of messages automated, extra volume handled, response time, labor saved. Also track customer satisfaction.
- **Usefulness threshold**, meaning how good it must be before shipping:
  - **Quality** metrics
  - **Latency**: **TTFT** (time to first token), **TPOT** (time per output token), total latency
  - **Cost** per inference request
  - Others: interpretability, fairness

::: info Added context
TTFT is the wait before output starts. TPOT is how fast tokens stream after that. Total latency ≈ TTFT + TPOT × number of output tokens. Chatbots care most about TTFT. Long outputs are dominated by TPOT.
:::

### 6. Milestone planning

- First **evaluate off-the-shelf models**. The stronger they are, the less work you need. Goals may change after evaluation, and the project may stop being worth it.
- **The last-mile challenge**: going from 0 to 60 is easy, but 60 to 100 is very hard. **LinkedIn** reached 80% of its target experience in 1 month, then needed **4 more months** to pass 95%, mostly on product kinks and hallucinations.

::: warning
A demo that takes a weekend can still take months or years to become a product. Don't plan from the demo.
:::

### 7. Maintenance

AI changes fast. Even good changes cause friction:
- Prices drop, so an in-house model you chose for cost can become the expensive option.
- Vendors can disappear.
- Swapping models is getting easier as APIs converge, but every model has quirks, so prompts, data and workflows need adjusting. This is why **versioning and evaluation infrastructure** matter.
- **Regulation** (GDPR, compute export rules, unresolved IP questions) can be costly or even fatal.

## The AI engineering stack

```mermaid
flowchart TD
  A[Application development<br/>evaluation · prompt engineering & context · AI interface]
  B[Model development<br/>modeling & training · dataset engineering · inference optimization · evaluation]
  C[Infrastructure<br/>serving · data & compute management · monitoring]
  A --> B --> C
```

Start at the **top layer** and move down only when needed. Most recent growth is in **applications and application development**. Infrastructure has changed least, because core needs (resources, serving, monitoring) stay the same.

### Model development: what changed

| Responsibility | Traditional ML | Foundation models |
|---|---|---|
| **Modeling & training** | ML knowledge required to train from scratch | ML knowledge is nice-to-have, not must-have (disputed) |
| **Dataset engineering** | Mostly feature engineering on tabular data | Deduplication, tokenization, context retrieval, quality control (removing sensitive and toxic data) |
| **Inference optimization** | Important | **Even more important** |

- **Data annotation is harder**: labeling open-ended outputs (write an essay) is much harder than close-ended ones (spam or not).
- **Data needed**: training from scratch > finetuning > prompt engineering.
- **Inference is slow because generation is autoregressive**: at 10 ms per token, a 100-token answer takes 1 second, against the ~100 ms expected of typical internet apps.
- ML knowledge still helps: it gives you more tools and makes debugging easier.

### Application development: what changed

With foundation models, many teams use the **same model**, so differentiation has to come from the **application**.

| Responsibility | Traditional ML | Foundation models |
|---|---|---|
| **AI interface** | Less important | Important |
| **Prompt engineering** | Not applicable | Important |
| **Evaluation** | Important | **More important** |

- **Evaluation** is needed throughout: choosing models, tracking progress, deciding whether something is ready to deploy, and catching problems in production. It's harder because outputs are **open-ended** (there's no single ground truth for a chatbot reply) and because results depend on the adaptation technique.
- **The Gemini example**: Google reported Gemini Ultra beating GPT-4 on MMLU using **CoT@32** (32 examples) against GPT-4's 5-shot result. With both at **5-shot**, GPT-4 scored higher (86.4% vs 83.7%). Prompt technique alone moved Gemini from 83.7% to 90.04%.
- **Prompt engineering and context construction**: giving the model instructions, the necessary context and tools, plus **memory** for long tasks.
- **AI interface**: standalone apps (ChatGPT, Perplexity), plugins (Copilot in VS Code), browser extensions (Grammarly), chat-app bots (Midjourney on Discord). Interfaces can be chat, voice or embodied (AR/VR). Chat makes natural-language feedback easy to give but hard to extract.

## AI engineering vs ML engineering

Three major differences:
1. **You adapt a model someone else trained** instead of training your own, so less modeling and more **model adaptation**.
2. **Models are bigger**: more compute, higher latency, more pressure on efficient training and inference, and more need for GPU and cluster skills.
3. **Outputs are open-ended**: more flexible but much harder to **evaluate**.

**In short:** AI engineering is less about developing models and more about **adapting and evaluating** them.

What stays the same: mapping business metrics to ML metrics, systematic experimentation (now over models, prompts, retrieval and sampling settings instead of hyperparameters), making inference faster and cheaper, and feedback loops from production data.

### AI engineering vs full-stack engineering

Because interfaces matter more, AI engineering is moving closer to **full-stack** work. JavaScript tooling is growing (LangChain.js, Transformers.js, Vercel AI SDK), and many AI engineers now come from web and full-stack backgrounds.

```mermaid
flowchart TD
  subgraph Traditional ML
    A1[Data] --> A2[Model] --> A3[Product]
  end
  subgraph AI engineering
    B1[Product] --> B2[Data] --> B3[Model]
  end
```

You can **build the product first** and invest in data and models only once it shows promise. This rewards fast iteration. AI engineers are also much more involved in product decisions.

## Engineering insights

- **Start with prompting, then RAG, then finetuning.** Move to costlier techniques only when the cheaper ones fall short.
- **Evaluate before you plan.** Off-the-shelf model performance determines how much work you'll need, and whether the project is worth doing at all.
- **Plan for the last mile.** Demo progress says little about how long getting to production quality will take.
- **Avoid lock-in.** Prices, vendors and models change fast. Versioning plus evaluation infrastructure makes swaps manageable.
- **Pick lower-risk applications first.** Internal-facing, close-ended and human-in-the-loop applications are easier to evaluate and safer to ship.
- **The moat is data and product, not the model.** Everyone has access to the same models.

## Key takeaways

- Foundation models (LLMs + LMMs) became possible through **self-supervision at scale**. They're general-purpose and can be built upon.
- A language model is a **probabilistic completion machine**. Its outputs are predictions, not guaranteed facts.
- AI engineering = **building on existing models**. The core skills are **adaptation** (prompting, RAG, finetuning) and **evaluation**.
- The AI stack has three layers: **application development, model development and infrastructure**. Most of the activity is at the top.
- Before building, answer **why**, the **roles of AI and humans**, your **moat**, and the **usefulness threshold**.
- Getting from 0 to 60 is easy. Getting from 60 to 100 is where the real work and the time go.

## Revision questions

::: details A startup builds a tool that summarizes PDFs using a closed model API. What is its biggest defensibility risk, and what could protect it?
The underlying model could get better at the task, which would absorb the startup's layer. Protection comes from data (a usage-driven data flywheel), distribution, or a niche like self-hosting with open models for privacy-sensitive users.
:::

::: details Why can a single sentence produce several training samples for a language model, and why does that matter?
Every position in the sentence becomes a "predict the next token" example, with labels taken from the text itself. That makes all text free training data, which is what let language models scale into LLMs.
:::

::: details Is CLIP an LMM? Why or why not?
No. It's multimodal (text and images) but it's an embedding model, not a generative one. An LMM must generate output.
:::

::: details A user pastes their journal entries into ChatGPT and says they "trained" it. What did they actually do?
Prompt engineering. They changed the context, not the weights. Training, finetuning included, always updates model weights.
:::

::: details Your support-bot demo handled 80% of test cases after two weeks. Your manager wants launch in two more weeks. What do you say?
Warn about the last-mile problem: going from 80% to production quality can take far longer, as with LinkedIn's 1 month to 80% and 4 more months to pass 95%. Define a usefulness threshold and consider a human-in-the-loop launch (Crawl-Walk-Run).
:::

::: details Why should a proactive feature generally meet a higher quality bar than a reactive one?
Users didn't ask for it, so poor-quality proactive output feels intrusive and annoying. Latency matters less, because it can be precomputed.
:::

::: details Name the three main ways AI engineering differs from ML engineering, and the one-line summary.
You adapt existing models instead of training your own, the models are bigger with higher compute and latency, and outputs are open-ended and harder to evaluate. In short, it's less about model development and more about adapting and evaluating models.
:::

::: details Why did Google's claim that Gemini beat GPT-4 on MMLU mislead?
Gemini was tested with CoT@32 (32 examples) and GPT-4 with 5-shot prompting. With the same 5-shot prompting, GPT-4 scored higher. Evaluation results depend heavily on the prompting technique, so comparisons have to use the same setup.
:::

::: details Why is inference optimization more important with foundation models?
They're larger and autoregressive: tokens are generated one at a time, so latency grows with output length. At 10 ms per token, 100 tokens take 1 second, far above the ~100 ms users expect from internet apps.
:::

::: details When would you finetune instead of relying on prompt engineering?
When prompting can't meet quality, latency or cost requirements, or the model must learn a task or behavior it wasn't exposed to in training. Finetuning needs more data and effort, and it requires access to the weights or a provider's finetuning API.
:::
