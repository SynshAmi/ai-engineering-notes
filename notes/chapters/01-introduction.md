# Chapter 1. Introduction to Building AI Applications with Foundation Models

## Overview

After 2020, AI is defined by **scale**. Models got so big and capable that only a few companies can build them, and everyone else builds **on top of** them. That's **AI engineering**. This chapter covers how we got here (language models → LLMs → foundation models), what people build, how to plan an AI product, and how AI engineering differs from ML engineering.

```mermaid
flowchart TD
  A[Language model<br/>predicts tokens in text] -->|scaled up with self-supervision| B[LLM]
  B -->|more data modalities| C[Foundation model<br/>LLMs + LMMs, general-purpose]
  C -->|available as APIs| D[AI engineering<br/>building apps on top]
```

---

## From language models to foundation models

### Language models

A **language model** predicts how likely a token is in a given context. For "My favorite color is __" it should predict "blue" more often than "car".

- **Token**: the unit a model works with. Can be a character, a word or part of a word. GPT-4 splits "can't" into "can" + "'t". For GPT-4, 100 tokens ≈ 75 words.
- **Vocabulary**: all the tokens a model knows. Mixtral: 32,000. GPT-4: 100,256. It's small because tokens combine into any word, the way letters do.
- **Why tokens and not words or characters?**
  1. Tokens carry meaning ("cook" + "ing"); characters don't.
  2. There are fewer tokens than words, which is more efficient.
  3. They handle new words: "chatgpting" → "chatgpt" + "ing".

### Masked vs autoregressive

| | Masked (BERT) | Autoregressive (GPT) |
|---|---|---|
| Task | Fill the blank: "My favorite __ is blue" | Predict the next token: "My favorite color is __" |
| Sees | Tokens before **and** after | Only tokens **before** |
| Used for | Classification, sentiment, embeddings | **Text generation** (the default) |

::: info Added context
BERT is hard to use for generation. It was trained to fill gaps using context on both sides, but when generating there's nothing to the right yet, and it never learned when to stop.
:::

### Completion machines

- **Generative model**: produces open-ended outputs.
- A language model is a **completion machine**: give it a prompt and it continues it.
- Many tasks can be framed as completion: translation ("How are you in French is…"), classification ("Is this spam? Answer:").
- Completions are **probabilistic predictions, not facts**.
- **Completion ≠ conversation**: asked a question, a raw model may continue with another question. Post-training fixes this (Chapter 2).

### Self-supervision: why LLMs could scale

| | Supervision | Self-supervision |
|---|---|---|
| Labels | Written by humans | **Taken from the data itself** |
| Cost | Expensive (1M images × 5¢ = $50,000) | Essentially free: any text works |
| Example | Emails tagged "spam" by people | "I love pizza" → predict each next token |

One sentence gives several training examples:

| Input | Label |
|---|---|
| `<BOS>` | I |
| `<BOS>` I | love |
| `<BOS>` I love | pizza |
| `<BOS>` I love pizza | `<EOS>` |

`<EOS>` teaches the model **when to stop**.

::: warning
Self-supervised ≠ unsupervised. Unsupervised learning uses no labels at all. Self-supervised learning creates its labels from the input.
:::

### What "large" means

- Size = number of **parameters** (the values learned in training).
- "Large" keeps moving: GPT-1 (2018) had 117M, GPT-2 (2019) had 1.5B, and at the time of the book ~100B counts as large.
- **Bigger models need more data.** Training a big model on little data wastes compute.

### LLMs, LMMs and foundation models

- **Multimodal model**: works with more than one modality (text, image, audio…).
- **LMM (large multimodal model)**: a *generative* multimodal model. It predicts the next token using text **and** image tokens.
- **CLIP**: multimodal but **not** an LMM. It's an embedding model, not a generator.
- **Foundation model**: the umbrella term for LLMs and LMMs.
  - **"Foundation"** = important to AI applications **and** can be built on.
  - **General-purpose**: one model does sentiment analysis *and* translation.
  - Breaks the old split: NLP handled text only, computer vision images only.

| Term | Covers | Example |
|---|---|---|
| Language model | Any model that predicts tokens in text, any size | An old autocomplete model |
| LLM | Large, text-only language model | A text-only GPT model |
| LMM | Large, generative, multimodal | GPT-4V, Gemini |
| Foundation model | LLMs + LMMs, general-purpose | All of the above when large and general |

::: info Added context
**ChatGPT is a product, not a model.** The model inside only predicts tokens. The application around it adds tools, memory, retrieval, a system prompt and guardrails. When it "searches the web", the model writes a tool call as text, the app runs the search, and the results go back into the model's context.
:::

::: info Added context
**Diffusion models** (e.g. Stable Diffusion) are generative multimodal models (text in, image out) but **not** next-token predictors. They start from noise and refine the whole image over many steps. LLMs and LMMs generate one token at a time and can't revise earlier tokens.
:::

---

## Adapting foundation models

Adapting an existing model is far cheaper than building one: roughly **10 examples and a weekend** vs **1M examples and 6 months**. Task-specific models can still be smaller, faster and cheaper. It's a **buy-or-build** decision.

| Technique | Changes | Retailer example |
|---|---|---|
| **Prompt engineering** | Only the input | Detailed instructions + sample descriptions |
| **RAG** | Input + data retrieved from a database | Connect the model to customer reviews |
| **Finetuning** | **The model's weights** | Train further on great product descriptions |

- **Prompt-based** (no weight changes): easy to start, needs little data, easy to switch models. May not be enough for complex tasks.
- **Finetuning** (weight changes): more data and effort, but can improve quality, latency and cost. Needed for tasks the model never saw.

::: tip
To finetune you need the **weights**, not the code. Open-weight models (Llama, Mistral, Qwen) can be finetuned yourself. Closed models only if the provider offers a finetuning API.
:::

### Training terms

| Term | Meaning | Done by |
|---|---|---|
| **Pre-training** | Training from random weights. Most expensive (~98% of InstructGPT's compute). | Model developers |
| **Finetuning** | Continuing to train a trained model | **Application developers** |
| **Post-training** | Same idea as finetuning, before release (e.g. teaching it to follow instructions) | **Model developers** |

::: warning
Putting examples or documents in a prompt is **prompt engineering, not training**. Training always changes weights. But not every weight change is training: **quantization** lowers weight precision and isn't training.
:::

---

## Why AI engineering, and why now

**AI engineering** = building applications on top of foundation models. ML engineering *develops* models. AI engineering *uses existing* ones.

**Three reasons it grew:**
1. **General-purpose capabilities**: models can do more tasks, including ones that used to be impossible.
2. **More investment**: faster, cheaper development makes the returns attractive.
3. **Low barrier to entry**: **model as a service** (call a model through an API), AI helps write code, and you can work in plain English.

**Why not call it MLOps or LLMOps?** There are operational parts, but the focus is on **engineering the model's behavior**.

::: info Added context
**Operational components** = running the system in production: deployment, serving, monitoring, logging, versioning, CI/CD and cost control. The same as the ops side of running a backend service.
:::

::: info Added context
**Inference** = using a trained model to produce output, with weights frozen. It happens on every request, so its cost and latency add up fast. Most AI engineers only ever run inference.
:::

---

## Use cases

| Category | Consumer | Enterprise |
|---|---|---|
| Coding | Coding | Coding |
| Image & video | Photo editing, design | Presentations, ad generation |
| Writing | Email, social posts | Copywriting, SEO, reports |
| Education | Tutoring, essay grading | Onboarding, upskilling |
| Conversational bots | General chatbot, AI companion | Customer support, product copilots |
| Information aggregation | Summarization, talk-to-your-docs | Market research, summarization |
| Data organization | Image search, Memex | Knowledge management, document processing |
| Workflow automation | Travel and event planning | Data extraction and entry, lead generation |

- **Coding** is the most popular use case. AI helps most on simple tasks (about 2× faster on documentation, 25–50% faster on code generation and refactoring) and least on complex ones.
- **Enterprises start with lower-risk apps**: internal tools before customer-facing ones, and **close-ended** tasks (classification) because they're easier to evaluate.
- **Information aggregation and distillation**: AI condenses information and routes it to the right people. Example: Instacart's "Fast Breakdown" prompt turns meetings, emails and Slack threads into facts, open questions and action items.
- **Content farms**: junk sites full of AI-written, SEO-optimized text to earn ad money. One produced 1,200 articles a day.
- **AI exposure**: a task is exposed if AI can cut its time by at least 50%. High: translators, writers, tax preparers. None: cooks, stonemasons, athletes.

---

## Planning AI applications

**A cool demo is easy. A profitable product is hard.**

### 1. Why build it?

| Reason | Risk | Approach |
|---|---|---|
| **Existential threat**: competitors using AI could make you obsolete | Highest | Build **in-house** |
| **Missed opportunity**: AI could boost profit or productivity | Medium | **Buying** may be enough |
| **Exploration**: unsure where AI fits, but don't want to fall behind | Lowest | Experiment |

### 2. Role of AI in the product

| Dimension | Example | What it means |
|---|---|---|
| **Critical vs complementary** | Face ID (fails without AI) vs Smart Compose (optional) | More critical = must be more accurate and reliable |
| **Reactive vs proactive** | Chatbot vs traffic alerts | Reactive needs **low latency**. Proactive can be precomputed but needs **higher quality**, because unrequested suggestions feel intrusive. |
| **Dynamic vs static** | Face ID (updates per user) vs photo object detection (updates with app releases) | Dynamic means per-user models or personalization |

### 3. Role of humans

- **Human-in-the-loop**: humans take part in the AI's decisions.
- Support bot options: AI suggests replies to agents → AI handles simple requests and escalates the rest → AI handles everything.
- **Crawl-Walk-Run** (Microsoft):
  1. **Crawl**: human involvement required.
  2. **Walk**: AI works directly with internal employees.
  3. **Run**: more automation, including external users.
- Raise automation as quality is proven. Example: if 95% of AI-suggested replies are used unedited, let AI send them directly.

### 4. Defensibility

- A low barrier to entry helps your competitors too.
- **Risk**: the underlying model gets better and absorbs your feature (e.g. a PDF parser built on a model that later parses PDFs itself).
- **Three moats**:
  - **Technology**: mostly the same for everyone, since everyone uses foundation models.
  - **Distribution**: usually belongs to big companies.
  - **Data**: being first lets you build a **data flywheel**, where usage data improves the product.

### 5. Setting expectations

- **Business metrics first**: % of requests automated, response time, labor saved, customer satisfaction.
- **Usefulness threshold** (how good it must be to ship):
  - **Quality**
  - **Latency**: **TTFT** (time to first token), **TPOT** (time per output token), total latency
  - **Cost** per request
  - Others: interpretability, fairness

::: info Added context
TTFT = the wait before output starts (prompt processing). TPOT = how fast tokens stream after that. Total latency ≈ TTFT + TPOT × output tokens. Chatbots care most about TTFT. Long outputs are dominated by TPOT.
:::

### 6. Milestone planning

- **Evaluate off-the-shelf models first.** The stronger they are, the less work you need, and the project might not be worth it at all.
- **Last-mile challenge**: 0 → 60 is easy, 60 → 100 is very hard.
  - **LinkedIn**: 80% of the target experience in **1 month**, then **4 more months** to pass 95% (product kinks and hallucinations).

::: warning
A weekend demo can still take months to become a product. Don't plan timelines from the demo.
:::

### 7. Maintenance

- **Prices fall**: an in-house model chosen for cost can become the expensive option.
- **Vendors can disappear.**
- **Switching models** is easier as APIs converge, but every model has quirks, so prompts and workflows need adjusting. That's why you need **versioning and evaluation infrastructure**.
- **Regulation** (GDPR, compute export rules, unresolved IP questions) can be costly or even fatal.

---

## The AI engineering stack

```mermaid
flowchart TD
  A[Application development<br/>evaluation · prompt engineering & context · AI interface]
  B[Model development<br/>modeling & training · dataset engineering · inference optimization]
  C[Infrastructure<br/>serving · compute & data management · monitoring]
  A --> B --> C
```

- **Start at the top** and go deeper only when needed.
- Most of the growth is in **applications**. Infrastructure has changed least.

### Model development: what changed

| Responsibility | Traditional ML | Foundation models |
|---|---|---|
| **Modeling & training** | ML knowledge needed to train from scratch | Nice to have, not required |
| **Dataset engineering** | Feature engineering on tabular data | Deduplication, tokenization, context retrieval, filtering toxic and sensitive data |
| **Inference optimization** | Important | **Even more important** |

- **Labeling is harder**: open-ended outputs (an essay) are harder to label than close-ended ones (spam or not).
- **Data needed**: training from scratch > finetuning > prompting.
- **Inference is slow** because generation is autoregressive: at 10 ms per token, 100 tokens = 1 second, vs the ~100 ms users expect from internet apps.

### Application development: what changed

Many teams use the **same models**, so the difference comes from the **application**.

| Responsibility | Traditional ML | Foundation models |
|---|---|---|
| **AI interface** | Less important | Important |
| **Prompt engineering** | N/A | Important |
| **Evaluation** | Important | **More important** |

- **Evaluation is harder** because outputs are open-ended (no single correct chatbot reply) and results depend on the prompting technique.
- **Gemini example**: Google reported Gemini Ultra beating GPT-4 on MMLU, but compared Gemini's **CoT@32** result with GPT-4's **5-shot** result. With both at 5-shot, GPT-4 won (86.4% vs 83.7%). Compare models only under the same setup.
- **Prompt engineering and context construction**: instructions, the right context, tools and **memory**.
- **AI interfaces**: standalone apps (ChatGPT), plugins (Copilot in VS Code), browser extensions (Grammarly), chat bots (Midjourney on Discord), and voice or AR/VR.

---

## AI engineering vs ML engineering

| | ML engineering | AI engineering |
|---|---|---|
| Model | Train your own | **Adapt** someone else's |
| Scale | Smaller models | Bigger models: more compute, higher latency, GPU skills |
| Outputs | Often close-ended | **Open-ended**, so harder to evaluate |
| Core skills | Modeling and training | **Adaptation and evaluation** |

**What stays the same:** linking business metrics to model metrics, systematic experimentation (now over models, prompts, retrieval and sampling settings), making inference faster and cheaper, and learning from production feedback.

### Closer to full-stack

- Interfaces matter more, so AI engineering is moving closer to **full-stack** work. JS tools are growing (LangChain.js, Transformers.js, Vercel AI SDK).
- **Workflow flips**:

| Traditional ML | AI engineering |
|---|---|
| Data → Model → Product | **Product → Data → Model** |

Build the product first, and invest in data and models only once it shows promise. This rewards fast iteration.

---

## Engineering insights

- **Prompting → RAG → finetuning.** Use the cheaper technique until it isn't enough.
- **Evaluate models before you plan.** It tells you how much work you'll need.
- **Plan for the last mile.** Demo speed says little about production timelines.
- **Avoid lock-in.** Prices, vendors and models change fast; versioning and evaluation make switching manageable.
- **Ship low-risk first.** Internal, close-ended and human-in-the-loop use cases are easier to evaluate and safer.
- **Your moat is data and product, not the model.**

## Key takeaways

- Foundation models (LLMs + LMMs) came from **self-supervision at scale**. They're **general-purpose** and **built upon**.
- A language model is a **probabilistic completion machine**, not a source of facts.
- AI engineering = **building on existing models**. The core skills are **adaptation** (prompting, RAG, finetuning) and **evaluation**.
- The stack has three layers: **application → model → infrastructure**. Most of the action is at the top.
- Before building, answer: **why**, the **roles of AI and humans**, the **moat**, and the **usefulness threshold**.
- **0 → 60 is easy. 60 → 100 is where the time goes.**

## Interview questions

::: details What's the difference between a language model, an LLM and a foundation model?
A language model predicts tokens in text and can be any size. An LLM is a large language model trained with self-supervision. A foundation model is the broader term covering LLMs and multimodal models (LMMs): large, general-purpose models that applications are built on.
:::

::: details Why could language models scale when other models couldn't?
Self-supervision. The labels come from the text itself (each next token), so any text is training data with no manual labeling. One sentence gives several training examples.
:::

::: details Is CLIP an LMM?
No. It's multimodal (text and images) but it's an embedding model, not generative. An LMM must generate output.
:::

::: details Is ChatGPT an LLM?
ChatGPT is a product. Inside it is a multimodal model that only predicts tokens. The application adds tools, memory, retrieval and guardrails. For web search, the model writes a tool call and the app executes it.
:::

::: details A user pastes their notes into ChatGPT and says they "trained" it. Did they?
No, that's prompt engineering. They changed the context, not the weights. Training, including finetuning, always updates weights.
:::

::: details Prompting, RAG or finetuning: how do you choose?
Start with prompting, since it's cheapest and fastest. Add RAG when the model needs external or up-to-date data. Finetune when you need consistent style or behavior, better latency or cost, or a task the model can't learn from prompts. Finetuning needs data, effort and access to the weights.
:::

::: details How does AI engineering differ from ML engineering?
You adapt existing models instead of training your own. Models are bigger, so compute and latency matter more. And outputs are open-ended, so evaluation is much harder. In short: less model development, more adaptation and evaluation.
:::

::: details Your demo hit 80% quality in two weeks. Your manager wants to launch in two more. What do you say?
Warn about the last mile: LinkedIn took 1 month to reach 80% and 4 more months to pass 95%. Define a usefulness threshold first, and consider a human-in-the-loop launch (Crawl-Walk-Run).
:::

::: details A startup builds a PDF summarizer on a closed model API. What's the risk, and what could protect it?
The underlying model may get good at the task itself and absorb the product. Protection comes from data (a usage-driven data flywheel), distribution, or a niche such as private, self-hosted deployment.
:::

::: details Why should proactive features meet a higher quality bar than reactive ones?
Users didn't ask for them, so bad suggestions feel intrusive. Latency matters less because they can be precomputed.
:::

::: details Why is inference optimization more important for foundation models?
They're large and generate one token at a time, so latency grows with output length. At 10 ms per token, 100 tokens take 1 second, well above the ~100 ms users expect.
:::

::: details Google claimed Gemini beat GPT-4 on MMLU. What was wrong with the comparison?
Gemini was tested with CoT@32 and GPT-4 with 5-shot prompting. Under the same 5-shot setup, GPT-4 scored higher. Results depend heavily on the prompting method, so compare under identical setups.
:::

::: details What are TTFT and TPOT, and which matters more for a chatbot?
TTFT is the time until the first token appears. TPOT is the time per token after that. Chatbots care most about TTFT, because users accept streaming once it starts quickly.
:::
