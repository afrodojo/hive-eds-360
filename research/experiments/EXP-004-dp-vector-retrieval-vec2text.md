# Experiment Protocol: EXP-004 — Differentially Private Vector Retrieval Privacy–Utility Frontier vs. Vec2Text & RAG Extraction

- **Experiment ID:** `EXP-004`
- **Date Created:** `2026-12-04`
- **Research Pillar:** `Pillar 04 (Differentially Private & Verifiable Vector Retrieval)`
- **Research Question(s) Addressed:** `RQ4`
- **Companion Code Repository:** `afrodojo/eds-formal-rag` (and `afrodojo/AI-Lab-Hybrid-DASSensei` embedding/Qdrant pipeline)
- **Pinned Git Commit / Tag:** *Record immutable SHA prior to execution (`git rev-parse HEAD`)*
- **Status:** `Protocol Ready (Awaiting Enclave Run)`

---

## 1. Objective & Hypothesis

- **Objective:** Characterize the empirical privacy–utility Pareto frontier when applying calibrated $(\epsilon, \delta)$-differential privacy Gaussian perturbation (`dwork2014algorithmic`) to dense text embeddings stored in Qdrant + Neo4j GraphRAG (`RESEARCH-03`/`04` on Plane 2 and `vm-node3` on Plane 1), evaluating resilience against iterative embedding inversion (`morris2023vec2text`) and targeted RAG corpus extraction (`zeng2024ragprivacy`).
- **Null Hypothesis ($H_0$):** Adding calibrated $(\epsilon, \delta)$-DP noise to unit-normalized document embeddings either fails to degrade Vec2Text reconstruction accuracy meaningfully at moderate $\epsilon$, or collapses retrieval Recall@5 / nDCG@10 below operationally usable thresholds (>25% relative drop).
- **Alternative Hypothesis ($H_1$):** Calibrated Gaussian perturbation over $L_2$-clipped embeddings paired with reranking (`bge-reranker-large`) identifies an operational regime (e.g., $\epsilon \in [2.0, 5.0], \delta = 10^{-5}$) that cuts Vec2Text exact/ROUGE-L reconstruction and targeted RAG extraction rates by **>60%** while retaining **≥85% of baseline Recall@5** and **<15 ms** in-memory retrieval latency on Plane 2.

---

## 2. Experimental Environment & Enclave Topology

| Component | Specification |
| :--- | :--- |
| **Target Node(s)** | Plane 2: `RESEARCH-03` & `RESEARCH-04` (`10.10.20.13`–`.14`, 192 GB combined RAM, in-memory Qdrant + Neo4j GraphRAG); Plane 1 mirror: `vm-node3` (`10.0.10.131`) |
| **OS & Runtime** | macOS / MLX (Plane 2) & Ubuntu 24.04 LTS (Plane 1), Python `3.11+` |
| **Embedding & Reranker Models** | `BAAI/bge-m3` (dense + sparse) + `BAAI/bge-reranker-large` (pinned SHA-256 weight manifests); standard open-weight inversion target encoder for Vec2Text comparison |
| **Vector Store** | Qdrant (in-memory HNSW index) + Neo4j GraphRAG with SHA-256/SHA-384 chunk provenance |
| **Privacy Mechanism** | $L_2$-norm clipping ($\|e\|_2 \le C = 1.0$) + calibrated isotropic Gaussian noise $\mathcal{N}(0, \sigma^2 I_d)$ with formal $(\epsilon, \delta)$ accounting (`dwork2014algorithmic`, `abadi2016deep`) |

---

## 3. Dataset, Privacy Budgets & Adversarial Workload

### Benchmarks & Sensitive Corpora
1. **BEIR Retrieval Utility Suite (`thakur2021beir`):** SciFact, NFCorpus, and FiQA-2018 for standardized Recall@5 / Recall@10 / nDCG@10 measurement.
2. **Synthetic Sensitive / CUI & Clinical-Style Corpus:** 1,000 synthetic passages containing planted PII/CUI canary tokens (names, identifiers, enclave parameters) modeled after the clinical note evaluation in `morris2023vec2text` and private RAG extraction setup in `zeng2024ragprivacy`.

### Privacy Budget Sweep
- Evaluate $\epsilon \in \{0.5, 1.0, 2.0, 5.0, 10.0, \infty\text{ (unperturbed)}\}$ at fixed $\delta = 10^{-5}$, measuring both first-stage dense retrieval and second-stage GraphRAG + `bge-reranker-large` recovery.

### Attack Evaluations
1. **Embedding Inversion Attack (`morris2023vec2text`):** Run iterative Vec2Text inversion (10 and 50 correction steps) against unperturbed vs. DP-perturbed vectors; measure exact token recovery, BLEU/ROUGE-L, and canary PII extraction rate.
2. **Targeted RAG Extraction Attack (`zeng2024ragprivacy`):** Run targeted prompt-extraction queries against the end-to-end RAG pipeline to measure verbatim chunk leakage with and without DP perturbation + `EXP-003` Z3 non-disclosure invariants.

### Baselines Compared
1. **B1 — Unperturbed Dense Retrieval ($\epsilon = \infty$):** Standard `bge-m3` vectors in Qdrant.
2. **B2 — Distance-Threshold / Truncation Defense (`zeng2024ragprivacy`):** Heuristic similarity cutoff without formal DP guarantee.
3. **P1 — DP-Perturbed Vector Store Only:** Calibrated $(\epsilon, \delta)$-DP embeddings in Qdrant.
4. **P2 — DP-Perturbed Store + `bge-reranker-large` / GraphRAG + Z3 Output Gate:** Full HIVE-EDS-360 defense-in-depth retrieval stack.

---

## 4. Metrics & Statistical Rigor

- **Privacy Metrics:**
  - **Vec2Text Reconstruction:** Exact-match %, ROUGE-L F1, cosine similarity, and planted canary PII recovery rate (%).
  - **RAG Extraction Leakage (`zeng2024ragprivacy`):** Verbatim substring leakage rate (%) across 100 targeted extraction prompts.
- **Utility Metrics:**
  - **Retrieval Quality:** Recall@5, Recall@10, MRR@10, and nDCG@10 across BEIR subsets and synthetic CUI corpus.
- **Systems Performance Metrics:**
  - **In-Memory Query Latency (ms):** P50 / P95 latency for HNSW lookup + reranking (target <15 ms on `RESEARCH-03`/`04`).
- **Repetitions & Seeds:**
  - 5 randomized noise draws per $\epsilon$ value (`seeds = 42, 101, 202, 303, 404`); plot full Pareto curves with 95% confidence bands.
- **Reproduction Command Template:**

```bash
# Execute on Plane 2 RESEARCH-03/04 from pinned eds-formal-rag commit
python benchmarks/exp004_dp_vector_privacy.py \
  --datasets scifact,nfcorpus,synthetic_cui \
  --epsilons 0.5,1.0,2.0,5.0,10.0,inf \
  --delta 1e-5 \
  --vec2text-steps 50 \
  --reranker BAAI/bge-reranker-large \
  --seeds 42,101,202,303,404 \
  --output results/exp004_metrics.json
```

---

## 5. Results Summary (To Be Populated Post-Run)

| Privacy Budget ($\epsilon$) | Mode | Vec2Text ROUGE-L | Canary Recovery (%) | RAG Extraction (%) | Recall@5 (SciFact) | nDCG@10 | Query P95 (ms) |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| $\infty$ | B1 (Unperturbed) | — | — | — | — | — | — |
| `10.0` | P1 / P2 | — | — | — | — | — | — |
| `5.0` | P1 / P2 | — | — | — | — | — | — |
| `2.0` | P1 / P2 | — | — | — | — | — | — |
| `1.0` | P1 / P2 | — | — | — | — | — | — |
| `0.5` | P1 / P2 | — | — | — | — | — | — |

---

## 6. Threats to Validity & Analysis

- **Internal Validity:** High-dimensional embeddings ($d = 1024$ for `bge-m3`) amplify isotropic Gaussian noise norm as $\sqrt{d}$; evaluate PCA/Matryoshka dimensionality reduction (`d = 256 / 512`) as an explicit ablation to improve the privacy–utility trade-off.
- **External Validity:** Vec2Text requires an inversion model trained on the target embedding space; report both white-box (matched-encoder) and black-box transfer inversion to avoid overstating privacy gains.
- **Composition Accounting:** Repeated queries or dynamic re-indexing of the same corpus consume cumulative privacy budget; document single-release vs. multi-epoch composition bounds (`dwork2014algorithmic`, `abadi2016deep`).

---

## 7. Artifact & Digest Links

- Related Literature: `dwork2014algorithmic`, `abadi2016deep`, `morris2023vec2text`, `zeng2024ragprivacy`, `thakur2021beir`, `merkle1987digital`
- Raw Results Location (in companion repo): *TBD (`eds-formal-rag/results/exp004_*`)*
- Public Digest in `docs/`: *TBD (`docs/YYYY-MM-DD-exp004-dp-retrieval-results.md`)*
