/** Units of each currency for one USD, to compare prices published in local currency. */
export const EXCHANGE_RATES = {
  BRL: 5.676671,
  CLP: 1014.846037,
  COP: 3458.921718,
  MXN: 20.096388,
  PEN: 3.477633,
} as const;

export type Currency = keyof typeof EXCHANGE_RATES;

export const EXCHANGE_RATE_SOURCE = {
  publisher: 'ExchangeRate-API',
  url: 'https://www.exchangerate-api.com',
  date: '2026-12-21',
} as const;
