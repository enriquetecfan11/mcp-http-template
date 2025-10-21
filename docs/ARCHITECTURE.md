# 🏗️ Arquitectura del Servidor MCP con Streamable HTTP

## 📁 Estructura Completa del Proyecto

```
mcp-streamable-http-template/
│
├── 📄 README.md                    # Documentación principal completa
├── 🚀 QUICKSTART.md               # Guía de inicio en 5 minutos
├── 🔄 TRANSPORTS.md               # Comparación de transportes MCP
├── 🏛️ ARCHITECTURE.md             # Este archivo - Arquitectura
│
├── ⚙️ package.json                # Dependencias y scripts npm
├── 📝 tsconfig.json               # Configuración de TypeScript
├── 🔒 .env.example                # Variables de entorno de ejemplo
├── 🚫 .gitignore                  # Archivos a ignorar en git
│
└── src/
    ├── 🎯 index.ts                # Servidor principal con Streamable HTTP
    └── 🧩 extensions.example.ts  # Ejemplos avanzados de herramientas
```

## 🎯 Componentes Principales

### 1. Servidor Express (index.ts)

El servidor Express actúa como el contenedor HTTP que maneja las solicitudes MCP.

```
┌─────────────────────────────────────────────┐
│         Express Application                  │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  CORS Middleware                     │   │
│  │  - Expone Mcp-Session-Id             │   │
│  │  - Permite orígenes configurados     │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Endpoints HTTP                      │   │
│  │                                      │   │
│  │  POST /mcp   → Mensajes cliente     │   │
│  │  GET  /mcp   → SSE streaming        │   │
│  │  DELETE /mcp → Terminar sesión      │   │
│  │  GET /health → Health check         │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Session Management                  │   │
│  │  Map<SessionId, Transport>          │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

### 2. Streamable HTTP Transport

El transporte gestiona la comunicación bidireccional con los clientes.

```
┌─────────────────────────────────────────────┐
│   StreamableHTTPServerTransport             │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Session Configuration               │   │
│  │  - Session ID Generator              │   │
│  │  - DNS Rebinding Protection          │   │
│  │  - Allowed Hosts/Origins             │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Request Handling                    │   │
│  │  - JSON-RPC message parsing          │   │
│  │  - Response serialization            │   │
│  │  - SSE stream management             │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Lifecycle Management                │   │
│  │  - onclose callback                  │   │
│  │  - onsessioninitialized callback     │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

### 3. McpServer

El servidor MCP gestiona las capacidades (tools, resources, prompts).

```
┌─────────────────────────────────────────────┐
│            McpServer                         │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Server Identity                     │   │
│  │  - name: string                      │   │
│  │  - version: string                   │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Tools (Herramientas)               │   │
│  │  - example_echo                      │   │
│  │  - example_calculate                 │   │
│  │  - [tus herramientas personalizadas]│   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Resources (Recursos)               │   │
│  │  - server-info                       │   │
│  │  - [tus recursos personalizados]    │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Prompts                            │   │
│  │  - generate-code                     │   │
│  │  - [tus prompts personalizados]     │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

## 🔄 Flujo de Comunicación

### Inicialización de Sesión

```
Cliente                    Servidor                  McpServer
  │                          │                          │
  │ POST /mcp               │                          │
  │ (initialize request)    │                          │
  ├─────────────────────────>│                          │
  │                          │                          │
  │                          │ Crear Transport          │
  │                          │ + Session ID             │
  │                          ├─────────┐                │
  │                          │         │                │
  │                          │<────────┘                │
  │                          │                          │
  │                          │ Conectar Transport       │
  │                          ├─────────────────────────>│
  │                          │                          │
  │                          │ Guardar en Map           │
  │                          ├─────────┐                │
  │                          │         │                │
  │                          │<────────┘                │
  │                          │                          │
  │ HTTP 200                │                          │
  │ Header: Mcp-Session-Id  │                          │
  │<─────────────────────────┤                          │
  │                          │                          │
```

### Establecer Stream SSE (Opcional)

```
Cliente                    Servidor                  Transport
  │                          │                          │
  │ GET /mcp                │                          │
  │ Header: Mcp-Session-Id  │                          │
  ├─────────────────────────>│                          │
  │                          │                          │
  │                          │ Buscar Transport         │
  │                          ├─────────┐                │
  │                          │         │                │
  │                          │<────────┘                │
  │                          │                          │
  │                          │ Iniciar SSE Stream      │
  │                          ├─────────────────────────>│
  │                          │                          │
  │ SSE Stream abierto      │                          │
  │<─────────────────────────┤                          │
  │                          │                          │
  │ [Servidor puede enviar   │                          │
  │  notificaciones async]   │                          │
  │<─────────────────────────┤                          │
  │                          │                          │
```

### Llamada a Herramienta

```
Cliente                    Servidor                  McpServer
  │                          │                          │
  │ POST /mcp               │                          │
  │ (call_tool request)     │                          │
  │ Header: Mcp-Session-Id  │                          │
  ├─────────────────────────>│                          │
  │                          │                          │
  │                          │ Buscar Transport         │
  │                          ├─────────┐                │
  │                          │         │                │
  │                          │<────────┘                │
  │                          │                          │
  │                          │ Llamar herramienta      │
  │                          ├─────────────────────────>│
  │                          │                          │
  │                          │     Ejecutar lógica     │
  │                          │     de herramienta      │
  │                          │<─────────────────────────┤
  │                          │                          │
  │ HTTP 200                │                          │
  │ (tool result)           │                          │
  │<─────────────────────────┤                          │
  │                          │                          │
```

### Terminar Sesión

```
Cliente                    Servidor                  Transport
  │                          │                          │
  │ DELETE /mcp             │                          │
  │ Header: Mcp-Session-Id  │                          │
  ├─────────────────────────>│                          │
  │                          │                          │
  │                          │ Buscar Transport         │
  │                          ├─────────┐                │
  │                          │         │                │
  │                          │<────────┘                │
  │                          │                          │
  │                          │ Cerrar Transport        │
  │                          ├─────────────────────────>│
  │                          │                          │
  │                          │ Eliminar de Map          │
  │                          ├─────────┐                │
  │                          │         │                │
  │                          │<────────┘                │
  │                          │                          │
  │ HTTP 200                │                          │
  │<─────────────────────────┤                          │
  │                          │                          │
```

## 🔐 Capas de Seguridad

### 1. CORS (Cross-Origin Resource Sharing)

```typescript
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  exposedHeaders: ['Mcp-Session-Id'],      // ¡Crítico!
  allowedHeaders: ['Content-Type', 'mcp-session-id']
}));
```

**Propósito:**
- Permite clientes basados en navegador
- Expone el header de sesión necesario
- Restringe orígenes en producción

### 2. DNS Rebinding Protection

```typescript
const transport = new StreamableHTTPServerTransport({
  enableDnsRebindingProtection: true,
  allowedHosts: ['127.0.0.1', 'localhost'],
  allowedOrigins: ['https://tudominio.com']
});
```

**Propósito:**
- Previene ataques de DNS rebinding
- Valida el header `Host` de las solicitudes
- Valida el header `Origin` de las solicitudes

### 3. Gestión de Sesiones

```typescript
const transports: { [sessionId: string]: StreamableHTTPServerTransport } = {};

// Almacenar sesión
onsessioninitialized: (sessionId) => {
  transports[sessionId] = transport;
}

// Limpiar sesión
transport.onclose = () => {
  delete transports[transport.sessionId];
};
```

**Propósito:**
- Aísla sesiones entre clientes
- Previene colisiones de request IDs
- Permite limpieza automática

## 📊 Patrones de Diseño Implementados

### 1. Factory Pattern

Cada request puede crear su propio transport (stateless) o reutilizar uno existente (stateful).

### 2. Callback Pattern

```typescript
transport.onclose = () => { /* cleanup */ };
transport.onsessioninitialized = (id) => { /* store */ };
```

### 3. Registry Pattern

Las herramientas, recursos y prompts se registran centralmente en el McpServer.

### 4. Middleware Pattern

Express middlewares para CORS, JSON parsing, etc.

## 🎨 Extensibilidad

### Añadir Nueva Herramienta

```typescript
// En setupServerCapabilities()
server.registerTool(
  'mi_herramienta',
  {
    title: 'Mi Herramienta',
    description: '...',
    inputSchema: { ... },
    outputSchema: { ... },
    annotations: { ... }
  },
  async (params) => {
    // Tu lógica
    return { content: [...] };
  }
);
```

### Añadir Middleware Personalizado

```typescript
// Antes de los endpoints MCP
app.use((req, res, next) => {
  console.log(`Request: ${req.method} ${req.path}`);
  next();
});
```

### Añadir Autenticación

```typescript
app.post('/mcp', authenticateMiddleware, async (req, res) => {
  // Tu lógica de MCP
});
```

## 🚀 Despliegue

### Desarrollo

```bash
npm run dev  # Hot reload con tsx
```

### Producción

```bash
npm run build  # Compilar TypeScript
npm start      # Ejecutar versión compilada
```

### Docker (Ejemplo)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

## 📈 Escalabilidad

### Horizontal Scaling

- ✅ Stateless mode permite múltiples instancias
- ✅ Load balancer con sticky sessions para stateful mode
- ✅ Session storage compartido (Redis) para HA

### Vertical Scaling

- ✅ Node.js single-threaded - usar cluster mode
- ✅ Caching de resultados frecuentes
- ✅ Rate limiting por cliente

## 🔍 Debugging

### Logs Importantes

```
✅ Nueva sesión iniciada: abc-123
🔴 Sesión cerrada: abc-123
❌ Error manejando solicitud MCP: ...
```

### Health Check

```bash
curl http://localhost:3000/health
```

### MCP Inspector

La mejor herramienta para debugging:

```bash
npx @modelcontextprotocol/inspector
```

## 📚 Recursos Adicionales

- [Especificación MCP](https://modelcontextprotocol.io/specification/latest)
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Best Practices](https://modelcontextprotocol.io/docs/best-practices)

## 🎯 Próximos Pasos

1. **Personalizar** - Añade tus herramientas y recursos
2. **Integrar** - Conecta con tus APIs y bases de datos
3. **Securizar** - Añade autenticación y autorización
4. **Monitorear** - Implementa logging y métricas
5. **Desplegar** - Lleva a producción con confianza

---

**Esta arquitectura te proporciona una base sólida, segura y escalable para construir tu servidor MCP. ¡Feliz desarrollo! 🚀**
