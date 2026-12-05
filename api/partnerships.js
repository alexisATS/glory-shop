import { isAdminAuthorized, jsonResponse, supabaseRest } from './_supabase.js';

export async function GET(request) {
  try {
    if (!isAdminAuthorized(request)) {
      return jsonResponse({ error: 'Accès administrateur requis.' }, 401);
    }
    const rows = await supabaseRest('partnerships?select=*&order=created_at.desc&limit=50');
    return jsonResponse({ partnerships: rows || [] });
  } catch (error) {
    console.error('[api/partnerships GET]', error);
    return jsonResponse({ error: error.message || 'Impossible de charger les partenariats.' }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const nom = String(body.nom || '').trim().slice(0, 160);
    const phone = String(body.phone || '').trim().slice(0, 60);
    const type = String(body.type || 'Partenariat Commercial').trim().slice(0, 120);
    const proposition = String(body.proposition || '').trim().slice(0, 2000);

    if (!nom || !phone || !proposition) {
      return jsonResponse({ error: 'Champs de partenariat incomplets.' }, 400);
    }

    const inserted = await supabaseRest('partnerships', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        nom,
        phone,
        type,
        proposition,
        status: 'nouvelle',
      },
    });

    const created = Array.isArray(inserted) ? inserted[0] : inserted;
    return jsonResponse({ partnership: created }, 201);
  } catch (error) {
    console.error('[api/partnerships POST]', error);
    return jsonResponse({ error: error.message || "Erreur lors de l'enregistrement du partenariat." }, 500);
  }
}
