/**
 * Índice de herramientas del servidor MCP
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerEchoTool } from './echo.js';
import { registerWeatherTool } from './weather.js';

/**
 * Registra todas las herramientas disponibles en el servidor MCP
 */
export function registerAllTools(server: McpServer): void {
  registerEchoTool(server);
  registerWeatherTool(server);
}

