function renderHeader(activePage) {
    let badgeHtml = `<span class="w-2 h-2 rounded-full bg-slate-400"></span> Public`;
    let badgeClasses = 'bg-slate-900 text-slate-300 border-slate-700';
    let badgeDest = "window.location.href='auth.html'";
    let authBtnLabel = 'Log In / Sign Up';
    let authBtnAction = "window.location.href='auth.html'";
    let adminPillHtml = '';

    try {
        const raw = localStorage.getItem('hive_enclave_session');
        if (raw) {
            const s = JSON.parse(raw);
            if (s && s.role) {
                const roleStyles = {
                    PUBLIC: { cls: 'bg-slate-900 text-slate-300 border-slate-700', dot: 'bg-slate-400', lbl: 'Public' },
                    ACADEMIC_PEER: { cls: 'bg-emerald-950 text-emerald-300 border-emerald-700', dot: 'bg-emerald-400', lbl: 'Academic' },
                    RESEARCHER: { cls: 'bg-amber-950 text-amber-300 border-amber-600', dot: 'bg-amber-400', lbl: 'Researcher' },
                    ADMIN: { cls: 'bg-indigo-950 text-indigo-300 border-indigo-600', dot: 'bg-indigo-400', lbl: 'Admin' }
                };
                const st = roleStyles[s.role] || roleStyles.PUBLIC;
                const safeName = String(s.name || st.lbl).replace(/[<>&"']/g, '');
                badgeClasses = st.cls;
                badgeHtml = `<span class="w-2 h-2 rounded-full ${st.dot} animate-pulse"></span> ${st.lbl} (${safeName})`;
                if (s.role === 'ADMIN') {
                    adminPillHtml = `<a href="admin.html" class="bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold px-3 py-2 rounded-lg transition font-mono">Admin Console</a>`;
                }
                if (s.isRegisteredAccount) {
                    badgeDest = "window.location.href='profile.html'";
                    authBtnLabel = 'My Profile';
                    authBtnAction = "window.location.href='profile.html'";
                } else {
                    authBtnLabel = 'Create Account';
                    authBtnAction = "window.location.href='auth.html?tab=register'";
                }
            }
        }
    } catch (e) {}

    const headerHtml = `
    <header class="glass sticky top-0 z-50 border-b border-gray-800 px-6 py-4 flex flex-wrap justify-between items-center gap-4">
        <div class="flex items-center gap-3">
            <a href="index.html" class="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-xl text-white accent-glow hover:opacity-90 transition">
                DS
            </a>
            <div>
                <a href="index.html"><h1 class="text-lg font-bold text-white leading-none hover:text-indigo-300 transition">My Journey as a Doctoral Student</h1></a>
                <p class="text-xs text-indigo-400 font-mono mt-0.5">hive.eds-360.com | D.Sc. Computer Science &amp; Emerging Defense Solutions</p>
            </div>
        </div>

        <nav class="flex items-center gap-5 text-xs font-semibold">
            <a href="index.html" class="${activePage === 'home' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-300 hover:text-white'} pb-1 transition">Enclave Flow</a>
            <a href="research.html" class="${activePage === 'research' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-300 hover:text-white'} pb-1 transition">Research Hub</a>
            <a href="about.html" class="${activePage === 'about' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-300 hover:text-white'} pb-1 transition">About</a>
            <a href="RAG-console.html" class="${activePage === 'rag' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-300 hover:text-white'} pb-1 transition">RAG Terminal</a>
            <a href="blog.html" class="${activePage === 'blog' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-300 hover:text-white'} pb-1 transition">Blog &amp; Dispatch</a>
            <a href="pricing.html" class="${activePage === 'pricing' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-300 hover:text-white'} pb-1 transition">Tiers</a>
        </nav>

        <div class="flex items-center gap-3">
            ${adminPillHtml}
            <button onclick="triggerStripeCheckout('donation')" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 shadow accent-glow">
                <i class="fas fa-heart text-amber-300"></i> Donate
            </button>
            <div id="authStatusBadge" class="text-xs font-mono px-2.5 py-1 rounded-full border flex items-center gap-1.5 cursor-pointer ${badgeClasses}" onclick="${badgeDest}">
                ${badgeHtml}
            </div>
            <button id="authBtn" onclick="${authBtnAction}" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition accent-glow">
                ${authBtnLabel}
            </button>
        </div>
    </header>
    `;
    const container = document.getElementById('headerContainer');
    if (container) container.innerHTML = headerHtml;
}
