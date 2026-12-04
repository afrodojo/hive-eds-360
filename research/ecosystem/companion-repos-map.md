# Unified Doctoral & Enclave Companion Repository Map

Maps all companion repositories in the `afrodojo` ecosystem onto `hive-eds-360` (the central doctoral hub & documentation layer), linking executable code, empirical evidence, CMMC compliance automation, and daily cognitive/health operations.

---

## 1. Master Ecosystem Topology

| Repository | Domain / Surface | Layer | Primary Role in Doctoral Research & Operations |
| :--- | :--- | :--- | :--- |
| **`hive-eds-360`** *(this repo)* | `hive.eds-360.com` | Hub & Docs | Doctoral research hub, 72-credit POS, literature matrix (`references.bib`), `EXP-001`–`004` protocols, Plane 2 blueprint, and public enclave portal |
| **`sat-constrained-decoding-research`** | `NSF-SBIR-CT-2026-001` | Pillar 03 Core Engine | Real-time Z3 SMT/SAT logit-masking engine ($\hat{L}_i = L_i + \log \Phi(t_i)$), `BranchAndBoundLogitPruner` (`PrefixDAGCache`), multi-variable/regex SMT processors, latency benchmarks, and SEV-SNP TikZ diagrams |
| **`eds-formal-rag`** | `das.eds-360.com` | Flagship Dissertation System | End-to-end formal RAG & SOC command center (`model/logits_operator.py`, `solver/z3_verifier.py`, `enclave/attestation_verifier.py`, `dashboard/pi_rag_engine.py`), 12h/48h burn-in reports, DARPA AEGIS-MONAD & dissertation proposals |
| **`enclave-control-plane`** | Plane 1 (`10.0.10.0/24`) | Pillar 01 & 02 Ops / CMMC | Ansible FIPS kernel playbooks (`fips_kernel_update_playbook.yml`), SSP Control Traceability, SIEM AU-2 vault sync, SOAR spillage watchdog, Apricorn hardware encryption, and automated GitHub Action (`sync_hive.yml`) pushing research logs to `hive-eds-360/docs/` |
| **`hive-alignment`** | `hive-align.eds-360.com` | Daily Research, Health & Faith Cockpit | Zero-knowledge AES-GCM-256 PWA integrating WHOOP 5.0 / Garmin / Fitdays biometrics, biometric-gated 4-Day PHUL training, Rule of 3 focus caps, Salat schedule, `50:10` Ultradian sprints, Psycuro 3Q recall, OpenAlex explorer, and automated arXiv paper scouting (`scout_papers.py`) |
| **`AI-Lab-Hybrid-DASSensei`** | `dassensei.eds-360.com` | Pillar 01 & 04 Prototyping | Local embedding benchmarks, QLoRA/DoRA fine-tuning pipelines, and hybrid prototyping |
| **`cyber-dojo-sensei`** | `cyberdojosensei.eds-360.com` | Pillar 02 Cyber Defense | Adversarial ML red-teaming, prompt injection test suites, and Linux/eBPF defensive labs |
| **`sensei-phd`** | `hive.eds-360.com` | Academic Planning | Doctoral command center and cross-domain progress tracking |

---

## 2. Verified Implementation Artifacts Mapped to Experiments

### `sat-constrained-decoding-research` & `eds-formal-rag` → `EXP-003` (RQ3)
- **Mathematical Formulation Already Codified:**
  $$\hat{L}_i = L_i + \log \Phi(t_i), \quad \Phi(t_i) \in \{0, 1\}$$
- **Key Executable Modules:**
  - `sat-constrained-decoding-research/src/engine/eds_formal_inference_engine.py` — Local transformer inference wrapper.
  - `sat-constrained-decoding-research/src/processors/branch_bound_pruner.py` — `BranchAndBoundLogitPruner` + `PrefixDAGCache` ($O(1)$ prefix-token memoization, thread-pooled top-$K$ pruning within latency budget).
  - `sat-constrained-decoding-research/src/processors/multivar_regex_sat_processor.py` — Multi-variable linear arithmetic + regex/automata SMT bounds.
  - `sat-constrained-decoding-research/benchmarks/benchmark_sat_latency.py` & `overnight_stress_test.py` — Per-token latency harness + overnight burn-in (`sat_latency_benchmark.png`, `multivar_regex_latency.png`).
  - `eds-formal-rag/model/logits_operator.py` & `solver/z3_verifier.py` — CMMC 2.0 / NIST SP 800-171 Z3 boolean policy verifier.
  - `eds-formal-rag/test_results/EDS_12Hour_BurnIn_Report_20260916_174638.md` — Baseline validation confirming 4/4 pen-test vectors intercepted (`Phi=0, UNSAT`), 20/20 concurrent requests handled, and 12 hours continuous uptime with zero fatal memory leaks.
- **Concrete Hardening Needed Before Dissertation Publication:**
  1. Replace hardcoded `is_encrypted_enclave = True` / `is_verified_session = True` in `eds-formal-rag/model/logits_operator.py` with live session/attestation state from `enclave/attestation_verifier.py`.
  2. Refactor `benchmark_sat_latency.py` and `branch_bound_pruner.py` from instantiating a fresh `z3.Solver()` per token to persistent incremental `solver.push()` / `solver.pop()` contexts for tighter sub-2 ms P95 latency.
  3. Extend single-token string checks to decoded incremental prefix states (preventing subword boundary bypasses per `beurerkellner2024domino`).

### `enclave-control-plane` → `EXP-002` (RQ2) & Plane 1 Governance
- **Automated Hub Sync:** `.github/workflows/sync_hive.yml` already pushes `docs/research/*.md` → `afrodojo/hive-eds-360/docs/` and `docs/feeds/*.json` → `afrodojo/hive-eds-360/docs/feeds/`.
- **Compliance & Telemetry Scripts:**
  - `ansible/fips_kernel_update_playbook.yml` — Enforces kernel `fips=1` across `vm-node0`–`vm-node4` (`10.0.10.128`–`.132`).
  - `scripts/siem_au2_dashboard.py` — Streams JSIG AU-2 JSON reports over FIPS SSH to `vm-node3` vault.
  - `scripts/soar_watchdog.py` — Automated node interface isolation on CUI spillage (`IR.L2-3.6.1`).
  - `scripts/mount_apricorn_vault.sh` — Encrypted offline media archiving (`MP.L2-3.8.2`).
  - `docs/compliance/ssp_control_traceability.md` — Full NIST SP 800-171 control traceability (`AC`, `AU`, `IA`, `MP`, `PE`, `IR`).

### `hive-alignment` → Daily Research Throughput, Health & Literature Pipeline
- **Daily Operating Loop:** Documented in [`../operations/daily-research-and-health-cadence.md`](../operations/daily-research-and-health-cadence.md).
- **Direct Research Integration Opportunity:** `hive-alignment/scripts/scout_papers.py` (`.github/workflows/scout-papers.yml`) automatically queries arXiv and generates 3Q active-recall drills. Rotating `DOCTORAL_SCOUT_QUERY` across your four CS dissertation pillars (`"SMT constrained decoding LLM"`, `"eBPF LSM container security"`, `"PoisonedRAG vector poisoning"`, `"differential privacy embedding inversion"`) feeds directly into [`../literature/reading-matrix.md`](../literature/reading-matrix.md) and your Sunday Candidacy Vault ingestion.
