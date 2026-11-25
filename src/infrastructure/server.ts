/**
 * ============================================================================
 * CAPA 4: INFRASTRUCTURE — ENTRYPOINT DEL SERVIDOR HTTP
 * Archivo: src/infrastructure/server.ts
 * ============================================================================
 * Punto de entrada principal que inicializa la aplicación Express
 * conectada al Pool de PostgreSQL y la pone a escuchar en el puerto configurado.
 */

import { createApp } from './app.js';
import { pool } from './database/pool.js';
import { config } from './config/env.js';

// Instancia la aplicación inyectándole el pool de base de datos
const app = createApp(pool);

// Inicia la escucha de conexiones HTTP
app.listen(config.port, () => {
  console.log(`[JOSBECORSA Backend] Servidor ejecutándose en http://localhost:${config.port}`);
  console.log(`[JOSBECORSA Backend] Documentación interactiva Scalar: http://localhost:${config.port}/docs`);
  console.log(`[JOSBECORSA Backend] Especificación OpenAPI JSON: http://localhost:${config.port}/openapi.json`);
});
