/**
 * ============================================================================
 * CAPA 4: INFRASTRUCTURE — CONFIGURACIÓN DE LA APLICACIÓN EXPRESS
 * Archivo: src/infrastructure/app.ts
 * ============================================================================
 * Fábrica de la aplicación Express:
 * - Habilita CORS para peticiones desde el frontend.
 * - Parsea JSON en el cuerpo de las peticiones (express.json()).
 * - Monta la documentación interactiva Scalar UI (/docs) y OpenAPI (/openapi.json).
 * - Expone endpoints de diagnóstico (/health, /).
 * - Monta las rutas de la API bajo el prefijo '/api'.
 * - Conecta el middleware global de captura de errores (errorHandler).
 */

import express, { Express } from 'express';
import { Pool } from 'pg';
import { apiReference } from '@scalar/express-api-reference';
import { createApiRouter } from '../interfaces/routes/api.routes.js';
import { errorHandler } from '../interfaces/middlewares/errorHandler.js';
import { openApiDocument } from './docs/openapi.js';

export function createApp(db: Pool): Express {
  const app = express();

  // 1. Configuración de CORS para admitir consumo desde Frontend (React, Vue, etc.)
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');

    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
      return;
    }
    next();
  });

  // 2. Parser de cuerpos de petición en formato JSON
  app.use(express.json());

  // 3. Servir especificación OpenAPI 3.0 en formato JSON crudo
  app.get('/openapi.json', (_req, res) => {
    res.status(200).json(openApiDocument);
  });

  // 4. Documentación Interactiva de la API con Scalar UI (/docs)
  app.use(
    '/docs',
    apiReference({
      theme: 'purple',
      layout: 'modern',
      content: openApiDocument, // <-- Antes estaba anidado dentro de spec: { content: ... }
    })
  );

  // 5. Ruta raíz informativa con enlaces rápidos
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      service: 'BeaverVault Backend - Sistema Mayorista JOSBECORSA',
      version: '1.0.0',
      status: 'online',
      documentacion_scalar: 'http://localhost:3000/docs',
      openapi_spec: 'http://localhost:3000/openapi.json',
      rutas_disponibles: {
        scalar_docs: '/docs',
        health: '/health',
        api: '/api',
        empresas: '/api/empresas',
        roles: '/api/roles',
      },
    });
  });

  // 6. Endpoint de verificación de salud (Health Check)
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'BeaverVault Backend JOSBECORSA' });
  });

  // 7. Montaje de rutas de la API bajo el prefijo /api
  app.use('/api', createApiRouter(db));

  // 8. Middleware global de manejo de excepciones
  app.use(errorHandler);

  return app;
}
