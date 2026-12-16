import { sb } from './_util.js';

// Mercado Pago chama esta URL quando o pagamento muda de status
export default async function handler(req, res) {
  try {
    const id = req.body?.data?.id || req.query['data.id'] || req.query.id;
    if (!id) return res.status(200).end();

    // Sempre consulta o MP direto (não confia no corpo da notificação)
    const pg = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, {
      headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` }
    }).then(r => r.json());

    if (pg.status === 'approved' && pg.external_reference) {
      await sb('rpc/confirmar_pedido', {
        method: 'POST',
        body: JSON.stringify({ p_pedido: pg.external_reference, p_pagamento: String(pg.id) })
      });
    }
    res.status(200).end();
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
}
