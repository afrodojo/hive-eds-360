# Spring 2027 Course-to-Lab Execution Blueprint

Maps the approved Spring 2027 foundational coursework (**9 Credits** toward the 15-credit Advancement to Candidacy core; full 72-credit roadmap in [`program-of-study-2027-2030.md`](program-of-study-2027-2030.md)) directly onto modular subsystems of the Plane 2 Sovereign AI Research Cluster (`RESEARCH-HEAD` + `RESEARCH-01`–`04`).

---

## 1. Spring 2027 Course Deliverables

| Course | Academic Concepts | Testbed Target | Term Project Deliverable | Aligned Experiment / Repo |
| :--- | :--- | :--- | :--- | :--- |
| **COSC 502 — Computer Organization (3 cr)** | Instruction sets, memory hierarchy, cache coherence, bus interconnects, IEEE 754 floating-point arithmetic | `RESEARCH-01–04` (M5 Ultra Unified Memory + $K_4$ TB5 RDMA) | **Quantization & Bandwidth Profiler:** Benchmark FP32 vs. FP16 vs. BF16 matrix throughput, memory bandwidth saturation (1.2 TB/s per node, 4.8 TB/s aggregate), and logit drift. | `AI-Lab-Hybrid-DASSensei` (`EXP-001` baseline telemetry) |
| **COSC 504 — Software Design & Dev 2 (3 cr)** | Systems architecture, concurrency control, fault tolerance, API contracts, automated testing | `RESEARCH-HEAD` & `core-cpp` Middleware | **Deterministic Attestation Proxy:** High-concurrency C++/Python verification wrapper (<2 ms hot-path) with bounded execution timeouts and SHA-256 audit logging. | `eds-formal-rag` (`EXP-003` proxy runtime) |
| **COSC 522 — Discrete Structures (3 cr)** | Propositional/predicate logic, formal proofs, set theory, directed graphs, state machines | `RESEARCH-HEAD` Z3/CVC5 Solver & GraphRAG | **SMT-LIB2 Policy-to-Proof Compiler:** Formalize CMMC 2.0 / NIST SP 800-171 rules into first-order logic predicates proving SAT/UNSAT containment. | `eds-formal-rag` (`EXP-003` formal invariants) |

---

## 2. Weekly Sunday Candidacy Vault Ingestion Cadence

Every Sunday during Spring 2027:
1. Archive annotated textbook PDFs, lecture notes, homework labs, and Zotero exports into `/mnt/nfs/research/candidacy_vault/` across:
   - `COSC_502_Computer_Org/`
   - `COSC_504_Software_Design_2/`
   - `COSC_522_Discrete_Structures/`
   - `02_dissertation_literature/`
2. Run `ingest_academic_corpus.py` to compute SHA-256 provenance hashes and chunk pages into `ingestion_manifest.duckdb` with `qualifying_exam = true` tags.
3. Expose the cumulative vault and the `COSC 522` Z3/SMT-LIB2 Formal Verifier to the Plane 2 cluster via [`../infrastructure/mcp_research.example.json`](../infrastructure/mcp_research.example.json).

---

## 3. Dual-Use & Grant Alignment (`trackers/sbir_grants.json`)

- **AFWERX Open Topic Phase I (TRL 3 — Tactical Edge RAG):** Supported by `COSC 502` / `EXP-001` (offline Qdrant + Neo4j GraphRAG + Merkle-DAG integrity on deployable Pelican 1650 hardware) and `COSC 504` / `COSC 522` / `EXP-003` (sub-2 ms deterministic attestation proxy + Z3/CVC5 policy proofs).
- **DARPA Abstract (TRL 2 — Sovereign AI Enclaves for Defense):** Supported by Summer 2027 `COSC 514` / `EXP-002` (eBPF kernel egress quarantine & `fips=1`) and `EXP-004` (differentially private vector retrieval against embedding inversion).
