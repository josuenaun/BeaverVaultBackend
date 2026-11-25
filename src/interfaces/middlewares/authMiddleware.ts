/**
 * ============================================================================
 * CAPA 3: INTERFACES — MIDDLEWARE DE AUTENTICACIÓN JWT
 * Archivo: src/interfaces/middlewares/authMiddleware.ts
 * ============================================================================
 * Intercepta peticiones protegidas y valida la presencia y firma del
 * Bearer Token JWT en la cabecera 'Authorization'.
 * Si es válido, inyecta el payload decodificado en req.user y continúa;
 * si no, responde inmediatamente con un error 401 Unauthorized.
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../../infrastructure/config/env.js';

export interface AuthenticatedRequest extends Request {
  user?: any;
}

export function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  // 1. Validar que la cabecera exista y comience con 'Bearer '
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      errorType: 'UnauthorizedError',
      message: 'Token de autorización requerido. Ingrese Bearer <token>',
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  // 2. Verificar la firma y vigencia del token con la clave secreta
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = payload;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      errorType: 'UnauthorizedError',
      message: 'Token inválido o expirado. Inicie sesión nuevamente.',
    });
  }
}
