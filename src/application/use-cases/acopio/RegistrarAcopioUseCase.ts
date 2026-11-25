/**
 * ============================================================================
 * CAPA 2: APPLICATION — CASO DE USO: REGISTRAR ACOPIO
 * Archivo: src/application/use-cases/acopio/RegistrarAcopioUseCase.ts
 * ============================================================================
 * Orquesta la compra de un lote de fruta en provincia (Etapa 1).
 * Guarda la cabecera del acopio en estado 'En Transito' e inserta todas
 * las jabas clasificadas asociadas al lote dentro de una transacción.
 */

import { Acopio } from '../../../domain/entities/Acopio.js';
import { Jaba } from '../../../domain/entities/Jaba.js';
import { IAcopioRepository } from '../../../domain/repositories/IAcopioRepository.js';
import { IJabaRepository } from '../../../domain/repositories/IJabaRepository.js';
import { RegistrarAcopioInputDTO } from '../../dtos/acopio.dto.js';
import { ValidationError } from '../../../domain/errors/DomainError.js';

export class RegistrarAcopioUseCase {
  constructor(
    private readonly acopioRepo: IAcopioRepository,
    private readonly jabaRepo: IJabaRepository
  ) {}

  async execute(input: RegistrarAcopioInputDTO): Promise<Acopio> {
    // 1. Validar que el lote contenga al menos una jaba
    if (!input.jabas || input.jabas.length === 0) {
      throw new ValidationError('Debe registrar al menos un lote de jabas en el acopio');
    }

    // 2. Instanciar la entidad Acopio en estado inicial 'En Transito'
    const acopio = new Acopio({
      empresaId: input.empresaId,
      encargadoLote: input.encargadoLote,
      fechaCompra: input.fechaCompra,
      origen: input.origen,
      creadoPorUsuarioId: input.creadoPorUsuarioId,
      estado: 'En Transito',
    });

    // 3. Persistir el acopio y obtener su ID generado
    const acopioGuardado = await this.acopioRepo.save(acopio);
    const acopioId = acopioGuardado.acopioId!;

    // 4. Mapear e insertar cada bulto de jabas vinculado al acopio
    const jabaEntities = input.jabas.map(
      (item) =>
        new Jaba({
          acopioId,
          ubicacionId: item.ubicacionId ?? null,
          tipoPalta: item.tipoPalta,
          categoria: item.categoria,
          codigoColor: item.codigoColor,
          cantidadJabas: item.cantidadJabas,
          pesoBruto: item.pesoBruto,
          estado: 'Almacenada',
        })
    );

    const jabasGuardadas = await this.jabaRepo.saveMany(jabaEntities);
    jabasGuardadas.forEach((j) => acopioGuardado.agregarJaba(j));

    return acopioGuardado;
  }
}
