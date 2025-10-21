# 📚 Índice de Documentación - Plantilla MCP Streamable HTTP

## 🎯 Comienza Aquí

Si es tu primera vez con esta plantilla, sigue este orden:

1. **[QUICKSTART.md](QUICKSTART.md)** ⚡ (5 min)
   - Instala y ejecuta el servidor en minutos
   - Prueba las herramientas básicas
   - Conéctate con MCP Inspector

2. **[README.md](README.md)** 📖 (15 min)
   - Documentación completa del proyecto
   - Guía de personalización
   - Referencias de API
   - Mejores prácticas

3. **[src/index.ts](src/index.ts)** 💻 (30 min)
   - Código fuente principal
   - Herramientas de ejemplo
   - Patrones a seguir

## 📚 Documentación Detallada

### Para Principiantes

- **[QUICKSTART.md](QUICKSTART.md)** - Empieza en 5 minutos
  - Instalación rápida
  - Primera conexión
  - Primeras pruebas

- **[TRANSPORTS.md](TRANSPORTS.md)** - Entender los transportes MCP
  - Comparación STDIO vs SSE vs Streamable HTTP
  - Cuándo usar cada uno
  - Guía de migración desde SSE

### Para Desarrolladores

- **[README.md](README.md)** - Documentación principal
  - Características completas
  - API reference
  - Configuración avanzada
  - Despliegue en producción

- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Arquitectura del sistema
  - Componentes principales
  - Flujos de comunicación
  - Patrones de diseño
  - Seguridad

- **[src/extensions.example.ts](src/extensions.example.ts)** - Ejemplos avanzados
  - Llamadas a APIs externas
  - Paginación correcta
  - Recursos dinámicos
  - Prompts con autocompletado
  - Validación compleja

### Configuración

- **[package.json](package.json)** - Dependencias y scripts
  - Dependencias necesarias
  - Scripts npm disponibles
  - Versiones recomendadas

- **[tsconfig.json](tsconfig.json)** - Configuración TypeScript
  - Opciones de compilación
  - Configuración estricta
  - Módulos ES2022

- **[.env.example](.env.example)** - Variables de entorno
  - Configuración del servidor
  - Seguridad
  - CORS y hosts permitidos

## 🎓 Rutas de Aprendizaje

### Ruta Rápida (1 hora)
1. [QUICKSTART.md](QUICKSTART.md) - 5 min
2. Ejecutar y probar el servidor - 15 min
3. Leer herramientas en [src/index.ts](src/index.ts) - 20 min
4. Añadir tu primera herramienta - 20 min

### Ruta Completa (3 horas)
1. [QUICKSTART.md](QUICKSTART.md) - 5 min
2. [README.md](README.md) - 30 min
3. [TRANSPORTS.md](TRANSPORTS.md) - 20 min
4. [ARCHITECTURE.md](ARCHITECTURE.md) - 30 min
5. [src/index.ts](src/index.ts) - 30 min
6. [src/extensions.example.ts](src/extensions.example.ts) - 45 min
7. Experimentar y personalizar - 30 min

### Ruta para Producción (1 día)
1. Completar Ruta Completa - 3 horas
2. Implementar autenticación - 2 horas
3. Configurar logging y monitoreo - 1 hora
4. Añadir tests - 2 horas
5. Configurar CI/CD - 1 hora
6. Documentar API personalizada - 1 hora

## 🔍 Búsqueda Rápida

### ¿Cómo...?

**¿Cómo instalar?**
→ [QUICKSTART.md](QUICKSTART.md#1️⃣-instalar-dependencias)

**¿Cómo añadir una herramienta?**
→ [README.md](README.md#añadir-nueva-herramienta)

**¿Cómo funciona Streamable HTTP?**
→ [TRANSPORTS.md](TRANSPORTS.md#3️⃣-streamable-http-⭐-recomendado)

**¿Cómo desplegar en producción?**
→ [README.md](README.md#producción)

**¿Cómo manejar errores?**
→ [src/index.ts](src/index.ts) (buscar `isError: true`)

**¿Cómo implementar paginación?**
→ [src/extensions.example.ts](src/extensions.example.ts) (buscar `registerSearchTool`)

**¿Cómo llamar APIs externas?**
→ [src/extensions.example.ts](src/extensions.example.ts) (buscar `registerWeatherTool`)

**¿Cómo añadir autenticación?**
→ [ARCHITECTURE.md](ARCHITECTURE.md#añadir-autenticación)

**¿Cómo configurar CORS?**
→ [README.md](README.md#cors) o [ARCHITECTURE.md](ARCHITECTURE.md#1-cors-cross-origin-resource-sharing)

**¿Cómo debuggear?**
→ [ARCHITECTURE.md](ARCHITECTURE.md#🔍-debugging)

### ¿Qué es...?

**¿Qué es MCP?**
→ [TRANSPORTS.md](TRANSPORTS.md) + [Docs oficiales](https://modelcontextprotocol.io)

**¿Qué es Streamable HTTP?**
→ [TRANSPORTS.md](TRANSPORTS.md#3️⃣-streamable-http-⭐-recomendado)

**¿Qué es un Transport?**
→ [TRANSPORTS.md](TRANSPORTS.md)

**¿Qué es una Tool?**
→ [README.md](README.md#herramientas-incluidas)

**¿Qué es un Resource?**
→ [README.md](README.md#recursos-incluidos)

**¿Qué es un Prompt?**
→ [README.md](README.md#prompts-incluidos)

**¿Qué es DNS Rebinding Protection?**
→ [ARCHITECTURE.md](ARCHITECTURE.md#2-dns-rebinding-protection)

**¿Qué es una sesión MCP?**
→ [ARCHITECTURE.md](ARCHITECTURE.md#3-gestión-de-sesiones)

## 🗺️ Mapa del Proyecto

```
Plantilla MCP Streamable HTTP
│
├── 📘 Documentación
│   ├── QUICKSTART.md       ⭐ Empieza aquí
│   ├── README.md           📚 Guía completa
│   ├── TRANSPORTS.md       🔄 Tipos de transporte
│   ├── ARCHITECTURE.md     🏗️ Arquitectura
│   └── INDEX.md            📋 Este archivo
│
├── ⚙️ Configuración
│   ├── package.json        📦 Dependencias
│   ├── tsconfig.json       🔧 TypeScript
│   ├── .env.example        🔐 Variables de entorno
│   └── .gitignore          🚫 Archivos ignorados
│
└── 💻 Código Fuente
    ├── src/index.ts        🎯 Servidor principal
    └── src/extensions.example.ts  🧩 Ejemplos avanzados
```

## 📝 Convenciones

### Emojis en la Documentación

- 🚀 Inicio rápido / Deploy
- ⚡ Rápido / Performance
- 📚 Documentación
- 💻 Código
- 🔧 Configuración
- 🔐 Seguridad
- ✅ Correcto / Hacer
- ❌ Incorrecto / No hacer
- ⚠️ Advertencia / Deprecado
- 💡 Tip / Sugerencia
- 🎯 Importante / Objetivo
- 🔍 Debugging / Búsqueda
- 📊 Visualización / Diagrama
- 🎨 Personalización
- 🏗️ Arquitectura
- 🔄 Procesos / Flujos

### Formato de Código

- **TypeScript**: Todos los ejemplos en TypeScript
- **Async/Await**: Siempre usar async/await, nunca callbacks
- **Strict Mode**: TypeScript con todas las opciones estrictas
- **ES Modules**: Import/Export estándar (no CommonJS)

### Nomenclatura

- **Archivos**: kebab-case (my-file.ts)
- **Funciones**: camelCase (myFunction)
- **Tipos**: PascalCase (MyType)
- **Constantes**: UPPER_SNAKE_CASE (MY_CONSTANT)
- **Tools MCP**: snake_case con prefijo (service_action_resource)

## 🆘 Ayuda

### Si algo no funciona:

1. **Revisa** [QUICKSTART.md](QUICKSTART.md) - Solución de problemas básicos
2. **Consulta** [README.md](README.md) - Configuración avanzada
3. **Lee** [ARCHITECTURE.md](ARCHITECTURE.md) - Entender el funcionamiento
4. **Revisa** logs del servidor - Busca errores específicos
5. **Usa** MCP Inspector - Debugging visual

### Recursos Externos

- [Documentación Oficial MCP](https://modelcontextprotocol.io)
- [TypeScript SDK GitHub](https://github.com/modelcontextprotocol/typescript-sdk)
- [MCP Inspector](https://github.com/modelcontextprotocol/inspector)
- [Comunidad MCP](https://github.com/modelcontextprotocol)

## 🎉 ¡Listo para Empezar!

**Siguiente paso:** Abre [QUICKSTART.md](QUICKSTART.md) y pon tu servidor en marcha en 5 minutos.

**¿Tienes 15 minutos más?** Lee el [README.md](README.md) completo.

**¿Quieres entender todo?** Sigue la **Ruta Completa** arriba.

---

**¡Feliz desarrollo con MCP! 🚀**

*Esta plantilla te da todo lo necesario para crear servidores MCP profesionales con el estándar Streamable HTTP.*
