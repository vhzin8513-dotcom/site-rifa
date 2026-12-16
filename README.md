# 🎄 Rifa de Fim de Ano – Smart TV 54"

500 números a R$ 5,00. Pix automático pelo Mercado Pago, números guardados no Supabase, site na Vercel. Tudo nos planos gratuitos.

## Passo a passo (uns 20 minutos)

### 1. Supabase (banco de dados)
1. Crie uma conta em https://supabase.com e clique em **New project**.
2. Abra **SQL Editor → New query**, cole todo o conteúdo de `supabase.sql` e clique em **Run**.
3. Em **Project Settings → API**, anote: **Project URL**, **anon public key** e **service_role key** (essa é secreta).
4. Aqui no GitHub, edite `public/config.js` e cole a URL e a anon key.

### 2. Mercado Pago (Pix)
1. Crie/acesse sua conta em https://www.mercadopago.com.br/developers/panel/app e crie uma aplicação.
2. Cadastre uma chave Pix na sua conta Mercado Pago (obrigatório para receber Pix).
3. Em **Credenciais de produção**, copie o **Access Token** (começa com `APP_USR-`). Ele é secreto.

### 3. Vercel (colocar no ar)
1. Entre em https://vercel.com com sua conta do GitHub → **Add New → Project** → importe `site-rifa`.
2. Antes de clicar em Deploy, abra **Environment Variables** e adicione:

| Nome | Valor |
|---|---|
| `SUPABASE_URL` | Project URL do Supabase |
| `SUPABASE_SERVICE_KEY` | service_role key |
| `MP_ACCESS_TOKEN` | Access Token do Mercado Pago |
| `ADMIN_SENHA` | uma senha forte sua |

3. Clique em **Deploy**. Seu site fica em `https://site-rifa-xxxx.vercel.app`.

### 4. Teste
Compre 1 número de R$ 5 você mesmo. Em segundos após pagar, a tela confirma e o número fica cinza. Veja em `/admin.html`.

## Como funciona
- O comprador escolhe os números → o servidor reserva todos de uma vez (ninguém mais consegue pegar) → gera o Pix.
- Se não pagar em 15 minutos, os números voltam a ficar livres.
- O Mercado Pago avisa o site quando o Pix cai (`/api/webhook`) e os números viram **vendidos**.
- `/admin.html`: lista de compradores, total arrecadado e botão de sorteio (aleatório, feito no servidor).
- Dica de transparência: dá pra usar o resultado da Loteria Federal em vez do botão. Anuncie a regra antes.

## Atenção legal
Rifa aberta ao público no Brasil, em regra, depende de autorização do governo federal (Lei 5.768/71). Sem ela pode ser contravenção. Confirme a regra para o seu caso antes de divulgar.
