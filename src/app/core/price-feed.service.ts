import { Injectable } from '@angular/core';
import { BehaviorSubject, interval } from 'rxjs';
import { PriceData } from '../models/price-data.model';

@Injectable({
  providedIn: 'root'
})
export class PriceFeedService {

  // Precios iniciales realistas
  private cryptos: PriceData[] = [
    { id: 'btc', symbol: 'BTC', name: 'Bitcoin',  price: 62000, changePercent: 0, timestamp: Date.now() },
    { id: 'eth', symbol: 'ETH', name: 'Ethereum', price: 3200,  changePercent: 0, timestamp: Date.now() },
    { id: 'xrp', symbol: 'XRP', name: 'XRP',      price: 0.55,  changePercent: 0, timestamp: Date.now() },
    { id: 'ltc', symbol: 'LTC', name: 'Litecoin', price: 85,    changePercent: 0, timestamp: Date.now() },
    { id: 'ada', symbol: 'ADA', name: 'Cardano',  price: 0.45,  changePercent: 0, timestamp: Date.now() }
  ];

  private volatility = 0.015; // 1.5% de movimiento por tick
  private subject = new BehaviorSubject<PriceData[]>(this.cryptos);
  price$ = this.subject.asObservable();

  constructor() {
    interval(1000).subscribe(() => this.updatePrices());
  }

  private updatePrices() {
    this.cryptos = this.cryptos.map(c => {
      const oldPrice = c.price;

      // Movimiento suave realista
      const change = oldPrice * (Math.random() * this.volatility - this.volatility / 2);
      const newPrice = oldPrice + change;

      // Calcular cambio porcentual
      const changePercent = ((newPrice - oldPrice) / oldPrice) * 100;

      return {
        ...c,
        price: Number(newPrice.toFixed(4)),
        changePercent: Number(changePercent.toFixed(2)),
        timestamp: Date.now()
      };
    });

    this.subject.next([...this.cryptos]);
  }
}
