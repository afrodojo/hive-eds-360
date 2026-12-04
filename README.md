# HIVE-EDS-360 — Doctoral Research Hub & Sovereign AI Enclave Portal

**Researcher:** Asaad Morman  
**Program:** Doctor of Science (D.Sc.) in Computer Science, Bowie State University  
**Portal:** `hive.eds-360.com`  
**Role:** Central doctoral research hub, documentation layer, literature index, experiment registry, and public/committee-facing enclave portal.

---

## Research Mission

This repository anchors a doctoral research program at the intersection of **high-assurance operating system primitives**, **formal verification**, and **sovereign neural architectures**. It coordinates theoretical framing, literature synthesis, evaluation protocols, and public research digests across a constellation of companion codebases.

### Core Research Pillars

| # | Pillar | Core Investigation | Primary Companion Repo(s) |
| :-: | :--- | :--- | :--- |
| **01** | **Sovereign AI & Air-Gapped Edge RAG** | Isolated multi-node enclaves (`vm-node1`–`vm-node5`), offline vector indexing, local vLLM inference, and zero-cloud execution boundaries. | `eds-formal-rag`, `AI-Lab-Hybrid-DASSensei` |
| **02** | **eBPF Kernel Egress Quarantine** | Linux Ring-0 eBPF cgroup/socket enforcement eliminating unauthorized egress and side-channel data exfiltration at the syscall boundary. | `cyber-dojo-sensei`, `eds-formal-rag` |
| **03** | **SMT/SAT Constrained Decoding** | Formal Satisfiability Modulo Theories (Z3) invariants pruning policy-violating candidate logits during autoregressive generation. | `eds-formal-rag`, `sensei-phd` |
| **04** | **Differentially Private & Verifiable Vector Retrieval** | Hardening offline vector stores against embedding inversion and membership inference via bounded noise injection and Merkle-DAG integrity checks. | `eds-formal-rag`, `AI-Lab-Hybrid-DASSensei` |

---

## Companion Repository Topology

`hive-eds-360` serves as the **research hub and documentation layer**. Executable systems, formal decoding engines, CMMC control-plane automation, and daily biometric/focus workflows live in linked repositories tracked in [`trackers/linked_repos.json`](trackers/linked_repos.json) and mapped in [`research/ecosystem/companion-repos-map.md`](research/ecosystem/companion-repos-map.md):

| Repository | Domain / ID | Role in Research & Daily Operations |
| :--- | :--- | :--- |
| [`eds-formal-rag`](https://github.com/afrodojo/eds-formal-rag) | `das.eds-360.com` | Flagship formal RAG, Z3 logits operator ($\hat{L}_i = L_i + \log \Phi(t_i)$), AMD SEV-SNP attestation & 12h/48h burn-in suite |
| [`sat-constrained-decoding-research`](https://github.com/afrodojo/sat-constrained-decoding-research) | `NSF-SBIR-CT-2026-001` | Core Pillar 03 Z3/SAT inference engine (`BranchAndBoundLogitPruner`, `PrefixDAGCache`), multi-var/regex processors & latency benchmarks |
| [`enclave-control-plane`](https://github.com/afrodojo/enclave-control-plane) | Plane 1 (`10.0.10.0/24`) | Ansible `fips=1` playbooks, CMMC Level 2 SSP, SIEM AU-2 vault sync, SOAR watchdog & `sync_hive.yml` auto-publisher |
| [`hive-alignment`](https://github.com/afrodojo/hive-alignment) | `hive-align.eds-360.com` | Daily zero-knowledge AES-GCM-256 cockpit for WHOOP/Garmin/Fitdays biometrics, PHUL training, Salat alignment, Rule of 3 focus, 3Q recall & arXiv paper scouting |
| [`AI-Lab-Hybrid-DASSensei`](https://github.com/afrodojo/AI-Lab-Hybrid-DASSensei) | `dassensei.eds-360.com` | Local prototyping, offline embedding benchmarks & QLoRA/DoRA fine-tuning workflows |
| [`cyber-dojo-sensei`](https://github.com/afrodojo/cyber-dojo-sensei) | `cyberdojosensei.eds-360.com` | Adversarial ML defense, prompt injection evaluation & eBPF cyber defense labs |
| [`sensei-phd`](https://github.com/afrodojo/sensei-phd) | `hive.eds-360.com` | Integrated doctoral command center & cross-domain academic planning |

---

## Repository Structure

```text
hive-eds-360-main/
├── README.md                              # Doctoral hub overview & ecosystem map
├── CITATION.cff                           # Machine-readable academic citation metadata
├── research/                              # Core doctoral research workspace
│   ├── README.md                          # Research workflow & milestone index
│   ├── glossary-and-plain-english-legend.md # Everyday guide to symbols, equations, acronyms & theories
│   ├── proposal/
│   │   └── research-agenda.md             # Problem statement, RQs, threat model & dual-plane architecture
│   ├── literature/
│   │   ├── references.bib                 # Master BibTeX citation database (20 verified papers)
│   │   └── reading-matrix.md              # Qualifying exam & literature synthesis matrix
│   ├── experiments/
│   │   ├── EXPERIMENT_TEMPLATE.md         # Reproducible benchmark & evaluation protocol template
│   │   ├── experiment-registry.md         # Cross-repository experiment & artifact log
│   │   ├── EXP-001-airgapped-vector-merkle.md
│   │   ├── EXP-002-ebpf-kernel-egress-quarantine.md
│   │   ├── EXP-003-z3-smt-constrained-decoding.md
│   │   └── EXP-004-dp-vector-retrieval-vec2text.md
│   ├── coursework/
│   │   ├── program-of-study-2027-2030.md  # Approved 72-credit BSU D.Sc. Program of Study & gates
│   │   └── spring-2027-alignment.md       # BSU COSC 502 / 504 / 522 term deliverables
│   ├── infrastructure/
│   │   ├── plane2-cyberdeck-blueprint.md  # Plane 2 VLAN 20 & Pelican 1650 K4 TB5 RDMA blueprint
│   │   ├── 01_network_and_rdma.sh         # Day-1 static 10GbE (MTU 9000) & RDMA enablement script
│   │   ├── hosts.json                     # 4-node M5 Ultra RDMA collective hostfile
│   │   └── mcp_research.example.json      # Candidacy Vault & Z3 Formal Guardrail MCP config
│   ├── ecosystem/
│   │   └── companion-repos-map.md         # Master integration map across all 7 companion repos
│   └── operations/
│       └── daily-research-and-health-cadence.md # HIVE Alignment biometric-gated daily research & health loop
├── docs/                                  # GitHub Pages mirror & dated research digests (*.md)
│   └── 2026-12-04-doctoral-research-baseline.md
├── trackers/                              # JSON trackers (assignments, linked repos, SBIR grants)
├── api/ & functions/ & worker/            # Telemetry ingestion & Cloudflare/Pages backend routes
├── scripts/                               # Telemetry streaming, repo sync & automation scripts
└── *.html                                 # Enclave portfolio, research hub, RAG & SIEM dashboards
```

---

## Working With This Hub

1. **Log new papers** in [`research/literature/references.bib`](research/literature/references.bib) and synthesize findings in [`research/literature/reading-matrix.md`](research/literature/reading-matrix.md).
2. **Design & register experiments** by copying [`research/experiments/EXPERIMENT_TEMPLATE.md`](research/experiments/EXPERIMENT_TEMPLATE.md) and indexing the companion repo commit SHA in [`research/experiments/experiment-registry.md`](research/experiments/experiment-registry.md).
3. **Publish research updates** by adding a date-prefixed Markdown digest (`YYYY-MM-DD-<topic>.md`) in `docs/`. Once pushed to `main`, `research.html` automatically fetches and renders the latest `.md` digest in the *Active Enclave Research Digests* feed.

---

## Citation

If referencing this research architecture or documentation hub, please use [`CITATION.cff`](CITATION.cff).

## Contact

- **Email:** `dassenseibsu@pm.me`
- **Affiliation:** Department of Computer Science, Bowie State University
