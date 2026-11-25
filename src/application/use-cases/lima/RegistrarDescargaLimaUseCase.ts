/**
 * ============================================================================
 * CAPA 2: APPLICATION — CASO DE USO: REGISTRAR DESCARGA EN LIMA
 * Archivo: src/application/use-cases/lima/RegistrarDescargaLimaUseCase.ts
 * ============================================================================
 * Marca la llegada física del lote a Lima ('Recibido') y liquida el pago
 * a la cuadrilla de descarga (estibadores o cargadores por bulto).
 */

import { GastoOperativo } from '../../../domain/entities/GastoOperativo.js';
import { IGastoOperativoRepository } from '../../../domain/repositories/IGastoOperativoRepository.js';
import { IAcopioRepository } from '../../../domain/repositories/IAcopioRepository.js';
import { ValidationError } from '../../../domain/errors/DomainError.js';
import { RegistrarDescargaLimaInputDTO } from '../../dtos/lima.dto.js';

export class RegistrarDescargaLimaUseCase {
  constructor(
    private readonly gastoRepo: IGastoOperativoRepository,
    private readonly acopioRepo: IAcopioRepository
  ) {}

  async execute(input: RegistrarDescargaLimaInputDTO): Promise<GastoOperativo> {
    if (input.tipoGasto !== 'Estibador' && input.tipoGasto !== 'Cargador') {
      throw new ValidationError('El tipo de gasto de descarga debe ser "Estibador" o "Cargador"');
    }

    const acopio = await this.acopioRepo.findById(input.acopioId);
    if (!acopio) {
      throw new ValidationError(`Acopio con ID ${input.acopioId} no encontrado`);
    }

    if (input.cantidadJabas <= 0) {
      throw new ValidationError('La cantidad de jabas debe ser mayor a 0');
    }
    if (input.tarifaPorJaba <= 0) {
      throw new ValidationError('La tarifa por jaba/bulto debe ser mayor a 0');
    }

    // Marca el lote como formalmente 'Recibido' en Lima con fecha y hora actual
    await this.acopioRepo.updateEstado(input.acopioId, 'Recibido', new Date());

    const montoTotal = Number((input.cantidadJabas * input.tarifaPorJaba).toFixed(2));
    const concepto = input.concepto ?? `Pago de descarga (${input.tipoGasto} - ${input.nombreReceptor}) por ${input.cantidadJabas} jabas`;

    const gasto = new GastoOperativo({
      acopioId: input.acopioId,
      nombreReceptor: input.nombreReceptor,
      tipoGasto: input.tipoGasto,
      concepto,
      cantidadJabas: input.cantidadJabas,
      tarifaPorJaba: input.tarifaPorJaba,
      montoTotal,
      usuarioRegistroId: input.usuarioRegistroId,
    });

    return await this.gastoRepo.save(gasto);
  }
}
