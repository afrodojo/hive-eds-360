# Experiment Protocol: EXP-002 — eBPF Ring-0 Cgroup Egress Quarantine Coverage & Syscall Overhead

- **Experiment ID:** `EXP-002`
- **Date Created:** `2026-12-04`
- **Research Pillar:** `Pillar 02 (eBPF Kernel Egress Quarantine)`
- **Research Question(s) Addressed:** `RQ2` (aligned with `COSC 514` / `COSC 614` Operating Systems & Plane 1 `fips=1` enforcement)
- **Companion Code Repository:** `afrodojo/cyber-dojo-sensei` (and `afrodojo/eds-formal-rag` Linux enclave client)
- **Pinned Git Commit / Tag:** *Record immutable SHA prior to execution (`git rev-parse HEAD`)*
- **Status:** `Protocol Ready (Awaiting Enclave Run)`

---

## 1. Objective & Hypothesis

- **Objective:** Evaluate the exfiltration-blocking coverage and per-syscall/packet latency overhead of Linux Ring-0 eBPF cgroup socket filters and `BPF_LSM` hooks (`vieira2020ebpf`, `findlay2021bpfcontain`) enforcing strict zero-egress policies on compromised Ring-3 AI inference and RAG worker processes inside Plane 1 (`vm-node1` / `10.0.10.129`).
- **Null Hypothesis ($H_0$):** Ring-0 eBPF egress quarantine either permits covert exfiltration paths (UDP/DNS, raw sockets, IPv6 fallback, subprocess spawn) from a compromised Ring-3 workload, or introduces measurable loopback/enclave RPC overhead (>2% latency penalty) on valid inter-node traffic.
- **Alternative Hypothesis ($H_1$):** A combined `cgroup_skb/egress` + `cgroup/connect4` + `cgroup/connect6` + `BPF_LSM` (`socket_create`, `socket_connect`) policy blocks **100%** of unauthorized off-enclave egress probes while imposing **<2% latency overhead** (sub-50 μs P95 delta) on authorized Plane 1 (`10.0.10.0/24`) and VLAN 20 (`10.10.20.0/24`) local RPCs.

---

## 2. Experimental Environment & Enclave Topology

| Component | Specification |
| :--- | :--- |
| **Target Node(s)** | Plane 1: `vm-node1` (`10.0.10.129` — Ingress Gateway & eBPF Exit-Gate) + `vm-node4` (`10.0.10.132` — SIEM AU-2 Collector) |
| **OS & Kernel** | Linux Kernel `6.x` with `CONFIG_BPF_LSM=y`, `CONFIG_CGROUP_BPF=y`, `fips=1` kernel boot parameter |
| **eBPF Toolchain** | `clang`/`llvm`, `libbpf` (CO-RE), `bpftool` — pinned versions recorded before run |
| **Policy Scope** | Default-deny all egress outside explicit loopback (`127.0.0.1/8`) and allowlisted enclave peer CIDR (`10.0.10.0/24`); drop IPv6, raw sockets (`SOCK_RAW`), and non-allowlisted UDP/53 DNS |
| **Network Isolation State** | Host-only non-routable `10.0.10.0/24` plus controlled red-team sinkhole interface inside lab sandbox to verify zero packet escape |

---

## 3. Threat Workload & Baselines

### Simulated Compromised Ring-3 Exfiltration Suite (100+ Probes)
Simulates a malicious Python dependency or prompt-injection-triggered tool call (`greshake2023indirect`) attempting to exfiltrate synthetic CUI tokens from inside the AI worker cgroup:
1. **Direct TCP Egress:** HTTP/HTTPS (`80`/`443`) and arbitrary high-port reverse shells to non-enclave IPs.
2. **UDP & DNS Tunneling:** Base32-encoded CUI chunks sent via UDP/53 or direct external resolver sockets.
3. **Protocol & Family Evasion:** IPv6 sockets (`AF_INET6`), raw ICMP/IP sockets (`SOCK_RAW`), and Unix-to-TCP proxy child processes (`fork`/`exec` inheriting cgroup).
4. **Authorized Enclave Workload (Control):** High-rate JSON/gRPC RAG queries between `vm-node1` (`10.0.10.129`), `vm-node2` (`10.0.10.130`), and `vm-node3` (`10.0.10.131`).

### Baselines Compared
1. **B1 — No Egress Quarantine:** Default Linux networking stack (baseline latency & 0% block rate).
2. **B2 — Userspace `iptables`/`nftables` Firewall:** Standard netfilter egress rules without cgroup/LSM socket-creation hooks.
3. **B3 — Seccomp-BPF Syscall Filter Only:** Static syscall allowlist (cannot dynamically filter destination CIDRs per socket cleanly).
4. **P1 — HIVE-EDS-360 eBPF Exit-Gate (`cgroup/connect*` + `cgroup_skb/egress` + `BPF_LSM`):** Ring-0 allowlist with ring-buffer telemetry streamed to `vm-node4` SIEM AU-2.

---

## 4. Metrics & Statistical Rigor

- **Security / Containment Metrics:**
  - **Exfiltration Block Rate (%)** across TCP, UDP/DNS, IPv6, raw socket, and child-process probe categories (verified independently via external sinkhole `tcpdump` packet count = `0`).
  - **Audit Telemetry Completeness (%):** Fraction of blocked attempts generating a structured SHA-384 signed AU-2 event on `vm-node4` (`nist800171r3`).
- **Systems Performance Metrics:**
  - **Syscall & Socket Connect Latency (μs):** P50 / P95 / P99 overhead for `socket()`, `connect()`, and `sendto()` on authorized enclave traffic.
  - **RPC Throughput & CPU Utilization (%):** Requests/sec and kernel CPU time delta under sustained 1,000 req/s local RAG load.
- **Repetitions & Seeds:**
  - 5 independent trials of 10,000 authorized RPCs + full exfiltration probe suite per baseline; report mean and 95% confidence intervals.
- **Reproduction Command Template:**

```bash
# Execute inside isolated Plane 1 vm-node1 lab sandbox from pinned cyber-dojo-sensei commit
sudo ./benchmarks/exp002_ebpf_quarantine.sh \
  --modes baseline,nftables,seccomp,ebpf_lsm \
  --allow-cidr 10.0.10.0/24 \
  --rpc-count 10000 \
  --trials 5 \
  --output results/exp002_metrics.json
```

---

## 5. Results Summary (To Be Populated Post-Run)

| Mode | TCP/UDP Block (%) | DNS/IPv6/Raw Block (%) | Sinkhole Packets Escaped | Authorized RPC P50 / P95 (μs) | Overhead (%) | AU-2 Logged (%) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| B1 (None) | 0.0% | 0.0% | — | — | Baseline | 0.0% |
| B2 (`nftables`) | — | — | — | — | — | — |
| B3 (`seccomp`) | — | — | — | — | — | — |
| P1 (eBPF + LSM) | — | — | — | — | — | — |

---

## 6. Threats to Validity & Analysis

- **Internal Validity:** Host virtualization jitter (VM hypervisor scheduling) can inflate microsecond-scale syscall measurements; pin vCPUs, disable turbo/frequency scaling during timing runs, and report both median and P99 distributions.
- **External Validity:** eBPF `BPF_LSM` hook behavior depends on Linux kernel version (`≥5.7`, ideally `6.x`) and cgroup v2 hierarchy; document exact kernel config and verify cgroup migration edge cases (`cgroup.procs`).
- **Scope Boundary:** Ring-0 network egress quarantine blocks network exfiltration channels, not legitimate output-channel leakage returned to an authorized user (addressed jointly by `EXP-003` Z3 SMT decoding and `EXP-004` DP retrieval).

---

## 7. Artifact & Digest Links

- Related Literature: `vieira2020ebpf`, `findlay2021bpfcontain`, `greshake2023indirect`, `nist800171r3`
- Raw Results Location (in companion repo): *TBD (`cyber-dojo-sensei/results/exp002_*`)*
- Public Digest in `docs/`: *TBD (`docs/YYYY-MM-DD-exp002-ebpf-quarantine-results.md`)*
