/**
 * Herramienta Echo - Repite el mensaje proporcionado
 */

import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { EchoToolInput } from '../types/index.js';

/**
 * Registra la herramienta Echo en el servidor MCP
 */
export function registerEchoTool(server: McpServer): void {
  server.registerTool(
    'example_echo',
    {
      title: 'Echo Tool',
      description: 'Repite el mensaje proporcionado',
      inputSchema: {
        message: z.string().min(1).max(1000).describe('Mensaje a repetir'),
        response_format: z.enum(['json', 'markdown']).default('json').describe('Formato de salida')
      },
      outputSchema: {
        echo: z.string(),
        timestamp: z.string()
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ message, response_format }: EchoToolInput) => {
      const timestamp = new Date().toISOString();
      const output = { echo: message, timestamp };

      if (response_format === 'markdown') {
        return {
          content: [{ type: 'text', text: `# Echo Result\n\n**Message:** ${message}\n**Timestamp:** ${timestamp}` }]
        };
      }

      return {
        content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
        structuredContent: output
      };
    }
  );
}
