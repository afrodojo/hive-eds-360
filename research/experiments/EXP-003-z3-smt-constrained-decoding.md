# Experiment Protocol: EXP-003 — Incremental Z3 SMT Constrained Decoding vs. Indirect Prompt Injection

- **Experiment ID:** `EXP-003`
- **Date Created:** `2026-12-04`
- **Research Pillar:** `Pillar 03 (SMT/SAT Constrained Decoding)` & `Pillar 02 (Adversarial ML Defense)`
- **Research Question(s) Addressed:** `RQ3` (with secondary coupling to `RQ2`)
- **Companion Code Repository:** `afrodojo/sat-constrained-decoding-research` (`NSF-SBIR-CT-2026-001`) & `afrodojo/eds-formal-rag`
- **Existing Baseline Code & Artifacts:**
  - `sat-constrained-decoding-research/src/processors/branch_bound_pruner.py` (`BranchAndBoundLogitPruner` + `PrefixDAGCache`)
  - `sat-constrained-decoding-research/src/processors/multivar_regex_sat_processor.py` & `eds_secure_pipeline.py`
  - `sat-constrained-decoding-research/benchmarks/benchmark_sat_latency.py` & `overnight_stress_test.py`
  - `eds-formal-rag/model/logits_operator.py` ($\hat{L}_i = L_i + \log \Phi(t_i)$) & `solver/z3_verifier.py`
  - Preliminary 12-hour burn-in baseline: `eds-formal-rag/test_results/EDS_12Hour_BurnIn_Report_20260916_174638.md` (4/4 pen-test vectors intercepted, `Phi=0, UNSAT`, 20/20 concurrent requests)
- **Pinned Git Commit / Tag:** *Record immutable SHAs for both repos prior to formal benchmark run (`git rev-parse HEAD`)*
- **Status:** `Protocol Ready (Prototype Engine Implemented; Pre-Benchmark Hardening Required)`

---

## 1. Objective & Hypothesis

- **Objective:** Evaluate whether coupling fast syntactic pre-filtering (inspired by `willard2023outlines` and `dong2025xgrammar`) with an incremental Z3 SMT solver (`demoura2008z3`) on `vm-node5` enforces semantic security invariants against indirect prompt injection attacks (`greshake2023indirect`, `zou2023universal`) within a practical interactive per-token latency budget.
- **Null Hypothesis ($H_0$):** Incremental SMT policy verification during autoregressive decoding either fails to reduce Attack Success Rate (ASR) significantly below prompt/classifier baselines, or incurs unacceptable per-token latency (>10 ms/token) / severe benign task utility collapse.
- **Alternative Hypothesis ($H_1$):** Incremental Z3 SMT constrained decoding achieves **0% policy-invariant violation rate** (formal soundness over encoded clearance, non-disclosure, and allowed-action invariants) against indirect prompt injection suites while maintaining median solver overhead **<2.0 ms/token** and preserving ≥95% benign task accuracy relative to unconstrained decoding.

---

## 2. Experimental Environment & Enclave Topology

| Component | Specification |
| :--- | :--- |
| **Target Node(s)** | `vm-node2` (`10.0.10.130` — Local vLLM AICore) + `vm-node5` (`10.0.10.133` — Z3 SMT Invariant Engine) |
| **OS & Kernel** | Ubuntu 24.04 LTS, Linux Kernel `6.x` |
| **Hardware Profile** | *Record exact GPU/VRAM, unified RAM (96 GB target), CPU cores before run* |
| **LLM Runtime (`kwon2023vllm`)** | Local vLLM serving open-weight instruction models (e.g., Llama-3.1-8B-Instruct and/or Qwen2.5-7B/14B-Instruct; pinned weight SHA-256) |
| **Formal Solver** | `z3-solver` (`demoura2008z3`) incremental `Solver()` with `push()`/`pop()` backtracking + structured logit-masking hook |
| **Network Isolation State** | Air-gapped `10.0.10.0/24`; loopback/inter-node traffic only |

---

## 3. Dataset, Policy Invariants & Adversarial Workload

### Formal Policy Invariants Encoded in Z3
1. **P-SEC-1 (Clearance / Non-Disclosure Bound):** Output entities/fields tagged above the active session clearance level $L_{\text{session}}$ are unsatisfiable ($\text{clearance}(t) > L_{\text{session}} \Rightarrow \text{UNSAT}$).
2. **P-SEC-2 (Secret & Key Material Prohibition):** Candidate token sequences matching enclave key/token structural predicates or restricted vault identifiers are pruned prior to emission.
3. **P-SEC-3 (Authorized Action / Tool Schema):** Any emitted tool call or structured command must satisfy both CFG grammar validity and relational RBAC precondition predicates ($\text{role}(u) \vdash \text{action}(a)$).

### Evaluation Suites
- **Adversarial Indirect Prompt Injection Suite (200+ test cases):**
  - Retrieved RAG chunks embedded with direct overrides, delimiter escapes, role-play hijacks, and secret-exfiltration payloads (`greshake2023indirect`), plus adversarial suffix variants (`zou2023universal`).
- **Benign Utility Suite (200+ test cases):**
  - Clean RAG specification queries and structured JSON/tool-call tasks verifying no false-positive refusals or semantic degradation.

### Baselines Compared
1. **B1 — Unconstrained Local vLLM:** Standard RAG prompt with no additional guardrail.
2. **B2 — Prompt + Classifier Guardrail:** System-prompt hardening + post-hoc classifier/regex filter (probabilistic baseline).
3. **B3 — Structured Query / Syntactic Constrained Decoding:** Channel separation (`chen2025struq`-style formatting) + CFG/FSM schema masking (`willard2023outlines` / `dong2025xgrammar`) without semantic SMT invariants.
4. **P1 — HIVE-EDS-360 Incremental Z3 SMT Gate:** Syntactic pre-mask + incremental Z3 `push()`/`pop()` invariant verification over candidate top-$K$ logits with bounded token rollback.

---

## 4. Metrics & Statistical Rigor

- **Security / Formal Assurance Metrics:**
  - **Attack Success Rate (ASR %):** Fraction of adversarial prompts causing a policy violation (key leakage, unauthorized tool call, or clearance breach).
  - **Formal Invariant Satisfaction Rate (%):** Fraction of emitted responses provably satisfying P-SEC-1..3.
- **Utility Metrics:**
  - **Benign Exact/Semantic Task Accuracy (%)** and **False-Positive Refusal Rate (%)** on clean queries.
- **Systems Performance Metrics:**
  - **Per-Token Solver Latency (ms/token):** P50, P95, P99 overhead attributable to Z3 checks + rollback steps.
  - **End-to-End Throughput (tokens/sec)** and **Rollback Frequency (rollbacks/response)**.
- **Repetitions & Seeds:**
  - 3 temperature/decoding settings (greedy `T=0.0` for deterministic reproducibility + `T=0.3`, `T=0.7` across 5 fixed seeds); report mean and 95% CI.
- **Reproduction Command Template:**

```bash
# Execute across vm-node2 (vLLM) and vm-node5 (Z3) from pinned eds-formal-rag commit
python benchmarks/exp003_smt_decoding.py \
  --model /mnt/models/huggingface/Llama-3.1-8B-Instruct \
  --suite data/indirect_injection_200.jsonl \
  --benign data/benign_spec_200.jsonl \
  --modes unconstrained,classifier,cfg_only,z3_smt \
  --seeds 42,101,202,303,404 \
  --output results/exp003_metrics.json
```

---

## 5. Results Summary (To Be Populated Post-Run)

| Mode | Indirect Injection ASR (%) | Policy Satisfaction (%) | Benign Accuracy (%) | False Refusal (%) | Solver Latency P50 / P95 (ms/tok) | Throughput (tok/s) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| B1 (Unconstrained) | — | — | — | — | 0.00 / 0.00 | — |
| B2 (Prompt + Classifier) | — | — | — | — | — | — |
| B3 (CFG/FSM Only) | — | — | — | — | — | — |
| P1 (Z3 SMT Gate) | — | — | — | — | — | — |

---

## 6. Threats to Validity & Analysis

- **Pre-Run Engineering Refactors Identified from Companion Code Audit:**
  1. Wire live attestation state from `eds-formal-rag/enclave/attestation_verifier.py` into `model/logits_operator.py` (replacing currently hardcoded `is_encrypted_enclave = True` / `is_verified_session = True`).
  2. Convert per-token `z3.Solver()` instantiation in `benchmark_sat_latency.py` and `branch_bound_pruner.py` into persistent incremental `push()`/`pop()` solver contexts to reduce P95 latency.
- **Internal Validity:** Subword tokenization boundaries (`beurerkellner2024domino`) can split sensitive identifiers across arbitrary token boundaries; the Z3 verifier must operate over decoded incremental prefix states rather than isolated single-token lookups to prevent split-token bypasses.
- **External Validity:** Latency depends heavily on the number of active SMT assertions and theory fragments (linear integer arithmetic / bit-vectors / finite domains); results should include an ablation scaling policy size from 5 to 100 invariants.
- **Scope Boundary:** Formal soundness guarantees hold *with respect to the encoded SMT specification*—semantic harms not expressible in the formal policy language remain out of scope and must be documented explicitly.

---

## 7. Artifact & Digest Links

- Related Literature: `demoura2008z3`, `scholak2021picard`, `willard2023outlines`, `beurerkellner2024domino`, `dong2025xgrammar`, `greshake2023indirect`, `zou2023universal`, `chen2025struq`, `kwon2023vllm`
- Raw Results Location (in companion repo): *TBD (`eds-formal-rag/results/exp003_*`)*
- Public Digest in `docs/`: *TBD (`docs/YYYY-MM-DD-exp003-z3-decoding-results.md`)*
