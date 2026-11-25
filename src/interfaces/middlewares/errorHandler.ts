/**
 * ============================================================================
 * CAPA 3: INTERFACES — MIDDLEWARE GLOBAL DE MANEJO DE ERRORES
 * Archivo: src/interfaces/middlewares/errorHandler.ts
 * ============================================================================
 * Captura cualquier excepción no controlada en el pipeline de Express y
 * la transforma en una respuesta HTTP JSON estructurada y predecible:
 * - ZodError (400 Bad Request): Error de schema y campos enviados.
 * - ValidationError (400 Bad Request): Error de validación de dominio.
 * - BusinessRuleError (422 Unprocessable Entity): Incumplimiento de regla de negocio.
 * - Error genérico (500 Internal Server Error): Errores inesperados de infraestructura.
 */

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { DomainError, ValidationError, BusinessRuleError } from '../../domain/errors/DomainError.js';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // 1. Error de validación de Schemas con Zod (DTOs)
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      errorType: 'SchemaValidationError',
      message: 'Los datos enviados no cumplen con el formato requerido',
      errors: err.errors.map((e) => ({
        campo: e.path.join('.'),
        mensaje: e.message,
      })),
    });
    return;
  }

  // 2. Error de validación de entidades de Dominio
  if (err instanceof ValidationError) {
    res.status(400).json({
      success: false,
      errorType: 'ValidationError',
      message: err.message,
    });
    return;
  }

  // 3. Error de regla de negocio (ej. stock insuficiente, jaba ya convertida)
  if (err instanceof BusinessRuleError) {
    res.status(422).json({
      success: false,
      errorType: 'BusinessRuleError',
      message: err.message,
    });
    return;
  }

  // 4. Otros errores derivados de DomainError
  if (err instanceof DomainError) {
    res.status(400).json({
      success: false,
      errorType: 'DomainError',
      message: err.message,
    });
    return;
  }

  // 5. Error interno no controlado del servidor (500)
  console.error('Unhandled Error:', err);
  res.status(500).json({
    success: false,
    errorType: 'InternalServerError',
    message: err.message || 'Ha ocurrido un error inesperado en el servidor',
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
}
