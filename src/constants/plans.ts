export const PLANS = [
  {
    id: 'shield-lite',
    name: 'Shield Lite',
    price: 29,
    coverage: 700,
    maxPayout: 1500,
    description: 'Perfect for part-time workers.',
    recommended: false,
    triggers: ['Rain', 'AQI'],
  },
  {
    id: 'shield-plus',
    name: 'Shield Plus',
    price: 49,
    coverage: 1500,
    maxPayout: 3000,
    description: 'The standard choice for full-time fleet runners.',
    recommended: true,
    triggers: ['Rain', 'AQI', 'Heat'],
  },
  {
    id: 'shield-max',
    name: 'Shield Max',
    price: 99,
    coverage: 3000,
    maxPayout: 5000,
    description: 'Maximum security against all urban disruptions.',
    recommended: false,
    triggers: ['Rain', 'AQI', 'Heat', 'Traffic'],
  }
];
