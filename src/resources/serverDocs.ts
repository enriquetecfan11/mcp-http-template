/**
 * Recurso de documentación del servidor
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { SERVER_NAME, SERVER_VERSION, PORT, MCP_ENDPOINT } from '../types/index.js';

/**
 * Registra el recurso de documentación del servidor
 */
export function registerServerDocsResource(server: McpServer): void {
  server.registerResource(
    'server_docs',
    'mcp://server/docs',
    {
      title: 'Documentación del Servidor',
      description: 'Información sobre las capacidades y configuración del servidor',
      mimeType: 'text/markdown'
    },
    async (uri) => {
      const docs = `# Documentación del Servidor MCP

## Información General
- **Nombre:** ${SERVER_NAME}
- **Versión:** ${SERVER_VERSION}
- **Puerto:** ${PORT}

## Herramientas Disponibles

### example_echo
Repite el mensaje proporcionado con timestamp.

**Parámetros:**
- \`message\` (string): Mensaje a repetir (1-1000 caracteres)
- \`response_format\` (enum): Formato de salida ('json' o 'markdown')

**Ejemplo de uso:**
\`\`\`json
{
  "message": "Hola mundo",
  "response_format": "json"
}
\`\`\`

## Recursos Disponibles

### server_docs
Este mismo documento de documentación del servidor.

## Configuración

El servidor está configurado con:
- Protección contra DNS rebinding habilitada
- Soporte para múltiples sesiones concurrentes
- Gestión automática de limpieza de sesiones
- Endpoints RESTful para gestión de sesiones

## Conectividad

- **Endpoint MCP:** \`http://localhost:${PORT}${MCP_ENDPOINT}\`
- **Health Check:** \`http://localhost:${PORT}/health\`
`;

      return {
        contents: [{ uri: uri.href, text: docs }]
      };
    }
  );
}
