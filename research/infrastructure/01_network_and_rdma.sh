#!/usr/bin/env bash
# Plane 2 Research Enclave — Day-1 Static 10GbE (MTU 9000) & RDMA Enablement
# Usage: ./01_network_and_rdma.sh <RESEARCH-HEAD|RESEARCH-01..04> <10..14>
set -euo pipefail

HOSTNAME_TARGET="${1:?Usage: $0 <RESEARCH-HEAD|RESEARCH-01..04> <10..14>}"
OCTET="${2:?Usage: $0 <HOSTNAME> <10..14>}"

sudo scutil --set HostName "$HOSTNAME_TARGET"
sudo scutil --set LocalHostName "$HOSTNAME_TARGET"
sudo scutil --set ComputerName "$HOSTNAME_TARGET"

sudo networksetup -setmanual "Ethernet" "10.10.20.${OCTET}" "255.255.255.0" "10.10.20.1"
sudo networksetup -setmtu "Ethernet" 9000

if [[ "$OCTET" != "10" ]]; then
  sudo rdma_ctl enable
fi
