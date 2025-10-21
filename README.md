# Servidor MCP con Streamable HTTP

Plantilla de servidor MCP (Model Context Protocol) usando transporte Streamable HTTP.

## Inicio Rápido

```bash
npm install
npm run dev
```

Servidor disponible en: `http://localhost:3000/mcp`

## Conectar Clientes

**MCP Inspector:**
```bash
npx @modelcontextprotocol/inspector
```
## Personalización

Edita `src/index.ts` para añadir herramientas, recursos y prompts personalizados.

## Health Check

```bash
curl http://localhost:3000/health
```

