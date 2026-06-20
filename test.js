/**
 * EcoRoute - Unit Test Suite (Node.js Environment)
 * Runs standard assertions to verify carbon emission math, bounds limits, and edge cases.
 */

const test = require('node:test');
const assert = require('node:assert');
const {
  calculateCommuteEmissions,
  calculateAcEmissions,
  calculateDietEmissions,
  calculateTotalEmissions,
  EMISSION_FACTORS
} = require('./app.js');

test('Commute Emissions Calculation', () => {
  // Petrol Car test: 20km daily round trip
  // 20 * 0.18 (petrol-car factor) * 220 (working days) / 1000 = 0.792 Metric Tons
  const emissionsCar = calculateCommuteEmissions('petrol-car', 20);
  assert.strictEqual(parseFloat(emissionsCar.toFixed(4)), 0.7920);

  // EV test: 50km daily round trip
  // 50 * 0.05 (ev factor) * 220 / 1000 = 0.55 Metric Tons
  const emissionsEv = calculateCommuteEmissions('ev', 50);
  assert.strictEqual(parseFloat(emissionsEv.toFixed(4)), 0.5500);
});

test('Commute Input Boundaries', () => {
  // Negative distance check
  const negDistance = calculateCommuteEmissions('petrol-car', -20);
  assert.strictEqual(negDistance, 0);

  // Non-numeric distance check
  const nanDistance = calculateCommuteEmissions('petrol-car', NaN);
  assert.strictEqual(nanDistance, 0);

  // Invalid travel mode check (should return 0 emissions safely)
  const invalidMode = calculateCommuteEmissions('spaceship', 20);
  assert.strictEqual(invalidMode, 0);
});

test('AC / Cooling Emissions Calculation', () => {
  // 4 hours AC daily
  // 4 * 1.2 kW * 0.82 kg/kWh * 365 days / 1000 = 1.43664 Metric Tons
  const acEmissions = calculateAcEmissions(4);
  assert.strictEqual(parseFloat(acEmissions.toFixed(5)), 1.43664);

  // 0 hours AC daily
  const zeroAc = calculateAcEmissions(0);
  assert.strictEqual(zeroAc, 0);
});

test('AC Input Boundaries', () => {
  // Negative hours check
  const negHours = calculateAcEmissions(-5);
  assert.strictEqual(negHours, 0);

  // Non-numeric hours check
  const nanHours = calculateAcEmissions(NaN);
  assert.strictEqual(nanHours, 0);
});

test('Diet Emissions Calculation', () => {
  // Vegan diet factor check
  // 0.9 kg/day * 365 days / 1000 = 0.3285 Metric Tons
  const dietVegan = calculateDietEmissions('vegan');
  assert.strictEqual(parseFloat(dietVegan.toFixed(4)), 0.3285);

  // Heavy Meat diet factor check
  // 2.5 kg/day * 365 days / 1000 = 0.9125 Metric Tons
  const dietHeavyMeat = calculateDietEmissions('heavy-meat');
  assert.strictEqual(parseFloat(dietHeavyMeat.toFixed(4)), 0.9125);
});

test('Combined Footprint Aggregator', () => {
  // Commuter profile: Petrol scooter, 20km distance, 4 hours AC, Vegetarian diet
  // Commute: 20 * 0.08 * 220 / 1000 = 0.352
  // AC: 4 * 1.2 * 0.82 * 365 / 1000 = 1.43664
  // Diet: 1.2 * 365 / 1000 = 0.438
  // Total: 0.352 + 1.43664 + 0.438 = 2.22664 => rounds to 2.227
  const results = calculateTotalEmissions('petrol-scooter', 20, 4, 'vegetarian');
  assert.strictEqual(results.commute, 0.352);
  assert.strictEqual(results.energy, 1.437); // rounds to 3 decimals in aggregator
  assert.strictEqual(results.diet, 0.438);
  assert.strictEqual(results.total, 2.227);
});
