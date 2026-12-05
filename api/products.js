import { jsonResponse, supabaseRest } from './_supabase.js';

function mapProduct(row) {
  return {
    id: row.id,
    cat: row.cat,
    name: row.name,
    desc: row.description,
    price: row.price,
    badge: row.badge || '',
    badgeType: row.badge_type || '',
    img: row.img,
    createdAt: row.created_at,
  };
}

export async function GET() {
  try {
    const rows = await supabaseRest('products?select=*&order=created_at.desc,id.asc');
    return jsonResponse({ products: (rows || []).map(mapProduct) });
  } catch (error) {
    console.error('[api/products GET]', error);
    return jsonResponse({ error: error.message || 'Impossible de charger le catalogue.' }, 500);
  }
}
