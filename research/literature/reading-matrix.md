# Qualifying Exam & Dissertation Literature Synthesis Matrix

Tracks literature across the four doctoral research pillars (aligned with `CS 8000: Qualifying Exam Literature Review` in `trackers/assignments.json`). All citation keys correspond to [`references.bib`](references.bib).

---

## Coverage Summary

| Pillar | Papers Logged | Target (Qualifying Exam) | Key Open Gap Being Addressed |
| :--- | :---: | :---: | :--- |
| **01. Sovereign AI & Air-Gapped RAG** | 5 | 8–10 | End-to-end air-gapped enclave verification under NIST SP 800-171 and corpus corruption resistance |
| **02. eBPF Egress Quarantine & Adversarial ML** | 5 | 8–10 | Coupling Ring-0 eBPF/LSM runtime confinement with indirect prompt injection defense |
| **03. SMT/SAT Constrained Decoding** | 5 | 8–10 | Moving beyond syntactic FSM/CFG decoding to semantic Z3 policy invariants at sub-2 ms/token overhead |
| **04. DP & Verifiable Vector Retrieval** | 5 | 8–10 | Joint $(\epsilon, \delta)$-DP defense against Vec2Text/RAG extraction + Merkle-DAG chunk integrity |
| **Total** | **20** | **32–40** | — |

---

## Reading Matrix

| Cite Key | Year | Pillar | Core Contribution | Limitation / Gap Relative to HIVE-EDS-360 | Status |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `lewis2020rag` | 2020 | 01 | Introduces parametric + non-parametric RAG memory for knowledge-intensive tasks | Assumes benign corpus and trusted network; no formal output or privacy guarantees | Logged |
| `thakur2021beir` | 2021 | 01 | Establishes 18-dataset zero-shot IR benchmark (BEIR) showing BM25 vs. dense retrieval OOD gaps | Evaluates retrieval utility only; lacks air-gapped latency, integrity, or DP perturbation metrics | Logged |
| `kwon2023vllm` | 2023 | 01 | Introduces PagedAttention and vLLM for low-fragmentation KV-cache memory management ($2\times$–$4\times$ throughput) | Focuses on throughput and cross-request KV sharing rather than strict multi-tenant enclave isolation | Logged |
| `nist800171r3` | 2024 | 01 | Defines CUI security requirements for nonfederal systems (AC, AU, SC families) | Control framework only; does not specify neural/RAG-specific formal enforcement | Logged |
| `zou2025poisonedrag` | 2025 | 01 | Demonstrates PoisonedRAG knowledge corruption achieving ~90% ASR by injecting 5 malicious texts into millions | Proves untrusted/unverified vector stores are trivially subverted; motivates Merkle-DAG chunk attestation | Logged |
| `vieira2020ebpf` | 2020 | 02 | Surveys eBPF/XDP in-kernel packet processing and verifier safety guarantees | Focuses on networking throughput rather than AI workload egress quarantine | Logged |
| `findlay2021bpfcontain` | 2021 | 02 | Uses `BPF_LSM` for lightweight runtime container confinement with declarative policies | Targets general Docker containers; untested against AI inference/RAG side-channel exfiltration | Logged |
| `greshake2023indirect` | 2023 | 02 | Demonstrates indirect prompt injection via retrieved untrusted content | Highlights failure of prompt-only defenses; motivates kernel + formal decoding layers | Logged |
| `zou2023universal` | 2023 | 02 | Shows transferable adversarial suffixes bypassing aligned LLM guardrails | Underscores why probabilistic RLHF alignment alone cannot satisfy hard invariants | Logged |
| `chen2025struq` | 2025 | 02 | Defends against prompt injection via structured prompt/data channel separation and specialized fine-tuning | Requires model fine-tuning and remains statistical under adaptive optimization attacks; lacks formal proof | Logged |
| `demoura2008z3` | 2008 | 03 | Efficient SMT solver supporting incremental push/pop constraint solving | Not natively integrated into autoregressive LLM logit-masking loops | Logged |
| `scholak2021picard` | 2021 | 03 | Incremental constrained decoding rejecting invalid tokens during beam search | Targets SQL grammar validity rather than security/safety SMT policy invariants | Logged |
| `willard2023outlines` | 2023 | 03 | Precomputes FSM vocabulary indices for fast regex/CFG constrained decoding (Outlines) | Enforces syntactic regular/CFG languages only; cannot express relational/semantic SMT invariants | Logged |
| `beurerkellner2024domino` | 2024 | 03 | Subword-aligned constrained decoding (DOMINO) with speculative acceleration and minimal accuracy loss | Grammar-focused; leaves open how to couple subword-aligned masking with Z3 semantic policy checks | Logged |
| `dong2025xgrammar` | 2025 | 03 | Splits vocabulary into context-independent vs. context-dependent tokens with GPU overlap ($100\times$ speedup) | Architectural blueprint for hiding verification latency, but limited to CFG parsing rather than SMT logic | Logged |
| `merkle1987digital` | 1987 | 04 | Establishes cryptographic hash trees for tamper-evident integrity proofs | Needs efficient chunk-level integration with mutable/offline vector indices | Logged |
| `dwork2014algorithmic` | 2014 | 04 | Formalizes $(\epsilon, \delta)$-differential privacy, Gaussian mechanism, and composition | General theory; requires adaptation to high-dimensional vector retrieval utility | Logged |
| `abadi2016deep` | 2016 | 04 | Introduces DP-SGD and moments accountant for deep learning privacy bounds | Focuses on training privacy rather than inference-time vector store retrieval | Logged |
| `morris2023vec2text` | 2023 | 04 | Shows Vec2Text iteratively reconstructs 92% of 32-token texts (including clinical PII) from dense embeddings | Refutes assumption that stored embeddings are private; directly motivates DP perturbation in Pillar 04 | Logged |
| `zeng2024ragprivacy` | 2024 | 04 | Demonstrates targeted/untargeted extraction of private RAG documents while noting reduced pretraining memorization | Shows RAG shifts privacy attack surface to the external store; motivates DP + strict output invariants | Logged |

---

## Key Synthesis Threads (Emerging Dissertation Positioning)

1. **Why syntactic constrained decoding isn't enough (`willard2023outlines`, `beurerkellner2024domino`, `dong2025xgrammar`):** Recent breakthroughs solve *speed* for regex/CFG constraints, proving logit-masking can run with near-zero overhead. However, defense and CUI policies require *semantic and stateful* invariants (e.g., information flow, clearance boundaries, non-disclosure predicates) that motivate coupling XGrammar-style pre-filtering with incremental Z3 SMT verification (`demoura2008z3`).
2. **Why RAG needs both integrity and privacy (`zou2025poisonedrag`, `morris2023vec2text`, `zeng2024ragprivacy`):** External vector stores face a dual threat—*write-side poisoning* (PoisonedRAG) and *read-side leakage/inversion* (Vec2Text, RAG extraction). Merkle-DAG chunk attestation addresses write-side integrity while $(\epsilon, \delta)$-DP addresses read-side privacy.
3. **Defense-in-depth across layers (`findlay2021bpfcontain`, `chen2025struq`, `greshake2023indirect`):** Even strong prompt-layer defenses (StruQ) degrade under adaptive attacks; enforcing Ring-0 eBPF egress quarantine ensures that even a compromised Ring-3 runtime cannot exfiltrate CUI off-enclave.

---

## Remaining Literature Expansion Queue (Next 12–20 Papers)

- [ ] **Confidential Computing vs. Air-Gapped Enclaves:** Intel TDX / AMD SEV-SNP confidential GPU inference papers (e.g., NVIDIA H100 CC benchmarks).
- [ ] **KV-Cache Side Channels:** Prompt-caching timing side channels in multi-tenant LLM serving (`kwon2023vllm` follow-ups).
- [ ] **Membership Inference on RAG:** Dedicated RAG membership inference attacks (e.g., S2MIA / MBA) and differentially private RAG generation mechanisms.
- [ ] **Formal Verification of Neural & Agentic Systems:** Neuro-symbolic guardrails, runtime verification / monitor synthesis for LLM agents.
