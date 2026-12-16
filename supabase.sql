-- Cole tudo isto no Supabase: SQL Editor > New query > Run

create table if not exists numeros (
  numero int primary key,
  status text not null default 'livre' check (status in ('livre','reservado','pago')),
  pedido_id uuid,
  reservado_em timestamptz
);

create table if not exists pedidos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text not null,
  email text,
  numeros int[] not null,
  valor numeric(10,2) not null,
  status text not null default 'pendente' check (status in ('pendente','pago','expirado')),
  pagamento_id text,
  criado_em timestamptz default now()
);

-- Cria os 500 números
insert into numeros (numero) select generate_series(1,500) on conflict do nothing;

-- Reserva atômica: ou reserva todos, ou nenhum (evita dois compradores no mesmo número)
create or replace function reservar_numeros(p_numeros int[], p_pedido uuid)
returns void language plpgsql security definer as $$
declare qtd int;
begin
  update numeros set status='reservado', pedido_id=p_pedido, reservado_em=now()
  where numero = any(p_numeros)
    and (status='livre' or (status='reservado' and reservado_em < now() - interval '15 minutes'));
  get diagnostics qtd = row_count;
  if qtd <> array_length(p_numeros,1) then
    raise exception 'NUMERO_INDISPONIVEL';
  end if;
end $$;

-- Confirma pagamento
create or replace function confirmar_pedido(p_pedido uuid, p_pagamento text)
returns void language plpgsql security definer as $$
begin
  update pedidos set status='pago', pagamento_id=p_pagamento where id=p_pedido;
  update numeros set status='pago' where pedido_id=p_pedido;
end $$;

-- Segurança: o público só pode LER o status dos números (sem dados pessoais)
alter table numeros enable row level security;
alter table pedidos enable row level security;
drop policy if exists leitura_publica on numeros;
create policy leitura_publica on numeros for select using (true);
-- pedidos: nenhuma policy = só o servidor (service_role) acessa
revoke execute on function reservar_numeros(int[],uuid) from anon, authenticated;
revoke execute on function confirmar_pedido(uuid,text) from anon, authenticated;
