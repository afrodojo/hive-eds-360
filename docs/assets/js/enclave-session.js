// Shared Multi-Role Session & RBAC Visibility Helper — HIVE-EDS-360
// Aligns client-side UI visibility with config/telemetry_rbac.json
(function (global) {
    const STORAGE_KEY = 'hive_enclave_session';

    const ROLE_PROFILES = {
        PUBLIC: {
            id: 'PUBLIC',
            label: 'Public Visitor',
            shortLabel: 'Public',
            badgeClasses: 'bg-slate-900 text-slate-300 border-slate-700',
            dotClass: 'bg-slate-400',
            showNodeIPs: false,
            showInternalBenchmarks: false,
            showAdminLinks: false,
            redactionLevel: 'COMPLETE_REDACTION',
            permissions: ['Live Enclave Animation', 'Public Research Digests', 'Guardrail Simulator']
        },
        ACADEMIC_PEER: {
            id: 'ACADEMIC_PEER',
            label: 'Academic / Peer Reviewer',
            shortLabel: 'Academic',
            badgeClasses: 'bg-emerald-950 text-emerald-300 border-emerald-700/70',
            dotClass: 'bg-emerald-400',
            showNodeIPs: false,
            showInternalBenchmarks: true,
            showAdminLinks: false,
            redactionLevel: 'ANONYMIZE_IPS_AND_SERIALS',
            permissions: ['Anonymized Z3/RDMA Benchmarks', 'EXP-001..004 Protocols & BibTeX', '2027-2030 POS & Committee Briefs']
        },
        RESEARCHER: {
            id: 'RESEARCHER',
            label: 'Researcher / SBIR Partner',
            shortLabel: 'Researcher',
            badgeClasses: 'bg-amber-950/90 text-amber-300 border-amber-500/60',
            dotClass: 'bg-amber-400',
            showNodeIPs: true,
            showInternalBenchmarks: true,
            showAdminLinks: false,
            redactionLevel: 'RESEARCH_PARTNER_SCOPE',
            permissions: ['Full Dual-Plane IP Topology', 'Plane 2 K4 RDMA Specs', 'RAG Console & Tactical Briefs']
        },
        ADMIN: {
            id: 'ADMIN',
            label: 'Enclave Admin',
            shortLabel: 'Admin',
            badgeClasses: 'bg-indigo-950 text-indigo-300 border-indigo-500/70',
            dotClass: 'bg-indigo-400',
            showNodeIPs: true,
            showInternalBenchmarks: true,
            showAdminLinks: true,
            redactionLevel: 'NONE',
            permissions: ['Full Plane 1 & Plane 2 Telemetry', 'SIEM AU-2 & SOC Portal', 'Admin Console Access']
        }
    };

    function getSession() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !ROLE_PROFILES[parsed.role]) return null;
            return parsed;
        } catch (err) {
            return null;
        }
    }

    function setSession(sessionData) {
        const roleId = ROLE_PROFILES[sessionData.role] ? sessionData.role : 'PUBLIC';
        const record = {
            role: roleId,
            name: (sessionData.name || '').trim() || ROLE_PROFILES[roleId].label,
            email: (sessionData.email || '').trim(),
            affiliation: (sessionData.affiliation || '').trim(),
            signedInAt: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
        // Mirror legacy keys used by portal.html / research.html
        localStorage.setItem('hive_user_email', record.email || 'guest@public.visitor');
        localStorage.setItem('hive_user_role', roleId.toLowerCase());
        return record;
    }

    function clearSession() {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('hive_user_email');
        localStorage.removeItem('hive_user_role');
    }

    function getActiveProfile() {
        const session = getSession();
        if (!session) {
            return { authenticated: false, session: null, profile: ROLE_PROFILES.PUBLIC };
        }
        return { authenticated: true, session, profile: ROLE_PROFILES[session.role] };
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function renderHeaderAuthWidget(containerId) {
        const el = document.getElementById(containerId);
        if (!el) return;
        const { authenticated, session, profile } = getActiveProfile();

        if (authenticated) {
            const display = escapeHtml(session.name || session.email || profile.shortLabel);
            el.innerHTML = `
                <div class="flex items-center gap-2">
                    <a href="auth.html" title="${escapeHtml(profile.label)}${session.affiliation ? ' • ' + escapeHtml(session.affiliation) : ''}"
                       class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono ${profile.badgeClasses} hover:opacity-90 transition">
                        <span class="w-1.5 h-1.5 rounded-full ${profile.dotClass} animate-pulse"></span>
                        <span>${escapeHtml(profile.shortLabel)}</span>
                        <span class="hidden xl:inline text-slate-400">(${display})</span>
                    </a>
                    <button type="button" onclick="HiveSession.signOutAndReload()" class="text-[11px] font-mono text-slate-400 hover:text-white transition" title="Sign out">
                        Sign Out
                    </button>
                </div>
            `;
        } else {
            el.innerHTML = `
                <a href="auth.html" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-bsu-gold/50 bg-bsu-gold/10 text-bsu-gold hover:bg-bsu-gold hover:text-black font-mono text-[11px] font-bold transition-all">
                    <i class="ph ph-sign-in"></i> Enclave Login
                </a>
            `;
        }
    }

    function signOutAndReload() {
        clearSession();
        window.location.reload();
    }

    global.HiveSession = {
        ROLE_PROFILES,
        getSession,
        setSession,
        clearSession,
        getActiveProfile,
        renderHeaderAuthWidget,
        signOutAndReload,
        escapeHtml
    };
})(window);
