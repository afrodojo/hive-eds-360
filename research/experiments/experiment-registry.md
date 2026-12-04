# Cross-Repository Experiment Registry

Central ledger linking reproducible benchmarks and formal verification studies executed in companion repositories back to the doctoral research questions in [`../proposal/research-agenda.md`](../proposal/research-agenda.md) and the dual-plane testbed in [`../infrastructure/plane2-cyberdeck-blueprint.md`](../infrastructure/plane2-cyberdeck-blueprint.md).

Use [`EXPERIMENT_TEMPLATE.md`](EXPERIMENT_TEMPLATE.md) when adding new experiments (`EXP-005+`).

---

## Experiment Ledger

| ID | Title | Protocol | Pillar / RQ | Testbed Plane | Companion Repo | Pinned Commit | Primary Metrics | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `EXP-001` | Air-Gapped Vector Ingestion & Merkle-DAG Overhead Benchmark | [`EXP-001`](EXP-001-airgapped-vector-merkle.md) | Pillar 01 & 04 / RQ1, RQ4 | Plane 1 (`vm-node3`) & Plane 2 (`RESEARCH-03/04`) | `AI-Lab-Hybrid-DASSensei` | *TBD* | Tamper detection (%), ingestion throughput, Merkle query overhead, Recall@5 | Protocol Ready |
| `EXP-002` | eBPF Ring-0 Cgroup Egress Quarantine Coverage & Syscall Overhead | [`EXP-002`](EXP-002-ebpf-kernel-egress-quarantine.md) | Pillar 02 / RQ2 | Plane 1 (`vm-node1`, `vm-node4`, `fips=1`) | `enclave-control-plane` & `cyber-dojo-sensei` | *TBD* | Unauthorized socket block rate (%), sinkhole packets = 0, loopback overhead (μs) | Protocol Ready |
| `EXP-003` | Incremental Z3 SMT Constrained Decoding vs. Indirect Prompt Injection | [`EXP-003`](EXP-003-z3-smt-constrained-decoding.md) | Pillar 03 & 02 / RQ3 | Plane 1 (`vm-node2/5`) & Plane 2 (`RESEARCH-HEAD/02`) | `sat-constrained-decoding-research` & `eds-formal-rag` | *TBD* | Attack Success Rate (%), solver overhead (<2 ms/tok), benign accuracy (%) | Protocol Ready (Prototype Live) |
| `EXP-004` | Differentially Private Vector Retrieval Privacy–Utility Frontier vs. Vec2Text | [`EXP-004`](EXP-004-dp-vector-retrieval-vec2text.md) | Pillar 04 / RQ4 | Plane 2 (`RESEARCH-03/04` Qdrant/Neo4j) & Plane 1 | `eds-formal-rag` | *TBD* | Recall@$k$ vs. $\epsilon \in \{0.5..10\}$, Vec2Text ROUGE-L, RAG extraction (%) | Protocol Ready |

---

## Reproducibility Standards

Every completed entry in this registry must record:
1. Exact companion repository name and immutable Git commit SHA or release tag.
2. Hardware/enclave node specification (Plane 1 `10.0.10.0/24` and/or Plane 2 `10.10.20.0/24` $K_4$ RDMA) and fixed random seeds.
3. Both **security/formal metrics** and **systems performance overhead** (no security claims without latency/utility cost).
4. A corresponding milestone summary in `docs/YYYY-MM-DD-<slug>.md` when results are ready for advisor or public review.
