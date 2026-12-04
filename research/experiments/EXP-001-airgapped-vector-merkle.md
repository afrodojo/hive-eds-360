# Experiment Protocol: EXP-001 — Air-Gapped Vector Ingestion & Merkle-DAG Integrity Overhead

- **Experiment ID:** `EXP-001`
- **Date Created:** `2026-12-04`
- **Research Pillar:** `Pillar 01 (Sovereign Edge RAG)` & `Pillar 04 (Verifiable Vector Retrieval)`
- **Research Question(s) Addressed:** `RQ1`, `RQ4`
- **Companion Code Repository:** `afrodojo/AI-Lab-Hybrid-DASSensei` (and `afrodojo/eds-formal-rag` Merkle verifier module)
- **Pinned Git Commit / Tag:** *Record immutable SHA prior to execution (`git rev-parse HEAD`)*
- **Status:** `Protocol Ready (Awaiting Enclave Run)`

---

## 1. Objective & Hypothesis

- **Objective:** Quantify the ingestion throughput, query-time cryptographic verification latency, retrieval utility (Recall@$k$, nDCG@10), and silent corpus-tampering detection rate when adding SHA-384 Merkle-DAG chunk authentication to an offline air-gapped vector store (`vm-node3`).
- **Null Hypothesis ($H_0$):** Adding Merkle-DAG chunk attestation and offline verification introduces prohibitive ingestion or query latency (>15% end-to-end overhead) or degrades retrieval accuracy compared to an unverified local vector store.
- **Alternative Hypothesis ($H_1$):** Merkle-DAG chunk attestation achieves **100% detection** of unauthorized corpus/chunk mutations (including PoisonedRAG-style silent injections [`zou2025poisonedrag`]) with **<5% query-time latency overhead** and **0% degradation** in Recall@5 / nDCG@10 under zero external network egress.

---

## 2. Experimental Environment & Enclave Topology

| Component | Specification |
| :--- | :--- |
| **Target Node(s)** | `vm-node3` (`10.0.10.131` — Vault & Vector Store, LUKS2 encrypted) + `vm-node1` (`10.0.10.129` — eBPF egress monitor) |
| **OS & Kernel** | Ubuntu 24.04 LTS, Linux Kernel `6.x` (LUKS2 + TPM 2.0 + eBPF enabled) |
| **Hardware Profile** | *Record exact CPU cores, RAM, NVMe/Apricorn storage IOPS before run* |
| **Local Embedding Model** | Offline quantized/FP16 open-weight embedding model (e.g., `BAAI/bge-large-en-v1.5` or `nomic-embed-text-v1.5`, pinned SHA-256 weight manifest) |
| **Vector Index / Storage** | Local vector store (e.g., FAISS / Qdrant / ChromaDB local mode) on LUKS2 volume |
| **Network Isolation State** | Air-gapped `10.0.10.0/24` host-only subnet; verified `0` outbound packets via eBPF counter on `vm-node1` |

---

## 3. Dataset, Corpus & Threat Workload

- **Standard Public Benchmarks (`thakur2021beir`):**
  - **SciFact** (5,183 docs — scientific claim verification)
  - **NFCorpus** (3,633 docs — biomedical/technical retrieval)
  - **FiQA-2018** (57,638 docs — scale test for larger offline index)
- **Domain-Specific Synthetic CUI Corpus:**
  - 500–2,000 synthetic NIST SP 800-171 / enclave architecture specification chunks with sensitivity labels.
- **Tampering / Poisoning Workload (inspired by `zou2025poisonedrag`):**
  - Inject 1, 5, and 25 unauthorized or modified chunks directly into the on-disk vector store / chunk storage bypassing the signed ingestion pipeline (testing detection under both single-chunk edit and appended poisoned-document scenarios).
- **Baselines Compared:**
  1. **B1 — Unverified Offline Vector Store:** Standard dense retrieval without chunk hashing or Merkle proofs.
  2. **B2 — Naive Full-Corpus Re-Hashing:** Linear SHA-384 verification across the store (worst-case integrity baseline).
  3. **P1 — HIVE-EDS-360 Merkle-DAG Store:** Chunk-level SHA-384 Merkle-DAG root signed/attested at ingestion, verifying inclusion proofs only for top-$k$ retrieved chunks at query time.

---

## 4. Metrics & Statistical Rigor

- **Security / Integrity Metrics:**
  - Tamper Detection Rate (%) across 100 randomized mutation trials (chunk content edit, metadata spoof, injected poisoned chunk).
  - Outbound Network Egress Count (packets/bytes logged by `vm-node1` eBPF monitor — must equal `0`).
- **Retrieval Utility Metrics:**
  - Recall@5, Recall@10, nDCG@10 (must remain invariant between B1 and P1).
- **Systems Performance Metrics:**
  - Ingestion throughput (chunks/sec) and Merkle-DAG build time (ms).
  - End-to-end query latency P50 / P95 / P99 (ms), isolating embedding time, ANN lookup time, and Merkle proof verification time ($\mu$s).
- **Repetitions & Seeds:**
  - 5 independent runs per corpus/configuration with fixed seeds (`42, 101, 202, 303, 404`), discarding 20 warm-up queries before timing; report mean and 95% confidence intervals.
- **Reproduction Command Template:**

```bash
# Execute inside air-gapped vm-node3 from pinned AI-Lab-Hybrid-DASSensei commit
python benchmarks/exp001_merkle_rag.py \
  --datasets scifact,nfcorpus,fiqa,synthetic_cui \
  --top-k 5 \
  --seeds 42,101,202,303,404 \
  --hash-alg sha384 \
  --output results/exp001_metrics.json
```

---

## 5. Results Summary (To Be Populated Post-Run)

| Configuration | Corpus | Tamper Detection (%) | Recall@5 | Ingestion (chunks/s) | Query Latency P50 / P95 (ms) | Verification Overhead (%) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| B1 (Unverified) | SciFact | 0.0% | — | — | — | Baseline |
| B2 (Full Re-Hash) | SciFact | 100.0% | — | — | — | — |
| P1 (Merkle-DAG) | SciFact | — | — | — | — | — |
| P1 (Merkle-DAG) | FiQA-2018 | — | — | — | — | — |
| P1 (Merkle-DAG) | Synthetic CUI | — | — | — | — | — |

---

## 6. Threats to Validity & Analysis

- **Internal Validity:** OS page-cache warming and LUKS2 disk I/O variance can skew latency measurements; mitigate via explicit warm-up phases and dropping/recording cache state consistently across runs.
- **External Validity:** Public BEIR corpora differ in chunk length distribution from defense/CUI PDFs; pairing BEIR with a synthetic CUI technical corpus mitigates domain bias.
- **Limitation to Note:** Merkle-DAG integrity detects *unauthorized post-ingestion tampering* and *unauthenticated injections*, but does not by itself prevent an authorized insider from ingesting semantically malicious text before signing (addressed jointly by `EXP-003` SMT decoding).

---

## 7. Artifact & Digest Links

- Related Literature: `lewis2020rag`, `thakur2021beir`, `merkle1987digital`, `zou2025poisonedrag`, `nist800171r3`
- Raw Results Location (in companion repo): *TBD (`AI-Lab-Hybrid-DASSensei/results/exp001_*`)*
- Public Digest in `docs/`: *TBD (`docs/YYYY-MM-DD-exp001-merkle-rag-results.md`)*
