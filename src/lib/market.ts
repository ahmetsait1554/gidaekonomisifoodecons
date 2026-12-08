import { Wheat, Leaf, Sprout, Coffee, Candy, Beef, Milk } from 'lucide-react';

export interface CommodityRow {
  name: string;
  price: number;
  unit: string;
  changePct: number;
  market: string;
  icon: 'wheat' | 'corn' | 'soy' | 'coffee' | 'sugar' | 'meat' | 'milk';
  spark: number[];
}

export const commodityRows: CommodityRow[] = [
  { name: 'Buğday', price: 350.25, unit: '$/ton', changePct: 1.2, market: 'CBOT', icon: 'wheat', spark: [342, 344, 341, 346, 348, 347, 350.25] },
  { name: 'Mısır', price: 280.5, unit: '$/ton', changePct: -0.5, market: 'CBOT', icon: 'corn', spark: [284, 283, 285, 282, 281, 283, 280.5] },
  { name: 'Soya Fasulyesi', price: 452.75, unit: '$/ton', changePct: 0.8, market: 'CBOT', icon: 'soy', spark: [448, 450, 449, 451, 450, 452, 452.75] },
  { name: 'Kahve (Arabica)', price: 2.41, unit: '$/lb', changePct: 2.4, market: 'ICE', icon: 'coffee', spark: [2.31, 2.33, 2.35, 2.34, 2.38, 2.39, 2.41] },
  { name: 'Şeker', price: 0.19, unit: '$/lb', changePct: 1.6, market: 'ICE', icon: 'sugar', spark: [0.185, 0.186, 0.184, 0.187, 0.188, 0.189, 0.19] },
  { name: 'Canlı Sığır', price: 3.12, unit: '$/lb', changePct: -1.1, market: 'CME', icon: 'meat', spark: [3.2, 3.18, 3.19, 3.15, 3.14, 3.16, 3.12] },
  { name: 'Süt Tozu', price: 2.98, unit: '$/kg', changePct: 0.3, market: 'Euronext', icon: 'milk', spark: [2.94, 2.95, 2.96, 2.95, 2.97, 2.96, 2.98] },
];

export const commodityIconMap = {
  wheat: Wheat,
  corn: Leaf,
  soy: Sprout,
  coffee: Coffee,
  sugar: Candy,
  meat: Beef,
  milk: Milk,
};

export interface MarketIndex {
  name: string;
  price: number;
  unit: string;
  changePct: number;
}

export const liveMarket: MarketIndex[] = [
  { name: 'Buğday', price: 350.25, unit: '$/ton', changePct: 1.2 },
  { name: 'Mısır', price: 280.5, unit: '$/ton', changePct: -0.5 },
  { name: 'Soya', price: 452.75, unit: '$/ton', changePct: 0.8 },
  { name: 'Şeker', price: 0.19, unit: '$/lb', changePct: 1.6 },
  { name: 'Palm Yağı', price: 942.0, unit: '$/ton', changePct: -0.7 },
  { name: 'Ayçiçeği', price: 518.4, unit: '$/ton', changePct: 0.9 },
  { name: 'Kahve', price: 2.41, unit: '$/lb', changePct: 2.4 },
  { name: 'Pirinç', price: 385.0, unit: '$/ton', changePct: -0.3 },
];

export const winningLosing = {
  winners: [
    { name: 'Kahve (Arabica)', change: 2.4, price: '2,41 $/lb' },
    { name: 'Şeker', change: 1.6, price: '0,19 $/lb' },
    { name: 'Buğday', change: 1.2, price: '350,25 $/ton' },
    { name: 'Ayçiçeği', change: 0.9, price: '518,40 $/ton' },
    { name: 'Soya', change: 0.8, price: '452,75 $/ton' },
  ],
  losers: [
    { name: 'Canlı Sığır', change: -1.1, price: '3,12 $/lb' },
    { name: 'Palm Yağı', change: -0.7, price: '942,00 $/ton' },
    { name: 'Mısır', change: -0.5, price: '280,50 $/ton' },
    { name: 'Pirinç', change: -0.3, price: '385,00 $/ton' },
    { name: 'Süt Tozu', change: 0.3, price: '2,98 $/kg' },
  ],
};

export const faoIndex = [
  { ay: 'May', deger: 118.2 },
  { ay: 'Haz', deger: 119.8 },
  { ay: 'Tem', deger: 121.4 },
  { ay: 'Ağu', deger: 120.1 },
  { ay: 'Eyl', deger: 122.7 },
  { ay: 'Eki', deger: 124.3 },
  { ay: 'Kas', deger: 126.5 },
];
