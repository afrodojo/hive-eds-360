# Doctoral Research Workspace

This directory is the central documentation and governance layer for Asaad Morman's **Doctor of Science (D.Sc.) in Computer Science** research at Bowie State University (Approved 72-credit POS, Spring 2027 – May 2030).

## Directory Map

| Path | Purpose |
| :--- | :--- |
| [`glossary-and-plain-english-legend.md`](glossary-and-plain-english-legend.md) | Everyday plain-English legend for all animation colors, equations, symbols, acronyms, and theories with examples |
| [`proposal/research-agenda.md`](proposal/research-agenda.md) | Working problem statement, research questions (RQ1–RQ4), threat model, hypotheses, and dual-plane architecture |
| [`literature/references.bib`](literature/references.bib) | Master BibTeX database (20 verified peer-reviewed papers, 5 per pillar) |
| [`literature/reading-matrix.md`](literature/reading-matrix.md) | Qualifying exam literature synthesis matrix and cross-pillar positioning threads |
| [`experiments/EXPERIMENT_TEMPLATE.md`](experiments/EXPERIMENT_TEMPLATE.md) | Reproducible protocol template for benchmark and formal verification studies |
| [`experiments/experiment-registry.md`](experiments/experiment-registry.md) | Central index tracking `EXP-001` through `EXP-004` across companion repositories |
| [`coursework/program-of-study-2027-2030.md`](coursework/program-of-study-2027-2030.md) | Complete approved 72-credit 2027–2030 Program of Study, CS stack mapping, and academic gates |
| [`coursework/spring-2027-alignment.md`](coursework/spring-2027-alignment.md) | Spring 2027 course-to-lab deliverables (`COSC 502`, `COSC 504`, `COSC 522`) & weekly Candidacy Vault cadence |
| [`infrastructure/plane2-cyberdeck-blueprint.md`](infrastructure/plane2-cyberdeck-blueprint.md) | Plane 2 VLAN 20 (`10.10.20.0/24`) & Pelican 1650 $K_4$ TB5 RDMA hardware blueprint + Day-1 scripts (`01_network_and_rdma.sh`, `hosts.json`, `mcp_research.example.json`) |
| [`ecosystem/companion-repos-map.md`](ecosystem/companion-repos-map.md) | Unified map of `eds-formal-rag`, `sat-constrained-decoding-research`, `enclave-control-plane`, `hive-alignment`, and supporting repos |
| [`operations/daily-research-and-health-cadence.md`](operations/daily-research-and-health-cadence.md) | Biometric-gated daily research, WHOOP/Garmin/PHUL auto-regulation, Salat schedule, and `scout_papers.py` literature cadence |

---

## Standard Research Workflow (Hub + Companion Repos)

1. **Hypothesize & Frame (Here):** Define the research question, formal invariant, or threat assumption in `proposal/research-agenda.md`.
2. **Ground in Literature (Here):** Add BibTeX entries to `literature/references.bib` and extract methodology/gaps into `literature/reading-matrix.md`.
3. **Specify Evaluation Protocol (Here):** Author an experiment spec under `research/experiments/EXP-XXX-<slug>.md` using `EXPERIMENT_TEMPLATE.md` before running benchmarks.
4. **Implement & Execute (Companion Repos + Plane 1/2 Hardware):** Run code, Z3/CVC5 solvers, eBPF programs, and benchmarks in `eds-formal-rag`, `AI-Lab-Hybrid-DASSensei`, or `cyber-dojo-sensei`, tagging the exact commit SHA.
5. **Log & Publish (Here + `docs/`):** Record metrics and commit SHAs in `experiments/experiment-registry.md`, and publish a milestone summary in `docs/YYYY-MM-DD-<topic>.md` so `research.html` updates automatically.

---

## Readiness Checklist

- [x] Establish doctoral research hub structure and citation metadata (`README.md`, `CITATION.cff`)
- [x] Codify approved 72-credit 2027–2030 Program of Study and Spring 2027 deliverables (`coursework/`)
- [x] Document Dual-Plane enclave architecture & Plane 2 Day-1 RDMA/MCP provisioning configs (`infrastructure/`)
- [x] Reconcile enclave network specs and harden telemetry security defaults
- [x] Draft committee-ready experiment protocols for all four core experiments (`EXP-001` through `EXP-004`)
- [ ] Execute Plane 2 Day-1 RDMA validation gate (`mlx.launch --backend jaccl`) once hardware assembly completes
- [ ] Expand qualifying exam literature synthesis from 20 to 30+ papers across Pillars 01–04 (`literature/reading-matrix.md`)
- [ ] Run `EXP-001`–`EXP-004` in companion repositories and log pinned commit SHAs in `experiments/experiment-registry.md`
- [ ] Clear Summer 2027 15-credit Core GPA gate (≥3.25) for Advancement to Candidacy & submit first IEEE/ACM workshop paper (Fall 2027)
