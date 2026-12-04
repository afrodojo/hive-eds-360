# Plane 2 Research Enclave & Pelican 1650 Tactical AI Cyberdeck Blueprint

Authoritative hardware, network, and provisioning reference for the **Plane 2 Sovereign AI Research Cluster** (VLAN 20: `10.10.20.0/24`, MTU 9000 jumbo frames), designed to isolate desktop rendering, Zotero indexing, and symbolic solvers on `RESEARCH-HEAD` from the 4-node headless Mac Studio M5 Ultra RDMA compute collective (`RESEARCH-01`–`04`).

---

## 1. Dual-Plane Enclave Separation

| Enclave Plane | Network / VLAN | Platform & Nodes | Primary Research Role |
| :--- | :--- | :--- | :--- |
| **Plane 1 — Linux Security & Governance Enclave** | `10.0.10.0/24` (Non-routable host isolation) | Linux VMs `vm-node0`–`vm-node5` (`10.0.10.128`–`.133`, `fips=1`, LUKS2, TPM 2.0) | Kernel-level `fips=1`, Ring-0 eBPF egress quarantine (`EXP-002`), SIEM AU-2 zero-plaintext audit logs, Postgres RLS isolation. |
| **Plane 2 — Tactical AI Research Compute Plane** | VLAN 20 (`10.10.20.0/24`, 10GbE MTU 9000) + $K_4$ TB5 RDMA (`192.168.100–105.0/30`) | `RESEARCH-HEAD` (M5 Max 36 GB) + `RESEARCH-01`–`04` (4× M5 Ultra, 384 GB / 4.8 TB/s) inside Pelican 1650 Cyberdeck | Local LLM inference (`Qwen3-235B`, `Llama-3.3 70B`, `Qwen2.5-Coder 32B`), Z3/CVC5 SMT-LIB2 verification (`EXP-003`), in-memory Qdrant + Neo4j GraphRAG (`EXP-001`, `EXP-004`), QLoRA/DoRA & GRPO training. |

---

## 2. Plane 2 Network & Compute Node Allocation

All five Plane 2 nodes connect through `SW-RSRCH-10G` (8-Port 10GbE, MTU 9000) with a 10GbE uplink to the Cisco Meraki MS130-48P and a 20 TB NFS v4 storage array (`/mnt/nfs/research/`).

| Hostname & IP | Hardware Specification | Operational Role & Sustainable Workload |
| :--- | :--- | :--- |
| **`RESEARCH-HEAD`** (`10.10.20.10`) | Mac Studio M5 Max (18C CPU, 32C GPU, 36 GB RAM, 512 GB SSD, 460 GB/s) | Cockpit desktop driving dual 49" displays (TB5 #1/#2) & scratch NVMe (TB5 #3). Runs `exo` / `mlx.launch` scheduler (excluded from memory sharding), `mcp_research.json`, DuckDB candidacy vault, Z3/CVC5 solvers, and Tailscale/WireGuard remote gateway. |
| **`RESEARCH-01–04`** (`10.10.20.11`–`.14`, Pooled Mode) | 4× Mac Studio M5 Ultra (384 GB Total RAM / ~335 GB Metal VRAM, 4.8 TB/s) | Headless $K_4$ Thunderbolt 5 RDMA collective (<10 μs sync). Runs `Qwen3-235B-A22B` (Q8_0, ~235 GB) + ~100 GB KV-cache, `Llama 4 Scout` (109B FP16/Q8), and QLoRA/DoRA fine-tuning up to 70B–72B models. |
| **`RESEARCH-01`** (`.11`, Single-Node) | Mac Studio M5 Ultra (96 GB RAM, 1.2 TB/s) | Dedicated orchestrator running `Llama-3.3 70B` (Q8_0, ~74 GB) + 8B speculative draft (~45–55 tok/s) for literature synthesis and agentic routing with zero network hops. |
| **`RESEARCH-02`** (`.12`, Single-Node) | Mac Studio M5 Ultra (96 GB RAM, 1.2 TB/s) | Dedicated neuro-symbolic coder running `Qwen2.5-Coder 32B` (FP16, ~65 GB) to translate natural-language policies into SMT-LIB2 syntax alongside parallel theorem-proving workers. |
| **`RESEARCH-03` & `04`** (`.13`–`.14`, Single-Node) | 2× Mac Studio M5 Ultra (192 GB Combined RAM) | In-memory Qdrant vector DB + Neo4j GraphRAG + `bge-m3` / `bge-reranker-large` hosting millions of embedded textbook/research chunks at <15 ms retrieval latency. |

---

## 3. Exact 6-Cable $K_4$ Thunderbolt 5 Mesh Wiring Matrix

Ports `TB5-1`, `TB5-2`, and `TB5-3` on each headless M5 Ultra are dedicated exclusively to the $K_4$ RDMA mesh (`TB5-4` remains free for local NVMe checkpointing).

| Cable ID | Source Node & Port | Destination Node & Port | Grid Path | Length | RDMA Subnet |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **`LINK-A`** | `RESEARCH-01` (`.11`) `TB5-1` | `RESEARCH-02` (`.12`) `TB5-1` | Top Horizontal | 0.8 m | `192.168.100.1–.2/30` |
| **`LINK-B`** | `RESEARCH-03` (`.13`) `TB5-1` | `RESEARCH-04` (`.14`) `TB5-1` | Bottom Horizontal | 0.8 m | `192.168.101.1–.2/30` |
| **`LINK-C`** | `RESEARCH-01` (`.11`) `TB5-2` | `RESEARCH-03` (`.13`) `TB5-2` | Left Vertical | 0.8 m | `192.168.102.1–.2/30` |
| **`LINK-D`** | `RESEARCH-02` (`.12`) `TB5-2` | `RESEARCH-04` (`.14`) `TB5-2` | Right Vertical | 0.8 m | `192.168.103.1–.2/30` |
| **`LINK-E`** | `RESEARCH-01` (`.11`) `TB5-3` | `RESEARCH-04` (`.14`) `TB5-3` | Cross-Diagonal 1 | 1.0 m | `192.168.104.1–.2/30` |
| **`LINK-F`** | `RESEARCH-02` (`.12`) `TB5-3` | `RESEARCH-03` (`.13`) `TB5-3` | Cross-Diagonal 2 | 1.0 m | `192.168.105.1–.2/30` |

---

## 4. Pelican 1650 Tactical AI Cyberdeck Physical Summary

- **Chassis:** Pelican 1650NF (interior `725.7 × 445.0 × 270.5 mm`), no-drill hull preservation via drop-in `715 × 435 × 6 mm` ABS/HDPE baseboard + 4× 95A TPU perimeter vibration wedges (`pelican1650_cyberdeck_and_bluetti_divider.scad`).
- **Front-Left Compute Deck (`Z = 65 mm`):** 2×2 grid of `RESEARCH-01–04` with 25–30 mm rear exhaust clearance to bulkhead airflow slots (`Z = 88 mm`).
- **Basement Sled (`Z = 0–60 mm`):** Compact 5/8-port 10GbE switch + low-profile 4-outlet surge strip feeding 0.5 m right-angle C13 whips through `Z = 14 mm` tunnels.
- **Rear-Right Off-Grid Power Bay (`385 × 305 × 105 mm`):** BLUETTI Handsfree 2 (512 Wh LiFePO4, 700W AC / 2× 100W USB-C) restrained by ASA corner brackets + 1" cinch straps. *(Remove before commercial air travel per FAA 100/160 Wh rules.)*
- **Field Console:** Samsung Galaxy Tab S10+ (12.4", 512 GB) over USB-C 2.5GbE/5GbE tether.

---

## 5. Day-1 Provisioning & Validation Gate

1. Run [`01_network_and_rdma.sh`](01_network_and_rdma.sh) on all five nodes (`RESEARCH-HEAD` octet `10`, `RESEARCH-01..04` octets `11..14`).
2. Deploy [`hosts.json`](hosts.json) to `/Users/$USER/research-ops/orchestration/hosts.json` (excluding `10.10.20.10` so tensor collectives execute strictly on the symmetric 384 GB pool).
3. Configure MCP tools from [`mcp_research.example.json`](mcp_research.example.json) to expose the DuckDB candidacy vault and `COSC 522` Z3 policy verifier.
4. Execute the **Day-1 RDMA Collective Validation Gate** from `RESEARCH-HEAD`:

```bash
mlx.launch --backend jaccl --hostfile /Users/$USER/research-ops/orchestration/hosts.json \
  python3 -c "import mlx.core as mx; g = mx.distributed.init(); print(g.rank(), g.size())"
```

Confirming ranks `0/4` through `3/4` validates zero-hop $K_4$ RDMA collective readiness.
