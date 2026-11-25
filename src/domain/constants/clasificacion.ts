/**
 * ============================================================================
 * CAPA 1: DOMAIN — CONSTANTES Y REGLAS DE CLASIFICACIÓN
 * Archivo: src/domain/constants/clasificacion.ts
 * ============================================================================
 * Define la matriz estricta de variedades de palta y categorías permitidas,
 * los tipos de ubicación física en almacén, y los estados por los que
 * transitan las entidades del negocio (Acopios, Jabas, Gastos y Fiados).
 */

import { ValidationError } from '../errors/DomainError.js';

/**
 * Matriz estricta de variedades de palta y sus calidades permitidas en el negocio.
 * Garantiza que ninguna palta con categoría inexistente ingrese al sistema.
 */
export const MATRIZ_CLASIFICACION = {
  Fuerte: ['1era', '2da', '3era', '4ta', 'Semimanchada', 'Manchada'],
  Hass: ['1era', '2da', '3era', '4ta', 'Manchada'],
  Naval: ['Limpia', 'Manchada'],
  Villacampa: ['1era', 'Manchada'],
} as const;

export type TipoPalta = keyof typeof MATRIZ_CLASIFICACION;
export type CategoriaPalta<T extends TipoPalta = TipoPalta> = typeof MATRIZ_CLASIFICACION[T][number];

/**
 * Ubicaciones físicas operativas del negocio:
 * - Acopio: Centro de acopio en campo / provincia.
 * - Camara Frio: Cámara frigorífica de conservación en Lima.
 * - Puesto Principal: Puesto de venta principal en el Mercado Mayorista.
 * - Puesto Contingencia: Puesto secundario para picos de demanda o contingencias.
 */
export const TIPOS_UBICACION = [
  'Acopio',
  'Camara Frio',
  'Puesto Principal',
  'Puesto Contingencia',
] as const;

export type TipoUbicacion = typeof TIPOS_UBICACION[number];

/**
 * Estados del lote de Acopio:
 * - 'En Transito': Comprado en provincia y en viaje hacia Lima.
 * - 'Recibido': Llegó a Lima y fue descargado en almacén/puesto.
 * - 'Liquidado': Todas sus jabas fueron convertidas o vendidas (stock agotado).
 */
export const ESTADOS_ACOPIO = [
  'En Transito',
  'Recibido',
  'Liquidado',
] as const;

export type EstadoAcopio = typeof ESTADOS_ACOPIO[number];

/**
 * Estados de la Jaba (bulto físico):
 * - 'Almacenada': Guardada en una ubicación física.
 * - 'En Transito': En transporte de provincia a Lima.
 * - 'Convertida_Kilos': Transformada a kilogramos netos para venta por mayor.
 * - 'Descartada': Dada de baja por pérdida física o merma insalvable.
 */
export const ESTADOS_JABA = [
  'Almacenada',
  'En Transito',
  'Convertida_Kilos',
  'Descartada',
] as const;

export type EstadoJaba = typeof ESTADOS_JABA[number];

/**
 * Tipos de gastos operativos admitidos en el ciclo logístico:
 * - Estibador / Cargador: Cuadrilla de descarga en Lima.
 * - Transporte: Costo de flete terrestre desde provincia.
 * - Seleccionador: Pago por clasificación de fruta en campo.
 */
export const TIPOS_GASTO = [
  'Estibador',
  'Cargador',
  'Transporte',
  'Seleccionador',
] as const;

export type TipoGasto = typeof TIPOS_GASTO[number];

/**
 * Estados de una deuda o crédito (Fiado):
 * - 'Pendiente': Deuda vigente sin saldar.
 * - 'Pagado': Cancelada en su totalidad.
 * - 'Vencido': Superó la fecha máxima de advertencia sin pagarse.
 */
export const ESTADOS_FIADO = [
  'Pendiente',
  'Pagado',
  'Vencido',
] as const;

export type EstadoFiado = typeof ESTADOS_FIADO[number];

/**
 * Valida que una combinación de tipo de palta y categoría pertenezca
 * a la matriz oficial del negocio. Si no es válida, lanza ValidationError.
 *
 * @param tipo Nombre de la variedad de palta (ej. 'Fuerte', 'Hass')
 * @param categoria Calidad o clasificación (ej. '1era', 'Manchada')
 */
export function validarClasificacion(tipo: string, categoria: string): void {
  const categoriasValidas = MATRIZ_CLASIFICACION[tipo as TipoPalta];
  if (!categoriasValidas) {
    throw new ValidationError(
      `Tipo de palta inválido: "${tipo}". Tipos permitidos: ${Object.keys(MATRIZ_CLASIFICACION).join(', ')}`
    );
  }

  if (!(categoriasValidas as readonly string[]).includes(categoria)) {
    throw new ValidationError(
      `Categoría "${categoria}" no permitida para el tipo "${tipo}". Permitidas: ${categoriasValidas.join(', ')}`
    );
  }
}
