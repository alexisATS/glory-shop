import { jsonResponse, supabaseRest } from './_supabase.js';

export async function GET() {
  try {
    const rows = await supabaseRest('reviews?select=id,name,rating,comment,created_at&order=created_at.desc,id.desc');
    return jsonResponse({ reviews: rows || [] });
  } catch (error) {
    console.error('[api/reviews GET]', error);
    return jsonResponse({ error: error.message || 'Impossible de charger les avis.' }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim().slice(0, 120);
    const comment = String(body.comment || '').trim().slice(0, 1200);
    const rating = Number.parseInt(body.rating, 10);

    if (!name || !comment || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      return jsonResponse({ error: 'Veuillez renseigner votre nom, une note (1 à 5) et un commentaire.' }, 400);
    }

    const inserted = await supabaseRest('reviews', {
      method: 'POST',
      prefer: 'return=representation',
      body: { name, rating, comment },
    });

    const created = Array.isArray(inserted) ? inserted[0] : inserted;
    return jsonResponse({ review: created }, 201);
  } catch (error) {
    console.error('[api/reviews POST]', error);
    return jsonResponse({ error: error.message || "Erreur lors de l'enregistrement de l'avis." }, 500);
  }
}
