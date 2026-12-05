import { jsonResponse, supabaseRest } from './_supabase.js';

export async function GET() {
  try {
    const [products, reviews] = await Promise.all([
      supabaseRest('products?select=id'),
      supabaseRest('reviews?select=id'),
    ]);

    return jsonResponse({
      ok: true,
      database: 'supabase',
      counts: {
        products: Array.isArray(products) ? products.length : 0,
        reviews: Array.isArray(reviews) ? reviews.length : 0,
      },
    });
  } catch (error) {
    console.error('[api/health GET]', error);
    return jsonResponse({ ok: false, error: error.message || 'Erreur de connexion Supabase.' }, 500);
  }
}
