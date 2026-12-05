import { isAdminAuthorized, jsonResponse, supabaseRest } from './_supabase.js';

export async function GET(request) {
  try {
    if (!isAdminAuthorized(request)) {
      return jsonResponse({ error: 'Accès administrateur requis.' }, 401);
    }
    const rows = await supabaseRest('orders?select=*&order=created_at.desc&limit=50');
    return jsonResponse({ orders: rows || [] });
  } catch (error) {
    console.error('[api/orders GET]', error);
    return jsonResponse({ error: error.message || 'Impossible de charger les commandes.' }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const clientNom = String(body.nom || '').trim().slice(0, 120);
    const clientPrenom = String(body.prenom || '').trim().slice(0, 120);
    const clientAdresse = String(body.adresse || '').trim().slice(0, 300);
    const clientEmail = String(body.email || '').trim().slice(0, 160);
    const items = Array.isArray(body.items) ? body.items : [];

    if (!clientNom || !clientPrenom || !clientAdresse || !clientEmail || items.length === 0) {
      return jsonResponse({ error: 'Informations de commande incomplètes.' }, 400);
    }

    const normalizedItems = items.map((item) => ({
      id: item.id,
      name: String(item.name || '').slice(0, 160),
      price: Math.max(0, Number.parseInt(item.price, 10) || 0),
      qty: Math.max(1, Number.parseInt(item.qty, 10) || 1),
    }));

    const totalPrice = normalizedItems.reduce((sum, item) => sum + item.price * item.qty, 0);

    const inserted = await supabaseRest('orders', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        client_nom: clientNom,
        client_prenom: clientPrenom,
        client_adresse: clientAdresse,
        client_email: clientEmail,
        items: normalizedItems,
        total_price: totalPrice,
        status: 'nouvelle',
      },
    });

    const created = Array.isArray(inserted) ? inserted[0] : inserted;
    return jsonResponse({ order: created }, 201);
  } catch (error) {
    console.error('[api/orders POST]', error);
    return jsonResponse({ error: error.message || "Erreur lors de l'enregistrement de la commande." }, 500);
  }
}
