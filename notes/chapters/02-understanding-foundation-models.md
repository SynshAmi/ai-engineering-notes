# Chapter 2. Understanding Foundation Models

## Overview

You don't need to train a foundation model to use one well, but you need to know the design decisions behind it. Those decisions explain what a model is good and bad at. This chapter covers five of them: **training data** (what it learned from), **architecture** (how it's built), **size** (how big it is), **post-training** (how it's made useful and safe), and **sampling** (how it picks each output token). Sampling also explains the two biggest production headaches: **inconsistency** and **hallucination**.

```mermaid
flowchart TD
  A[Training data<br/>what it learned] --> B[Architecture<br/>transformer]
  B --> C[Scale<br/>params · tokens · FLOPs]
  C --> D[Pre-training<br/>knowledge + text completion]
  D --> E[Post-training<br/>SFT + preference finetuning]
  E --> F[Sampling<br/>how each output token is picked]
```

---

## Training data

**Core idea:** a model is only as good as its data. Most providers use **what's available, not what's ideal**, so models do well on tasks that are common online and worse on everything else.

### Where the data comes from

- **Common Crawl**: a nonprofit that crawls about 2–3 billion web pages a month. Variations of it train most foundation models, including GPT-3 and Gemini.
- **C4 (Colossal Clean Crawled Corpus)**: Google's cleaned subset of Common Crawl.
- Both still contain clickbait, misinformation and toxic content.
- **Heuristics** (simple rules of thumb) filter out junk cheaply. Example: GPT-2 used only Reddit links with **at least 3 upvotes**.
- **Quality beats quantity**: a **1.3B** model trained on **7B tokens of high-quality code** beat much larger models on coding benchmarks.

### Multilingual models

- English is **45.88%** of Common Crawl, 8× the next language (Russian, 5.97%). Languages with little training data are **low-resource**.
- **Quality gap**: GPT-4 scores far better on MMLU in English than in Telugu, Marathi or Punjabi. It failed all six Project Euler math problems tested in Burmese and Amharic.
- **Cost gap**: some languages need many more tokens for the same meaning. Median tokens for the same text: English **7**, Hindi **32**, Burmese **72**. That makes Burmese about **10× slower and 10× more expensive**.
- **Why not translate to English and back?** You need a model that understands the language well enough to translate it, and translation loses information. Vietnamese pronouns that encode the relationship between speakers all become "I" and "you".
- **Safety can differ by language**: ChatGPT-3.5 refused misinformation in English 6 out of 7 times but produced it in Chinese 7 out of 7 times.

### Domain-specific models

- General models struggle on data they never saw. **Drug discovery** uses protein, DNA and RNA data, which is expensive and rarely public. **Cancer screening** uses X-rays and fMRI scans, which are private.
- **Fix: curated domain data.** Examples: **AlphaFold** (about 100,000 known proteins), **NVIDIA BioNeMo** (biomolecular data), **Med-PaLM 2** (an LLM combined with medical data).

::: tip
**Generalization has limits.** A model handles a new *combination* of skills it already has (a pirate-style product description) but fails on *new kinds of data* (reading protein structures). For the second case, prompting won't help. You need training on domain data.
:::

---

## Model architecture

The dominant architecture is the **transformer** (Vaswani et al., 2017). To see why it won, start with what came before it.

### Before transformers: RNNs and seq2seq

::: info Added context
An **RNN (recurrent neural network)** reads a sequence **one token at a time** and carries a **hidden state** (its memory) forward. It reuses the same weights at every step.
- **Slow**: step N waits for step N−1, so nothing runs in parallel.
- **Forgets long context**: training signals shrink as they pass back through many steps (**vanishing gradients**) or blow up (**exploding gradients**).
- **LSTM / GRU** are RNNs with **gates** that decide what to keep and forget. They remember longer but are still sequential.
:::

**Seq2seq (2014)** turns one sequence into another, e.g. translation. Google added it to Google Translate in 2016.
- **Encoder (an RNN)** reads the input and compresses it into **one final hidden state**.
- **Decoder (an RNN)** generates the output one token at a time, using that state and the token it just produced.

**Two problems** the transformer fixed:
1. **Information bottleneck**: the decoder only sees one summary vector. The book compares it to answering questions about a book using only its summary.
2. **Sequential processing**: slow for long inputs.

### Attention

**Attention** lets each token look directly at every relevant previous token and decide how much each one matters. In the book's terms: you can **reference any page of the book**, not just the summary.

Attention existed before transformers (Bahdanau et al., 2014). The transformer paper showed it works **without RNNs**, which is when it took off.

**Every token gets three vectors**, made by multiplying its embedding by three **learned** weight matrices:

| Vector | Book analogy | Role |
|---|---|---|
| **Query (Q)** | You, looking for information | What this token is looking for |
| **Key (K)** | A page number | What a token offers, used for **matching** |
| **Value (V)** | The page's content | What a token passes on if chosen |

K and V are separate because **what makes a token relevant is different from what information it should pass on**. In a library, you search by title (key) but read the contents (value).

**The formula, step by step:**

```
Attention(Q, K, V) = softmax(Q · Kᵀ / √d) · V
```

| Step | What it does |
|---|---|
| 1. **Q · Kᵀ** | Dot the query with every key to get a relevance score per token |
| 2. **÷ √d** | Shrink the scores. Large dot products make softmax too extreme. |
| 3. **Mask** | Hide future tokens: set their scores to −∞ |
| 4. **Softmax** | Turn scores into weights that add up to 100% |
| 5. **× V** | **Weighted sum of value vectors. This is the output.** |

**Worked example** (3 tokens, 2-dimensional vectors, Q = [1, 0]):

| Token | Key | Value | Q·K | ÷√2 | Softmax |
|---|---|---|---|---|---|
| How | [1, 0] | [1, 0] | 1 | 0.71 | 28% |
| are | [0, 1] | [0, 1] | 0 | 0 | 14% |
| you | [2, 0] | [0, 2] | 2 | 1.41 | 58% |

Output = 0.28×[1,0] + 0.14×[0,1] + 0.58×[0,2] = **[0.28, 1.30]**, mostly built from "you".

::: info Added context
**Softmax by hand**: (1) compute eˣ for each score, (2) add them up, (3) divide each by the total. With 0.71, 0 and 1.41: 2.03 + 1 + 4.10 = 7.13, giving 28%, 14% and 58%. Softmax always gives positive values and exaggerates differences, which helps the model focus.
:::

**How "it" learns about "cat"** in *"The cat sat because it was tired"*:
1. "it" makes a query, roughly *"I'm a pronoun, looking for my noun"*.
2. Its query is dotted with the keys of all previous tokens. K_cat matches best.
3. Scale, then softmax: "cat" gets the highest weight.
4. The new vector for "it" = the weighted sum of values, **mostly V_cat**. Now "it" carries the meaning of "cat".

Nobody hand-codes "pronouns look at nouns". Training adjusts W_Q and W_K because useful matches lower the loss.

**Causal mask**: stops tokens from attending to **later** tokens. Training runs on whole sentences in parallel, and without the mask the model could see the answer it's supposed to predict. The mask also matches real generation, where future tokens don't exist yet.

**Multi-head attention**: Q, K and V are split into smaller pieces that run in parallel. Llama 2-7B has **32 heads × 128 dimensions = 4096**. Each head can learn a different relationship (subject–verb, pronoun–noun, nearby words). The head outputs are concatenated and passed through an **output projection** matrix.

::: warning
**Contextual embeddings are the *output* of attention, not its input.** The order is: static token embedding + positional embedding → attention blocks → contextual embedding. "Bank" starts with the same vector in "river bank" and "bank loan". It only becomes different after attention.
:::

### The transformer model

```mermaid
flowchart TD
  A[Text] --> B[Tokenizer → token IDs]
  B --> C[Embedding module<br/>token embedding + positional embedding]
  C --> D[Transformer block × N<br/>attention + MLP]
  D --> E[Output layer / unembedding<br/>vector → score per vocab token]
  E --> F[Softmax → probabilities → sample next token]
```

- **Embedding module (before the blocks)**
  - **Token embedding**: token ID → vector (4096 numbers in Llama 2-7B).
  - **Positional embedding**: adds *where* each token is. **Attention ignores order by itself**, so without this "dog bites man" and "man bites dog" look identical.
  - The number of positions tracked naively limits the **context length**.
- **Transformer block** (repeated; the count is the model's **number of layers**)
  - **Attention module**: tokens **share** information. It has four matrices: Q, K, V and output projection.
  - **MLP module (feedforward)**: each token is **processed on its own**: linear layer → nonlinear activation → linear layer. Llama 2-7B goes 4096 → 11,008 → 4096.
- **Output layer** (also called **unembedding** or **model head**): final vector → one score per vocabulary token.

**Why the nonlinear activation matters:** stacked linear layers collapse into a single linear layer, so depth alone adds nothing. A nonlinear function between them (e.g. **ReLU**, which sets negatives to 0, or **GELU**) lets the network learn complex patterns. Simple activations won out because fancier ones didn't work better and cost more compute.

::: info Added context
Real transformer blocks also have **residual connections** (the input is added back to the output) and **layer normalization**. Both keep training stable and help gradients flow.
:::

**What determines model size**: model dimension, number of blocks, feedforward dimension and vocabulary size.

| Model | Blocks | Model dim | Feedforward dim | Vocab | Context |
|---|---|---|---|---|---|
| Llama 2-7B | 32 | 4,096 | 11,008 | 32K | 4K |
| Llama 2-70B | 80 | 8,192 | 22,016 | 32K | 4K |
| Llama 3-405B | 126 | 16,384 | 53,248 | 128K | 128K |

Context length affects memory use but **not** the parameter count.

### Full trace: "I love" → next token (Llama 2-7B shapes)

| Step | What happens | Shape |
|---|---|---|
| Tokenize | `<BOS> I love` → 3 token IDs | 3 |
| Embed | Each ID → vector + position | 3 × 4096 |
| Blocks 1–32 | Attention (each token looks back) + MLP (each token processed) | 3 × 4096 |
| Take last position | Only the last token has seen everything | 4096 |
| Output layer | Score for each of 32,000 tokens | 32,000 |
| Softmax + sample | e.g. "cats" | 1 token |
| Repeat | Append "cats", run again | — |

### Prefill and decode

The transformer removed the sequential **input** bottleneck but not the sequential **output** one. Inference has two phases:

| Phase | What happens | Parallel? | Latency metric |
|---|---|---|---|
| **Prefill** | Process all prompt tokens, compute and store their K and V | ✅ Yes | **TTFT** (time to first token) |
| **Decode** | Generate one token at a time | ❌ No | **TPOT** (time per output token) |

Output tokens can't be part of prefill because **they don't exist yet**, and each one depends on the one before.

**Why long context is expensive:** every previous token's K and V must be **stored** (memory grows with length) and **compared against** (attention compute grows roughly with length²). This is one reason context length is hard to extend.

::: info Added context
The stored K and V are called the **KV cache** (covered in Chapters 7 and 9). Because of the causal mask, a token's K and V never change once computed, so they can be cached instead of recomputed.
:::

### Encoder vs decoder architectures

::: info Added context
| Type | Attention | Best at | Examples |
|---|---|---|---|
| **Encoder-only** | Bidirectional (sees both sides) | Understanding fixed input: classification, **embeddings, retrieval, reranking** | BERT |
| **Encoder-decoder** | Bidirectional encoder + causal decoder with cross-attention | Clear input → output: translation, summarization, speech-to-text | Original Transformer, T5, Whisper |
| **Decoder-only** | Causal | **General generation**: chat, code, agents | GPT, Llama, Claude |

**Why decoder-only won even though encoders "understand" better:**
- The **last position sees the whole prompt**, so prediction still uses full context.
- Generation must be causal anyway.
- **Every position is a training example**, while BERT only learns from the ~15% of tokens it masks.
- Causal attention makes the **KV cache** possible. With bidirectional attention, adding a token would change every earlier token.
- One format ("continue this text") covers every task.
:::

### Other architectures

- **RWKV**: an RNN-based model that can be trained in parallel.
- **SSMs (state space models)**: promising for long sequences.
  - **Mamba**: Mamba-3B beats transformers of the same size and matches transformers twice its size.
  - **Jamba**: a hybrid of transformer and Mamba layers.
- **Why it's hard to beat the transformer** (Sutskever): a network is a space of possible programs, and gradient descent searches that space. If existing architectures can already simulate what a new one does, the new one gains nothing. It has to make *new* programs possible.

::: info Added context
Transformers didn't beat LSTMs only on expressiveness. They also **trained faster and more stably**. Making the search cheaper is another way to win.
:::

---

## Model size

Three numbers describe a model's scale:

| Number | Measures | Example |
|---|---|---|
| **Parameters** | Learning capacity | Llama 2-7B: 7 billion |
| **Training tokens** | How much it learned from | Llama 3: 15 trillion |
| **FLOPs** | Total training compute | GPT-3-175B: 3.14 × 10²³ |

### Parameters

- More parameters usually means a better model, **if there's enough data**. A 13B model trained on one sentence ("I like pineapples") would be terrible.
- **Memory estimate**: parameters × bytes per parameter. 7B × 2 bytes (16-bit) = **at least 14 GB** of GPU memory for inference.
- **Sparse model**: a large share of its parameters are zero. A 7B model that's 90% sparse has 700M non-zero parameters, so it needs less compute.

**Mixture of experts (MoE)**, a popular type of sparse model:
- Each block's MLP is replaced by several **experts** (MLPs) plus a learned **router** that picks a few experts **per token, per layer**.
- **Mixtral 8x7B**: 8 experts, 2 active per token.
  - **46.7B** total parameters (not 56B, because some parameters are shared).
  - Only **12.9B active per token**, so it costs and runs like a ~13B model.

::: info Added context
You can work out the split from those two numbers: total = shared + 8×expert and active = shared + 2×expert, so each expert ≈ 5.6B and shared ≈ 1.6B. One expert plus the shared parts ≈ 7B, hence "8x7B". Experts specialize on their own, usually by token patterns rather than clean topics. **MoE saves compute, not memory**: all 46.7B parameters still have to be loaded.
:::

### Training tokens

- Dataset size is measured in **tokens**, not samples (a book is worth far more than a sentence).
- **Dataset tokens ≠ training tokens.** Training on 1T tokens for 2 **epochs** (passes) = 2T training tokens. Large models usually train for one epoch.
- Llama 1 used 1.4T tokens, Llama 2 used 2T, Llama 3 used 15T.
- **The three goals for training data: quantity, quality, diversity.**

### Compute

| Term | Meaning | Analogy |
|---|---|---|
| **FLOPs** | Count of floating-point operations (amount of work) | Distance |
| **FLOP/s** | Operations per second (hardware speed) | Speed |
| **FLOP/s-day** | Work done at 1 FLOP/s for a day (86,400 FLOPs). OpenAI's unit, which avoids the FLOPs/FLOPS confusion. | "60 km/h for 2 hours" |

**Utilization** = the share of peak hardware performance you actually use. **50% is okay, 70%+ is great.**

::: info Added context
Utilization drops because GPUs **wait**: on memory bandwidth, on syncing with other GPUs, on data loading, on small workloads, on failures and restarts, or because of inefficient code.
:::

**Worked example: training GPT-3-175B**

```
Time = total FLOPs / (FLOPs per GPU per day × number of GPUs)
     = 3.14 × 10²³ / (5.2 × 10¹⁸ × 256 H100s)
     ≈ 236 days at 100% utilization

Cost = $2/hour × 256 GPUs × 24 hours × 236 days ÷ 0.7 utilization
     ≈ $4.1 million
```

::: warning
The book's cost formula prints "256 days". The correct value is **236 days**, which is the number that produces the book's own $4,142,811 result.
:::

::: info Added context
Rule of thumb: **training FLOPs ≈ 6 × parameters × training tokens**. For GPT-3: 6 × 175B × 300B ≈ 3.15 × 10²³.
:::

### Scaling law

- **Compute-optimal** = the best model you can get for a fixed compute budget.
- **Chinchilla scaling law** (DeepMind, 2022): **training tokens ≈ 20 × parameters**. A 3B model needs about 60B tokens. Double the model, double the data.
- It assumes data is cheap compared to compute, and it was built for **dense** models trained on **human-generated** data. Adapting it to sparse models and synthetic data is open research.
- **Production isn't only about quality**: Llama deliberately chose **smaller-than-optimal** models because they're cheaper to **run inference on**, which drove adoption.
- **Diminishing returns** (the last-mile problem again):
  - A 2% error rate can need about **10× more** data, compute or energy than a 3% error rate.
  - Dropping cross-entropy loss from 3.4 to 2.8 needs **10× more data**.
  - Small metric gains can still be very noticeable in real applications.
- The cost of reaching a *given* level of performance keeps falling. The cost of *improving* on the best keeps rising.

### Scaling extrapolation

- **Parameter**: learned during training (the weights).
- **Hyperparameter**: set by you before training.
  - Model shape: number of layers, model dimension, vocabulary size.
  - How it learns: learning rate, batch size, number of epochs, initial variance.
- Big models are trained once, so you get **one shot** at the hyperparameters.
- **Scaling extrapolation** (also called **hyperparameter transfer**): study hyperparameters on small models and predict what works for the big one. Example: transferred from a **40M** model to a **6.7B** model.
- It's hard because hyperparameters interact (10 of them give 1,024 combinations) and because of **emergent abilities**, which only appear at scale.

### Scaling bottlenecks

1. **Data**
   - We're running out of public human-generated text.
   - The web is filling with **AI-generated content**. Grok once cited OpenAI's policy, because "the web is full of ChatGPT outputs".
   - **Model collapse** risk: training recursively on AI output can make models forget the original data patterns. The book says the real effect is more nuanced (Chapter 8).
   - Sites are blocking scrapers: over **28%** of C4's most critical sources became fully restricted between 2023 and 2024 (**45%** of C4 overall).
   - Result: **proprietary data** (books, contracts, medical records) becomes the competitive edge, which is why OpenAI signed deals with publishers.
2. **Electricity**: data centers use 1–2% of global electricity today, estimated to reach 4–20% by 2030. At current energy production, data centers can grow at most about 50×.

---

## Post-training

### Why it's needed

A pre-trained model has two problems:
1. It's trained for **text completion, not conversation**. Given "How to make pizza", it might continue with "for a family of six?" or more questions instead of answering.
2. It learned from the raw internet, so it can be **toxic or wrong**.

**Pre-training = reading to gain knowledge. Post-training = learning how to use it.**
- Pre-training optimizes **token-level** quality. Users care about **whole-response** quality.
- Post-training is cheap in comparison: InstructGPT spent 98% of compute on pre-training and 2% on post-training.
- It **unlocks** abilities the model already has but that are hard to reach with prompting alone.

```mermaid
flowchart TD
  A[Internet data] --> B[Pre-training<br/>completion machine]
  B --> C[SFT on demonstration data<br/>learns to respond]
  C --> D[Reward model trained on<br/>human comparison data]
  D --> E[RL: optimize for high reward<br/>learns what humans prefer]
  E --> F[Final model]
```

**Shoggoth meme**: pre-training creates an untamed monster, SFT makes it socially acceptable, and preference finetuning gives it a smiley face.

### 1. Supervised finetuning (SFT)

- Train on **demonstration data**: (prompt, ideal response) pairs. Also called **behavior cloning**: you show the behavior and the model copies it.
- The data should cover all the task types you want (Q&A, summarization, translation…).
- **Expensive**: labelers are usually educated (about 90% of InstructGPT's labelers had a college degree). One pair can take **up to 30 minutes**. At $10 a pair, 13,000 pairs ≈ **$130,000**, before design and quality-control costs.
- **Cheaper alternatives**: heuristics that pull dialogue-shaped text from the web (DeepMind's Gopher), volunteer data (which can be biased: 90% of one volunteer group were male), and **synthetic data** (Chapter 8).

### 2. Preference finetuning

**Goal:** make the model behave according to human preference. This is hard because people disagree, especially on controversial topics. A model that's too censored is boring. One that's too open gets misused.

**RLHF (reinforcement learning from human feedback)** has two steps:
1. Train a **reward model** that scores (prompt, response) → a number.
2. Use **RL** to make the model produce responses the reward model scores highly.

::: info Added context
**Reinforcement learning** = learning by trial and error with rewards. The model takes an action (writes a response), gets a score, and adjusts to score higher next time. It's useful when there's no single correct answer to copy, but people can say which of two answers is better.
:::

**Training the reward model:**
- **Pointwise** evaluation (score each response from 1 to 10) is inconsistent: different labelers give different scores, and even the same labeler varies.
- **Comparison data** (pairwise) is more reliable: (prompt, winning response, losing response).
  - About $3.50 per comparison vs **$25** to write a response.
  - Each comparison takes 3–5 minutes because answers need fact-checking.
  - Labelers agree only about **73%** of the time.
  - Ranking A > B > C gives 3 pairs: A>B, A>C, B>C.
- Training objective: **make the score gap between winner and loser as large as possible**.
- The reward model is usually **finetuned on top of a strong foundation model**. Judging requires understanding language, and a model trained from scratch on a small comparison set would learn shallow shortcuts.

::: info Added context
In practice you keep the transformer body and replace the token-prediction head with a small head that outputs **one number**. Same understanding, different job (transfer learning).
:::

- **Can a weaker model judge a stronger one?** Often yes, because **judging is easier than generating** (more in Chapter 3).

**Alternatives to RLHF:**
- **DPO (Direct Preference Optimization)**: simpler. Meta switched from RLHF (Llama 2) to DPO (Llama 3).
- **RLAIF**: AI feedback instead of human feedback (possibly used by Claude).

### Best of N (skipping RL)

Generate several outputs and keep the one the reward model scores highest. **Stitch Fix** and **Grab** do this.

| | RLHF | Best of N |
|---|---|---|
| Cost | Once, at training time (complex) | Every request (N× generation) |
| Changes weights? | Yes | No |
| Fits | Huge volume | Lower volume, high value, no RL expertise |

---

## Sampling

**Sampling** is how a model picks each output token. It's what makes AI outputs **probabilistic**.

### Fundamentals

```mermaid
flowchart TD
  A[Model output: logits<br/>one raw score per vocab token] --> B[Softmax]
  B --> C[Probabilities<br/>sum to 1]
  C --> D[Pick a token<br/>greedy or sampled]
```

- **Logits**: raw scores, one per vocabulary token. They can be negative and don't sum to 1.
- **Softmax** turns logits into probabilities.
- **Greedy sampling**: always pick the most likely token. Fine for classification, but produces **boring** text.
- **Sampling from the distribution**: if "red" has 30% and "green" 50%, "red" is picked 30% of the time.

### Sampling strategies (generation settings)

**Temperature**: divide the logits by T before softmax.

```
adjusted logit = logit / T
```

| Logits [A=1, B=2] | P(A) | P(B) |
|---|---|---|
| T = 1 (default) | 27% | 73% |
| T = 0.5 | 12% | 88% |
| T → 0 | ~0% | ~100% (just picks the top token) |

- **Higher T** → rarer tokens get more chance → more creative, less coherent.
- **Lower T** → more consistent, more boring.
- **T = 0** in practice just picks the token with the highest logit, because you can't divide by 0.
- Providers usually allow 0–2. About **0.7** is common for creative tasks, but experiment.

**Logprobs**: probabilities on a log scale. They avoid **underflow** (tiny probabilities rounding to 0 with 100k-token vocabularies).
- Useful for classification, evaluation and debugging. If the probabilities look random, the model hasn't learned much.
- Providers limit access, partly because logprobs make models easier to copy. At the time of writing, OpenAI showed only the top 20 tokens and Anthropic exposed none.

**Top-k**: keep only the k highest logits (k = 50–500), then softmax and sample from those.
- Saves compute. A smaller k gives more predictable text.

**Top-p (nucleus sampling)**: keep the smallest set of tokens whose probabilities add up to p (usually 0.9–0.95).
- **Adapts to context**: "Answer yes or no" → about 2 candidates. "Meaning of life?" → many.
- Doesn't save compute, but works well in practice.
- **Min-p**: a related option that sets a minimum probability a token needs to be considered.

**Stopping condition**: stop after a maximum number of tokens, or at **stop tokens** (like `<EOS>`).
- Keeps latency and cost down, since APIs charge per output token.
- **Risk**: stopping too early breaks formats, e.g. JSON missing its closing brackets.

### Test-time compute

**Test-time compute** = generate **multiple outputs** per query and pick the best. ("Test time" means inference.)

**How to generate the candidates:**
- **Best of N**: independent random samples.
- **Beam search**: keep the most promising partial outputs at each step.
- **Vary the sampling settings** to get more diverse candidates. More diversity → better chances.

**How to pick the best one:**

| Method | How it works | Example |
|---|---|---|
| **Highest average logprob** | The model's own confidence per token | OpenAI API's `best_of` |
| **Reward model / verifier** | An external judge scores each output | Stitch Fix, Grab, Nextdoor |
| **Self-consistency** | Pick the most common answer | Gemini on MMLU: 32 samples per question |
| **App-specific heuristics** | Shortest answer, first valid SQL, etc. | Text-to-SQL: keep generating until the query is valid |
| **First valid response** | Generate in parallel, show whichever finishes first and is valid | TIFIN, to cut latency |

**Why average, not sum, of logprobs?** Each token's logprob is negative, so **longer outputs always get a lower sum**. Averaging (sum ÷ length) removes the bias toward short answers.

```
Short (2 tokens at p=0.5):  sum = −1.39, average = −0.69
Long (10 tokens at p=0.8):  sum = −2.23, average = −0.22  ← more confident per token
```

**Key facts:**
- OpenAI found that a **verifier gave about the same boost as a 30× larger model**: a 100M model with a verifier ≈ a 3B model without one.
- DeepMind argues scaling test-time compute can be **more efficient than scaling parameters**.
- Limits: OpenAI's gains stopped at about **400 samples** (possibly because more samples find outputs that fool the verifier). Stanford's "Monkey Business" found gains continuing up to 10,000. Nobody does this in production, because the cost would be astronomical.
- **Cost**: two outputs ≈ 2× the cost, though the prompt can be processed once and shared.
- The **less robust** a model is (its output changes a lot with small input changes), the more sampling several times helps. Example: an image extraction task that worked half the time per try, but mostly worked with 3 tries.

::: warning
**Confidence isn't correctness.** A model can be confidently wrong, so picking by logprob is cheaper but weaker than picking with a reward model or verifier.
:::

### Structured outputs

You need structured outputs for:
1. **Tasks whose output must follow a format**, e.g. **semantic parsing** (text-to-SQL, text-to-regex) and classification into valid classes.
2. **Outputs consumed by other software**, e.g. JSON like `{"title": ..., "body": ...}`. This is critical for **agents**, whose outputs become tool inputs.

**Five ways, from lightest to strongest:**

| Approach | How | Notes |
|---|---|---|
| **Prompting** | Ask for the format | No guarantee. An AI validator adds a second call (more cost and latency). |
| **Post-processing** | A script fixes common mistakes (e.g. adds a missing `}`) | Cheap. Models repeat the same mistakes. **LinkedIn**: 90% → **99.99%** valid YAML. |
| **Test-time compute** | Keep generating until one output is valid | Costs more calls |
| **Constrained sampling** | Filter the logits so only tokens allowed by a **grammar** can be picked | Needs a grammar per format, adds latency, less general |
| **Finetuning** | Train on examples in your format | Most reliable and general. A **classifier head** can guarantee valid classes. |

The first three are **bandages** for models that are already decent at the format. Constrained sampling and finetuning are the **intensive treatment**.

- Tools: guidance, outlines, instructor, llama.cpp.
- **JSON mode** guarantees *valid JSON*, not correct *content*, and output can still be **cut off** by the max-token limit.
- LinkedIn chose **YAML over JSON** because it's less verbose, so fewer output tokens.

---

## The probabilistic nature of AI

If a model gives Vietnamese cuisine a 70% chance of being the best and Italian 30%, it will say Vietnamese 70% of the time. **Anything with a non-zero probability can be generated**, no matter how wrong. That's great for creativity and painful for everything else.

### Inconsistency

Two forms:
1. **Same input, different outputs**: the same essay scored 3/5 and then 5/5.
2. **Slightly different input, very different outputs**: e.g. a single capitalization change.

**Fixes for form 1:**
- **Cache** answers to repeated questions.
- **Fix the sampling settings** (temperature, top-p, top-k) and the **seed** (the starting point of the random number generator).
- Even then, **hardware** differences can change outputs. With an API, that isn't in your control.

**Form 2** is harder: use careful prompting (Chapter 5) and memory systems (Chapter 6).

### Hallucination

A response **not grounded in facts**. This is fatal for factual tasks: a law firm was fined in 2023 for submitting fake case law produced by ChatGPT. Sampling randomness alone doesn't explain it. There are two hypotheses:

| Hypothesis | Idea | Example | Proposed fixes |
|---|---|---|---|
| **Self-delusion** (DeepMind, 2021) | The model can't tell **given** text from text **it generated**, so an early mistake snowballs (**snowballing hallucinations**) | "Chip Huyen is an architect…" then builds on it. A model sees shampoo, calls it milk, and lists milk as an ingredient. | Train the model to separate the prompt from its own outputs; include factual and counterfactual signals in training |
| **Knowledge mismatch** (Leo Gao, John Schulman) | SFT teaches the model to imitate labelers' answers that use knowledge the **model doesn't have**, so it learns to make things up | — | **Verification** (cite sources); a reward function that punishes making things up more |

- The two hypotheses complement each other: one blames **self-supervision**, the other blames **supervision**.
- **RLHF's effect is disputed**: OpenAI said it reduced hallucination, but the InstructGPT paper showed it got worse (though humans still preferred the RLHF model overall).
- **Practical mitigations**:
  - Prompts like "if you're unsure, say 'I don't know'".
  - Ask for **concise** answers: fewer tokens means fewer chances to make things up.
  - Ground answers in retrieved context (RAG, Chapter 6).
- Detecting hallucinations is hard, as hard as detecting a human lying. Chapter 4 covers it.

---

## Engineering insights

- **Check the training data before trusting a model for your use case.** Low-resource languages and specialized domains will underperform, and non-English text can cost up to 10× more in tokens.
- **Size affects cost, not just quality.** Estimate memory as parameters × bytes. MoE cuts compute but not memory.
- **Smaller is often better in production.** Inference cost is paid on every request, which is why Llama went smaller than "optimal".
- **Generation settings are the cheapest lever.** Use low temperature for consistency (extraction, code, classification) and higher for creativity.
- **Test-time compute trades money for quality.** A verifier plus several samples can beat a much bigger model.
- **Build for probabilistic outputs.** Fix sampling settings and seeds, cache answers, validate structured outputs, and expect some hallucination.
- **For structured output, start cheap.** Prompt, then post-process, then constrained sampling or finetuning if the error rate still matters.

## Key takeaways

- Models learn **whatever data was available**, so they're weaker on low-resource languages and specialized domains.
- The **transformer** won because **attention** gives direct access to every token and processes input in parallel. Generation is still sequential (**prefill** vs **decode**).
- **Attention = score (Q·K) → scale → mask → softmax → weighted sum of V.**
- Scale is measured by **parameters, training tokens and FLOPs**. **Chinchilla: tokens ≈ 20 × parameters.** The bottlenecks ahead are **data and electricity**.
- **Pre-training gives knowledge; post-training (SFT + preference finetuning) teaches the model to use it.**
- **Sampling** (temperature, top-k, top-p) makes outputs probabilistic, which causes **inconsistency** and **hallucination**.
- **Test-time compute** and **structured-output techniques** are practical ways to get better, more reliable outputs without retraining.

## Interview questions

::: details Why did transformers replace seq2seq with RNNs?
Seq2seq compressed the whole input into one hidden state, so information was lost on long inputs, and RNNs process tokens one at a time, which is slow. Attention lets each step look directly at every relevant token, and transformers process input tokens in parallel.
:::

::: details Explain Q, K and V, and why K and V are separate.
Each token gets a query (what it's looking for), a key (what it offers, used for matching) and a value (the content it passes on). They come from learned weight matrices. K and V are separate because what makes a token relevant differs from what information it should contribute, like searching by book title but reading the content.
:::

::: details Walk through the attention computation.
Dot the query with every key to get relevance scores, divide by √d so softmax doesn't become too extreme, mask future tokens, apply softmax to get weights that sum to 1, then take the weighted sum of the value vectors. That weighted sum is the output.
:::

::: details Why do transformers need positional embeddings?
Attention compares tokens with dot products, which ignore order, so it would treat "dog bites man" and "man bites dog" the same. Positional embeddings add each token's position to its embedding.
:::

::: details What is the causal mask, and why is it needed?
It stops each token from attending to later tokens, by setting those scores to −∞ before softmax. Training processes whole sequences in parallel, so without it the model would see the answer it's predicting. It also matches inference, where future tokens don't exist yet.
:::

::: details What's inside a transformer block, and why does the MLP need a nonlinearity?
An attention module, where tokens share information, and an MLP, where each token is processed on its own, plus residual connections and layer norm. Without a nonlinear activation, stacked linear layers collapse into one linear function and can't learn complex patterns.
:::

::: details Prefill vs decode: what's the difference, and how do they map to latency metrics?
Prefill processes all prompt tokens in parallel and stores their keys and values. It determines time to first token. Decode generates one token at a time because each depends on the previous one. It determines time per output token.
:::

::: details Why is long context expensive?
Each token's K and V must be stored, so memory grows with length, and every token attends to every previous token, so attention compute grows roughly quadratically.
:::

::: details Encoders see context in both directions. Why are most LLMs decoder-only?
The final position still attends to the whole prompt. Generation must be causal anyway. Every position provides a training signal. Causal attention enables the KV cache. And one next-token format handles every task. Encoders are still preferred for embeddings, retrieval and classification.
:::

::: details Mixtral 8x7B has 46.7B parameters. Why does it run like a 13B model, and what's the catch?
It's a mixture-of-experts model: a router activates only 2 of 8 expert MLPs per token per layer, so only about 12.9B parameters do work for each token. The catch is that all 46.7B parameters still have to fit in memory. MoE saves compute, not memory.
:::

::: details How much GPU memory do you need to serve a 7B model in 16-bit precision?
At least 14 GB (7B parameters × 2 bytes), plus extra for the KV cache and activations.
:::

::: details What does the Chinchilla scaling law say, and why might you ignore it?
For a fixed compute budget, train on about 20 tokens per parameter. You might train a smaller model on more data instead, as Llama did, because smaller models are cheaper and faster at inference, and inference cost is paid on every request.
:::

::: details Why do we need post-training, and what are its two steps?
Pre-trained models complete text instead of answering, and can be toxic. SFT trains on demonstration (prompt, response) pairs so the model learns to respond. Preference finetuning (RLHF, DPO) aligns responses with what humans prefer.
:::

::: details Why is the reward model trained on comparisons instead of scores?
Absolute scores are inconsistent across labelers and even for the same labeler. Choosing the better of two responses is easier and more reliable, and the model is trained to make the score gap between winner and loser large.
:::

::: details A company wants better responses but can't run RLHF. What can it do?
Use best-of-N: generate several responses and pick the one a reward model or verifier scores highest. It costs more per request but needs no RL. Verifiers have delivered gains comparable to a 30× larger model.
:::

::: details What do temperature, top-k and top-p do? What settings would you use for a SQL generator?
Temperature reshapes the probabilities (low = predictable, high = creative). Top-k samples only from the k most likely tokens. Top-p samples from the smallest set covering probability p. For SQL, use a low temperature or 0, because you want consistent, correct output.
:::

::: details Why pick by average logprob instead of total logprob?
Every token's logprob is negative, so longer outputs always get lower totals. Averaging measures confidence per token and removes the bias toward short outputs.
:::

::: details How would you guarantee valid JSON from an LLM?
Start with clear prompting and JSON mode, then add post-processing for common errors and retries until the output parses. For hard guarantees, use constrained sampling with a JSON grammar or finetune on the format. Also set max tokens high enough to avoid truncation, and remember JSON mode only guarantees valid syntax, not correct content.
:::

::: details Your app returns different answers to the same question. How do you fix it?
Fix the temperature (ideally 0), top-p, top-k and seed, and cache answers to repeated questions. Note that hardware differences can still cause variation, especially with third-party APIs. For different-but-similar inputs, improve the prompts and add memory.
:::

::: details Why do LLMs hallucinate, and what can you do about it?
One hypothesis: models can't tell given facts from their own generated text, so an early error snowballs. Another: SFT teaches models to imitate answers that rely on knowledge they don't have. Mitigations include grounding answers with retrieval, asking for sources, prompts that allow "I don't know", concise answers, and verifying outputs.
:::
