/**
 * ============================================================================
 * CAPA 4: INFRASTRUCTURE — POOL DE CONEXIONES POSTGRESQL
 * Archivo: src/infrastructure/database/pool.ts
 * ============================================================================
 * Instancia un Pool de conexiones a PostgreSQL mediante la librería 'pg'.
 * Permite reutilizar conexiones TCP y optimizar la concurrencia del servidor.
 */

import pg from 'pg';
import { config } from '../config/env.js';

const { Pool } = pg;

export const pool = new Pool({
  host: config.database.host,
  port: config.database.port,
  user: config.database.user,
  password: config.database.password,
  database: config.database.database,
  max: 20, // Máximo de 20 clientes concurrentes en el pool
  idleTimeoutMillis: 30000, // Cierra conexiones inactivas tras 30 segundos
  connectionTimeoutMillis: 2000, // Lanza error si no se conecta en 2 segundos
});
