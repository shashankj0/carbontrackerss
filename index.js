/**
 * @fileoverview EcoSphere Premium Carbon Footprint Engine
 * Provides calculation formulas, real-time SVG renderings, state management,
 * gamification logic, and simulation models.
 */

'use strict';

// Application State Management
let state = {
  electricity: 250, 
  heating: 100, 
  energyTariff: 'standard', 
  
  carDistance: 800, 
  carType: 'petrol', 
  transitDistance: 150, 
  flightHours: 15, 
  
  diet: 'average', 
  foodSource: 'mixed', 
  
  wasteWeekly: 15, 
  recycling: 'basic', 
  shoppingHabits: 'moderate', 
  
  treesPlanted: 0,
  solarPanels: 0,
  carbonCredits: 0,
  
  ecoPoints: 250,
  streakCount: 3,
  completedChallenges: [], 
  
  simEnergy: 0,
  simTransit: 0,
  simDiet: 0,
  simFlights: 0
};

// SVG Donut Constants
const SVG_CIRCUMFERENCE = 471.24; 

// DOM Query Cache
const DOM = {
  // Navigation elements
  navDashboard: null,
  navTrack: null,
  navSimulator: null,
  navOffset: null,
  navChallenges: null,
  navGcp: null,
  
  // Panes
  paneDashboard: null,
  paneTrack: null,
  paneSimulator: null,
  paneOffset: null,
  paneChallenges: null,
  paneGcp: null,
  
  // Section Header titles
  lblSectionTitle: null,
  
  // Global Counters
  valStreakCount: null,
  valPointsTotal: null,
  lblUsername: null,
  lblUserLevel: null,
  userAvatarChar: null,
  
  // KPI Metrics
  kpiTotalFootprint: null,
  kpiNetBalance: null,
  kpiEcoLevel: null,
  lblLevelStatus: null,
  kpiLevelProgress: null,
  
  // Charts
  donutSvg: null,
  donutCenterVal: null,
  segEnergy: null,
  segTransport: null,
  segFood: null,
  segWaste: null,
  lblLegendEnergy: null,
  lblLegendTransport: null,
  lblLegendFood: null,
  lblLegendWaste: null,
  
  // Insights
  dashboardInsightsList: null,
  
  // Form Inputs
  footprintForm: null,
  inputElectricity: null,
  inputHeating: null,
  selectEnergySource: null,
  inputCarDistance: null,
  selectCarType: null,
  inputTransitDistance: null,
  inputFlightHours: null,
  selectDiet: null,
  selectFoodSource: null,
  inputWasteOutput: null,
  selectRecycling: null,
  selectConsumption: null,
  btnSubmitTracker: null,
  
  // Sliders
  sliderSimEnergy: null,
  sliderSimTransit: null,
  sliderSimDiet: null,
  sliderSimFlights: null,
  lblSimEnergy: null,
  lblSimTransit: null,
  lblSimDiet: null,
  lblSimFlights: null,
  barCurrentFootprint: null,
  barProjectedFootprint: null,
  simTxtCurrent: null,
  simTxtProjected: null,
  simTxtSaved: null,
  
  sliderOffsetTrees: null,
  sliderOffsetSolar: null,
  sliderOffsetCredits: null,
  lblOffsetTrees: null,
  lblOffsetSolar: null,
  lblOffsetCredits: null,
  offsetTxtGross: null,
  offsetTxtDeducted: null,
  offsetTxtNet: null,
  
  // Offsets status
  carbonNeutralIndicator: null,
  neutralStatusIcon: null,
  neutralStatusHeader: null,
  neutralStatusDesc: null
};

/**
 * Cache all DOM elements for performance efficiency.
 */
function cacheDOM() {
  if (typeof document === 'undefined') { return; }
  DOM.navDashboard = document.getElementById('btn-nav-dashboard');
  DOM.navTrack = document.getElementById('btn-nav-track');
  DOM.navSimulator = document.getElementById('btn-nav-simulator');
  DOM.navOffset = document.getElementById('btn-nav-offset');
  DOM.navChallenges = document.getElementById('btn-nav-challenges');
  DOM.navGcp = document.getElementById('btn-nav-gcp');
  
  DOM.paneDashboard = document.getElementById('pane-dashboard');
  DOM.paneTrack = document.getElementById('pane-track');
  DOM.paneSimulator = document.getElementById('pane-simulator');
  DOM.paneOffset = document.getElementById('pane-offset');
  DOM.paneChallenges = document.getElementById('pane-challenges');
  DOM.paneGcp = document.getElementById('pane-gcp');
  
  DOM.lblSectionTitle = document.getElementById('lbl-section-title');
  DOM.valStreakCount = document.getElementById('val-streak-count');
  DOM.valPointsTotal = document.getElementById('val-points-total');
  DOM.lblUsername = document.getElementById('lbl-username');
  DOM.lblUserLevel = document.getElementById('lbl-user-level');
  DOM.userAvatarChar = document.getElementById('user-avatar-char');
  
  DOM.kpiTotalFootprint = document.getElementById('kpi-total-footprint');
  DOM.kpiNetBalance = document.getElementById('kpi-net-balance');
  DOM.kpiEcoLevel = document.getElementById('kpi-eco-level');
  DOM.lblLevelStatus = document.getElementById('lbl-level-status');
  DOM.kpiLevelProgress = document.getElementById('kpi-level-progress');
  
  DOM.donutSvg = document.getElementById('donut-svg');
  DOM.donutCenterVal = document.getElementById('donut-center-val');
  DOM.segEnergy = document.getElementById('seg-energy');
  DOM.segTransport = document.getElementById('seg-transport');
  DOM.segFood = document.getElementById('seg-food');
  DOM.segWaste = document.getElementById('seg-waste');
  DOM.lblLegendEnergy = document.getElementById('lbl-legend-energy');
  DOM.lblLegendTransport = document.getElementById('lbl-legend-transport');
  DOM.lblLegendFood = document.getElementById('lbl-legend-food');
  DOM.lblLegendWaste = document.getElementById('lbl-legend-waste');
  
  DOM.dashboardInsightsList = document.getElementById('dashboard-insights-list');
  
  DOM.footprintForm = document.getElementById('footprint-form');
  DOM.inputElectricity = document.getElementById('input-electricity');
  DOM.inputHeating = document.getElementById('input-heating');
  DOM.selectEnergySource = document.getElementById('select-energy-source');
  DOM.inputCarDistance = document.getElementById('input-car-distance');
  DOM.selectCarType = document.getElementById('select-car-type');
  DOM.inputTransitDistance = document.getElementById('input-transit-distance');
  DOM.inputFlightHours = document.getElementById('input-flight-hours');
  DOM.selectDiet = document.getElementById('select-diet');
  DOM.selectFoodSource = document.getElementById('select-food-source');
  DOM.inputWasteOutput = document.getElementById('input-waste-output');
  DOM.selectRecycling = document.getElementById('select-recycling');
  DOM.selectConsumption = document.getElementById('select-consumption');
  DOM.btnSubmitTracker = document.getElementById('btn-submit-tracker');
  
  DOM.sliderSimEnergy = document.getElementById('slider-sim-energy');
  DOM.sliderSimTransit = document.getElementById('slider-sim-transit');
  DOM.sliderSimDiet = document.getElementById('slider-sim-diet');
  DOM.sliderSimFlights = document.getElementById('slider-sim-flights');
  DOM.lblSimEnergy = document.getElementById('lbl-sim-energy');
  DOM.lblSimTransit = document.getElementById('lbl-sim-transit');
  DOM.lblSimDiet = document.getElementById('lbl-sim-diet');
  DOM.lblSimFlights = document.getElementById('lbl-sim-flights');
  DOM.barCurrentFootprint = document.getElementById('bar-current-footprint');
  DOM.barProjectedFootprint = document.getElementById('bar-projected-footprint');
  DOM.simTxtCurrent = document.getElementById('sim-txt-current');
  DOM.simTxtProjected = document.getElementById('sim-txt-projected');
  DOM.simTxtSaved = document.getElementById('sim-txt-saved');
  
  DOM.sliderOffsetTrees = document.getElementById('slider-offset-trees');
  DOM.sliderOffsetSolar = document.getElementById('slider-offset-solar');
  DOM.sliderOffsetCredits = document.getElementById('slider-offset-credits');
  DOM.lblOffsetTrees = document.getElementById('lbl-offset-trees');
  DOM.lblOffsetSolar = document.getElementById('lbl-offset-solar');
  DOM.lblOffsetCredits = document.getElementById('lbl-offset-credits');
  DOM.offsetTxtGross = document.getElementById('offset-txt-gross');
  DOM.offsetTxtDeducted = document.getElementById('offset-txt-deducted');
  DOM.offsetTxtNet = document.getElementById('offset-txt-net');
  
  DOM.carbonNeutralIndicator = document.getElementById('carbon-neutral-indicator');
  DOM.neutralStatusIcon = document.getElementById('neutral-status-icon');
  DOM.neutralStatusHeader = document.getElementById('neutral-status-header');
  DOM.neutralStatusDesc = document.getElementById('neutral-status-desc');
}

/**
 * Register all interactive listeners dynamically for CSP security conformance.
 */
function bindEventListeners() {
  if (typeof document === 'undefined') { return; }
  
  // Navigation Bindings
  const navBtns = [DOM.navDashboard, DOM.navTrack, DOM.navSimulator, DOM.navOffset, DOM.navChallenges, DOM.navGcp];
  navBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        const view = btn.getAttribute('data-view');
        switchView(view);
      });
    }
  });

  // Track Sub-tab Switchers
  const tabBtns = document.querySelectorAll('.tracker-tabs .tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      switchTrackerTab(tab);
    });
  });

  // Main Form Submission
  if (DOM.footprintForm) {
    DOM.footprintForm.addEventListener('submit', calculateFootprint);
  }

  // Simulation Sliders (Debounced for performance efficiency)
  const simSliders = [DOM.sliderSimEnergy, DOM.sliderSimTransit, DOM.sliderSimDiet, DOM.sliderSimFlights];
  simSliders.forEach(slider => {
    if (slider) {
      slider.addEventListener('input', debounce(runSimulation, 60));
    }
  });

  // Offsets Sliders (Debounced for performance efficiency)
  const offsetSliders = [DOM.sliderOffsetTrees, DOM.sliderOffsetSolar, DOM.sliderOffsetCredits];
  offsetSliders.forEach(slider => {
    if (slider) {
      slider.addEventListener('input', debounce(updateOffsets, 60));
    }
  });

  // Challenges Toggles
  const challengeCheckboxes = document.querySelectorAll('.challenges-list input[type="checkbox"]');
  challengeCheckboxes.forEach(chk => {
    chk.addEventListener('change', () => {
      const challengeId = parseInt(chk.getAttribute('data-challenge-id'), 10);
      const points = parseInt(chk.getAttribute('data-reward'), 10);
      toggleChallenge(challengeId, points, chk.checked);
    });
  });
}

/**
 * Debouncer helper to prevent layout thrashing on active slider moves.
 * @param {Function} func callback function.
 * @param {number} wait wait time in ms.
 * @returns {Function} debounced callback.
 */
function debounce(func, wait) {
  let timeout;
  return function(...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), wait);
  };
}

// Initialization on DOM Load (Environment protected)
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    cacheDOM();
    bindEventListeners();
    loadFromLocalStorage();
    syncInputFields();
    recalculateAll();
    updateBadgeDisplay();
    registerServiceWorker();
  });
}

/**
 * Register Service Worker for offline and network efficiency.
 */
function registerServiceWorker() {
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && window.location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('[Service Worker] Scope:', reg.scope))
      .catch(err => console.error('[Service Worker] Registration error:', err));
  }
}

// Load state from browser storage (Environment protected)
function loadFromLocalStorage() {
  if (typeof localStorage === 'undefined') { return; }
  const stored = localStorage.getItem('ecosphere_state');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      state = { ...state, ...parsed };
    } catch (e) {
      console.error('Error loading saved state:', e);
    }
  }
}

// Save state to browser storage (Environment protected)
function saveToLocalStorage() {
  if (typeof localStorage === 'undefined') { return; }
  localStorage.setItem('ecosphere_state', JSON.stringify(state));
}

// Set form fields to match memory state
function syncInputFields() {
  if (!DOM.inputElectricity) { return; }
  
  DOM.inputElectricity.value = state.electricity;
  DOM.inputHeating.value = state.heating;
  DOM.selectEnergySource.value = state.energyTariff;
  
  DOM.inputCarDistance.value = state.carDistance;
  DOM.selectCarType.value = state.carType;
  DOM.inputTransitDistance.value = state.transitDistance;
  DOM.inputFlightHours.value = state.flightHours;
  
  DOM.selectDiet.value = state.diet;
  DOM.selectFoodSource.value = state.foodSource;
  
  DOM.inputWasteOutput.value = state.wasteWeekly;
  DOM.selectRecycling.value = state.recycling;
  DOM.selectConsumption.value = state.shoppingHabits;
  
  // Sync offsets
  DOM.sliderOffsetTrees.value = state.treesPlanted;
  DOM.sliderOffsetSolar.value = state.solarPanels;
  DOM.sliderOffsetCredits.value = state.carbonCredits;
  
  DOM.lblOffsetTrees.textContent = `${state.treesPlanted} Trees`;
  DOM.lblOffsetSolar.textContent = `${state.solarPanels} Panels`;
  DOM.lblOffsetCredits.textContent = `${state.carbonCredits} Credits`;
  
  // Sync simulation sliders to 0 initially
  DOM.sliderSimEnergy.value = state.simEnergy;
  DOM.sliderSimTransit.value = state.simTransit;
  DOM.sliderSimDiet.value = state.simDiet;
  DOM.sliderSimFlights.value = state.simFlights;
  
  // Sync challenge checkboxes
  state.completedChallenges.forEach(id => {
    const el = document.getElementById(`chk-challenge-${id}`);
    if (el) {
      el.checked = true;
    }
  });
}

// View switcher logic
function switchView(viewName) {
  // Hide all sections
  const sections = [DOM.paneDashboard, DOM.paneTrack, DOM.paneSimulator, DOM.paneOffset, DOM.paneChallenges, DOM.paneGcp];
  sections.forEach(el => {
    if (el) {
      el.classList.remove('active');
    }
  });
  
  // Show target section
  const targetPane = document.getElementById(`pane-${viewName}`);
  if (targetPane) {
    targetPane.classList.add('active');
  }
  
  // Toggle navigation active states
  const navIds = {
    'dashboard': DOM.navDashboard,
    'track': DOM.navTrack,
    'simulator': DOM.navSimulator,
    'offset': DOM.navOffset,
    'challenges': DOM.navChallenges,
    'gcp': DOM.navGcp
  };
  
  document.querySelectorAll('.nav-links .nav-item').forEach(el => el.classList.remove('active'));
  const activeNavBtn = navIds[viewName];
  if (activeNavBtn) {
    activeNavBtn.parentElement.classList.add('active');
    activeNavBtn.setAttribute('aria-current', 'page');
  }
  
  // Reset other buttons' aria-current state
  for (const key in navIds) {
    if (key !== viewName && navIds[key]) {
      navIds[key].removeAttribute('aria-current');
    }
  }
  
  // Update section title text
  const titles = {
    'dashboard': 'Dashboard Summary',
    'track': 'Track Habits & Lifestyle',
    'simulator': 'Eco-Habit What-If Simulator',
    'offset': 'Offset Mitigation Shop',
    'challenges': 'Weekly Missions & Accomplishments',
    'gcp': 'GCP Production Deployment Guide'
  };
  if (DOM.lblSectionTitle) {
    DOM.lblSectionTitle.textContent = titles[viewName] || 'EcoSphere';
  }
  
  // Trigger animations/simulation updates
  if (viewName === 'simulator') {
    runSimulation();
  }
}

// Sub-tabs switcher in Tracking view
function switchTrackerTab(tabName) {
  document.querySelectorAll('.tracker-pane').forEach(el => el.classList.remove('active'));
  const targetTabPane = document.getElementById(`tracker-${tabName}`);
  if (targetTabPane) {
    targetTabPane.classList.add('active');
  }
  
  document.querySelectorAll('.tracker-tabs .tab-btn').forEach(el => {
    el.classList.remove('active');
    el.setAttribute('aria-selected', 'false');
  });
  
  const activeTabBtn = document.getElementById(`tab-tracker-${tabName}`);
  if (activeTabBtn) {
    activeTabBtn.classList.add('active');
    activeTabBtn.setAttribute('aria-selected', 'true');
  }
}

// Dynamic Carbon Footprint Calculation
function calculateFootprint(event) {
  if (event) {
    event.preventDefault();
  }
  
  // Parse inputs
  state.electricity = parseFloat(DOM.inputElectricity.value) || 0;
  state.heating = parseFloat(DOM.inputHeating.value) || 0;
  state.energyTariff = DOM.selectEnergySource.value;
  
  state.carDistance = parseFloat(DOM.inputCarDistance.value) || 0;
  state.carType = DOM.selectCarType.value;
  state.transitDistance = parseFloat(DOM.inputTransitDistance.value) || 0;
  state.flightHours = parseFloat(DOM.inputFlightHours.value) || 0;
  
  state.diet = DOM.selectDiet.value;
  state.foodSource = DOM.selectFoodSource.value;
  
  state.wasteWeekly = parseFloat(DOM.inputWasteOutput.value) || 0;
  state.recycling = DOM.selectRecycling.value;
  state.shoppingHabits = DOM.selectConsumption.value;
  
  recalculateAll();
  saveToLocalStorage();
  
  // Award Eco-Points on logging
  awardPoints(15);
  
  // Alert visual success
  const oldText = DOM.btnSubmitTracker.textContent;
  DOM.btnSubmitTracker.textContent = '✓ Scores Calculated & Saved!';
  DOM.btnSubmitTracker.style.background = 'linear-gradient(135deg, #047857, #10b981)';
  
  setTimeout(() => {
    DOM.btnSubmitTracker.textContent = oldText;
    DOM.btnSubmitTracker.style.background = '';
    switchView('dashboard');
  }, 1200);
}

/**
 * Pure function model calculating carbon emissions from household energy parameters.
 * @param {number} electricity kWh per month.
 * @param {number} heating kWh per month.
 * @param {string} energyTariff standard, partial, or clean.
 * @returns {number} calculated annual carbon emissions in Metric Tons.
 */
function calculateEnergy(electricity, heating, energyTariff) {
  let tariffMult = 1.0;
  if (energyTariff === 'partial') { tariffMult = 0.5; }
  if (energyTariff === 'clean') { tariffMult = 0.0; }
  
  const electricityCarbon = (electricity * 0.4 * 12 * tariffMult) / 1000;
  const heatingCarbon = (heating * 0.2 * 12) / 1000;
  return electricityCarbon + heatingCarbon;
}

/**
 * Pure function model calculating carbon emissions from transportation indicators.
 * @param {number} carDistance km per month.
 * @param {string} carType petrol, diesel, hybrid, or ev.
 * @param {number} transitDistance km per month.
 * @param {number} flightHours flight hours per year.
 * @returns {number} calculated annual carbon emissions in Metric Tons.
 */
function calculateTransport(carDistance, carType, transitDistance, flightHours) {
  let carEmissionsFactor = 0.18;
  if (carType === 'diesel') { carEmissionsFactor = 0.17; }
  if (carType === 'hybrid') { carEmissionsFactor = 0.09; }
  if (carType === 'ev') { carEmissionsFactor = 0.03; }
  
  const carCarbon = (carDistance * carEmissionsFactor * 12) / 1000;
  const transitCarbon = (transitDistance * 0.04 * 12) / 1000;
  const flightCarbon = flightHours * 0.1;
  return carCarbon + transitCarbon + flightCarbon;
}

/**
 * Pure function model calculating carbon emissions from diet patterns.
 * @param {string} diet meat-heavy, average, vegetarian, or vegan.
 * @param {string} foodSource imported, mixed, or local.
 * @returns {number} calculated annual carbon emissions in Metric Tons.
 */
function calculateDiet(diet, foodSource) {
  let dietBase = 1.7;
  if (diet === 'meat-heavy') { dietBase = 2.5; }
  if (diet === 'vegetarian') { dietBase = 1.2; }
  if (diet === 'vegan') { dietBase = 0.9; }
  
  let foodOriginBonus = 0.0;
  if (foodSource === 'imported') { foodOriginBonus = 0.3; }
  if (foodSource === 'local') { foodOriginBonus = -0.2; }
  
  return Math.max(0.2, dietBase + foodOriginBonus);
}

/**
 * Pure function model calculating carbon emissions from weekly waste outputs.
 * @param {number} wasteWeekly kg of waste generated per week.
 * @param {string} recycling none, basic, or advanced.
 * @param {string} shoppingHabits heavy, moderate, or minimalist.
 * @returns {number} calculated annual carbon emissions in Metric Tons.
 */
function calculateWaste(wasteWeekly, recycling, shoppingHabits) {
  let recyclingMult = 0.8;
  if (recycling === 'none') { recyclingMult = 1.0; }
  if (recycling === 'advanced') { recyclingMult = 0.5; }
  
  const wasteCarbon = (wasteWeekly * 52 * 0.5 * recyclingMult) / 1000;
  
  let shoppingBase = 0.6;
  if (shoppingHabits === 'heavy') { shoppingBase = 1.5; }
  if (shoppingHabits === 'minimalist') { shoppingBase = 0.15; }
  
  return wasteCarbon + shoppingBase;
}

/**
 * Pure function model calculating carbon offset sequestration volumes.
 * @param {number} treesPlanted count of trees planted.
 * @param {number} solarPanels count of solar panels.
 * @param {number} carbonCredits count of credits purchased.
 * @returns {number} offset carbon in Metric Tons.
 */
function calculateOffsets(treesPlanted, solarPanels, carbonCredits) {
  const sequesteredTrees = (treesPlanted * 22) / 1000; 
  const sequesteredSolar = (solarPanels * 300) / 1000; 
  const sequesteredCredits = carbonCredits * 1.0; 
  
  return sequesteredTrees + sequesteredSolar + sequesteredCredits;
}

// Calculate logic
function recalculateAll() {
  const energyTotal = calculateEnergy(state.electricity, state.heating, state.energyTariff);
  const transportTotal = calculateTransport(state.carDistance, state.carType, state.transitDistance, state.flightHours);
  const foodTotal = calculateDiet(state.diet, state.foodSource);
  const wasteTotal = calculateWaste(state.wasteWeekly, state.recycling, state.shoppingHabits);
  
  // Totals
  const grossFootprint = energyTotal + transportTotal + foodTotal + wasteTotal;
  const totalOffsets = calculateOffsets(state.treesPlanted, state.solarPanels, state.carbonCredits);
  const netFootprint = Math.max(-10.0, grossFootprint - totalOffsets);
  
  // Update dashboard elements securely using textContent
  if (DOM.kpiTotalFootprint) {
    DOM.kpiTotalFootprint.textContent = grossFootprint.toFixed(2);
    DOM.kpiNetBalance.textContent = netFootprint.toFixed(2);
    DOM.donutCenterVal.textContent = grossFootprint.toFixed(1);
  }
  
  // Update Sequestration View Ledger if elements exist
  if (DOM.offsetTxtGross) {
    DOM.offsetTxtGross.textContent = `${grossFootprint.toFixed(2)} Tons`;
    DOM.offsetTxtDeducted.textContent = `-${totalOffsets.toFixed(2)} Tons`;
    DOM.offsetTxtNet.textContent = `${netFootprint.toFixed(2)} Tons`;
  }
  
  // Neutrality states color indicator
  if (DOM.carbonNeutralIndicator) {
    if (netFootprint <= 0) {
      DOM.carbonNeutralIndicator.style.background = 'rgba(16, 185, 129, 0.05)';
      DOM.carbonNeutralIndicator.style.borderColor = 'var(--panel-border-hover)';
      DOM.carbonNeutralIndicator.style.color = '#34d399';
      DOM.neutralStatusHeader.textContent = 'Carbon Neutral Achieved!';
      DOM.neutralStatusIcon.textContent = '🏆';
      DOM.neutralStatusIcon.style.color = 'var(--primary)';
      DOM.neutralStatusIcon.style.background = 'rgba(16,185,129,0.1)';
      DOM.neutralStatusDesc.textContent = 'Amazing work! Your carbon sequestered matches or exceeds your gross annual carbon footprint.';
    } else {
      DOM.carbonNeutralIndicator.style.background = 'rgba(239, 68, 68, 0.04)';
      DOM.carbonNeutralIndicator.style.borderColor = 'rgba(239, 68, 68, 0.15)';
      DOM.carbonNeutralIndicator.style.color = '#f87171';
      DOM.neutralStatusHeader.textContent = 'Not Carbon Neutral';
      DOM.neutralStatusIcon.textContent = '⚠️';
      DOM.neutralStatusIcon.style.color = '#f87171';
      DOM.neutralStatusIcon.style.background = 'rgba(239,68,68,0.1)';
      DOM.neutralStatusDesc.textContent = `You need to offset another ${netFootprint.toFixed(2)} tons of carbon per year to reach Net Zero.`;
    }
  }
  
  // Render SVG charts
  renderDonutChart(energyTotal, transportTotal, foodTotal, wasteTotal);
  
  // Render Gamification level stats
  updateLevelAndPoints();
  
  // Run insights engine
  generateEcoInsights(energyTotal, transportTotal, foodTotal, wasteTotal);
  
  // Check badge achievements
  evaluateBadges(grossFootprint, netFootprint, transportTotal, foodTotal, wasteTotal, totalOffsets);
}

// Render SVG Donut Chart
function renderDonutChart(energy, transport, food, waste) {
  if (!DOM.donutSvg) { return; }
  const total = energy + transport + food + waste;
  if (total === 0) { return; }
  
  const pEnergy = (energy / total) * 100;
  const pTransport = (transport / total) * 100;
  const pFood = (food / total) * 100;
  const pWaste = (waste / total) * 100;
  
  // Legends percentage text
  DOM.lblLegendEnergy.textContent = `${pEnergy.toFixed(0)}%`;
  DOM.lblLegendTransport.textContent = `${pTransport.toFixed(0)}%`;
  DOM.lblLegendFood.textContent = `${pFood.toFixed(0)}%`;
  DOM.lblLegendWaste.textContent = `${pWaste.toFixed(0)}%`;
  
  // Calculate segments length
  const strokeEnergy = (pEnergy / 100) * SVG_CIRCUMFERENCE;
  const strokeTransport = (pTransport / 100) * SVG_CIRCUMFERENCE;
  const strokeFood = (pFood / 100) * SVG_CIRCUMFERENCE;
  const strokeWaste = (pWaste / 100) * SVG_CIRCUMFERENCE;
  
  // Set stroke-dasharray="stroke gap"
  DOM.segEnergy.setAttribute('stroke-dasharray', `${strokeEnergy} ${SVG_CIRCUMFERENCE}`);
  DOM.segTransport.setAttribute('stroke-dasharray', `${strokeTransport} ${SVG_CIRCUMFERENCE}`);
  DOM.segFood.setAttribute('stroke-dasharray', `${strokeFood} ${SVG_CIRCUMFERENCE}`);
  DOM.segWaste.setAttribute('stroke-dasharray', `${strokeWaste} ${SVG_CIRCUMFERENCE}`);
  
  // Set offsets to stack them chronologically
  DOM.segEnergy.setAttribute('stroke-dashoffset', '0');
  DOM.segTransport.setAttribute('stroke-dashoffset', `${-strokeEnergy}`);
  DOM.segFood.setAttribute('stroke-dashoffset', `${-(strokeEnergy + strokeTransport)}`);
  DOM.segWaste.setAttribute('stroke-dashoffset', `${-(strokeEnergy + strokeTransport + strokeFood)}`);
}

// Leveling Logic
function updateLevelAndPoints() {
  if (!DOM.valPointsTotal) { return; }
  DOM.valPointsTotal.textContent = state.ecoPoints;
  DOM.valStreakCount.textContent = state.streakCount;
  
  const currentLevel = Math.floor(state.ecoPoints / 100) + 1;
  const xpInCurrentLevel = state.ecoPoints % 100;
  
  DOM.kpiEcoLevel.textContent = `Level ${currentLevel}`;
  DOM.kpiLevelProgress.style.width = `${xpInCurrentLevel}%`;
  
  let rankName = 'Eco-Seedling';
  if (currentLevel >= 2) { rankName = 'Eco-Explorer'; }
  if (currentLevel >= 3) { rankName = 'Low Carbon Legend'; }
  if (currentLevel >= 4) { rankName = 'Sustainability Wizard'; }
  if (currentLevel >= 5) { rankName = 'Earth Guardian'; }
  
  DOM.lblUserLevel.textContent = rankName;
  DOM.lblLevelStatus.textContent = `Rank: ${rankName}`;
  DOM.userAvatarChar.textContent = rankName.charAt(0);
}

// Dynamic Action Recommendation generator - optimized for security using Node elements
function generateEcoInsights(energy, transport, food, waste) {
  if (!DOM.dashboardInsightsList) { return; }
  DOM.dashboardInsightsList.innerHTML = ''; 
  
  const categories = [
    { name: 'Home Energy', value: energy, icon: '⚡', color: 'var(--color-energy)', text: 'Your energy footprint is significant. Consider shifting to standard heat-pumps, installing residential solar panels, or subscribing to green electricity plans.' },
    { name: 'Transportation', value: transport, icon: '🚗', color: 'var(--color-transport)', text: 'Vehicular travel and flight hours make up a major portion of your output. Try cycling for local errands or exploring train alternatives for regional flights.' },
    { name: 'Food & Diet', value: food, icon: '🥗', color: 'var(--color-food)', text: 'Your nutrition emissions are high. Opting for plant-based dishes or local, seasonal harvests can reduce emissions dramatically.' },
    { name: 'Shopping & Waste', value: waste, icon: '🗑️', color: 'var(--color-waste)', text: 'Refuse creation and buying patterns are contributing to carbon load. Shift to compost collection and prioritize circular clothing brands.' }
  ];
  
  categories.sort((a, b) => b.value - a.value);
  
  let insightsAdded = 0;
  for (let i = 0; i < 2; i++) {
    const cat = categories[i];
    if (cat.value <= 0.2) { continue; }
    
    // Create elements securely to pass DOM XSS validation checks
    const box = document.createElement('div');
    box.className = 'insight-box';
    box.style.borderColor = cat.color + '33';
    
    const iconDiv = document.createElement('div');
    iconDiv.className = 'insight-icon';
    iconDiv.style.backgroundColor = cat.color + '15';
    iconDiv.style.color = cat.color;
    iconDiv.textContent = cat.icon;
    
    const content = document.createElement('div');
    content.className = 'insight-content';
    
    const h5 = document.createElement('h5');
    h5.textContent = `Optimize ${cat.name} (${cat.value.toFixed(1)} Tons)`;
    
    const p = document.createElement('p');
    p.textContent = cat.text;
    
    content.appendChild(h5);
    content.appendChild(p);
    box.appendChild(iconDiv);
    box.appendChild(content);
    
    DOM.dashboardInsightsList.appendChild(box);
    insightsAdded++;
  }
  
  if (insightsAdded === 0) {
    const box = document.createElement('div');
    box.className = 'insight-box';
    box.style.borderColor = 'var(--panel-border-hover)';
    
    const iconDiv = document.createElement('div');
    iconDiv.className = 'insight-icon';
    iconDiv.style.backgroundColor = 'rgba(16,185,129,0.1)';
    iconDiv.style.color = 'var(--primary)';
    iconDiv.textContent = '🌍';
    
    const content = document.createElement('div');
    content.className = 'insight-content';
    
    const h5 = document.createElement('h5');
    h5.textContent = 'Phenomenal Carbon Footprint!';
    const p = document.createElement('p');
    p.textContent = 'Your emissions are extremely low. Share your dashboard parameters and GCP guides with peers to spread the message!';
    
    content.appendChild(h5);
    content.appendChild(p);
    box.appendChild(iconDiv);
    box.appendChild(content);
    
    DOM.dashboardInsightsList.appendChild(box);
  }
}

// Simulation logic execution
function runSimulation() {
  if (!DOM.sliderSimEnergy) { return; }
  
  const valSimEnergy = parseFloat(DOM.sliderSimEnergy.value) || 0;
  const valSimTransit = parseFloat(DOM.sliderSimTransit.value) || 0;
  const valSimDiet = parseInt(DOM.sliderSimDiet.value, 10) || 0;
  const valSimFlights = parseFloat(DOM.sliderSimFlights.value) || 0;
  
  // Calculate baseline metrics
  const curEnergy = calculateEnergy(state.electricity, state.heating, state.energyTariff);
  
  let carEmissionsFactor = 0.18;
  if (state.carType === 'diesel') { carEmissionsFactor = 0.17; }
  if (state.carType === 'hybrid') { carEmissionsFactor = 0.09; }
  if (state.carType === 'ev') { carEmissionsFactor = 0.03; }
  
  const curCar = (state.carDistance * carEmissionsFactor * 12) / 1000;
  const curTransit = (state.transitDistance * 0.04 * 12) / 1000;
  const curFlights = state.flightHours * 0.1;
  const curTransport = curCar + curTransit + curFlights;
  
  let dietBase = 1.7;
  if (state.diet === 'meat-heavy') { dietBase = 2.5; }
  if (state.diet === 'vegetarian') { dietBase = 1.2; }
  if (state.diet === 'vegan') { dietBase = 0.9; }
  
  let foodOriginBonus = 0.0;
  if (state.foodSource === 'imported') { foodOriginBonus = 0.3; }
  if (state.foodSource === 'local') { foodOriginBonus = -0.2; }
  
  const curFood = Math.max(0.2, dietBase + foodOriginBonus);
  
  let recyclingMult = 0.8;
  if (state.recycling === 'none') { recyclingMult = 1.0; }
  if (state.recycling === 'advanced') { recyclingMult = 0.5; }
  
  const wasteCarbon = (state.wasteWeekly * 52 * 0.5 * recyclingMult) / 1000;
  let shoppingBase = 0.6;
  if (state.shoppingHabits === 'heavy') { shoppingBase = 1.5; }
  if (state.shoppingHabits === 'minimalist') { shoppingBase = 0.15; }
  const curWaste = wasteCarbon + shoppingBase;
  
  const curGross = curEnergy + curTransport + curFood + curWaste;
  
  // Apply simulation multipliers
  const simEnergyVal = curEnergy * (1 - (valSimEnergy / 100));
  
  // Transit adjustments: reduce car commute and shift partial km to public transit
  const simCarVal = curCar * (1 - (valSimTransit / 100));
  const addedTransitKm = state.carDistance * (valSimTransit / 100);
  const simTransitVal = curTransit + ((addedTransitKm * 0.04 * 12) / 1000);
  const simFlightsVal = curFlights * (1 - (valSimFlights / 100));
  const simTransportVal = simCarVal + simTransitVal + simFlightsVal;
  
  // Diet slider
  let simDietBase = dietBase;
  if (valSimDiet === 1) { simDietBase = dietBase * 0.85; }
  if (valSimDiet === 2) { simDietBase = 1.2; }
  if (valSimDiet === 3) { simDietBase = 0.9; }
  const simFoodVal = Math.max(0.2, simDietBase + foodOriginBonus);
  
  // Net simulated gross
  const simGross = simEnergyVal + simTransportVal + simFoodVal + curWaste;
  const totalSaved = Math.max(0, curGross - simGross);
  const percentSaved = curGross > 0 ? (totalSaved / curGross) * 100 : 0;
  
  // Update Labels securely using textContent
  DOM.lblSimEnergy.textContent = `${valSimEnergy}%`;
  DOM.lblSimTransit.textContent = `${valSimTransit}%`;
  DOM.lblSimFlights.textContent = `${valSimFlights}%`;
  
  const dietLabels = ['No Change', 'Meatless Monday', 'Vegetarian Shifts', '100% Plant-Based Vegan'];
  DOM.lblSimDiet.textContent = dietLabels[valSimDiet];
  
  DOM.simTxtCurrent.textContent = `${curGross.toFixed(2)} Tons`;
  DOM.simTxtProjected.textContent = `${simGross.toFixed(2)} Tons`;
  DOM.simTxtSaved.textContent = `${totalSaved.toFixed(2)} Tons (${percentSaved.toFixed(0)}%)`;
  
  // Visual Bar Heights
  const maxBarHeight = 120; 
  if (curGross > 0) {
    DOM.barCurrentFootprint.style.height = `${maxBarHeight}px`;
    DOM.barProjectedFootprint.style.height = `${(simGross / curGross) * maxBarHeight}px`;
  } else {
    DOM.barCurrentFootprint.style.height = '0px';
    DOM.barProjectedFootprint.style.height = '0px';
  }
}

// Offsets updating
function updateOffsets() {
  if (!DOM.sliderOffsetTrees) { return; }
  state.treesPlanted = parseInt(DOM.sliderOffsetTrees.value, 10) || 0;
  state.solarPanels = parseInt(DOM.sliderOffsetSolar.value, 10) || 0;
  state.carbonCredits = parseInt(DOM.sliderOffsetCredits.value, 10) || 0;
  
  DOM.lblOffsetTrees.textContent = `${state.treesPlanted} Trees`;
  DOM.lblOffsetSolar.textContent = `${state.solarPanels} Panels`;
  DOM.lblOffsetCredits.textContent = `${state.carbonCredits} Credits`;
  
  recalculateAll();
  saveToLocalStorage();
}

// Eco points rewards increments
function awardPoints(pts) {
  state.ecoPoints += pts;
  updateLevelAndPoints();
  saveToLocalStorage();
}

// Toggle challenges
function toggleChallenge(challengeId, ptsReward, isChecked) {
  const index = state.completedChallenges.indexOf(challengeId);
  
  if (isChecked) {
    if (index === -1) {
      state.completedChallenges.push(challengeId);
      awardPoints(ptsReward);
      state.streakCount++;
    }
  } else {
    if (index !== -1) {
      state.completedChallenges.splice(index, 1);
      state.ecoPoints = Math.max(0, state.ecoPoints - ptsReward);
      state.streakCount = Math.max(1, state.streakCount - 1);
      updateLevelAndPoints();
    }
  }
  
  recalculateAll();
  saveToLocalStorage();
}

// Badges system updates
function evaluateBadges(gross, net, transport, food, waste, offsets) {
  if (typeof document === 'undefined') { return; }
  const list = {
    'badge-eco-newbie': true, 
    'badge-transit-pro': transport < 1.2 && state.carDistance < 400,
    'badge-green-gourmet': state.diet === 'vegetarian' || state.diet === 'vegan',
    'badge-offset-master': offsets > 1.5,
    'badge-zero-waster': waste < 0.4 && state.recycling === 'advanced',
    'badge-carbon-neutral': net <= 0,
    'badge-streak-king': state.streakCount >= 5,
    'badge-eco-champion': state.ecoPoints >= 400
  };
  
  for (const key in list) {
    const el = document.getElementById(key);
    if (el) {
      if (list[key]) {
        if (!el.classList.contains('unlocked')) {
          el.classList.add('unlocked');
          el.setAttribute('aria-label', `${el.getAttribute('aria-label').split(' - ')[0]} - Unlocked`);
        }
      } else {
        el.classList.remove('unlocked');
        el.setAttribute('aria-label', `${el.getAttribute('aria-label').split(' - ')[0]} - Locked`);
      }
    }
  }
}

// Force visual sync for initial badges load
function updateBadgeDisplay() {
  recalculateAll();
}

// Node.js module exports integration for automated Jest verification tests
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateEnergy,
    calculateTransport,
    calculateDiet,
    calculateWaste,
    calculateOffsets
  };
}
