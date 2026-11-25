/**
 * ============================================================================
 * CAPA 2: APPLICATION — CASO DE USO: REGISTRAR VENTA EN KILOS
 * Archivo: src/application/use-cases/ventas/RegistrarVentaKilosUseCase.ts
 * ============================================================================
 * Factura y despacha palta estrictamente por kilogramos en el puesto.
 *
 * Flujo de ejecución:
 * 1. Valida y descuenta stock disponible de la tabla inventarios_kilos.
 * 2. Aplica algoritmo FIFO imputando los kilos vendidos a las jabas activas más antiguas.
 * 3. Si el peso remanente del lote de acopio llega a cero, lo pasa a 'Liquidado'.
 * 4. Guarda la venta y sus detalles dentro de una transacción.
 */

import { Venta, DetalleVenta } from '../../../domain/entities/Venta.js';
import { IVentaRepository } from '../../../domain/repositories/IVentaRepository.js';
import { IInventarioKilosRepository } from '../../../domain/repositories/IInventarioKilosRepository.js';
import { IJabaRepository } from '../../../domain/repositories/IJabaRepository.js';
import { IAcopioRepository } from '../../../domain/repositories/IAcopioRepository.js';
import { RegistrarVentaInputDTO } from '../../dtos/venta.dto.js';
import { BusinessRuleError, ValidationError } from '../../../domain/errors/DomainError.js';

export class RegistrarVentaKilosUseCase {
  constructor(
    private readonly ventaRepo: IVentaRepository,
    private readonly inventarioRepo: IInventarioKilosRepository,
    private readonly jabaRepo?: IJabaRepository,
    private readonly acopioRepo?: IAcopioRepository
  ) {}

  async execute(input: RegistrarVentaInputDTO): Promise<Venta> {
    if (!input.detalles || input.detalles.length === 0) {
      throw new ValidationError('La venta debe incluir al menos un detalle de palta');
    }

    const detalleEntities: DetalleVenta[] = [];

    // Validar y descontar stock por cada item vendido
    for (const item of input.detalles) {
      const inventario = await this.inventarioRepo.findByUbicacionYPalta(
        input.ubicacionId,
        item.tipoPalta,
        item.categoria
      );

      if (!inventario) {
        throw new BusinessRuleError(
          `No existe inventario registrado para ${item.tipoPalta} (${item.categoria}) en la ubicación ${input.ubicacionId}`
        );
      }

      // Descuenta el stock en kilos (lanza BusinessRuleError si es insuficiente)
      inventario.descontarStock(item.kilosVendidos);
      await this.inventarioRepo.save(inventario);

      // Algoritmo FIFO: Imputar venta a jabas y acopios activos más antiguos en la ubicación
      if (this.jabaRepo && this.acopioRepo) {
        let kilosPendientes = item.kilosVendidos;
        const jabasActivas = await this.jabaRepo.findActivasPorUbicacionYPalta(
          input.ubicacionId,
          item.tipoPalta,
          item.categoria
        );

        const acopiosAfectados = new Set<string>();

        for (const jaba of jabasActivas) {
          if (kilosPendientes <= 0) break;
          const pesoDisponible = jaba.pesoActual > 0 ? jaba.pesoActual : jaba.pesoBruto;
          const aDescontar = Math.min(pesoDisponible, kilosPendientes);

          if (aDescontar > 0 && jaba.jabaId) {
            await this.jabaRepo.descontarPeso(jaba.jabaId, aDescontar);
            kilosPendientes = Number((kilosPendientes - aDescontar).toFixed(2));
            if (jaba.acopioId) {
              acopiosAfectados.add(jaba.acopioId);
            }
          }
        }

        // Evaluar si los lotes de acopio llegaron a 0 kg para pasarlos a 'Liquidado'
        for (const acopioId of acopiosAfectados) {
          await this.acopioRepo.verificarYLiquidarSiAgotado(acopioId);
        }
      }

      detalleEntities.push(
        new DetalleVenta({
          tipoPalta: item.tipoPalta,
          categoria: item.categoria,
          kilosVendidos: item.kilosVendidos,
          precioUnitario: item.precioUnitario,
        })
      );
    }

    // Instancia y guarda la cabecera de la venta con sus detalles
    const venta = new Venta({
      empresaId: input.empresaId,
      ubicacionId: input.ubicacionId,
      metodoPago: input.metodoPago,
      vendedorUsuarioId: input.vendedorUsuarioId,
      detalles: detalleEntities,
    });

    return await this.ventaRepo.save(venta);
  }
}
