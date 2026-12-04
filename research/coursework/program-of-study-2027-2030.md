# Approved 2027–2030 D.Sc. Program of Study & Candidacy Tracker

- **Scholar:** Asaad Morman
- **Target Degree:** Doctor of Science (D.Sc.) in Computer Science, Bowie State University
- **Program Timeline:** Enrollment `08/24/2026` • Coursework `Spring 2027 – May 2030` (**72 Credits**: 60 coursework + 12 dissertation)
- **POS Approval:** Dr. Hoda El-Sayed, Doctoral Program Coordinator (`10/28/2026`)
- **Dissertation Focus:** *Deterministic Guardrails & Architecture for Sovereign AI Enclaves in High-Assurance Environments (`eds-formal-rag`)*

---

## 1. Computer Science Abstraction Stack to D.Sc. Coursework Mapping

| CS Stack Layer | Approved POS Courses | Term(s) | Sovereign AI & Formal RAG Alignment |
| :--- | :--- | :--- | :--- |
| **Hardware, Binary & Logic** | `COSC 502` Computer Organization<br>`COSC 522` Discrete Structures | Spring 2027 | Memory-hierarchy baselines for 384 GB / 4.8 TB/s unified memory and formal predicate logic for Z3/CVC5 SMT-LIB2 solver proofs. |
| **Algorithms & Software Core** | `COSC 504` Software Design & Dev 2<br>`COSC 528` Design & Analysis of Algorithms | Spring 2027<br>Summer 2027 | High-concurrency C++ (`core-cpp`) cryptographic attestation, bounded execution timeouts, and sub-2 ms two-speed filter complexity. |
| **Operating Systems & Storage** | `COSC 514` Operating Systems<br>`COSC 531` Database Design<br>`COSC 614` Operating Systems 2 | Summer 2027<br>Fall 2027<br>Fall 2027 | Kernel-level `fips=1` enforcement, eBPF exit-gate packet filtering, multi-tenant Postgres RLS isolation, and Plane 1–3 memory isolation. |
| **Distributed Systems & HPC** | `COSC 687` Distributed Computer Systems<br>`COSC 887` High Performance Computing | Spring 2028<br>Spring 2029 | Tensor-parallel RDMA synchronization over the $K_4$ Thunderbolt 5 mesh (<10 μs sync) and multi-node MLX/vLLM cluster scaling. |
| **AI, Machine Learning & Data** | `COSC 573` / `673` Artificial Intelligence 1 & 2<br>`COSC 831` / `731` Data Warehouse & Mining<br>`COSC 674` Applied Machine Learning<br>`COSC 750` Pattern Recognition<br>`COSC 719` / `819` / `825` Image & Signal Proc. | Fall 2027 – Spring 2030 | GRPO reinforcement learning (solver SAT/UNSAT verdicts as rewards), GraphRAG/Qdrant vector indexing, CLT statistical anomaly detection, and multi-modal enclave pipelines. |
| **Security & Cryptography** | `COSC 735` Advanced Wireless Security<br>`COSC 645` Applied Cryptography | Spring 2029<br>Fall 2029 | FIPS 140-3 cryptographic enforcement, SHA-256 ingestion attestation, VLAN air-gapping, and lattice-based post-quantum cryptography. |
| **Dissertation Execution** | `COSC 90X` Dissertation (4 cr × 3 terms = 12 cr) | Spring 2029 – Spring 2030 | Empirical benchmarking, peer-reviewed IEEE/ACM publications, and defense of Sovereign AI Enclave Guardrails. |

---

## 2. Term-by-Term Roadmap & Academic Gates (72 Credits)

| Term | Approved POS Courses & Credits | Cum. Cr. | Academic Gate & Research Milestone |
| :--- | :--- | :---: | :--- |
| **Spring 2027** | `COSC 502` Computer Organization (3)<br>`COSC 504` Software Design & Dev 2 (3)<br>`COSC 522` Discrete Structures (3) | **9** | Establish ≥3.25 GPA baseline; deploy Z3 SMT-LIB2 policy verifier, C++ attestation wrapper, and FP16/BF16 telemetry harness. |
| **Summer 2027** | `COSC 514` Operating Systems (3)<br>`COSC 528` Design & Analysis of Algorithms (3) | **15** | Complete all 15 Core Credits with ≥3.25 GPA to qualify for **Advancement to Candidacy**; implement eBPF exit-gate filter (`EXP-002`). |
| **Fall 2027** | `COSC 531` Database Design (3)<br>`COSC 573` Artificial Intelligence 1 (3)<br>`COSC 614` Operating Systems 2 (3) | **24** | File **Advancement to Candidacy** paperwork; harden Postgres RLS + GraphRAG schema and submit first IEEE/ACM workshop paper. |
| **Spring 2028** | `COSC 831` Adv. Data Warehouse & Mining (3)<br>`COSC 687` Distributed Computer Systems (3)<br>`COSC 673` Artificial Intelligence 2 (3) | **33** | Sit for **Doctoral Qualifying Examination**; benchmark 4-node $K_4$ Thunderbolt 5 RDMA tensor parallelism and Z3/CVC5 reasoning loops. |
| **Summer 2028** | `COSC 674` Applied Machine Learning (3) | **36** | Reach halfway credit milestone (36/72 cr); train QLoRA/DoRA adapters on CMMC 2.0 and NIST SP 800-171 corpora across Plane 2. |
| **Fall 2028** | `COSC 750` Pattern Recognition (3)<br>`COSC 719` Image Processing (3)<br>`COSC 731` Principles of Data Mining (3) | **45** | **Hard Deadline:** File *Selection of Doctoral Advisor* form (end of Year 2) and route POS for Advisor, College Dean, and Graduate School Dean signatures; implement CLT anomaly detection. |
| **Spring 2029** | `COSC 735` Advanced Wireless Security (3)<br>`COSC 887` High Performance Computing (3)<br>`COSC 90X` Dissertation (4) | **55** | Pass **Comprehensive Examination** and defend **Dissertation Proposal**; execute GRPO reinforcement learning with solver SAT/UNSAT rewards. |
| **Fall 2029** | `COSC 645` Applied Cryptography (3)<br>`COSC 825` Signal Processing (3)<br>`COSC 90X` Dissertation (4) | **65** | Complete dissertation experimental validation; integrate FIPS 140-3 and lattice-based post-quantum cryptography; submit journal paper. |
| **Spring 2030** | `COSC 819` Image Processing 2 (3)<br>`COSC 90X` Dissertation (4) | **72** | **Final Dissertation Defense**, Graduate School clearance, open-source release on `hive.eds-360.com`, and **May 2030 Graduation**. |

---

## 3. Mandatory Governance Checkpoints

- [ ] **Summer 2027 (15 Core Credits):** Maintain cumulative GPA ≥ 3.25 across `COSC 502`, `504`, `522`, `514`, and `528` to clear Advancement to Candidacy threshold.
- [ ] **Fall 2027:** Submit Advancement to Candidacy documentation and first IEEE/ACM workshop manuscript.
- [ ] **Spring 2028:** Pass Doctoral Qualifying Examination (supported by [`../literature/reading-matrix.md`](../literature/reading-matrix.md) and the weekly Candidacy Vault ingestion manifest).
- [ ] **Fall 2028 (Hard Deadline — End of Year 2):** Submit *Selection of Doctoral Advisor* form and complete full POS signature routing (Advisor, College Dean, Graduate School Dean).
- [ ] **Spring 2029:** Pass Comprehensive Examination and defend formal Dissertation Proposal.
- [ ] **Spring 2030:** Final Dissertation Defense and May 2030 Graduation.
