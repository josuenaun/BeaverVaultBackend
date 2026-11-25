/**
 * ============================================================================
 * CAPA 2: APPLICATION — CASO DE USO: REGISTRAR TRANSPORTE (FLETE)
 * Archivo: src/application/use-cases/transporte/RegistrarTransporteUseCase.ts
 * ============================================================================
 * Contrata y liquida el flete terrestre desde provincia hacia Lima (Etapa 2).
 * Actualiza el costo de flete en el acopio, pone las jabas en estado 'En Transito'
 * y registra el gasto operativo correspondiente.
 */

import { GastoOperativo } from '../../../domain/entities/GastoOperativo.js';
import { IAcopioRepository } from '../../../domain/repositories/IAcopioRepository.js';
import { IGastoOperativoRepository } from '../../../domain/repositories/IGastoOperativoRepository.js';
import { IJabaRepository } from '../../../domain/repositories/IJabaRepository.js';
import { ValidationError } from '../../../domain/errors/DomainError.js';
import { RegistrarTransporteInputDTO } from '../../dtos/transporte.dto.js';

export class RegistrarTransporteUseCase {
  constructor(
    private readonly acopioRepo: IAcopioRepository,
    private readonly jabaRepo: IJabaRepository,
    private readonly gastoRepo: IGastoOperativoRepository
  ) {}

  async execute(input: RegistrarTransporteInputDTO): Promise<{ acopioId: string; gastoFlete: GastoOperativo }> {
    const acopio = await this.acopioRepo.findById(input.acopioId);
    if (!acopio) {
      throw new ValidationError(`Acopio con ID ${input.acopioId} no encontrado`);
    }

    if (input.fleteCosto <= 0) {
      throw new ValidationError('El costo del flete debe ser mayor a 0');
    }

    // 1. Actualizar el costo de flete en la cabecera y confirmar estado En Transito
    await this.acopioRepo.updateFlete(input.acopioId, input.fleteCosto);
    await this.acopioRepo.updateEstado(input.acopioId, 'En Transito');

    // 2. Marcar las jabas individuales como 'En Transito'
    await this.jabaRepo.updateUbicacionYEstadoByAcopio(input.acopioId, null, 'En Transito');

    const totalJabas = acopio.totalJabas;
    const tarifaPorJaba = totalJabas > 0 ? Number((input.fleteCosto / totalJabas).toFixed(2)) : undefined;

    // 3. Registrar el gasto operativo por transporte
    const gasto = new GastoOperativo({
      acopioId: input.acopioId,
      nombreReceptor: input.nombreReceptor,
      tipoGasto: 'Transporte',
      concepto: input.concepto ?? `Flete de transporte contratado con ${input.nombreReceptor}`,
      cantidadJabas: totalJabas,
      tarifaPorJaba: tarifaPorJaba,
      montoTotal: input.fleteCosto,
      usuarioRegistroId: input.usuarioRegistroId,
    });

    const gastoGuardado = await this.gastoRepo.save(gasto);

    return {
      acopioId: input.acopioId,
      gastoFlete: gastoGuardado,
    };
  }
}
