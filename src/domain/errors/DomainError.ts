/**
 * ============================================================================
 * CAPA 1: DOMAIN — ERRORES DE DOMINIO Y NEGOCIO
 * Archivo: src/domain/errors/DomainError.ts
 * ============================================================================
 * Jerarquía de errores propios de la capa de negocio.
 * Permite que los controladores y el middleware global identifiquen la causa
 * exacta del fallo (validación de datos vs incumplimiento de reglas de negocio)
 * y respondan con el código HTTP correspondiente (400, 422, etc.).
 */

/**
 * Clase base para cualquier error originado en las reglas de dominio.
 */
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
    Object.setPrototypeOf(this, DomainError.prototype);
  }
}

/**
 * Error lanzado cuando los datos de entrada violan restricciones básicas
 * de formato, rangos numéricos o presencia obligatoria de campos.
 * Generalmente se mapea a un código HTTP 400 Bad Request.
 */
export class ValidationError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Error lanzado cuando una operación contradice una regla operativa del negocio
 * (por ejemplo: intentar descontar más stock del disponible, o trasladar una jaba ya liquidada).
 * Generalmente se mapea a un código HTTP 422 Unprocessable Entity.
 */
export class BusinessRuleError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = 'BusinessRuleError';
    Object.setPrototypeOf(this, BusinessRuleError.prototype);
  }
}
