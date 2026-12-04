# Experiment Protocol: EXP-XXX — `<Short Descriptive Title>`

- **Experiment ID:** `EXP-XXX`
- **Date Created:** `YYYY-MM-DD`
- **Research Pillar:** `Pillar 01 | Pillar 02 | Pillar 03 | Pillar 04`
- **Research Question(s) Addressed:** `RQ1 | RQ2 | RQ3 | RQ4`
- **Companion Code Repository:** `<repo-name>` (e.g., `afrodojo/eds-formal-rag`)
- **Pinned Git Commit / Tag:** `<commit-sha-or-tag>`
- **Status:** `Planned | Running | Completed | Archived`

---

## 1. Objective & Hypothesis

- **Objective:** What specific technical question is this experiment testing?
- **Null Hypothesis ($H_0$):** Baseline performance / behavior with no intervention.
- **Alternative Hypothesis ($H_1$):** Expected measurable improvement or security invariant guarantee.

---

## 2. Experimental Environment & Enclave Topology

| Component | Specification |
| :--- | :--- |
| **Target Node(s)** | e.g., `vm-node2` (vLLM), `vm-node5` (Z3 SMT Engine) |
| **OS & Kernel** | e.g., Ubuntu 24.04 LTS, Linux Kernel `6.x` (eBPF enabled) |
| **CPU / GPU / RAM** | e.g., CPU model, GPU/VRAM, unified RAM |
| **Model(s) Tested** | Exact model ID, quantization, and weight hash |
| **Solver / Runtime Versions** | e.g., `z3-solver==x.y.z`, `vllm==x.y.z`, Python `3.11.x` |
| **Network Isolation State** | Air-gapped / Loopback-only (`0` external routes verified) |

---

## 3. Dataset, Corpus & Threat Workload

- **Corpus / Benchmark Dataset:** Name, version, size (documents / chunks), license/sensitivity class.
- **Adversarial Suite (if applicable):** Prompt injection templates, poisoning ratio, or egress probes.
- **Baselines Compared:**
  1. Unconstrained local RAG baseline
  2. Probabilistic guardrail baseline (e.g., prompt-based / classifier filter)
  3. Proposed HIVE-EDS-360 mechanism

---

## 4. Metrics & Statistical Rigor

- **Primary Metrics:** (e.g., Attack Success Rate %, Recall@5, P50/P95/P99 latency in ms/token, $\epsilon$ privacy budget)
- **Repetitions & Seeds:** Minimum $N$ runs, fixed random seeds (`42`, `1337`, ...), confidence intervals (95% CI).
- **Exact Reproduction Command(s):**

```bash
# Run from companion repo at pinned commit SHA
# <exact command>
```

---

## 5. Results Summary

| Configuration | Primary Security Metric | Utility Metric | Latency (P50 / P95) | Notes |
| :--- | :---: | :---: | :---: | :--- |
| Baseline A | — | — | — | — |
| Proposed | — | — | — | — |

---

## 6. Threats to Validity & Analysis

- **Internal Validity:** Potential confounds (caching, warm-up runs, hardware contention).
- **External Validity:** Generalizability across model sizes, policy complexity, and corpus domains.
- **Key Takeaway for Dissertation:** 2–3 sentences synthesizing what this proves or disproves.

---

## 7. Artifact & Digest Links

- Raw results log / CSV location (in companion repo): `<path>`
- Related public digest in `docs/`: `<docs/YYYY-MM-DD-slug.md>`
