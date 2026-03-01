# twiter_Jose - Guía de Despegue 🚀

Felicidades, tu aplicación de microblogging premium está lista para el mundo. Sigue estos pasos para subirla a internet gratis.

## 1. Crear Repositorio en GitHub
1. Ve a [GitHub](https://github.com) y crea un nuevo repositorio llamado `twiter_jose`.
2. Sube todos los archivos de tu carpeta local (`index.html`, `style.css`, `script.js`, `config.js`, `_redirects`).
   - *Tip:* Puedes usar GitHub Desktop o simplemente arrastrar los archivos a la web de GitHub.

## 2. Desplegar en Cloudflare Pages
1. Inicia sesión en [dash.cloudflare.com](https://dash.cloudflare.com).
2. Ve a **Workers & Pages** -> **Create application** -> **Pages** -> **Connect to Git**.
3. Selecciona tu repositorio `twiter_jose`.
4. En **Build settings**:
   - framework preset: `None`.
   - Build command: (dejar vacío).
   - Build output directory: `./` (es decir, la raíz).
5. Haz clic en **Save and Deploy**.

## 3. Configuración de Base de Datos
Si aún no lo has hecho, recuerda que en `config.js` deben estar tus llaves de Supabase:
```javascript
const SB_URL = "https://tu-proyecto.supabase.co";
const SB_ANON_KEY = "tu-llave-anonma";
```

## Características Técnicas
- **SPA**: Navegación fluida sin recargas.
- **Glassmorphism**: Interfaz moderna y translúcida.
- **Device ID**: Identificación persistente en `localStorage`.
- **Serverless**: Sin backend propio, todo gestionado por Supabase y Cloudflare.

¡Disfruta de tu propia red social! 🐦🔥