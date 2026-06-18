/**
 * @fileoverview Automated Jest tests for EcoSphere carbon calculation engine
 */

'use strict';

const {
  calculateEnergy,
  calculateTransport,
  calculateDiet,
  calculateWaste,
  calculateOffsets
} = require('../index.js');

describe('EcoSphere Carbon Calculation Engine tests', () => {
  
  test('Energy calculations with standard and clean tariffs', () => {
    // standard tariff (250 kWh elec, 100 kWh heating)
    // (250 * 0.4 * 12 * 1.0)/1000 + (100 * 0.2 * 12)/1000 = 1.20 + 0.24 = 1.44 Tons
    expect(calculateEnergy(250, 100, 'standard')).toBeCloseTo(1.44, 3);
    
    // clean tariff (100% renewable elec) -> electricity emission becomes 0
    expect(calculateEnergy(250, 100, 'clean')).toBeCloseTo(0.24, 3);
    
    // partial clean tariff (50% renewable)
    expect(calculateEnergy(250, 100, 'partial')).toBeCloseTo(0.84, 3);

    // zero values
    expect(calculateEnergy(0, 0, 'standard')).toBe(0);
  });

  test('Transportation calculations by vehicle types and flight hours', () => {
    // 800 km petrol, 150 km public transit, 15 flight hours
    // Car: (800 * 0.18 * 12) / 1000 = 1.728 Tons
    // Transit: (150 * 0.04 * 12) / 1000 = 0.072 Tons
    // Flights: 15 * 0.1 = 1.500 Tons
    // Total = 1.728 + 0.072 + 1.5 = 3.300 Tons
    expect(calculateTransport(800, 'petrol', 150, 15)).toBeCloseTo(3.3, 3);
    
    // EV vehicle type (0.03 factor)
    expect(calculateTransport(800, 'ev', 150, 15)).toBeCloseTo(1.86, 3);

    // Diesel vehicle type (0.17 factor)
    expect(calculateTransport(1000, 'diesel', 0, 0)).toBeCloseTo(2.04, 3);

    // Hybrid vehicle type (0.09 factor)
    expect(calculateTransport(1000, 'hybrid', 0, 0)).toBeCloseTo(1.08, 3);

    // Default/invalid vehicle type (should fall back to 0.18)
    expect(calculateTransport(1000, 'invalid_type', 0, 0)).toBeCloseTo(2.16, 3);

    // zero values
    expect(calculateTransport(0, 'petrol', 0, 0)).toBe(0);
  });

  test('Diet calculations by dietary options and food origin', () => {
    // average diet (1.7 Tons base), mixed food origin (+0.0) -> 1.7 Tons
    expect(calculateDiet('average', 'mixed')).toBeCloseTo(1.7, 3);
    
    // vegan (0.9 Tons base), local food origin (-0.2) -> 0.7 Tons
    expect(calculateDiet('vegan', 'local')).toBeCloseTo(0.7, 3);
    
    // meat-heavy (2.5 Tons base), imported (+0.3) -> 2.8 Tons
    expect(calculateDiet('meat-heavy', 'imported')).toBeCloseTo(2.8, 3);

    // vegetarian (1.2 Tons base)
    expect(calculateDiet('vegetarian', 'mixed')).toBeCloseTo(1.2, 3);

    // default/invalid diet (should fall back to average 1.7)
    expect(calculateDiet('invalid_diet', 'mixed')).toBeCloseTo(1.7, 3);
  });

  test('Waste calculations by recycling rate and consumption profiles', () => {
    // 15 kg weekly waste, basic recycling (0.8 multiplier), moderate shopping (0.6 base)
    // waste: (15 * 52 * 0.5 * 0.8) / 1000 = 0.312 Tons
    // shopping: 0.6 Tons
    // Total = 0.912 Tons
    expect(calculateWaste(15, 'basic', 'moderate')).toBeCloseTo(0.912, 3);
    
    // advanced recycling (0.5 multiplier), minimalist shopping (0.15 base)
    // waste: (15 * 52 * 0.5 * 0.5) / 1000 = 0.195 Tons
    // shopping: 0.15 Tons
    // Total = 0.345 Tons
    expect(calculateWaste(15, 'advanced', 'minimalist')).toBeCloseTo(0.345, 3);

    // recycling 'none' (1.0 multiplier)
    expect(calculateWaste(10, 'none', 'moderate')).toBeCloseTo(0.86, 3);

    // heavy shopping habits (1.5 base)
    expect(calculateWaste(10, 'basic', 'heavy')).toBeCloseTo(1.708, 3);

    // default/invalid recycling (should fall back to basic 0.8 multiplier)
    expect(calculateWaste(10, 'invalid_recycling', 'moderate')).toBeCloseTo(0.808, 3);

    // default/invalid shopping (should fall back to moderate 0.6 base)
    expect(calculateWaste(10, 'basic', 'invalid_shopping')).toBeCloseTo(0.808, 3);
  });

  test('Offset calculations by trees, solar panels, and carbon credits', () => {
    // 80 trees (22kg each), 10 panels (300kg each), 5 credits (1 ton each)
    // trees: 80 * 22 / 1000 = 1.760 Tons
    // solar: 10 * 300 / 1000 = 3.000 Tons
    // credits: 5 * 1.0 = 5.000 Tons
    // Total = 9.76 Tons
    expect(calculateOffsets(80, 10, 5)).toBeCloseTo(9.76, 3);
    
    // zero offsets
    expect(calculateOffsets(0, 0, 0)).toBe(0);
  });
});
