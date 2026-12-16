import crypto from 'crypto';
import { sb } from './_util.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { senha, acao } = req.body || {};
  if (!senha || senha !== process.env.ADMIN_SENHA) return res.status(401).json({ erro: 'Senha incorreta.' });

  const pagos = await sb('pedidos?status=eq.pago&select=nome,telefone,email,numeros,valor,criado_em&order=criado_em.desc');
  const resumo = {
    vendidos: pagos.reduce((s, p) => s + p.numeros.length, 0),
    arrecadado: pagos.reduce((s, p) => s + Number(p.valor), 0),
    pedidos: pagos
  };

  if (acao === 'sortear') {
    const todos = pagos.flatMap(p => p.numeros.map(n => ({ n, p })));
    if (!todos.length) return res.json({ ...resumo, erro: 'Nenhum número pago.' });
    const g = todos[crypto.randomInt(todos.length)];
    return res.json({ ...resumo, ganhador: { numero: g.n, nome: g.p.nome, telefone: g.p.telefone } });
  }
  res.json(resumo);
}
