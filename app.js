/**
 * EcoRoute - Client-side Carbon Footprint Calculation & Tracking Engine
 */

// Emission Factors (kg CO2 per unit)
const EMISSION_FACTORS = {
  transport: {
    'petrol-car': 0.18,      // per km
    'petrol-scooter': 0.08,  // per km
    'ev': 0.05,              // per km (grid mix average)
    'metro-bus': 0.02        // per km
  },
  ac: {
    powerkW: 1.2,            // typical 1.5-ton AC power draw
    gridIntensity: 0.82      // India grid average (kg CO2 per kWh)
  },
  diet: {
    'heavy-meat': 2.5,       // kg CO2 per day
    'low-meat': 1.7,         // kg CO2 per day
    'vegetarian': 1.2,       // kg CO2 per day
    'vegan': 0.9             // kg CO2 per day
  }
};

const WORKING_DAYS_PER_YEAR = 220;
const DAYS_PER_YEAR = 365;

// Main state store for calculated values
let currentCalculation = {
  commute: 0,
  energy: 0,
  diet: 0,
  total: 0,
  inputs: {
    commuteType: '',
    commuteDistance: 0,
    acHours: 0,
    dietType: ''
  }
};

// --- CORE CALCULATION FUNCTIONS (Unit Tested) ---

/**
 * Calculates annual commuting emissions in metric tons of CO2.
 * @param {string} mode - Mode of commute.
 * @param {number} distanceKm - Daily round trip distance in km.
 * @returns {number} Annual emissions in Metric Tons.
 */
function calculateCommuteEmissions(mode, distanceKm) {
  if (distanceKm < 0 || isNaN(distanceKm)) return 0;
  const factor = EMISSION_FACTORS.transport[mode] || 0;
  // Convert kg to metric tons
  return (distanceKm * factor * WORKING_DAYS_PER_YEAR) / 1000;
}

/**
 * Calculates annual home AC emissions in metric tons of CO2.
 * @param {number} hoursPerDay - Hours the AC is active daily.
 * @returns {number} Annual emissions in Metric Tons.
 */
function calculateAcEmissions(hoursPerDay) {
  if (hoursPerDay < 0 || isNaN(hoursPerDay)) return 0;
  const dailyKwh = hoursPerDay * EMISSION_FACTORS.ac.powerkW;
  const dailyKg = dailyKwh * EMISSION_FACTORS.ac.gridIntensity;
  return (dailyKg * DAYS_PER_YEAR) / 1000;
}

/**
 * Calculates annual dietary emissions in metric tons of CO2.
 * @param {string} dietType - Type of diet choice.
 * @returns {number} Annual emissions in Metric Tons.
 */
function calculateDietEmissions(dietType) {
  const dailyFactor = EMISSION_FACTORS.diet[dietType] || 0;
  return (dailyFactor * DAYS_PER_YEAR) / 1000;
}

/**
 * Aggregates all carbon modules and returns formatted sub-totals.
 * @param {string} commuteMode - Selected transportation mode.
 * @param {number} distance - Commuting round trip distance in km.
 * @param {number} acHours - Daily cooling hours.
 * @param {string} dietType - Dietary preference option.
 * @returns {{commute: number, energy: number, diet: number, total: number}} Aggregated metrics object.
 */
function calculateTotalEmissions(commuteMode, distance, acHours, dietType) {
  const commute = calculateCommuteEmissions(commuteMode, distance);
  const energy = calculateAcEmissions(acHours);
  const diet = calculateDietEmissions(dietType);
  const total = commute + energy + diet;
  return {
    commute: parseFloat(commute.toFixed(3)),
    energy: parseFloat(energy.toFixed(3)),
    diet: parseFloat(diet.toFixed(3)),
    total: parseFloat(total.toFixed(3))
  };
}

// --- STATE & SURVEY FLOW NAVIGATION ---

const slides = typeof document !== 'undefined' ? document.querySelectorAll('.slide') : [];
const progressBar = typeof document !== 'undefined' ? document.getElementById('progress-bar') : null;
const progressContainer = typeof document !== 'undefined' ? document.getElementById('progress-container') : null;
let currentSlideIndex = 0;

/**
 * Updates the survey progress bar layout based on the active slide.
 */
function updateSurveyProgress() {
  if (currentSlideIndex === 0) {
    if (progressContainer) progressContainer.style.display = 'none';
  } else {
    if (progressContainer) progressContainer.style.display = 'block';
    const percent = ((currentSlideIndex) / (slides.length - 1)) * 100;
    if (progressBar) {
      progressBar.style.width = `${percent}%`;
      progressBar.setAttribute('aria-valuenow', percent);
    }
  }
}

/**
 * Focuses and displays the slide at the specified index.
 * Toggles the 'inert' attribute to keep the accessibility tree clean.
 * @param {number} index - Index of slide to show.
 */
function showSlide(index) {
  slides.forEach((slide, idx) => {
    if (idx === index) {
      slide.classList.add('active');
      slide.removeAttribute('inert');
      // Set focus to the first form input or heading
      const focusable = slide.querySelector('input, select, h2, button');
      if (focusable) focusable.focus();
    } else {
      slide.classList.remove('active');
      slide.setAttribute('inert', '');
    }
  });
  currentSlideIndex = index;
  updateSurveyProgress();
}

// --- RENDERING CHARTS & RESULTS ---

/**
 * Renders an animated SVG donut chart to show the emission breakdown.
 */
function renderDonutChart(commute, energy, diet) {
  const total = commute + energy + diet;
  const svg = document.getElementById('svg-donut');
  if (!svg || total === 0) return;

  const circumference = 2 * Math.PI * 40; // ~251.2
  
  const commutePct = commute / total;
  const energyPct = energy / total;
  const dietPct = diet / total;

  const commuteSeg = svg.querySelector('.segment-commute');
  const energySeg = svg.querySelector('.segment-energy');
  const dietSeg = svg.querySelector('.segment-diet');

  // Commute Segment
  const commuteOffset = circumference;
  const commuteLength = commutePct * circumference;
  commuteSeg.style.strokeDasharray = `${commuteLength} ${circumference - commuteLength}`;
  commuteSeg.style.strokeDashoffset = commuteOffset;

  // Energy Segment
  const energyOffset = circumference - commuteLength;
  const energyLength = energyPct * circumference;
  energySeg.style.strokeDasharray = `${energyLength} ${circumference - energyLength}`;
  energySeg.style.strokeDashoffset = energyOffset;

  // Diet Segment
  const dietOffset = energyOffset - energyLength;
  const dietLength = dietPct * circumference;
  dietSeg.style.strokeDasharray = `${dietLength} ${circumference - dietLength}`;
  dietSeg.style.strokeDashoffset = dietOffset;

  // Render values next to labels
  document.getElementById('val-commute').textContent = `${commute.toFixed(2)}t`;
  document.getElementById('val-energy').textContent = `${energy.toFixed(2)}t`;
  document.getElementById('val-diet').textContent = `${diet.toFixed(2)}t`;
}

/**
 * Calculates potential carbon savings from specific pledges based on user inputs.
 * Pure mathematical function, completely decoupled from the DOM.
 * @param {Object} inputs - User survey inputs.
 * @param {string} inputs.commuteType - Travel mode selection.
 * @param {number} inputs.commuteDistance - Travel distance in km.
 * @param {number} inputs.acHours - Daily AC active duration in hours.
 * @param {string} inputs.dietType - Dietary preference option.
 * @param {number} commuteEmissions - Base annual commute emissions in metric tons.
 * @param {number} acEmissions - Base annual AC emissions in metric tons.
 * @param {number} dietEmissions - Base annual dietary emissions in metric tons.
 * @returns {Array<{id: string, title: string, desc: string, savings: number}>} Potential savings array.
 */
function calculatePledgeSavings(inputs, commuteEmissions, acEmissions, dietEmissions) {
  const pledges = [];

  // 1. Commute improvements
  if (inputs.commuteType === 'petrol-car' || inputs.commuteType === 'petrol-scooter') {
    const targetMode = inputs.commuteType === 'petrol-car' ? 'petrol-scooter' : 'metro-bus';
    const targetEmissions = calculateCommuteEmissions(targetMode, inputs.commuteDistance);
    const savings = Math.max(0, commuteEmissions - targetEmissions);

    if (savings > 0.05) {
      pledges.push({
        id: 'pledge-transport',
        title: `Switch commute to ${targetMode === 'petrol-scooter' ? 'Scooter' : 'Metro / Bus'}`,
        desc: `Swap your daily round trip mode to reduce peak emissions.`,
        savings: parseFloat(savings.toFixed(3))
      });
    }
  }

  // 2. AC usage improvements
  if (inputs.acHours > 2) {
    const reducedHours = Math.max(0, inputs.acHours - 2);
    const savings = acEmissions - calculateAcEmissions(reducedHours);
    if (savings > 0.05) {
      pledges.push({
        id: 'pledge-ac',
        title: `Reduce AC run time by 2 hours daily`,
        desc: `Use timers, ceiling fans, or adjust settings to 26°C.`,
        savings: parseFloat(savings.toFixed(3))
      });
    }
  }

  // 3. Diet improvements
  if (inputs.dietType === 'heavy-meat' || inputs.dietType === 'low-meat') {
    const targetDiet = inputs.dietType === 'heavy-meat' ? 'low-meat' : 'vegetarian';
    const savings = dietEmissions - calculateDietEmissions(targetDiet);
    if (savings > 0.05) {
      pledges.push({
        id: 'pledge-diet',
        title: `Transition to ${targetDiet === 'low-meat' ? 'Low Meat' : 'Vegetarian'} diet`,
        desc: `Enjoy plant-based foods for an extra 3–4 days each week.`,
        savings: parseFloat(savings.toFixed(3))
      });
    }
  }

  return pledges;
}

/**
 * Dynamic mitigation strategy builder and DOM renderer.
 * @param {Object} inputs - User survey inputs.
 * @param {number} commuteEmissions - Commuting carbon footprint.
 * @param {number} acEmissions - AC usage carbon footprint.
 * @param {number} dietEmissions - Dietary carbon footprint.
 */
function buildMitigationPledges(inputs, commuteEmissions, acEmissions, dietEmissions) {
  const pledgeList = document.getElementById('pledge-list');
  if (!pledgeList) return;
  pledgeList.innerHTML = ''; // Reset

  const pledges = calculatePledgeSavings(inputs, commuteEmissions, acEmissions, dietEmissions);

  // Render Pledges
  pledges.forEach(pledge => {
    const item = document.createElement('label');
    item.className = 'pledge-item';
    item.setAttribute('for', pledge.id);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = pledge.id;
    checkbox.dataset.savings = pledge.savings;

    const textContainer = document.createElement('div');
    textContainer.className = 'pledge-text';

    const titleEl = document.createElement('div');
    titleEl.className = 'pledge-title';
    titleEl.textContent = pledge.title;

    const descEl = document.createElement('div');
    descEl.className = 'pledge-desc';
    descEl.textContent = pledge.desc;

    textContainer.appendChild(titleEl);
    textContainer.appendChild(descEl);

    const impactEl = document.createElement('div');
    impactEl.className = 'pledge-impact';
    impactEl.textContent = `-${pledge.savings.toFixed(2)} t CO₂e`;

    item.appendChild(checkbox);
    item.appendChild(textContainer);
    item.appendChild(impactEl);

    pledgeList.appendChild(item);
  });

  // Attach event listener to calculate dynamic pledge values
  const checkboxes = pledgeList.querySelectorAll('input[type="checkbox"]');
  checkboxes.forEach(box => {
    box.addEventListener('change', updatePledgeMath);
  });

  updatePledgeMath();
}

/**
 * Calculates selected pledge savings and updates the summary math display elements.
 */
function updatePledgeMath() {
  const checkboxes = document.querySelectorAll('#pledge-list input[type="checkbox"]');
  let totalSavings = 0;
  checkboxes.forEach(box => {
    if (box.checked) {
      totalSavings += parseFloat(box.dataset.savings || 0);
    }
  });

  const original = currentCalculation.total;
  const newTarget = Math.max(0, original - totalSavings);

  const elCurrent = document.getElementById('summary-current');
  const elSavings = document.getElementById('summary-savings');
  const elNew = document.getElementById('summary-new');

  if (elCurrent) elCurrent.textContent = original.toFixed(2);
  if (elSavings) elSavings.textContent = totalSavings.toFixed(2);
  if (elNew) elNew.textContent = newTarget.toFixed(2);
}

/**
 * Transitions view to the dashboard and renders the user's carbon footprint report card.
 * @param {{commute: number, energy: number, diet: number, total: number}} results - Footprint aggregation metrics.
 */
function showResults(results) {
  const assistantSec = document.getElementById('assistant-section');
  if (assistantSec) assistantSec.classList.add('hidden');
  
  const resultsSec = document.getElementById('results-section');
  if (resultsSec) {
    resultsSec.classList.remove('hidden');
    resultsSec.scrollIntoView({ behavior: 'smooth' });
  }

  const elTotal = document.getElementById('total-emissions');
  if (elTotal) elTotal.textContent = results.total.toFixed(2);
  
  const maxBenchmark = 6.0;
  const userBarPct = Math.min(100, (results.total / maxBenchmark) * 100);
  const userBar = document.getElementById('bar-user');
  if (userBar) userBar.style.width = `${userBarPct}%`;
  
  const elUserVal = document.getElementById('bar-user-val');
  if (elUserVal) elUserVal.textContent = `${results.total.toFixed(1)}t`;

  const statusEl = document.getElementById('result-status-text');
  if (statusEl) {
    if (results.total <= 1.9) {
      statusEl.innerHTML = `🌟 <strong>Excellent!</strong> Your carbon footprint is below the India national average target. Keep up the clean habits!`;
    } else if (results.total <= 4.7) {
      statusEl.innerHTML = `⚖️ <strong>Moderate.</strong> You are above the Indian standard average, but below global levels. Commuting changes can help you reach carbon neutrality.`;
    } else {
      statusEl.innerHTML = `⚠️ <strong>High Footprint.</strong> Your annual footprint exceeds the global average (4.7 tons). Commutes and AC usage are major targets for reductions.`;
    }
  }

  renderDonutChart(results.commute, results.energy, results.diet);
  buildMitigationPledges(currentCalculation.inputs, results.commute, results.energy, results.diet);
}

// --- EVENT HANDLERS & BINDINGS ---

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    // DOM Cache for performance and layout efficiency
    const el = {
      themeToggle: document.getElementById('theme-toggle'),
      themeIcon: document.querySelector('#theme-toggle .theme-icon'),
      acSlider: document.getElementById('ac-hours'),
      acValueText: document.getElementById('ac-hours-val'),
      commuteType: document.getElementById('commute-type'),
      commuteDistance: document.getElementById('commute-distance'),
      dietType: document.getElementById('diet-type'),
      btnStart: document.getElementById('btn-start'),
      btnSubmit: document.getElementById('btn-submit'),
      btnRecalculate: document.getElementById('btn-recalculate'),
      btnShowTests: document.getElementById('btn-show-tests'),
      btnCloseTests: document.getElementById('btn-close-tests'),
      btnRunTestsExec: document.getElementById('btn-run-tests-exec'),
      testModal: document.getElementById('test-modal'),
      resultsSection: document.getElementById('results-section'),
      assistantSection: document.getElementById('assistant-section')
    };

    // --- Premium Theme Customization (Dark Mode Persistence) ---
    function setTheme(theme) {
      if (theme === 'dark') {
        document.body.classList.add('dark');
        if (el.themeIcon) el.themeIcon.textContent = '☀️';
        localStorage.setItem('theme', 'dark');
      } else {
        document.body.classList.remove('dark');
        if (el.themeIcon) el.themeIcon.textContent = '🌙';
        localStorage.setItem('theme', 'light');
      }
    }

    const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(savedTheme);

    if (el.themeToggle) {
      el.themeToggle.addEventListener('click', () => {
        const isDark = document.body.classList.contains('dark');
        setTheme(isDark ? 'light' : 'dark');
      });
    }

    // --- Range slider label sync ---
    if (el.acSlider && el.acValueText) {
      el.acSlider.addEventListener('input', (e) => {
        el.acValueText.textContent = e.target.value;
      });
    }

    // --- Input Validation & Boundary Sanitation (Security & Efficiency) ---
    if (el.commuteDistance) {
      el.commuteDistance.addEventListener('change', () => {
        let val = parseFloat(el.commuteDistance.value);
        if (isNaN(val) || val < 0) {
          el.commuteDistance.value = 0;
        } else if (val > 200) {
          el.commuteDistance.value = 200; // Limit to realistic Bangalore commute distance
        }
      });
    }

    // Navigation: Welcome -> Commute
    if (el.btnStart) {
      el.btnStart.addEventListener('click', () => {
        showSlide(1);
      });
    }

    // Next and Prev Buttons
    const nextBtns = document.querySelectorAll('.btn-next');
    nextBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const currentSlide = slides[currentSlideIndex];
        const form = currentSlide.querySelector('form');
        if (form && !form.checkValidity()) {
          form.reportValidity();
          return;
        }
        showSlide(currentSlideIndex + 1);
      });
    });

    const prevBtns = document.querySelectorAll('.btn-prev');
    prevBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        showSlide(currentSlideIndex - 1);
      });
    });

    // Form submission
    if (el.btnSubmit) {
      el.btnSubmit.addEventListener('click', () => {
        const commuteMode = el.commuteType.value;
        let commuteDistance = parseFloat(el.commuteDistance.value);
        if (isNaN(commuteDistance) || commuteDistance < 0) {
          commuteDistance = 0;
        } else if (commuteDistance > 200) {
          commuteDistance = 200;
        }

        let acHours = parseFloat(el.acSlider.value);
        if (isNaN(acHours) || acHours < 0) {
          acHours = 0;
        } else if (acHours > 24) {
          acHours = 24;
        }

        const dietType = el.dietType.value;

        currentCalculation.inputs = { commuteType: commuteMode, commuteDistance, acHours, dietType };

        const results = calculateTotalEmissions(commuteMode, commuteDistance, acHours, dietType);
        currentCalculation.commute = results.commute;
        currentCalculation.energy = results.energy;
        currentCalculation.diet = results.diet;
        currentCalculation.total = results.total;

        showResults(results);
      });
    }

    // Reset/Recalculate
    if (el.btnRecalculate) {
      el.btnRecalculate.addEventListener('click', () => {
        if (el.resultsSection) el.resultsSection.classList.add('hidden');
        if (el.assistantSection) el.assistantSection.classList.remove('hidden');
        showSlide(1);
      });
    }

    // Modal Tests Logic
    if (el.btnShowTests && el.testModal) {
      el.btnShowTests.addEventListener('click', () => {
        el.testModal.showModal();
      });
    }

    if (el.btnCloseTests && el.testModal) {
      el.btnCloseTests.addEventListener('click', () => {
        el.testModal.close();
      });
    }

    if (el.btnRunTestsExec) {
      el.btnRunTestsExec.addEventListener('click', () => {
        runSuiteTests();
      });
    }
  });
}

// --- CLIENT SIDE UNIT TESTS ENGINE ---

/**
 * Runs the browser-based client-side unit test suite and outputs results to the modal DOM logbox.
 */
function runSuiteTests() {
  const logBox = document.getElementById('test-results-output');
  if (!logBox) return;
  logBox.innerHTML = ''; // Reset

  let passed = 0;
  let failed = 0;

  /**
   * Helper function to create DOM element test log items.
   * @param {string} name - Name of test case.
   * @param {boolean} condition - Evaluation truth value.
   * @param {Object} details - Expected and actual result properties.
   */
  function logTestResult(name, condition, details) {
    const item = document.createElement('div');
    item.className = 'test-log-item';
    if (condition) {
      passed++;
      item.innerHTML = `<span>✓ ${name}</span> <span class="test-pass">PASSED</span>`;
    } else {
      failed++;
      item.innerHTML = `<span>✗ ${name} (Expected: ${details.expected}, Got: ${details.actual})</span> <span class="test-fail">FAILED</span>`;
    }
    logBox.appendChild(item);
  }

  // Test 1: Commute emission factor verification (Petrol Car)
  // Distance: 20km round trip. Factor: 0.18. Working days: 220.
  // Expected: 20 * 0.18 * 220 / 1000 = 0.792 Metric Tons
  const test1Val = calculateCommuteEmissions('petrol-car', 20);
  logTestResult(
    'Commute Calculator: Petrol Car (20km)',
    Math.abs(test1Val - 0.792) < 0.0001,
    { expected: 0.792, actual: test1Val }
  );

  // Test 2: Commute emission bounds check
  const test2Val = calculateCommuteEmissions('ev', -5);
  logTestResult(
    'Commute Calculator: Negative Bounds handling',
    test2Val === 0,
    { expected: 0, actual: test2Val }
  );

  // Test 3: AC cooling calculation
  // Hours: 4. Power: 1.2 kW. Grid Intensity: 0.82. Days: 365.
  // Expected: 4 * 1.2 * 0.82 * 365 / 1000 = 1.43664 Metric Tons
  const test3Val = calculateAcEmissions(4);
  logTestResult(
    'Energy Calculator: AC Usage (4 hours)',
    Math.abs(test3Val - 1.43664) < 0.0001,
    { expected: 1.43664, actual: test3Val }
  );

  // Test 4: Diet choice calculation (Vegan)
  // Expected: 0.9 * 365 / 1000 = 0.3285
  const test4Val = calculateDietEmissions('vegan');
  logTestResult(
    'Diet Calculator: Vegan Factor',
    Math.abs(test4Val - 0.3285) < 0.0001,
    { expected: 0.3285, actual: test4Val }
  );

  // Test 5: Comprehensive Aggregator check
  // Parameters: Scooter, 20km commute, 4 hrs AC, Vegetarian diet.
  // Commute: 20 * 0.08 * 220 / 1000 = 0.352
  // AC: 4 * 1.2 * 0.82 * 365 / 1000 = 1.437 (approx)
  // Diet: 1.2 * 365 / 1000 = 0.438
  // Total expected: 0.352 + 1.43664 + 0.438 = 2.22664 -> rounds to 2.227
  const testAgg = calculateTotalEmissions('petrol-scooter', 20, 4, 'vegetarian');
  logTestResult(
    'Aggregator: Combined Aarav commute & lifestyle profiles',
    testAgg.total === 2.227,
    { expected: 2.227, actual: testAgg.total }
  );

  // Final summary
  const summary = document.createElement('div');
  summary.style.marginTop = '1rem';
  summary.style.fontWeight = '700';
  summary.style.color = failed === 0 ? 'var(--success)' : 'var(--error)';
  summary.textContent = `Summary: ${passed} passed, ${failed} failed.`;
  logBox.appendChild(summary);
}

// Export for Node.js testing environment
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateCommuteEmissions,
    calculateAcEmissions,
    calculateDietEmissions,
    calculateTotalEmissions,
    calculatePledgeSavings,
    EMISSION_FACTORS,
    WORKING_DAYS_PER_YEAR,
    DAYS_PER_YEAR
  };
}
