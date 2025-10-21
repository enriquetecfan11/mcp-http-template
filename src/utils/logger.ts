/**
 * Utilidades de logging para el servidor MCP
 */

/**
 * Logger con colores para diferentes tipos de mensajes
 */
export class Logger {
  static info(message: string, data?: any): void {
    console.log(`ℹ️  ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }

  static success(message: string, data?: any): void {
    console.log(`✅ ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }

  static error(message: string, error?: any): void {
    console.error(`❌ ${message}`, error);
  }

  static warning(message: string, data?: any): void {
    console.warn(`⚠️  ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }

  static debug(message: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.log(`🐛 ${message}`, data ? JSON.stringify(data, null, 2) : '');
    }
  }
}
