/**
 * Servidor MCP con Streamable HTTP Transport
 * 
 * Esta plantilla proporciona una base completa para crear un servidor MCP
 * que utiliza el protocolo Streamable HTTP (el estándar moderno recomendado).
 */

// Cargar variables de entorno
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

// Importaciones locales
import { SERVER_NAME, SERVER_VERSION, PORT, MCP_ENDPOINT } from './types/index.js';
import { registerAllTools } from './tools/index.js';
import { registerAllResources } from './resources/index.js';
import { Logger, SessionManager } from './utils/index.js';

// ============================================================================
// CONFIGURACIÓN DE EXPRESS
// ============================================================================

const app = express();
app.use(express.json());

// Configuración de CORS para clientes basados en navegador
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
    exposedHeaders: ['Mcp-Session-Id'],
    allowedHeaders: ['Content-Type', 'mcp-session-id']
  })
);

// ============================================================================
// GESTIÓN DE SESIONES
// ============================================================================

const sessionManager = new SessionManager();

// ============================================================================
// FUNCIÓN PARA CONFIGURAR HERRAMIENTAS, RECURSOS Y PROMPTS
// ============================================================================

function setupServerCapabilities(server: McpServer): void {
  // Registrar todas las herramientas
  registerAllTools(server);
  
  // Registrar todos los recursos
  registerAllResources(server);
}

// ============================================================================
// ENDPOINTS HTTP
// ============================================================================

/**
 * Endpoint POST: Maneja solicitudes de cliente a servidor
 * Este es el endpoint principal para la comunicación MCP
 */
app.post(MCP_ENDPOINT, async (req, res) => {
  // Verificar si existe un ID de sesión
  const sessionId = req.headers['mcp-session-id'] as string | undefined;
  let transport: StreamableHTTPServerTransport;

  // Debug logging
  Logger.debug('Solicitud MCP recibida:', {
    sessionId,
    method: req.body?.method,
    hasSessionId: !!sessionId,
    hasExistingTransport: sessionId ? sessionManager.hasSession(sessionId) : false
  });

  try {
    if (sessionId && sessionManager.hasSession(sessionId)) {
      // Reutilizar transporte existente para esta sesión
      transport = sessionManager.getTransport(sessionId)!;
    } else if (!sessionId) {
      // Nueva solicitud - crear nuevo transporte
      transport = new StreamableHTTPServerTransport({
        // Generador de ID de sesión personalizado
        sessionIdGenerator: () => randomUUID(),
        
        // Callback cuando la sesión se inicializa
        onsessioninitialized: (newSessionId) => {
          sessionManager.setTransport(newSessionId, transport);
        },
        
        // Habilitar respuestas JSON (recomendado)
        enableJsonResponse: true,
        
        // IMPORTANTE: Protección contra DNS rebinding
        // Para servidores locales, habilitar esta protección
        enableDnsRebindingProtection: true,
        allowedHosts: ['127.0.0.1', 'localhost', '127.0.0.1:3000', 'localhost:3000', '127.0.0.1:4000', 'localhost:4000'],
        
        // Para servidores remotos, especificar orígenes permitidos
        // allowedOrigins: ['https://tudominio.com', 'https://www.tudominio.com']
      });

      // Limpiar transporte cuando se cierra
      transport.onclose = () => {
        if (transport.sessionId) {
          sessionManager.removeTransport(transport.sessionId);
        }
      };

      // Crear nueva instancia del servidor MCP
      const mcpServer = new McpServer({
        name: SERVER_NAME,
        version: SERVER_VERSION
      });

      // Configurar capacidades del servidor
      setupServerCapabilities(mcpServer);

      // Conectar al transporte
      await mcpServer.connect(transport);
    } else {
      // Solicitud inválida - sesión no encontrada
      Logger.warning('Sesión no encontrada para ID:', sessionId);
      res.status(400).json({
        jsonrpc: '2.0',
        error: {
          code: -32000,
          message: `Sesión no encontrada: ${sessionId || 'ID de sesión faltante'}`
        },
        id: null
      });
      return;
    }

    // Manejar la solicitud
    await transport.handleRequest(req, res, req.body);
  } catch (error: any) {
    Logger.error('Error manejando solicitud MCP:', error);
    
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        error: {
          code: -32603,
          message: 'Error interno del servidor',
          data: error.message
        },
        id: null
      });
    }
  }
});

/**
 * Endpoint GET: Establece conexión SSE para notificaciones servidor-a-cliente
 * Permite que el servidor envíe notificaciones al cliente de forma asíncrona
 */
app.get(MCP_ENDPOINT, async (req, res) => {
  const sessionId = req.headers['mcp-session-id'] as string | undefined;

  if (!sessionId || !sessionManager.hasSession(sessionId)) {
    res.status(400).send('ID de sesión inválido o faltante');
    return;
  }

  const transport = sessionManager.getTransport(sessionId)!;
  
  try {
    await transport.handleRequest(req, res);
  } catch (error: any) {
    Logger.error('Error en conexión SSE:', error);
    if (!res.headersSent) {
      res.status(500).send('Error estableciendo conexión SSE');
    }
  }
});

/**
 * Endpoint DELETE: Termina una sesión MCP
 * Permite que los clientes cierren explícitamente sus sesiones
 */
app.delete(MCP_ENDPOINT, async (req, res) => {
  const sessionId = req.headers['mcp-session-id'] as string | undefined;

  if (!sessionId || !sessionManager.hasSession(sessionId)) {
    res.status(400).send('ID de sesión inválido o faltante');
    return;
  }

  const transport = sessionManager.getTransport(sessionId)!;
  
  try {
    await transport.handleRequest(req, res);
    
    // Cerrar y limpiar el transporte
    transport.close();
    sessionManager.removeTransport(sessionId);
    
    Logger.info(`Sesión eliminada explícitamente: ${sessionId}`);
  } catch (error: any) {
    Logger.error('Error eliminando sesión:', error);
    if (!res.headersSent) {
      res.status(500).send('Error terminando sesión');
    }
  }
});

// ============================================================================
// ENDPOINT DE SALUD
// ============================================================================

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    server: SERVER_NAME,
    version: SERVER_VERSION,
    activeSessions: sessionManager.getActiveSessionCount(),
    uptime: process.uptime()
  });
});

// ============================================================================
// INICIAR SERVIDOR
// ============================================================================

app.listen(PORT, () => {
  console.log(`
╔═════════════════════════════════════════════════════════════════════════════════════╗
║                                                                                     ║
║   🚀 Servidor MCP Streamable HTTP Template                                         ║
║                                                                                     ║
║   Nombre: ${SERVER_NAME.padEnd(49)}                                                 ║
║   Versión: ${SERVER_VERSION.padEnd(48)}                                             ║
║   Puerto: ${PORT.toString().padEnd(49)}                                             ║
║                                                                                     ║
║   Endpoint MCP: http://localhost:${PORT}${MCP_ENDPOINT.padEnd(49)}                  ║
║   Health Check: http://localhost:${PORT}/health${' '.repeat(48)}                    ║
║                                                                                     ║
║   Conectar con:                                                                     ║
║   • MCP Inspector:                                                                  ║
║     npx @modelcontextprotocol/inspector                                             ║
║     Luego conectar a: http://localhost:${PORT}${MCP_ENDPOINT}${' '.repeat(10)}      ║
║                                                                                     ║
║   • Claude Code:                                                                    ║
║     claude mcp add --transport http ${SERVER_NAME} \\                               ║
║       http://localhost:${PORT}${MCP_ENDPOINT}${' '.repeat(48)}                      ║
║                                                                                     ║
╚═════════════════════════════════════════════════════════════════════════════════════╝
  `);
}).on('error', (error) => {
  Logger.error('Error al iniciar el servidor:', error);
  process.exit(1);
});

// Manejo de señales de terminación
process.on('SIGINT', () => {
  Logger.info('Cerrando servidor...');
  
  // Cerrar todas las sesiones activas
  sessionManager.closeAllSessions();
  
  process.exit(0);
});

process.on('SIGTERM', () => {
  Logger.info('Servidor terminado por señal SIGTERM');
  process.exit(0);
});
