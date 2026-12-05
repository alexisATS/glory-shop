import { jsonResponse } from './_supabase.js';

export async function POST(request) {
  try {
    const body = await request.json();
    const provided = String(body.password || '');
    const expected = process.env.ADMIN_PASSWORD || 'admin123';

    if (provided && provided === expected) {
      return jsonResponse({ ok: true });
    }
    return jsonResponse({ ok: false, error: 'Mot de passe incorrect !' }, 401);
  } catch (error) {
    console.error('[api/admin-login POST]', error);
    return jsonResponse({ ok: false, error: 'Requête invalide.' }, 400);
  }
}
