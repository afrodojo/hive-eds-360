// worker/index.js — Authenticated Telemetry Edge Router

const ALLOWED_ADMIN_DOMAINS = ['@eds-360.com', '@emergingdefensesolutions.com', '@bowiestate.edu'];
const PRIVILEGED_ROLES = new Set(['ADMIN', 'SUPER_ADMIN', 'ACADEMIC_PARTNERSHIP']);

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function isAllowedAdminEmail(email) {
  const lower = String(email || '').trim().toLowerCase();
  return ALLOWED_ADMIN_DOMAINS.some(domain => lower.endsWith(domain));
}

async function verifyPrivilegedCaller(request, env, requestedRole) {
  const authHeader = request.headers.get('Authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : '';
  if (!token) {
    return { ok: false, reason: 'Missing Bearer token' };
  }

  const staticToken = String(env?.TELEMETRY_API_TOKEN || '').trim();
  if (staticToken && constantTimeEqual(token, staticToken)) {
    return { ok: true, method: 'token' };
  }

  const supabaseUrl = String(env?.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseAnonKey = String(env?.SUPABASE_ANON_KEY || '').trim();
  if (supabaseUrl && supabaseAnonKey) {
    try {
      const resp = await fetch(`${supabaseUrl}/auth/v1/user`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          apikey: supabaseAnonKey
        }
      });
      if (!resp.ok) {
        return { ok: false, reason: 'Invalid Supabase session token' };
      }
      const user = await resp.json();
      if (!user || !user.id) {
        return { ok: false, reason: 'Supabase user record missing' };
      }
      if (requestedRole === 'ADMIN' || requestedRole === 'SUPER_ADMIN') {
        const appRole = String(user.app_metadata?.role || '').toUpperCase();
        if (!isAllowedAdminEmail(user.email) && appRole !== 'ADMIN' && appRole !== 'SUPER_ADMIN') {
          return { ok: false, reason: 'User domain not authorized for admin telemetry' };
        }
      }
      return { ok: true, method: 'supabase', user };
    } catch {
      return { ok: false, reason: 'Supabase token verification failed' };
    }
  }

  return { ok: false, reason: 'Unauthorized telemetry credentials' };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-User-Role',
      'Content-Type': 'application/json'
    };

    // 0. Handle CORS Preflight OPTIONS requests
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    // Intercept telemetry endpoint requests
    if (url.pathname.startsWith('/api/v1/telemetry')) {
      const userRole = (request.headers.get('X-User-Role') || 'PUBLIC').trim().toUpperCase();
      const hasAuthHeader = request.headers.has('Authorization');

      // 1. Unauthenticated / Public Visitors: Return operational status banner
      if (userRole === 'PUBLIC' && !hasAuthHeader) {
        return new Response(JSON.stringify({
          domain: 'hive.eds-360.com',
          status: 'OPERATIONAL',
          system_health: 'NOMINAL',
          compliance_rating: 'CMMC Level 2 / FIPS 140-3 Active',
          last_synced: new Date().toISOString()
        }), {
          status: 200,
          headers: corsHeaders
        });
      }

      // 2. Verify credentials before accepting any privileged role
      const authResult = await verifyPrivilegedCaller(request, env, userRole);
      if (!authResult.ok) {
        return new Response(JSON.stringify({
          error: 'Unauthorized',
          message: authResult.reason
        }), {
          status: 401,
          headers: corsHeaders
        });
      }

      if (!PRIVILEGED_ROLES.has(userRole)) {
        return new Response(JSON.stringify({
          domain: 'hive.eds-360.com',
          status: 'OPERATIONAL',
          system_health: 'NOMINAL',
          compliance_rating: 'CMMC Level 2 / FIPS 140-3 Active',
          last_synced: new Date().toISOString()
        }), {
          status: 200,
          headers: corsHeaders
        });
      }

      // 3. Academic Partnership: Anonymized DAS research telemetry
      if (userRole === 'ACADEMIC_PARTNERSHIP') {
        return new Response(JSON.stringify({
          status: 'OPERATIONAL',
          das_research: 'Doctorate of Applied Science Active',
          cluster_nodes: 5,
          smt_decoding_latency_ms: 1.42,
          fips_mode: 'ACTIVE'
        }), {
          status: 200,
          headers: corsHeaders
        });
      }

      // 4. Admin & Super Admin: Pass through to verified origin backend
      try {
        const originResponse = await fetch(request);
        const newResponse = new Response(originResponse.body, originResponse);

        Object.keys(corsHeaders).forEach(key => {
          newResponse.headers.set(key, corsHeaders[key]);
        });

        return newResponse;
      } catch (err) {
        return new Response(JSON.stringify({
          error: 'Origin Ingestion Endpoint Unreachable',
          details: err.message
        }), {
          status: 502,
          headers: corsHeaders
        });
      }
    }

    return fetch(request);
  }
};
