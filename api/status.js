import { sb } from './_util.js';

export default async function handler(req, res) {
  const id = String(req.query.pedido || '');
  if (!/^[0-9a-f-]{36}$/.test(id)) return res.status(400).end();
  const [p] = await sb(`pedidos?id=eq.${id}&select=status,numeros`);
  res.json(p || { status: 'inexistente' });
}
