/**
 * ============================================================================
 * CAPA 4: INFRASTRUCTURE — CONFIGURACIÓN DE VARIABLES DE ENTORNO
 * Archivo: src/infrastructure/config/env.ts
 * ============================================================================
 * Carga las variables de entorno desde el archivo .env usando 'dotenv'
 * y expone un objeto fuertemente tipado con valores por defecto seguros.
 */

import dotenv from 'dotenv';
dotenv.config();

export const config = {
  // Puerto en el que escucha el servidor Express
  port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,

  // Clave secreta para firmar y verificar tokens JWT
  jwtSecret: process.env.JWT_SECRET || 'josbecorsa_super_secret_jwt_key_2026',

  // Parámetros de conexión al motor de base de datos PostgreSQL
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'beavervault_db',
  },
};
