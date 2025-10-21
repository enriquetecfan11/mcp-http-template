# 🔄 Comparación de Transportes MCP

Este documento explica las diferencias entre los tres tipos de transporte disponibles en MCP y cuándo usar cada uno.

## 📊 Tabla Comparativa Rápida

| Característica | STDIO | SSE (Legacy) | Streamable HTTP ⭐ |
|---|---|---|---|
| **Estado** | ✅ Estándar | ⚠️ Deprecado | ⭐ Recomendado |
| **Ubicación** | Local | Remoto | Remoto |
| **Complejidad** | Baja | Media | Media |
| **Sesiones** | Single | Múltiple | Múltiple |
| **Streaming** | Bidireccional | Unidireccional | Bidireccional |
| **Endpoints** | N/A | 2 (GET + POST) | 1 (unificado) |
| **Autenticación** | N/A | HTTP Auth | HTTP Auth |
| **DNS Rebinding** | N/A | Manual | Integrada |
| **Ideal para** | CLI, Desktop | Legacy | Producción |

## 1️⃣ STDIO (Standard Input/Output)

### ¿Qué es?

Comunicación a través de stdin/stdout cuando el servidor MCP corre como un subproceso del cliente.

### Características

```typescript
// El cliente lanza el servidor como subproceso
const transport = new StdioServerTransport();
await server.connect(transport);
```

- ✅ **Simple**: No requiere configuración de red
- ✅ **Rápido**: Comunicación directa por pipes
- ✅ **Seguro**: No expone puertos de red
- ❌ **Local solamente**: Cliente y servidor en la misma máquina
- ❌ **Single session**: Un servidor por cliente

### Cuándo Usar

- ✅ Herramientas de línea de comandos
- ✅ Aplicaciones de escritorio (Claude Desktop)
- ✅ Desarrollo y pruebas locales
- ✅ Cuando NO necesitas servidor remoto

### Ejemplo de Uso

```typescript
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

const server = new McpServer({
  name: 'local-tool',
  version: '1.0.0'
});

// Configurar herramientas...

const transport = new StdioServerTransport();
await server.connect(transport);
```

### Configuración en Claude Desktop

```json
{
  "mcpServers": {
    "mi-herramienta": {
      "command": "node",
      "args": ["dist/index.js"]
    }
  }
}
```

## 2️⃣ SSE (Server-Sent Events) - LEGACY ⚠️

### ¿Qué es?

Transporte basado en HTTP con dos endpoints separados: uno para SSE (GET) y otro para mensajes del cliente (POST).

### Características

```typescript
// Servidor con SSE (Deprecado)
app.get('/sse', async (req, res) => {
  const transport = new SSEServerTransport('/messages', res);
  await server.connect(transport);
});

app.post('/messages', async (req, res) => {
  // Manejar mensajes del cliente
});
```

- ⚠️ **Deprecado**: No usar en nuevos proyectos
- ✅ **Streaming**: Servidor puede enviar mensajes al cliente
- ❌ **Dos endpoints**: Más complejo de configurar
- ❌ **Sin DNS rebinding protection**: Requiere implementación manual
- ❌ **Protocolo antiguo**: Reemplazado por Streamable HTTP

### ¿Por Qué Fue Deprecado?

1. Complejidad innecesaria con dos endpoints
2. Falta de protección integrada contra DNS rebinding
3. Gestión de sesiones menos eficiente
4. Streamable HTTP ofrece todo lo mismo y más

### Migración a Streamable HTTP

Si tienes código SSE, migrar es sencillo:

**Antes (SSE):**
```typescript
app.get('/sse', ...);
app.post('/messages', ...);
```

**Después (Streamable HTTP):**
```typescript
app.post('/mcp', ...);  // Un solo endpoint
app.get('/mcp', ...);   // Mismo endpoint para SSE
```

## 3️⃣ Streamable HTTP ⭐ (RECOMENDADO)

### ¿Qué es?

El transporte moderno estándar que unifica todo en un solo endpoint HTTP, con soporte opcional para streaming via SSE.

### Características

```typescript
// ¡Un solo endpoint para todo!
app.post('/mcp', async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
    enableDnsRebindingProtection: true,
    allowedHosts: ['127.0.0.1', 'localhost']
  });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});
```

- ⭐ **Estándar actual**: Usar en todos los proyectos nuevos
- ✅ **Un solo endpoint**: Simplifica configuración y routing
- ✅ **Flexible**: Soporta stateless o stateful
- ✅ **Streaming bidireccional**: Servidor y cliente pueden enviar mensajes
- ✅ **DNS rebinding protection**: Seguridad integrada
- ✅ **Gestión de sesiones**: IDs de sesión automáticos
- ✅ **Backward compatible**: Puede soportar clientes SSE legacy

### Ventajas sobre SSE

1. **Un solo endpoint** - Más simple de configurar y mantener
2. **Seguridad integrada** - DNS rebinding protection built-in
3. **Mejor gestión de sesiones** - Header `Mcp-Session-Id` estándar
4. **Más flexible** - Soporta stateless y stateful
5. **Futuro-proof** - Es el estándar que seguirá evolucionando

### Modos de Operación

#### A) Modo Stateless (Simple)

Cada request crea un nuevo transporte:

```typescript
app.post('/mcp', async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true
  });
  
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});
```

**Usar cuando:**
- No necesitas mantener estado entre requests
- Operaciones simples y aisladas
- Máxima simplicidad

#### B) Modo Stateful (Completo)

Mantiene sesiones con estado:

```typescript
const transports: { [sessionId: string]: StreamableHTTPServerTransport } = {};

app.post('/mcp', async (req, res) => {
  const sessionId = req.headers['mcp-session-id'] as string | undefined;
  
  if (sessionId && transports[sessionId]) {
    // Reutilizar transporte existente
    await transports[sessionId].handleRequest(req, res, req.body);
  } else if (!sessionId && isInitializeRequest(req.body)) {
    // Crear nueva sesión
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      onsessioninitialized: (id) => { transports[id] = transport; }
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  }
});
```

**Usar cuando:**
- Necesitas mantener estado entre requests
- Operaciones que requieren contexto
- Múltiples clientes concurrentes

### Protocolo de Comunicación

```
Cliente                           Servidor
   |                                 |
   | POST /mcp (initialize)          |
   |-------------------------------->|
   |                                 |
   | <--- Mcp-Session-Id: abc123 ----|
   |                                 |
   | GET /mcp                        |
   | Header: Mcp-Session-Id: abc123  |
   |-------------------------------->|
   |                                 |
   | <-- SSE stream established -----|
   |                                 |
   | POST /mcp (call tool)           |
   | Header: Mcp-Session-Id: abc123  |
   |-------------------------------->|
   |                                 |
   | <--- Tool result ---------------|
   |                                 |
   | DELETE /mcp (optional)          |
   | Header: Mcp-Session-Id: abc123  |
   |-------------------------------->|
   |                                 |
   | <--- Session terminated --------|
```

### Seguridad: DNS Rebinding Protection

```typescript
const transport = new StreamableHTTPServerTransport({
  // IMPORTANTE: Habilitar en producción
  enableDnsRebindingProtection: true,
  
  // Para servidores locales
  allowedHosts: ['127.0.0.1', 'localhost'],
  
  // Para servidores remotos
  allowedOrigins: [
    'https://tudominio.com',
    'https://www.tudominio.com'
  ]
});
```

### CORS para Navegadores

```typescript
import cors from 'cors';

app.use(cors({
  origin: ['https://tudominio.com'],
  exposedHeaders: ['Mcp-Session-Id'],  // ¡Importante!
  allowedHeaders: ['Content-Type', 'mcp-session-id']
}));
```

### Conectar Clientes

**MCP Inspector:**
```bash
npx @modelcontextprotocol/inspector
# URL: http://localhost:3000/mcp
```

**Claude Code:**
```bash
claude mcp add --transport http mi-servidor http://localhost:3000/mcp
```

**VS Code:**
```bash
code --add-mcp '{"name":"mi-servidor","type":"http","url":"http://localhost:3000/mcp"}'
```

## 🎯 Guía de Decisión

### Usa STDIO si:
- ✅ Tu herramienta es local (CLI, desktop app)
- ✅ No necesitas acceso remoto
- ✅ Quieres máxima simplicidad
- ✅ Estás integrando con Claude Desktop

### ~~Usa SSE si:~~ ⚠️
- ❌ **NO USAR** - Está deprecado
- ❌ Migra a Streamable HTTP en su lugar

### Usa Streamable HTTP si:
- ✅ Tu servidor es remoto
- ✅ Necesitas múltiples clientes
- ✅ Quieres el estándar moderno
- ✅ Necesitas sesiones con estado
- ✅ Quieres desplegar en la nube
- ✅ **Cualquier proyecto nuevo**

## 🔄 Migración de SSE a Streamable HTTP

### Cambios Principales

1. **Endpoints:**
   - Antes: `/sse` (GET) + `/messages` (POST)
   - Ahora: `/mcp` (GET + POST + DELETE)

2. **Imports:**
   ```typescript
   // Antes
   import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
   
   // Ahora
   import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
   ```

3. **Configuración:**
   ```typescript
   // Antes
   const transport = new SSEServerTransport('/messages', res);
   
   // Ahora
   const transport = new StreamableHTTPServerTransport({
     sessionIdGenerator: () => randomUUID(),
     enableDnsRebindingProtection: true
   });
   ```

### Checklist de Migración

- [ ] Reemplazar imports
- [ ] Unificar endpoints en uno solo
- [ ] Añadir gestión de sesiones
- [ ] Habilitar DNS rebinding protection
- [ ] Configurar CORS con `Mcp-Session-Id` expuesto
- [ ] Actualizar configuración de clientes
- [ ] Probar con MCP Inspector
- [ ] Actualizar documentación

## 📚 Referencias

- [Especificación Oficial](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports)
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Backward Compatibility Guide](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#backwards-compatibility)

## 🎓 Resumen

- **STDIO**: Para herramientas locales y CLI
- **SSE**: ~~Deprecado~~ - No usar
- **Streamable HTTP**: El estándar moderno - **Úsalo siempre para servidores remotos**

Esta plantilla implementa **Streamable HTTP** con todas las mejores prácticas. ¡Estás usando el transporte correcto! 🎉

---

**¿Preguntas sobre transportes?** Revisa la documentación oficial o abre un issue.
