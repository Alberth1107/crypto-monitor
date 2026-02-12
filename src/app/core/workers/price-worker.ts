/// <reference lib="webworker" />

/**
 *  Web Worker para cálculos estadísticos sobre precios.
 *
 *  - Recibe un array de precios (number[])
 *  - Calcula:
 *      - promedio simple
 *      - media móvil (MA N)
 *      - volatilidad (desviación estándar)
 *  - Devuelve un objeto con esos valores
 */

const WINDOW_SIZE = 20; //  Tamaño de la ventana para la media móvil y volatilidad

addEventListener('message', ({ data }) => {
  const prices: number[] = data;

  if (!prices || prices.length === 0) {
    postMessage({
      average: 0,
      movingAverage: 0,
      volatility: 0
    });
    return;
  }

  //  Promedio simple
  const sum = prices.reduce((acc, p) => acc + p, 0);
  const average = sum / prices.length;

  //  Tomamos la "ventana" de los últimos N precios
  const window = prices.slice(-WINDOW_SIZE);
  const windowSum = window.reduce((acc, p) => acc + p, 0);
  const movingAverage = windowSum / window.length;

  //  Volatilidad = desviación estándar sobre la ventana
  const mean = movingAverage;
  const variance =
    window.reduce((acc, p) => acc + Math.pow(p - mean, 2), 0) / window.length;
  const volatility = Math.sqrt(variance);

  //  Enviamos todo junto al hilo principal
  postMessage({
    average,
    movingAverage,
    volatility
  });
});

