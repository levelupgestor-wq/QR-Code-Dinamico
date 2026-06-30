# MudaQR

Sistema completo para criação e gerenciamento de QR Codes dinâmicos. O QR Code
sempre aponta para uma rota interna (`/q/:slug`), permitindo alterar seu destino
depois da impressão.

## Recursos

- Cadastro e login com sessão segura em cookie
- Dashboard SaaS responsivo
- QR Codes para site, WhatsApp, Pix, e-mail, telefone, Maps, texto e redes sociais
- Criação, edição, ativação, desativação, duplicação e exclusão
- Cores, logo central, categoria e data de expiração
- Download em PNG e SVG
- Contador de scans, último acesso, navegador e dispositivo
- Página pública rápida para Pix e texto
- Redirecionamento dinâmico para os demais destinos
- SQLite local com inicialização automática

## Requisitos

- Node.js 20 ou superior
- npm

## Rodando localmente

1. Copie o arquivo de ambiente:

   ```bash
   copy .env.example .env.local
   ```

   No macOS ou Linux, use `cp .env.example .env.local`.

2. Troque `AUTH_SECRET` por uma chave longa e aleatória.

3. Instale e inicie:

   ```bash
   npm install
   npm run dev
   ```

4. Abra [http://localhost:3000](http://localhost:3000) e crie sua conta.

O banco será criado automaticamente em `data/app.db`.

## Produção

```bash
npm run build
npm start
```

Configure:

- `APP_URL`: endereço público, por exemplo `https://qr.suaempresa.com`
- `AUTH_SECRET`: segredo forte e exclusivo
- `DATABASE_PATH`: caminho persistente para o arquivo SQLite

Em hospedagens serverless com filesystem efêmero, substitua a camada de banco
por PostgreSQL ou use um volume persistente. As consultas estão concentradas em
`lib/db.ts` e nas rotas da pasta `app/api`.

## Estrutura

```text
app/
  api/                  autenticação e CRUD
  dashboard/            painel protegido
  q/[slug]/             rota pública dinâmica
components/             componentes da interface
lib/                    banco, autenticação, validação e destinos
data/                   banco SQLite criado em execução
```

## Como o QR dinâmico funciona

1. O sistema cria um slug único, como `/q/A7k2LmP`.
2. A imagem do QR contém somente essa URL interna.
3. A rota consulta o banco, registra o scan e resolve o destino atual.
4. Ao editar o destino no painel, o slug não muda.

Por isso, a arte impressa continua válida após qualquer atualização.
