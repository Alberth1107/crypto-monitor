import {
  Component,
  Input,
  AfterViewInit,
  ElementRef,
  ViewChild,
  OnChanges
} from '@angular/core';

import {
  Chart,
  ChartConfiguration,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Filler,
  Tooltip,
  Legend,
  LineController
} from 'chart.js';

Chart.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Filler,
  Tooltip,
  Legend,
  LineController
);

@Component({
  selector: 'app-price-chart',
  standalone: true,
  templateUrl: './price-chart.component.html',
  styleUrls: ['./price-chart.component.css']
})
export class PriceChartComponent implements AfterViewInit, OnChanges {

  @Input() prices: number[] = [];
  @Input() timestamps: number[] = [];

  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  chart!: Chart;

  ngAfterViewInit(): void {
    this.createChart();
  }

  ngOnChanges(): void {
    if (!this.chart) return;

    // Actualizar labels con tiempo real
    this.chart.data.labels = this.timestamps.map(t =>
      new Date(t).toLocaleTimeString()
    );

    // Actualizar datos
    this.chart.data.datasets[0].data = this.prices;

    this.chart.update();
  }

  private createChart(): void {
    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels: this.timestamps.map(t =>
          new Date(t).toLocaleTimeString()
        ),
        datasets: [
          {
            label: 'Precio del mercado (USD)',
            data: this.prices,
            borderColor: '#00d1ff',
            borderWidth: 2,
            tension: 0.35,
            pointRadius: 0,
            fill: true,
            backgroundColor: (ctx) => {
              const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 300);
              gradient.addColorStop(0, 'rgba(0, 209, 255, 0.35)');
              gradient.addColorStop(1, 'rgba(0, 209, 255, 0)');
              return gradient;
            }
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 300,
          easing: 'easeOutQuart'
        },
        plugins: {
          legend: { display: true },
          tooltip: { enabled: true }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'Tiempo (HH:mm:ss)',
              color: '#ccc'
            },
            ticks: { color: '#ccc' },
            grid: { color: 'rgba(255,255,255,0.1)' }
          },
          y: {
            title: {
              display: true,
              text: 'Precio (USD)',
              color: '#ccc'
            },
            ticks: { color: '#ccc' },
            grid: { color: 'rgba(255,255,255,0.1)' }
          }
        }
      }
    };

    this.chart = new Chart(this.chartCanvas.nativeElement, config);
  }
}





