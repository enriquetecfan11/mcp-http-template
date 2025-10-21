/**
 * Gestor de sesiones para el servidor MCP
 */

import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { SessionTransport } from '../types/index.js';
import { Logger } from './logger.js';

/**
 * Clase para gestionar las sesiones del servidor MCP
 */
export class SessionManager {
  private transports: SessionTransport = {};

  /**
   * Obtiene un transporte existente por ID de sesión
   */
  getTransport(sessionId: string): StreamableHTTPServerTransport | undefined {
    return this.transports[sessionId];
  }

  /**
   * Almacena un nuevo transporte con su ID de sesión
   */
  setTransport(sessionId: string, transport: StreamableHTTPServerTransport): void {
    this.transports[sessionId] = transport;
    Logger.success(`Nueva sesión iniciada: ${sessionId}`);
  }

  /**
   * Elimina un transporte por ID de sesión
   */
  removeTransport(sessionId: string): void {
    if (this.transports[sessionId]) {
      delete this.transports[sessionId];
      Logger.info(`Sesión cerrada: ${sessionId}`);
    }
  }

  /**
   * Obtiene el número de sesiones activas
   */
  getActiveSessionCount(): number {
    return Object.keys(this.transports).length;
  }

  /**
   * Cierra todas las sesiones activas
   */
  closeAllSessions(): void {
    Object.entries(this.transports).forEach(([sessionId, transport]) => {
      transport.close();
      Logger.info(`Sesión cerrada: ${sessionId}`);
    });
    this.transports = {};
  }

  /**
   * Verifica si existe una sesión
   */
  hasSession(sessionId: string): boolean {
    return !!this.transports[sessionId];
  }
}
