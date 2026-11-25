/**
 * ============================================================================
 * CAPA 1: DOMAIN — ENTIDAD INVENTARIO EN KILOS
 * Archivo: src/domain/entities/InventarioKilos.ts
 * ============================================================================
 * Representa el inventario neto disponible en kilogramos de una variedad y
 * categoría de palta en una ubicación física determinada (puesto comercial).
 *
 * REGLA INQUEBRANTABLE DEL NEGOCIO:
 * ¡NO EXISTE MERMA! El 100% del peso ingresado se suma directamente al stock.
 */

import { TipoPalta, validarClasificacion } from '../constants/clasificacion.js';
import { ValidationError, BusinessRuleError } from '../errors/DomainError.js';

export interface InventarioKilosProps {
  inventarioId?: string;
  ubicacionId: string;
  tipoPalta: TipoPalta;
  categoria: string;
  kilosDisponibles: number;
  fechaCreacion?: Date;
  fechaActualizacion?: Date;
}

export class InventarioKilos {
  readonly inventarioId?: string;
  readonly ubicacionId: string;
  readonly tipoPalta: TipoPalta;
  readonly categoria: string;
  private _kilosDisponibles: number;
  readonly fechaCreacion: Date;
  readonly fechaActualizacion: Date;

  constructor(props: InventarioKilosProps) {
    validarClasificacion(props.tipoPalta, props.categoria);

    if (!props.ubicacionId) {
      throw new ValidationError('El ID de ubicación física es requerido');
    }
    if (props.kilosDisponibles < 0) {
      throw new ValidationError('Los kilos disponibles no pueden ser negativos');
    }

    this.inventarioId = props.inventarioId;
    this.ubicacionId = props.ubicacionId;
    this.tipoPalta = props.tipoPalta;
    this.categoria = props.categoria;
    this._kilosDisponibles = props.kilosDisponibles;
    this.fechaCreacion = props.fechaCreacion ?? new Date();
    this.fechaActualizacion = props.fechaActualizacion ?? new Date();
  }

  get kilosDisponibles(): number {
    return this._kilosDisponibles;
  }

  /**
   * Ingresa stock en kilos proveniente de la transformación de jabas.
   * Regla de negocio inquebrantable: NO HAY MERMA.
   */
  ingresarStock(kilos: number): void {
    if (kilos <= 0) {
      throw new ValidationError('La cantidad de kilos a ingresar debe ser mayor a 0');
    }
    this._kilosDisponibles += kilos;
  }

  /**
   * Descuenta stock en kilos tras concretarse una venta mayorista.
   * Lanza BusinessRuleError si se intenta vender más de lo disponible.
   */
  descontarStock(kilos: number): void {
    if (kilos <= 0) {
      throw new ValidationError('La cantidad de kilos a descontar debe ser mayor a 0');
    }
    if (kilos > this._kilosDisponibles) {
      throw new BusinessRuleError(
        `Stock insuficiente para ${this.tipoPalta} (${this.categoria}) en ubicación ${this.ubicacionId}. Disponible: ${this._kilosDisponibles} kg, Solicitado: ${kilos} kg`
      );
    }
    this._kilosDisponibles -= kilos;
  }

  toJSON() {
    return {
      inventarioId: this.inventarioId,
      ubicacionId: this.ubicacionId,
      tipoPalta: this.tipoPalta,
      categoria: this.categoria,
      kilosDisponibles: this._kilosDisponibles,
      fechaCreacion: this.fechaCreacion,
      fechaActualizacion: this.fechaActualizacion,
    };
  }
}
