# Point do Acai

Aplicacao web de cardapio digital sem framework no frontend, com servidor HTTP nativo em Node.js, banco local em SQLite e compatibilidade planejada para MySQL.

## Rodar localmente

```bash
npm install
npm start
```

Abra `http://localhost:3000`.

## Painel admin

- URL: `http://localhost:3000/admin/`
- Login inicial: `admin`
- Senha inicial: `point123`

## Recursos

- Cardapio digital mobile-first
- Busca e filtros por categoria
- Carrinho com persistencia local
- Finalizacao de pedido via WhatsApp
- Painel admin para configurar WhatsApp, editar itens e acompanhar metricas
- Camada de banco pronta para alternar entre SQLite e MySQL via variaveis de ambiente
