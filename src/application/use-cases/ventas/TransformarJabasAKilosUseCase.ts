/**
 * ============================================================================
 * CAPA 2: APPLICATION — CASO DE USO: TRANSFORMAR JABAS A KILOS
 * Archivo: src/application/use-cases/ventas/TransformarJabasAKilosUseCase.ts
 * ============================================================================
 * Proceso transaccional en el que una jaba pasa al estado 'Convertida_Kilos'.
 *
 * ⚠️ REGLA DE ORO INQUEBRANTABLE DEL NEGOCIO:
 * ¡NO EXISTE MERMA! El 100% del peso bruto de la jaba se convierte directamente
 * en kilogramos netos disponibles en la tabla 'inventarios_kilos'.
 */

import { IJabaRepository } from '../../../domain/repositories/IJabaRepository.js';
import { IInventarioKilosRepository } from '../../../domain/repositories/IInventarioKilosRepository.js';
import { InventarioKilos } from '../../../domain/entities/InventarioKilos.js';
import { ValidationError } from '../../../domain/errors/DomainError.js';
import { TransformarJabasInputDTO } from '../../dtos/transformacion.dto.js';

export class TransformarJabasAKilosUseCase {
  constructor(
    private readonly jabaRepo: IJabaRepository,
    private readonly inventarioRepo: IInventarioKilosRepository
  ) {}

  async execute(input: TransformarJabasInputDTO): Promise<InventarioKilos> {
    const jaba = await this.jabaRepo.findById(input.jabaId);
    if (!jaba) {
      throw new ValidationError(`Lote de jaba con ID ${input.jabaId} no encontrado`);
    }

    // 1. Marcar la jaba en estado Convertida_Kilos
    jaba.marcarConvertidaKilos();
    await this.jabaRepo.updateEstado(input.jabaId, 'Convertida_Kilos');
    await this.jabaRepo.updateUbicacion(input.jabaId, input.ubicacionId);

    // 2. Obtener registro de inventario de kilos existente o crear uno nuevo
    let inventario = await this.inventarioRepo.findByUbicacionYPalta(
      input.ubicacionId,
      jaba.tipoPalta,
      jaba.categoria
    );

    if (!inventario) {
      inventario = new InventarioKilos({
        ubicacionId: input.ubicacionId,
        tipoPalta: jaba.tipoPalta,
        categoria: jaba.categoria,
        kilosDisponibles: 0,
      });
    }

    // 3. Regla de negocio inquebrantable: NO HAY MERMA.
    inventario.ingresarStock(jaba.pesoBruto);

    return await this.inventarioRepo.save(inventario);
  }
}
