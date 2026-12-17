// Shared Multi-Role Account, Profile & PBKDF2 Auth Engine — HIVE-EDS-360
// Aligns client-side UI visibility with config/telemetry_rbac.json
// Uses Web Crypto API (PBKDF2-HMAC-SHA256, 150,000 iterations, 16-byte random salt)
(function (global) {
    const SESSION_KEY = 'hive_enclave_session';
    const ACCOUNTS_KEY = 'hive_enclave_accounts_v1';
    const AUDIT_LOG_KEY = 'hive_enclave_audit_log_v1';
    const MAX_AUDIT_EVENTS = 250;
    const PBKDF2_ITERATIONS = 150000;

    const SUPER_ADMIN_DOMAINS = ['eds-360.com', 'emergingdefensesolutions.com'];
    const ACADEMIC_ADMIN_DOMAINS = ['bowiestate.edu'];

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
            permissions: ['Live Enclave Animation', 'Public Research Digests', 'Guardrail Simulator', 'Plain-English Legend']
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
            permissions: ['Admin Dashboard & User Management', 'Live Testing & Diagnostics Suite', 'Reports, SIEM AU-2 & Audit Exports', 'Full Plane 1 & Plane 2 Telemetry']
        }
    };

    const AVATAR_ACCENTS = {
        gold: { label: 'BSU Gold', bg: 'bg-amber-500/20', border: 'border-amber-400', text: 'text-amber-300' },
        emerald: { label: 'Emerald', bg: 'bg-emerald-500/20', border: 'border-emerald-400', text: 'text-emerald-300' },
        cyan: { label: 'Cyan RDMA', bg: 'bg-sky-500/20', border: 'border-sky-400', text: 'text-sky-300' },
        indigo: { label: 'Indigo', bg: 'bg-indigo-500/20', border: 'border-indigo-400', text: 'text-indigo-300' },
        rose: { label: 'Crimson', bg: 'bg-rose-500/20', border: 'border-rose-400', text: 'text-rose-300' }
    };

    // --- CRYPTOGRAPHIC HELPERS (Web Crypto PBKDF2-SHA256) ---
    function getSubtle() {
        const c = global.crypto || (typeof crypto !== 'undefined' ? crypto : null);
        if (!c || !c.subtle) {
            throw new Error('Secure Web Crypto API (HTTPS/localhost) is required for password hashing.');
        }
        return { cryptoObj: c, subtle: c.subtle };
    }

    function bytesToHex(bytes) {
        return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    }

    function hexToBytes(hex) {
        const arr = new Uint8Array(hex.length / 2);
        for (let i = 0; i < arr.length; i++) {
            arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
        }
        return arr;
    }

    function constantTimeEqual(a, b) {
        if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
        let diff = 0;
        for (let i = 0; i < a.length; i++) {
            diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
        }
        return diff === 0;
    }

    function generateSaltHex(len = 16) {
        const { cryptoObj } = getSubtle();
        const bytes = new Uint8Array(len);
        cryptoObj.getRandomValues(bytes);
        return bytesToHex(bytes);
    }

    function generateRecoveryKey() {
        const { cryptoObj } = getSubtle();
        const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const bytes = new Uint8Array(12);
        cryptoObj.getRandomValues(bytes);
        let raw = '';
        for (let i = 0; i < 12; i++) {
            raw += alphabet[bytes[i] % alphabet.length];
        }
        return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
    }

    async function hashSecret(secret, saltHex) {
        const { subtle } = getSubtle();
        const enc = new TextEncoder();
        const keyMaterial = await subtle.importKey(
            'raw',
            enc.encode(String(secret)),
            { name: 'PBKDF2' },
            false,
            ['deriveBits']
        );
        const derived = await subtle.deriveBits(
            {
                name: 'PBKDF2',
                salt: hexToBytes(saltHex),
                iterations: PBKDF2_ITERATIONS,
                hash: 'SHA-256'
            },
            keyMaterial,
            256
        );
        return bytesToHex(new Uint8Array(derived));
    }

    // --- VALIDATION HELPERS ---
    function normalizeEmail(email) {
        return String(email || '').trim().toLowerCase();
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
    }

    function isAuthorizedAdminEmail(email) {
        const lower = normalizeEmail(email);
        if (!isValidEmail(lower)) return false;
        return (
            lower.endsWith('@eds-360.com') ||
            lower.endsWith('@emergingdefensesolutions.com') ||
            lower.endsWith('@bowiestate.edu')
        );
    }

    // --- ACTIVITY AUDIT LOG ENGINE (Zero secrets/passwords ever stored) ---
    function loadAuditLog() {
        try {
            const raw = localStorage.getItem(AUDIT_LOG_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            return [];
        }
    }

    function recordActivity(eventType, summary, extra) {
        try {
            const session = getSession();
            const logs = loadAuditLog();
            const entry = {
                id: 'EVT-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(Math.random() * 900 + 100),
                timestamp: new Date().toISOString(),
                eventType: String(eventType || 'SYSTEM_EVENT'),
                actorEmail: (extra && extra.actorEmail) || (session && session.email) || 'guest@public.visitor',
                actorRole: (extra && extra.actorRole) || (session && session.role) || 'PUBLIC',
                summary: String(summary || ''),
                page: (typeof location !== 'undefined' && location.pathname) ? location.pathname.split('/').pop() || 'index.html' : 'runtime'
            };
            logs.unshift(entry);
            if (logs.length > MAX_AUDIT_EVENTS) logs.length = MAX_AUDIT_EVENTS;
            localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(logs));
            return entry;
        } catch (err) {
            return null;
        }
    }

    function getActivityLogs() {
        return loadAuditLog();
    }

    function clearActivityLogs() {
        localStorage.setItem(AUDIT_LOG_KEY, '[]');
        recordActivity('AUDIT_LOG_CLEARED', 'Admin cleared local browser activity log history.');
    }

    function listAllAccounts() {
        const map = loadAccountsMap();
        return Object.values(map)
            .map(toPublicAccountView)
            .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    }

    function adminSetUserRole(targetEmailInput, newRole) {
        const { authenticated, profile, session } = getActiveProfile();
        if (!authenticated || !profile.showAdminLinks) {
            throw new Error('Admin privileges required to modify user roles.');
        }
        const targetEmail = normalizeEmail(targetEmailInput);
        if (!ROLE_PROFILES[newRole]) throw new Error('Invalid role identifier.');
        if (newRole === 'ADMIN' && !isAuthorizedAdminEmail(targetEmail)) {
            throw new Error('Target email is not on the authorized admin allowlist.');
        }
        const accounts = loadAccountsMap();
        const account = accounts[targetEmail];
        if (!account) throw new Error('Target account not found.');

        const oldRole = account.role;
        account.role = newRole;
        account.updatedAt = new Date().toISOString();
        accounts[targetEmail] = account;
        saveAccountsMap(accounts);

        if (session && normalizeEmail(session.email) === targetEmail) {
            buildSessionFromAccount(account);
        }
        recordActivity('ADMIN_ROLE_UPDATED', `Changed ${targetEmail} role from ${oldRole} to ${newRole}.`);
        return toPublicAccountView(account);
    }

    function evaluatePasswordStrength(password) {
        const p = String(password || '');
        let score = 0;
        if (p.length >= 8) score++;
        if (p.length >= 12) score++;
        if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
        if (/\d/.test(p)) score++;
        if (/[^A-Za-z0-9]/.test(p)) score++;

        if (p.length === 0) return { score: 0, label: 'Enter password', color: 'text-slate-500', barColor: 'bg-slate-700', pct: 0 };
        if (p.length < 8) return { score: 1, label: 'Too short (min 8 chars)', color: 'text-red-400', barColor: 'bg-red-500', pct: 20 };
        if (score <= 2) return { score: 2, label: 'Weak', color: 'text-orange-400', barColor: 'bg-orange-500', pct: 40 };
        if (score === 3) return { score: 3, label: 'Fair', color: 'text-amber-400', barColor: 'bg-amber-400', pct: 65 };
        if (score === 4) return { score: 4, label: 'Strong', color: 'text-emerald-400', barColor: 'bg-emerald-500', pct: 85 };
        return { score: 5, label: 'Very Strong', color: 'text-emerald-300', barColor: 'bg-emerald-400', pct: 100 };
    }

    // --- ACCOUNT STORE ---
    function loadAccountsMap() {
        try {
            const raw = localStorage.getItem(ACCOUNTS_KEY);
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (err) {
            return {};
        }
    }

    function saveAccountsMap(map) {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map));
    }

    function getAccountByEmail(email) {
        const map = loadAccountsMap();
        return map[normalizeEmail(email)] || null;
    }

    function toPublicAccountView(account) {
        if (!account) return null;
        return {
            id: account.id,
            email: account.email,
            name: account.name,
            role: account.role,
            affiliation: account.affiliation || '',
            title: account.title || '',
            bio: account.bio || '',
            interests: account.interests || '',
            website: account.website || '',
            orcid: account.orcid || '',
            accent: account.accent || 'gold',
            createdAt: account.createdAt,
            updatedAt: account.updatedAt,
            passwordUpdatedAt: account.passwordUpdatedAt
        };
    }

    function buildSessionFromAccount(account) {
        return setSession({
            isRegisteredAccount: true,
            accountId: account.id,
            role: account.role,
            name: account.name,
            email: account.email,
            affiliation: account.affiliation,
            title: account.title,
            accent: account.accent || 'gold'
        });
    }

    // --- ACCOUNT LIFECYCLE API ---
    async function registerAccount(payload) {
        const email = normalizeEmail(payload.email);
        const name = String(payload.name || '').trim();
        const password = String(payload.password || '');
        const role = ROLE_PROFILES[payload.role] ? payload.role : 'ACADEMIC_PEER';
        const affiliation = String(payload.affiliation || '').trim();

        if (!name) throw new Error('Please enter your full name.');
        if (!isValidEmail(email)) throw new Error('Please enter a valid email address.');
        if (password.length < 8) throw new Error('Password must be at least 8 characters long.');
        if ((role === 'ACADEMIC_PEER' || role === 'RESEARCHER') && !affiliation) {
            throw new Error('Please enter your university, lab, or organization.');
        }
        if (role === 'ADMIN' && !isAuthorizedAdminEmail(email)) {
            throw new Error('Admin accounts require an authorized @eds-360.com, @emergingdefensesolutions.com, or @bowiestate.edu email.');
        }

        const accounts = loadAccountsMap();
        if (accounts[email]) {
            throw new Error('An account with this email already exists on this browser. Please sign in instead.');
        }

        const passwordSalt = generateSaltHex(16);
        const passwordHash = await hashSecret(password, passwordSalt);
        const recoveryKey = generateRecoveryKey();
        const recoverySalt = generateSaltHex(16);
        const recoveryHash = await hashSecret(recoveryKey.replace(/-/g, '').toUpperCase(), recoverySalt);

        const now = new Date().toISOString();
        const account = {
            id: 'USR-' + generateSaltHex(4).toUpperCase(),
            email,
            name,
            role,
            affiliation,
            title: String(payload.title || '').trim(),
            bio: String(payload.bio || '').trim(),
            interests: String(payload.interests || '').trim(),
            website: String(payload.website || '').trim(),
            orcid: String(payload.orcid || '').trim(),
            accent: AVATAR_ACCENTS[payload.accent] ? payload.accent : 'gold',
            passwordSalt,
            passwordHash,
            recoverySalt,
            recoveryHash,
            createdAt: now,
            updatedAt: now,
            passwordUpdatedAt: now
        };

        accounts[email] = account;
        saveAccountsMap(accounts);
        const session = buildSessionFromAccount(account);
        recordActivity('ACCOUNT_CREATED', `Registered new ${role} account for ${name} (${email}).`, { actorEmail: email, actorRole: role });

        return { account: toPublicAccountView(account), session, recoveryKey };
    }

    async function authenticateAccount(emailInput, password) {
        const email = normalizeEmail(emailInput);
        if (!isValidEmail(email)) throw new Error('Please enter a valid email address.');
        if (!password) throw new Error('Please enter your password.');

        const account = getAccountByEmail(email);
        if (!account) {
            throw new Error('No account found for that email on this browser. Create an account first or sign in as Public Guest.');
        }

        const computed = await hashSecret(password, account.passwordSalt);
        if (!constantTimeEqual(computed, account.passwordHash)) {
            throw new Error('Incorrect password. Try again or use the Reset Password tab with your Recovery Key.');
        }

        const session = buildSessionFromAccount(account);
        recordActivity('USER_SIGN_IN', `Signed in as ${account.role} (${account.email}).`, { actorEmail: account.email, actorRole: account.role });
        return { account: toPublicAccountView(account), session };
    }

    function updateProfile(emailInput, updates) {
        const email = normalizeEmail(emailInput);
        const accounts = loadAccountsMap();
        const account = accounts[email];
        if (!account) throw new Error('Account record not found.');

        const nextName = String(updates.name ?? account.name).trim();
        if (!nextName) throw new Error('Full name cannot be empty.');

        const nextRole = ROLE_PROFILES[updates.role] ? updates.role : account.role;
        if (nextRole === 'ADMIN' && !isAuthorizedAdminEmail(email)) {
            throw new Error('Admin role requires an authorized @eds-360.com, @emergingdefensesolutions.com, or @bowiestate.edu email.');
        }
        const nextAffiliation = String(updates.affiliation ?? account.affiliation).trim();
        if ((nextRole === 'ACADEMIC_PEER' || nextRole === 'RESEARCHER') && !nextAffiliation) {
            throw new Error('Affiliation / organization is required for Academic and Researcher roles.');
        }

        account.name = nextName;
        account.role = nextRole;
        account.affiliation = nextAffiliation;
        account.title = String(updates.title ?? account.title).trim();
        account.bio = String(updates.bio ?? account.bio).trim();
        account.interests = String(updates.interests ?? account.interests).trim();
        account.website = String(updates.website ?? account.website).trim();
        account.orcid = String(updates.orcid ?? account.orcid).trim();
        account.accent = AVATAR_ACCENTS[updates.accent] ? updates.accent : (account.accent || 'gold');
        account.updatedAt = new Date().toISOString();

        accounts[email] = account;
        saveAccountsMap(accounts);
        const session = buildSessionFromAccount(account);
        recordActivity('PROFILE_UPDATED', `Updated profile metadata (role: ${account.role}, org: ${account.affiliation || 'N/A'}).`, { actorEmail: account.email, actorRole: account.role });
        return { account: toPublicAccountView(account), session };
    }

    async function changePassword(emailInput, currentPassword, newPassword) {
        const email = normalizeEmail(emailInput);
        const accounts = loadAccountsMap();
        const account = accounts[email];
        if (!account) throw new Error('Account record not found.');
        if (!currentPassword) throw new Error('Please enter your current password.');
        if (String(newPassword || '').length < 8) throw new Error('New password must be at least 8 characters long.');

        const currentComputed = await hashSecret(currentPassword, account.passwordSalt);
        if (!constantTimeEqual(currentComputed, account.passwordHash)) {
            throw new Error('Current password is incorrect.');
        }

        const newSalt = generateSaltHex(16);
        const newHash = await hashSecret(newPassword, newSalt);
        const now = new Date().toISOString();
        account.passwordSalt = newSalt;
        account.passwordHash = newHash;
        account.passwordUpdatedAt = now;
        account.updatedAt = now;

        accounts[email] = account;
        saveAccountsMap(accounts);
        recordActivity('PASSWORD_CHANGED', `Rotated PBKDF2-SHA256 password hash for ${email}.`, { actorEmail: email, actorRole: account.role });
        return toPublicAccountView(account);
    }

    async function rotateRecoveryKey(emailInput, currentPassword) {
        const email = normalizeEmail(emailInput);
        const accounts = loadAccountsMap();
        const account = accounts[email];
        if (!account) throw new Error('Account record not found.');

        const currentComputed = await hashSecret(currentPassword, account.passwordSalt);
        if (!constantTimeEqual(currentComputed, account.passwordHash)) {
            throw new Error('Current password is incorrect.');
        }

        const newKey = generateRecoveryKey();
        const newSalt = generateSaltHex(16);
        const newHash = await hashSecret(newKey.replace(/-/g, '').toUpperCase(), newSalt);
        account.recoverySalt = newSalt;
        account.recoveryHash = newHash;
        account.updatedAt = new Date().toISOString();

        accounts[email] = account;
        saveAccountsMap(accounts);
        recordActivity('RECOVERY_KEY_ROTATED', `Rotated 12-character recovery key for ${email}.`, { actorEmail: email, actorRole: account.role });
        return newKey;
    }

    async function resetPasswordWithRecoveryKey(emailInput, recoveryKeyInput, newPassword) {
        const email = normalizeEmail(emailInput);
        const accounts = loadAccountsMap();
        const account = accounts[email];
        if (!account) throw new Error('No account found for that email on this browser.');
        if (String(newPassword || '').length < 8) throw new Error('New password must be at least 8 characters long.');

        const normalizedKey = String(recoveryKeyInput || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
        if (normalizedKey.length < 8) throw new Error('Please enter your 12-character Recovery Key.');

        const computed = await hashSecret(normalizedKey, account.recoverySalt);
        if (!constantTimeEqual(computed, account.recoveryHash)) {
            throw new Error('Invalid Recovery Key.');
        }

        const newPassSalt = generateSaltHex(16);
        const newPassHash = await hashSecret(newPassword, newPassSalt);
        const rotatedKey = generateRecoveryKey();
        const newRecSalt = generateSaltHex(16);
        const newRecHash = await hashSecret(rotatedKey.replace(/-/g, '').toUpperCase(), newRecSalt);

        const now = new Date().toISOString();
        account.passwordSalt = newPassSalt;
        account.passwordHash = newPassHash;
        account.recoverySalt = newRecSalt;
        account.recoveryHash = newRecHash;
        account.passwordUpdatedAt = now;
        account.updatedAt = now;

        accounts[email] = account;
        saveAccountsMap(accounts);
        const session = buildSessionFromAccount(account);
        recordActivity('PASSWORD_RESET', `Reset password via Recovery Key for ${email}.`, { actorEmail: email, actorRole: account.role });
        return { account: toPublicAccountView(account), session, newRecoveryKey: rotatedKey };
    }

    async function deleteAccount(emailInput, currentPassword) {
        const email = normalizeEmail(emailInput);
        const accounts = loadAccountsMap();
        const account = accounts[email];
        if (!account) throw new Error('Account record not found.');

        const computed = await hashSecret(currentPassword, account.passwordSalt);
        if (!constantTimeEqual(computed, account.passwordHash)) {
            throw new Error('Password confirmation failed.');
        }

        delete accounts[email];
        saveAccountsMap(accounts);
        recordActivity('ACCOUNT_DELETED', `Deleted local account ${email}.`, { actorEmail: email, actorRole: account.role });
        clearSession();
        return true;
    }

    // --- SESSION MANAGEMENT ---
    function getSession() {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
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
            isRegisteredAccount: Boolean(sessionData.isRegisteredAccount),
            accountId: sessionData.accountId || null,
            role: roleId,
            name: (sessionData.name || '').trim() || ROLE_PROFILES[roleId].label,
            email: normalizeEmail(sessionData.email || ''),
            affiliation: (sessionData.affiliation || '').trim(),
            title: (sessionData.title || '').trim(),
            accent: AVATAR_ACCENTS[sessionData.accent] ? sessionData.accent : 'gold',
            signedInAt: new Date().toISOString()
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(record));
        localStorage.setItem('hive_user_email', record.email || 'guest@public.visitor');
        localStorage.setItem('hive_user_role', roleId.toLowerCase());
        return record;
    }

    function clearSession() {
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem('hive_user_email');
        localStorage.removeItem('hive_user_role');
    }

    function getActiveProfile() {
        const session = getSession();
        if (!session) {
            return { authenticated: false, isRegisteredAccount: false, session: null, account: null, profile: ROLE_PROFILES.PUBLIC };
        }
        const account = session.email ? toPublicAccountView(getAccountByEmail(session.email)) : null;
        return {
            authenticated: true,
            isRegisteredAccount: Boolean(account),
            session,
            account,
            profile: ROLE_PROFILES[session.role]
        };
    }

    function getInitials(name) {
        const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return 'U';
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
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
        const { authenticated, isRegisteredAccount, session, profile } = getActiveProfile();

        if (authenticated) {
            const display = escapeHtml(session.name || session.email || profile.shortLabel);
            const destHref = isRegisteredAccount ? 'profile.html' : 'auth.html';
            const destTitle = isRegisteredAccount ? 'Manage Profile & Password' : 'Create Account or Switch Role';
            el.innerHTML = `
                <div class="flex items-center gap-2">
                    <a href="${destHref}" title="${destTitle}"
                       class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono ${profile.badgeClasses} hover:opacity-90 transition">
                        <span class="w-1.5 h-1.5 rounded-full ${profile.dotClass} animate-pulse"></span>
                        <span>${escapeHtml(profile.shortLabel)}</span>
                        <span class="hidden xl:inline text-slate-300">(${display})</span>
                    </a>
                    ${profile.showAdminLinks ? `<a href="admin.html" class="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-bsu-gold/60 bg-bsu-gold/15 text-bsu-gold hover:bg-bsu-gold hover:text-black text-[11px] font-mono font-bold transition">Admin</a>` : ''}
                    ${isRegisteredAccount ? `<a href="profile.html" class="hidden sm:inline text-[11px] font-mono text-slate-300 hover:text-bsu-gold transition">Profile</a>` : ''}
                    <button type="button" onclick="HiveSession.signOutAndReload()" class="text-[11px] font-mono text-slate-400 hover:text-white transition" title="Sign out">
                        Sign Out
                    </button>
                </div>
            `;
        } else {
            el.innerHTML = `
                <a href="auth.html" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-bsu-gold/50 bg-bsu-gold/10 text-bsu-gold hover:bg-bsu-gold hover:text-black font-mono text-[11px] font-bold transition-all">
                    <i class="ph ph-sign-in"></i> Log In / Sign Up
                </a>
            `;
        }
    }

    function signOutAndReload() {
        const s = getSession();
        if (s) recordActivity('SIGN_OUT', `Signed out (${s.email || s.role}).`, { actorEmail: s.email, actorRole: s.role });
        clearSession();
        window.location.reload();
    }

    global.HiveSession = {
        ROLE_PROFILES,
        AVATAR_ACCENTS,
        SUPER_ADMIN_DOMAINS,
        ACADEMIC_ADMIN_DOMAINS,
        isAuthorizedAdminEmail,
        evaluatePasswordStrength,
        registerAccount,
        authenticateAccount,
        updateProfile,
        changePassword,
        rotateRecoveryKey,
        resetPasswordWithRecoveryKey,
        deleteAccount,
        listAllAccounts,
        adminSetUserRole,
        recordActivity,
        getActivityLogs,
        clearActivityLogs,
        getSession,
        setSession,
        clearSession,
        getActiveProfile,
        getInitials,
        renderHeaderAuthWidget,
        signOutAndReload,
        escapeHtml
    };
})(typeof window !== 'undefined' ? window : globalThis);
