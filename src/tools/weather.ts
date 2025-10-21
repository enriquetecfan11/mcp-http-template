/**
 * Herramienta Weather - Obtiene información del clima actual
 */

import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

// Tipos para la entrada de la herramienta
interface WeatherToolInput {
  city: string;
  units: 'celsius' | 'fahrenheit';
}

// Tipo para la salida de la herramienta
type WeatherOutput = {
  city: string;
  temperature: number;
  conditions: string;
  humidity: number;
  wind_speed: number;
  timestamp: string;
};

/**
 * Registra la herramienta Weather en el servidor MCP
 */
export function registerWeatherTool(server: McpServer): void {
  server.registerTool(
    'get_weather',
    {
      title: 'Get Weather',
      description: `
      * Obtiene el clima actual para una ciudad usando la API de OpenWeatherMap.
      * La API Key se obtiene desde las variables de entorno.
      * Consulta una API meteorológica externa y devuelve información del clima.
      * Args:
      * - city (string): Nombre de la ciudad
      * - units ('celsius' | 'fahrenheit'): Unidades de temperatura
      * 
      * Returns:
      * {
      *   "city": string,
      *   "temperature": number,
      *   "conditions": string,
      *   "humidity": number,
      *   "wind_speed": number,
      *   "timestamp": string
      * }
      * 
      * Error Handling:
      * - Retorna error si la ciudad no se encuentra
      * - Retorna error si la API falla`,
      inputSchema: {
        city: z.string()
          .min(2)
          .describe("Nombre de la ciudad"),
        units: z.enum(['celsius', 'fahrenheit'])
          .default('celsius')
          .describe("Unidades de temperatura")
      },
      outputSchema: {
        city: z.string(),
        temperature: z.number(),
        conditions: z.string(),
        humidity: z.number(),
        wind_speed: z.number(),
        timestamp: z.string()
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true
      }
    },
    async ({ city, units }: WeatherToolInput) => {
      try {
        // API Key de OpenWeatherMap desde variables de entorno
        const apiKey = process.env.WEATHER_API_KEY;
        
        if (!apiKey) {
          throw new Error('WEATHER_API_KEY no está configurada en las variables de entorno');
        }
        
        // Convertir unidades para OpenWeatherMap API
        const unitParam = units === 'fahrenheit' ? 'imperial' : 'metric';
        
        // Llamada a la API de OpenWeatherMap
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=${unitParam}&appid=${apiKey}&lang=es`
        );

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error(`Ciudad "${city}" no encontrada`);
          }
          if (response.status === 401) {
            throw new Error('API Key inválida o expirada');
          }
          throw new Error(`Error de API: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json() as any;

        // Extraer información del clima
        const output: WeatherOutput = {
          city: data.name,
          temperature: Math.round(data.main.temp),
          conditions: data.weather[0].description,
          humidity: data.main.humidity,
          wind_speed: data.wind.speed,
          timestamp: new Date().toISOString()
        };

        return {
          content: [
            { 
              type: 'text', 
              text: `🌤️ **Clima en ${output.city}**\n\n` +
                    `🌡️ **Temperatura:** ${output.temperature}°${units === 'celsius' ? 'C' : 'F'}\n` +
                    `☁️ **Condiciones:** ${output.conditions}\n` +
                    `💧 **Humedad:** ${output.humidity}%\n` +
                    `💨 **Viento:** ${output.wind_speed} m/s\n` +
                    `🕐 **Actualizado:** ${new Date(output.timestamp).toLocaleString('es-ES')}`
            }
          ],
          structuredContent: output
        };
      } catch (error: any) {
        return {
          isError: true,
          content: [
            { 
              type: 'text', 
              text: `❌ **Error obteniendo clima:** ${error.message}\n\n` +
                    `Verifica que:\n` +
                    `- El nombre de la ciudad sea correcto\n` +
                    `- Tengas conexión a internet\n` +
                    `- La API esté disponible`
            }
          ]
        };
      }
    }
  );
}
