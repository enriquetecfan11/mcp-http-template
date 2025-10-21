/**
 * Definiciones de tipos para el servidor MCP
 */

// ============================================================================
// CONFIGURACIÓN DEL SERVIDOR
// ============================================================================

export interface ServerConfig {
  name: string;
  version: string;
  port: number;
  mcpEndpoint: string;
  allowedOrigins?: string[];
  allowedHosts?: string[];
}

// ============================================================================
// GESTIÓN DE SESIONES
// ============================================================================

export interface SessionTransport {
  [sessionId: string]: any; // StreamableHTTPServerTransport
}

// ============================================================================
// ESQUEMAS DE HERRAMIENTAS
// ============================================================================

export interface EchoToolInput {
  message: string;
  response_format?: 'json' | 'markdown';
}

export interface EchoToolOutput {
  echo: string;
  timestamp: string;
}

// ============================================================================
// ESQUEMAS DE RECURSOS
// ============================================================================

export interface ServerDocsContent {
  title: string;
  description: string;
  serverName: string;
  serverVersion: string;
  port: number;
  mcpEndpoint: string;
}

// ============================================================================
// CONSTANTES
// ============================================================================

export const SERVER_NAME = 'MCP-Server';
export const SERVER_VERSION = '1.0.0';
export const PORT = parseInt(process.env.PORT || '4000');
export const MCP_ENDPOINT = '/mcp';
