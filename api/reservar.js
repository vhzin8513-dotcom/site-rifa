import { sb, PRECO, TOTAL } from './_util.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const { numeros, nome, telefone, email } = req.body || {};
    const nums = [...new Set((numeros || []).map(Number))].filter(n => n >= 1 && n <= TOTAL);
    const tel = String(telefone || '').replace(/\D/g, '');
    if (!nums.length || nums.length > 100) return res.status(400).json({ erro: 'Escolha de 1 a 100 números.' });
    if (!nome || nome.trim().length < 3) return res.status(400).json({ erro: 'Informe seu nome.' });
    if (tel.length < 10) return res.status(400).json({ erro: 'WhatsApp inválido.' });

    const valor = +(nums.length * PRECO).toFixed(2);
    const [pedido] = await sb('pedidos', {
      method: 'POST',
      body: JSON.stringify({ nome: nome.trim(), telefone: tel, email: email || null, numeros: nums, valor })
    });

    try {
      await sb('rpc/reservar_numeros', { method: 'POST', body: JSON.stringify({ p_numeros: nums, p_pedido: pedido.id }) });
    } catch (e) {
      await sb(`pedidos?id=eq.${pedido.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'expirado' }) });
      return res.status(409).json({ erro: 'Algum número acabou de ser escolhido por outra pessoa. Atualize e tente de novo.' });
    }

    const site = `https://${req.headers.host}`;
    const mp = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': pedido.id
      },
      body: JSON.stringify({
        transaction_amount: valor,
        description: `Rifa TV 54" - ${nums.length} número(s)`,
        payment_method_id: 'pix',
        external_reference: pedido.id,
        notification_url: `${site}/api/webhook`,
        date_of_expiration: new Date(Date.now() + 15 * 60000).toISOString().replace('Z', '-00:00'),
        payer: { email: email || `comprador${tel}@rifa.com`, first_name: nome.trim().split(' ')[0] }
      })
    }).then(r => r.json());

    const pix = mp?.point_of_interaction?.transaction_data;
    if (!pix) return res.status(500).json({ erro: 'Falha ao gerar Pix.', detalhe: mp?.message });

    await sb(`pedidos?id=eq.${pedido.id}`, { method: 'PATCH', body: JSON.stringify({ pagamento_id: String(mp.id) }) });

    res.json({ pedido: pedido.id, valor, copiaecola: pix.qr_code, qrcode: pix.qr_code_base64 });
  } catch (e) {
    res.status(500).json({ erro: 'Erro no servidor.', detalhe: e.message });
  }
}
