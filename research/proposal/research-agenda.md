# Doctoral Research Agenda & Pre-Proposal Blueprint

- **Doctoral Student:** Asaad Morman
- **Degree:** Doctor of Science (D.Sc.) in Computer Science, Bowie State University (Approved 72-Credit POS, 2027–2030; Coordinator: Dr. Hoda El-Sayed)
- **Working Title:** *Deterministic Guardrails & Architecture for Sovereign AI Enclaves in High-Assurance Environments (`eds-formal-rag`)*
- **Status:** Draft v0.2 (Pre-Proposal / Qualifying Exam Preparation)
- **Last Updated:** 2026-12-04

---

## 1. Problem Statement

Modern Retrieval-Augmented Generation (RAG) systems deployed in defense, critical infrastructure, and regulated enterprises rely heavily on cloud-hosted foundation models and probabilistic post-hoc safety filters. This creates four compounding assurance gaps:

1. **Sovereignty & Exfiltration Risk:** Cloud dependencies and unconstrained host networking allow silent telemetry leakage or covert channel exfiltration of Controlled Unclassified Information (CUI).
2. **Probabilistic Safety Failure:** Soft prompt guardrails and classifier-based output filters fail under adaptive adversarial and indirect prompt injection attacks, offering no formal guarantee of policy satisfaction.
3. **Retrieval Integrity & Privacy Exposure:** Unauthenticated local vector indices are vulnerable to corpus poisoning, while dense embeddings leak sensitive document attributes through embedding inversion and membership inference attacks.
4. **Systems-to-Formal Disconnect:** Kernel isolation (Ring-0), vector storage cryptography, and formal token-level verification are rarely evaluated together as a single end-to-end latency- and security-bounded architecture.

---

## 2. Core Research Questions (RQs)

| ID | Research Question | Primary Pillar | Target Companion Repo |
| :--- | :--- | :--- | :--- |
| **RQ1** | How can a disconnected multi-node enclave architecture enforce verifiable zero-egress execution for local LLM inference and RAG without degrading operational availability? | Pillar 01: Sovereign Air-Gapped RAG | `eds-formal-rag`, `AI-Lab-Hybrid-DASSensei` |
| **RQ2** | What is the enforcement coverage and syscall overhead of Linux Ring-0 eBPF cgroup/socket quarantine policies against covert network exfiltration from compromised AI runtimes? | Pillar 02: eBPF Kernel Egress Quarantine | `cyber-dojo-sensei`, `eds-formal-rag` |
| **RQ3** | Can incremental SMT/SAT constraint solving (Z3) over structured output policies prune violating candidate logits during autoregressive decoding within sub-2 ms/token overhead while achieving deterministic policy compliance? | Pillar 03: SMT/SAT Constrained Decoding | `eds-formal-rag`, `sensei-phd` |
| **RQ4** | What privacy–utility Pareto frontier exists when combining bounded differential privacy perturbation with Merkle-DAG chunk authentication in offline vector retrieval? | Pillar 04: DP & Verifiable Vector Retrieval | `eds-formal-rag`, `AI-Lab-Hybrid-DASSensei` |

---

## 3. Working Hypotheses

- **H1 (Kernel Quarantine):** An eBPF Ring-0 egress allowlist bound to inference and retrieval cgroups blocks 100% of unauthorized TCP/UDP/raw socket egress attempts with measurable CPU/latency overhead under 2% on local loopback traffic.
- **H2 (Formal Decoding):** Incremental Z3 invariant checking on structured safety and schema constraints eliminates policy-violating emissions across indirect prompt injection suites where heuristic/classifier guardrails fail, while keeping median per-token solver latency below a practical interactive threshold.
- **H3 (Private & Verifiable RAG):** Combining Merkle-DAG chunk proofs with calibrated $(\epsilon, \delta)$-differential privacy noise prevents silent index tampering and reduces membership/inversion attack advantage while preserving acceptable Recall@$k$ on domain-specific CUI/technical corpora.

---

## 4. Threat Model

### Assets Protected
- Indexed domain documents (e.g., CUI / NIST SP 800-171 regulated artifacts) and their vector embeddings.
- Model weights, ephemeral KV-cache memory, and enclave cryptographic key material.
- Output policy invariants (no secret leakage, no unauthorized tool/action generation, schema adherence).

### Adversary Capabilities
- **A1 — Indirect Prompt Injection:** Malicious instructions embedded inside retrieved documents attempting to hijack generation or exfiltrate secrets.
- **A2 — Compromised Ring-3 Workload:** An attacker exploiting an inference server or Python dependency to open outbound sockets or tamper with local vector store files.
- **A3 — Embedding Privacy Adversary:** Black-box or white-box query access aiming to reconstruct source text (embedding inversion) or determine corpus membership.

### Out of Scope (Explicit Assumptions)
- Physical side-channel attacks (EM/power analysis) on host silicon outside TPM 2.0 attestation assumptions.
- Compromised Linux kernel (Ring-0 rootkit prior to measured boot).

---

## 5. System Architecture Reference (Reconciled Enclave Topology)

All enclave nodes operate on the non-routable `10.0.10.0/24` host-isolated subnet. Operational dashboards (`portal.html`, `siem-dashboard.html`) monitor the control plane (`vm-node0`) through governance (`vm-node4`), while the research execution pipeline (`index.html`, `about.html`) focuses on the 5 active inference/verification nodes (`vm-node1`–`vm-node5`):

| Logical Role | Enclave Node | Enclave IP | Security Primitive | Key Measurable Artifact |
| :--- | :--- | :--- | :--- | :--- |
| Control Plane (Orchestrator) | `vm-node0` | `10.0.10.128` | Ansible provisioning & enclave digest sync | Configuration drift & attestation state |
| Ingress Gateway | `vm-node1` | `10.0.10.129` | eBPF cgroup/socket egress quarantine & mTLS 1.3 | Blocked syscall telemetry, loopback latency overhead |
| Local AI Core | `vm-node2` | `10.0.10.130` | Ring-3 isolated vLLM runtime, pinned KV-cache | Tokens/sec, memory isolation overhead |
| Vault & Vector Store | `vm-node3` | `10.0.10.131` | LUKS2 + TPM 2.0 + Merkle-DAG + DP retrieval | Recall@$k$ vs. $\epsilon$, Merkle verification time |
| Audit / SIEM Collector | `vm-node4` | `10.0.10.132` | Zero-plaintext SHA-384 commitment logs (AU-2) | Log throughput, tamper-evidence check |
| Formal Invariant Engine | `vm-node5` | `10.0.10.133` | Z3/CVC5 SMT-LIB2 constrained decoding gate | Attack Success Rate (ASR), ms/token overhead |

### Plane 2 Sovereign AI Research Cluster (VLAN 20: `10.10.20.0/24`, MTU 9000)

Complementing Plane 1's Linux `fips=1`/eBPF isolation plane, compute-intensive model serving, GraphRAG indexing, and neuro-symbolic solver execution run on the dedicated Apple Silicon **Plane 2 Tactical AI Cyberdeck** (documented in [`../infrastructure/plane2-cyberdeck-blueprint.md`](../infrastructure/plane2-cyberdeck-blueprint.md)):
- **`RESEARCH-HEAD` (`10.10.20.10`):** Mac Studio M5 Max (36 GB) — `exo`/`mlx.launch` orchestrator, DuckDB Candidacy Vault, Z3/CVC5 solvers, and MCP server host.
- **`RESEARCH-01`–`04` (`10.10.20.11`–`.14`):** 4× headless Mac Studio M5 Ultra (384 GB total RAM / 4.8 TB/s aggregate) wired in a 6-cable $K_4$ Thunderbolt 5 RDMA full mesh (`192.168.100–105.0/30`, <10 μs sync) inside a deployable Pelican 1650 chassis.

---

## 6. Evaluation Metrics & Success Criteria

1. **Security & Assurance:** Attack Success Rate (ASR) under indirect prompt injection; unauthorized egress block rate (%); corpus tampering detection rate (%).
2. **Privacy–Utility:** Retrieval Recall@$k$ / MRR vs. privacy budget $(\epsilon, \delta)$; embedding inversion cosine similarity / ROUGE degradation.
3. **Systems Performance:** End-to-end RAG P50/P95/P99 latency; per-token Z3 constraint solving latency (ms/tok); eBPF syscall overhead ($\mu$s).
4. **Compliance Mapping:** Traceability to NIST SP 800-171 Rev. 3 controls (Access Control, Audit & Accountability AU-2, System & Communications Protection).

---

## 7. Open Decisions for Advisor Review

- [ ] Narrow dissertation scope: evaluate all 4 pillars at architectural level with deep mathematical proofs on **Pillar 03 (SMT Decoding)** and **Pillar 04 (DP + Merkle-DAG RAG)**, or equalize depth across all 4?
- [ ] Select canonical public evaluation datasets (e.g., BEIR / Natural Questions / synthetic CUI benchmark + prompt injection suites) for reproducible peer-reviewed baselines.
- [ ] Confirm target publication venues (e.g., IEEE S&P, USENIX Security, ACM CCS, NDSS, ACSAC, or IEEE TDSC) and submission timeline.
