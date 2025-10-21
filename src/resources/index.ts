/**
 * Índice de recursos del servidor MCP
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerServerDocsResource } from './serverDocs.js';

/**
 * Registra todos los recursos disponibles en el servidor MCP
 */
export function registerAllResources(server: McpServer): void {
  registerServerDocsResource(server);
}
