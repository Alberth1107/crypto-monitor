import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { PriceData } from '../../models/price-data.model';

//  Necesarios para usar *ngIf y el pipe | number
import { NgIf, DecimalPipe } from '@angular/common';

//  Directiva personalizada para animación verde/rojo
import { HighlightChangeDirective } from '../../shared/directives/highlight-change.directive';

/**
 *  Componente presentacional (Dumb Component)
 *
 * - Solo recibe datos por @Input
 * - No contiene lógica de negocio
 * - No modifica el estado global
 * - Se actualiza únicamente cuando cambian sus inputs
 * - Usa ChangeDetectionStrategy.OnPush para máximo rendimiento
 */
@Component({
  selector: 'app-crypto-card',
  standalone: true,
  templateUrl: './crypto-card.component.html',
  styleUrls: ['./crypto-card.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgIf,
    DecimalPipe,
    HighlightChangeDirective
  ]
})
export class CryptoCardComponent {

  //  Datos del activo (precio, símbolo, nombre, etc.)
  @Input() asset!: PriceData;

  //  Umbral individual para esta cripto
  @Input() alertThreshold: number | null = null;

  //  Evento para enviar el nuevo umbral al dashboard
  @Output() thresholdChange = new EventEmitter<string>();

  //  Indica si esta cripto supera su propio umbral
  get isAboveThreshold(): boolean {
    return this.alertThreshold !== null && this.asset.price >= this.alertThreshold;
  }

  //  Emitir el nuevo valor hacia el dashboard
  onThresholdInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.thresholdChange.emit(input.value);
  }
}




