# 🚀 Inicio Rápido - 5 Minutos

Esta guía te ayudará a poner en marcha tu servidor MCP con Streamable HTTP en menos de 5 minutos.

## ⚡ Pasos Rápidos

### 1️⃣ Instalar Dependencias (1 min)

```bash
npm install
```

### 2️⃣ Configurar Entorno (30 segundos)

```bash
cp .env.example .env
```

Opcional: Edita `.env` si necesitas cambiar el puerto o configuración CORS.

### 3️⃣ Iniciar Servidor (30 segundos)

```bash
npm run dev
```

¡Listo! Tu servidor está corriendo en `http://localhost:3000/mcp`

### 4️⃣ Probar con MCP Inspector (2 min)

Abre otra terminal:

```bash
npx @modelcontextprotocol/inspector
```

En el navegador que se abre:
1. Selecciona "Streamable HTTP" como transporte
2. Ingresa: `http://localhost:3000/mcp`
3. Click en "Connect"

### 5️⃣ Probar las Herramientas (1 min)

Una vez conectado en el Inspector:

**Probar Echo:**
```json
{
  "message": "¡Hola Mundo!",
  "response_format": "json"
}
```

**Probar Calculadora:**
```json
{
  "operation": "add",
  "a": 15,
  "b": 27
}
```

## 🎯 ¿Qué Sigue?

### Personalizar el Servidor

Edita `src/index.ts` y busca la función `setupServerCapabilities()` para:
- ✏️ Modificar las herramientas existentes
- ➕ Añadir nuevas herramientas
- 📦 Crear recursos personalizados
- 📝 Añadir prompts útiles

### Ver Ejemplos Avanzados

Revisa `src/extensions.example.ts` para ver:
- 🌐 Llamadas a APIs externas
- 📄 Paginación correcta
- 🔍 Recursos dinámicos
- 🎨 Prompts con autocompletado
- 📊 Manejo de datasets grandes
- ✅ Validación compleja

### Conectar con Clientes

**Claude Code:**
```bash
claude mcp add --transport http mi-servidor http://localhost:3000/mcp
```

**VS Code:**
```bash
code --add-mcp '{"name":"mi-servidor","type":"http","url":"http://localhost:3000/mcp"}'
```

## 🐛 Solución de Problemas

### El servidor no inicia
- ✅ Verifica que el puerto 3000 esté libre
- ✅ Ejecuta `npm install` de nuevo
- ✅ Verifica Node.js >= 18.0.0: `node --version`

### No puedo conectar desde el Inspector
- ✅ Verifica que el servidor esté corriendo
- ✅ Usa la URL exacta: `http://localhost:3000/mcp`
- ✅ Revisa CORS en `.env` si tienes problemas

### Errores de TypeScript
- ✅ Ejecuta `npm run build` para ver errores detallados
- ✅ Verifica que todas las dependencias estén instaladas

## 📚 Documentación Completa

Lee `README.md` para información detallada sobre:
- Configuración avanzada
- Seguridad y producción
- API completa
- Mejores prácticas

## 💡 Tips

1. **Hot Reload**: Con `npm run dev`, el servidor se reinicia automáticamente al guardar cambios
2. **Logs Útiles**: El servidor imprime logs claros de sesiones y errores
3. **Health Check**: Visita `http://localhost:3000/health` para ver el estado
4. **TypeScript**: Todo está tipado - tu IDE te ayudará con autocompletado

## 🎉 ¡Eso es Todo!

Ya tienes un servidor MCP funcionando con Streamable HTTP. Ahora puedes:
- Personalizarlo para tu caso de uso
- Conectarlo con tus APIs
- Integrarlo con bases de datos
- Desplegarlo en producción

**¡Happy Coding! 🚀**

---

**¿Necesitas ayuda?** Revisa:
- 📖 README.md - Documentación completa
- 💻 src/extensions.example.ts - Ejemplos avanzados
- 🌐 [MCP Docs](https://modelcontextprotocol.io) - Documentación oficial
