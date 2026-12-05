import { isAdminAuthorized, jsonResponse, supabaseRest } from './_supabase.js';

const VALID_CATEGORIES = new Set(['habillement', 'maroquinerie', 'accessoires', 'beaute']);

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

export async function POST(request) {
  try {
    if (!isAdminAuthorized(request)) {
      return jsonResponse({ error: 'Accès administrateur requis.' }, 401);
    }

    const body = await request.json();
    const name = String(body.name || '').trim();
    const cat = String(body.cat || '').trim().toLowerCase();
    const price = Number.parseInt(body.price, 10);
    const badge = String(body.badge || '').trim().toUpperCase();
    const img = String(body.img || '').trim();
    const desc = String(body.desc || body.description || '').trim();

    if (!name || !VALID_CATEGORIES.has(cat) || !Number.isFinite(price) || price < 0 || !img || !desc) {
      return jsonResponse({ error: 'Champs produit invalides ou incomplets.' }, 400);
    }

    const badgeType = badge === 'PROMO' ? 'promo' : badge === 'NOUVEAU' ? 'nouveau' : '';
    const inserted = await supabaseRest('products', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        cat,
        name,
        description: desc,
        price,
        badge: badgeType ? badge : '',
        badge_type: badgeType,
        img,
      },
    });

    const created = Array.isArray(inserted) ? inserted[0] : inserted;
    return jsonResponse({ product: mapProduct(created) }, 201);
  } catch (error) {
    console.error('[api/products POST]', error);
    return jsonResponse({ error: error.message || "Erreur lors de l'ajout du produit." }, 500);
  }
}

export async function DELETE(request) {
  try {
    if (!isAdminAuthorized(request)) {
      return jsonResponse({ error: 'Accès administrateur requis.' }, 401);
    }

    const { searchParams } = new URL(request.url);
    const id = Number.parseInt(searchParams.get('id') || '', 10);
    if (!Number.isFinite(id) || id <= 0) {
      return jsonResponse({ error: 'Identifiant produit invalide.' }, 400);
    }

    await supabaseRest(`products?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });

    return jsonResponse({ deleted: true, id });
  } catch (error) {
    console.error('[api/products DELETE]', error);
    return jsonResponse({ error: error.message || 'Erreur lors de la suppression du produit.' }, 500);
  }
}
