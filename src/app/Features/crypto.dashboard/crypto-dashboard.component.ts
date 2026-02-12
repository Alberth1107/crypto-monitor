import {
  Component,
  ChangeDetectionStrategy,
  OnInit,
  OnDestroy,
  signal,
  computed,
  WritableSignal
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { PriceFeedService } from '../../core/price-feed.service';
import { PriceData } from '../../models/price-data.model';

//  Necesarios para usar *ngIf y el pipe | number
import { NgIf, DecimalPipe } from '@angular/common';

import { CryptoCardComponent } from '../crypto-card/crypto-card.component';
import { PriceChartComponent } from '../price-chart/price-chart.component';

@Component({
  selector: 'app-crypto-dashboard',
  standalone: true,
  templateUrl: './crypto-dashboard.component.html',
  styleUrls: ['./crypto-dashboard.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    //  Importaciones necesarias para plantillas
   
    DecimalPipe,

    // Componentes hijos
    CryptoCardComponent,
    RouterLink,
    PriceChartComponent
  ]
})
export class CryptoDashboardComponent implements OnInit, OnDestroy {

  //  Lista de criptos en tiempo real
  readonly rawPrices: WritableSignal<PriceData[]> = signal<PriceData[]>([]);

  //  Cálculo derivado: promedio simple de todas las criptos
  readonly averagePrice = computed(() => {
    const prices = this.rawPrices();
    if (prices.length === 0) return 0;
    return prices.reduce((sum, p) => sum + p.price, 0) / prices.length;
  });

  //  Historial REAL de cada cripto (precio + timestamp)
  private history: Record<string, { time: number; price: number }[]> = {
    BTC: [],
    ETH: [],
    XRP: [],
    LTC: [],
    ADA: []
  };

  //  Cripto seleccionada para el gráfico
  selectedSymbol = signal('BTC');

  //  Lista de precios de la cripto seleccionada
  readonly selectedPriceList = computed(() => {
    return this.history[this.selectedSymbol()].map(h => h.price);
  });

  //  Lista de timestamps de la cripto seleccionada
  readonly selectedTimestamps = computed(() => {
    return this.history[this.selectedSymbol()].map(h => h.time);
  });

  //  Umbrales independientes por criptomoneda
  //  Cada cripto tiene su propio umbral
  readonly alertThresholds = signal<Record<string, number | null>>({
    BTC: null,
    ETH: null,
    XRP: null,
    LTC: null,
    ADA: null
  });

  private worker!: Worker;

  //  Resultados del worker
  readonly averagePriceWorker = signal(0);
  readonly movingAverageWorker = signal(0);
  readonly volatilityWorker = signal(0);

  private subscription!: Subscription;

  constructor(private priceFeedService: PriceFeedService) {}

  ngOnInit(): void {

    //  Inicializamos el Web Worker
    if (typeof Worker !== 'undefined') {
      this.worker = new Worker(
        new URL('../../core/workers/price-worker.ts', import.meta.url)
      );

      //  Recibimos el resultado del worker
      this.worker.onmessage = ({ data }) => {
        //  data = { average, movingAverage, volatility }
        this.averagePriceWorker.set(data.average);
        this.movingAverageWorker.set(data.movingAverage);
        this.volatilityWorker.set(data.volatility);
      };
    }

    //  Suscripción al feed de precios
    this.subscription = this.priceFeedService.price$
      .subscribe((prices: PriceData[]) => {

        this.rawPrices.set(prices);

        const now = Date.now();

        prices.forEach(p => {

          //  Evitar línea muerta: inicializamos con 2 puntos
          if (this.history[p.symbol].length < 2) {
            this.history[p.symbol].push({ time: now - 1000, price: p.price });
          }

          //  Agregar nuevo punto al historial
          this.history[p.symbol].push({ time: now, price: p.price });

          //  Limitar historial a 100 puntos
          if (this.history[p.symbol].length > 100) {
            this.history[p.symbol].shift();
          }
        });

        //  Enviar precios al worker
        if (this.worker) {
          this.worker.postMessage(prices.map(p => p.price));
        }
      });
  }

  //  Cambio de cripto desde el selector
  setSelectedSymbol(event: Event) {
    const select = event.target as HTMLSelectElement;
    if (select) {
      this.selectedSymbol.set(select.value);
    }
  }

  //  Actualizar el umbral de una cripto específica
  updateThreshold(symbol: string, value: string) {
    const num = parseFloat(value);

    this.alertThresholds.update(prev => ({
      ...prev,
      [symbol]: isNaN(num) ? null : num
    }));
  }

  ngOnDestroy(): void {
    if (this.subscription) this.subscription.unsubscribe();
    if (this.worker) this.worker.terminate();
  }
}














