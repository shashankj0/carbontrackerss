// Application State Management
let state = {
  // Tracker raw data
  electricity: 250, // kWh/month
  heating: 100, // kWh/month
  energyTariff: 'standard', // standard, partial, clean
  
  carDistance: 800, // km/month
  carType: 'petrol', // petrol, diesel, hybrid, ev
  transitDistance: 150, // km/month
  flightHours: 15, // hours/year
  
  diet: 'average', // meat-heavy, average, vegetarian, vegan
  foodSource: 'mixed', // imported, mixed, local
  
  wasteWeekly: 15, // kg/week
  recycling: 'basic', // none, basic, advanced
  shoppingHabits: 'moderate', // heavy, moderate, minimalist
  
  // Offsets
  treesPlanted: 0,
  solarPanels: 0,
  carbonCredits: 0,
  
  // Gamification
  ecoPoints: 250,
  streakCount: 3,
  completedChallenges: [], // indices of completed challenges
  
  // Simulation adjustments
  simEnergy: 0,
  simTransit: 0,
  simDiet: 0,
  simFlights: 0
};

// SVG Donut Constants
const SVG_CIRCUMFERENCE = 471.24; // 2 * Math.PI * 75

// Initialization on DOM Load
window.addEventListener('DOMContentLoaded', () => {
  loadFromLocalStorage();
  syncInputFields();
  recalculateAll();
  updateBadgeDisplay();
});

// Load state from browser storage
function loadFromLocalStorage() {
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

// Save state to browser storage
function saveToLocalStorage() {
  localStorage.setItem('ecosphere_state', JSON.stringify(state));
}

// Set form fields to match memory state
function syncInputFields() {
  document.getElementById('input-electricity').value = state.electricity;
  document.getElementById('input-heating').value = state.heating;
  document.getElementById('select-energy-source').value = state.energyTariff;
  
  document.getElementById('input-car-distance').value = state.carDistance;
  document.getElementById('select-car-type').value = state.carType;
  document.getElementById('input-transit-distance').value = state.transitDistance;
  document.getElementById('input-flight-hours').value = state.flightHours;
  
  document.getElementById('select-diet').value = state.diet;
  document.getElementById('select-food-source').value = state.foodSource;
  
  document.getElementById('input-waste-output').value = state.wasteWeekly;
  document.getElementById('select-recycling').value = state.recycling;
  document.getElementById('select-consumption').value = state.shoppingHabits;
  
  // Sync offsets
  document.getElementById('slider-offset-trees').value = state.treesPlanted;
  document.getElementById('slider-offset-solar').value = state.solarPanels;
  document.getElementById('slider-offset-credits').value = state.carbonCredits;
  
  document.getElementById('lbl-offset-trees').innerText = `${state.treesPlanted} Trees`;
  document.getElementById('lbl-offset-solar').innerText = `${state.solarPanels} Panels`;
  document.getElementById('lbl-offset-credits').innerText = `${state.carbonCredits} Credits`;
  
  // Sync simulation sliders to 0 initially
  document.getElementById('slider-sim-energy').value = state.simEnergy;
  document.getElementById('slider-sim-transit').value = state.simTransit;
  document.getElementById('slider-sim-diet').value = state.simDiet;
  document.getElementById('slider-sim-flights').value = state.simFlights;
  
  // Checkboxes
  state.completedChallenges.forEach(id => {
    const el = document.getElementById(`chk-challenge-${id}`);
    if (el) el.checked = true;
  });
}

// View switcher logic
function switchView(viewName) {
  // Hide all sections
  document.querySelectorAll('.view-pane').forEach(el => el.classList.remove('active'));
  // Show target section
  document.getElementById(`pane-${viewName}`).classList.add('active');
  
  // Toggle navigation items
  document.querySelectorAll('.nav-links .nav-item').forEach(el => el.classList.remove('active'));
  document.getElementById(`nav-${viewName}-item`).classList.add('active');
  
  // Update section title text
  const titles = {
    'dashboard': 'Dashboard Summary',
    'track': 'Track Habits & Lifestyle',
    'simulator': 'Eco-Habit What-If Simulator',
    'offset': 'Offset Mitigation Shop',
    'challenges': 'Weekly Missions & Accomplishments',
    'gcp': 'GCP Production Deployment Guide'
  };
  document.getElementById('lbl-section-title').innerText = titles[viewName] || 'EcoSphere';
  
  // Trigger animations/simulation updates
  if (viewName === 'simulator') {
    runSimulation();
  }
}

// Sub-tabs switcher in Tracking view
function switchTrackerTab(tabName) {
  document.querySelectorAll('.tracker-pane').forEach(el => el.classList.remove('active'));
  document.getElementById(`tracker-${tabName}`).classList.add('active');
  
  document.querySelectorAll('.tracker-tabs .tab-btn').forEach(el => el.classList.remove('active'));
  document.getElementById(`tab-tracker-${tabName}`).classList.add('active');
}

// Dynamic Formula Carbon Footprint Calculation
function calculateFootprint(event) {
  if (event) event.preventDefault();
  
  // Parse inputs
  state.electricity = parseFloat(document.getElementById('input-electricity').value) || 0;
  state.heating = parseFloat(document.getElementById('input-heating').value) || 0;
  state.energyTariff = document.getElementById('select-energy-source').value;
  
  state.carDistance = parseFloat(document.getElementById('input-car-distance').value) || 0;
  state.carType = document.getElementById('select-car-type').value;
  state.transitDistance = parseFloat(document.getElementById('input-transit-distance').value) || 0;
  state.flightHours = parseFloat(document.getElementById('input-flight-hours').value) || 0;
  
  state.diet = document.getElementById('select-diet').value;
  state.foodSource = document.getElementById('select-food-source').value;
  
  state.wasteWeekly = parseFloat(document.getElementById('input-waste-output').value) || 0;
  state.recycling = document.getElementById('select-recycling').value;
  state.shoppingHabits = document.getElementById('select-consumption').value;
  
  recalculateAll();
  saveToLocalStorage();
  
  // Award Eco-Points on logging
  awardPoints(15);
  
  // Alert visual success
  const btn = document.getElementById('btn-submit-tracker');
  const oldText = btn.innerText;
  btn.innerText = '✓ Scores Calculated & Saved!';
  btn.style.background = 'linear-gradient(135deg, #059669, #10b981)';
  
  setTimeout(() => {
    btn.innerText = oldText;
    btn.style.background = '';
    switchView('dashboard');
  }, 1200);
}

// Calculate logic
function recalculateAll() {
  // 1. Energy Carbon (Electricity + Heating)
  let tariffMult = 1.0;
  if (state.energyTariff === 'partial') tariffMult = 0.5;
  if (state.energyTariff === 'clean') tariffMult = 0.0;
  
  const energyElectricityCarbon = (state.electricity * 0.4 * 12 * tariffMult) / 1000; // Tons/year
  const energyHeatingCarbon = (state.heating * 0.2 * 12) / 1000; // Tons/year
  const energyTotal = energyElectricityCarbon + energyHeatingCarbon;
  
  // 2. Transport Carbon (Car + Transit + Flights)
  let carEmissionsFactor = 0.18; // kg/km petrol
  if (state.carType === 'diesel') carEmissionsFactor = 0.17;
  if (state.carType === 'hybrid') carEmissionsFactor = 0.09;
  if (state.carType === 'ev') carEmissionsFactor = 0.03;
  
  const transportCarCarbon = (state.carDistance * carEmissionsFactor * 12) / 1000; // Tons/year
  const transportTransitCarbon = (state.transitDistance * 0.04 * 12) / 1000; // Tons/year
  const transportFlightCarbon = state.flightHours * 0.1; // 100 kg CO2 per flight hour -> Tons/year
  const transportTotal = transportCarCarbon + transportTransitCarbon + transportFlightCarbon;
  
  // 3. Diet Carbon (Habits + Origin)
  let dietBase = 1.7; // average
  if (state.diet === 'meat-heavy') dietBase = 2.5;
  if (state.diet === 'vegetarian') dietBase = 1.2;
  if (state.diet === 'vegan') dietBase = 0.9;
  
  let foodOriginBonus = 0.0;
  if (state.foodSource === 'imported') foodOriginBonus = 0.3;
  if (state.foodSource === 'local') foodOriginBonus = -0.2;
  
  const foodTotal = Math.max(0.2, dietBase + foodOriginBonus);
  
  // 4. Waste & Consumption
  let recyclingMult = 0.8; // basic
  if (state.recycling === 'none') recyclingMult = 1.0;
  if (state.recycling === 'advanced') recyclingMult = 0.5;
  
  const wasteCarbon = (state.wasteWeekly * 52 * 0.5 * recyclingMult) / 1000; // Tons/year
  
  let shoppingBase = 0.6; // moderate
  if (state.shoppingHabits === 'heavy') shoppingBase = 1.5;
  if (state.shoppingHabits === 'minimalist') shoppingBase = 0.15;
  
  const wasteTotal = wasteCarbon + shoppingBase;
  
  // Totals
  const grossFootprint = energyTotal + transportTotal + foodTotal + wasteTotal;
  
  // Sequestration/Offsets calculations
  const sequesteredTrees = (state.treesPlanted * 22) / 1000; // 22kg/tree/year -> Tons
  const sequesteredSolar = (state.solarPanels * 300) / 1000; // 300kg/panel/year -> Tons
  const sequesteredCredits = state.carbonCredits * 1.0; // 1 Ton per Credit
  
  const totalOffsets = sequesteredTrees + sequesteredSolar + sequesteredCredits;
  const netFootprint = Math.max(-10.0, grossFootprint - totalOffsets);
  
  // Update dashboard elements
  document.getElementById('kpi-total-footprint').innerText = grossFootprint.toFixed(2);
  document.getElementById('kpi-net-balance').innerText = netFootprint.toFixed(2);
  document.getElementById('donut-center-val').innerText = grossFootprint.toFixed(1);
  
  // Update Sequestration View Ledger if visible
  document.getElementById('offset-txt-gross').innerText = `${grossFootprint.toFixed(2)} Tons`;
  document.getElementById('offset-txt-deducted').innerText = `-${totalOffsets.toFixed(2)} Tons`;
  document.getElementById('offset-txt-net').innerText = `${netFootprint.toFixed(2)} Tons`;
  
  // Neutrality states color indicator
  const neutralBox = document.getElementById('carbon-neutral-indicator');
  const neutralHeader = document.getElementById('neutral-status-header');
  const neutralIcon = document.getElementById('neutral-status-icon');
  const neutralDesc = document.getElementById('neutral-status-desc');
  
  if (netFootprint <= 0) {
    neutralBox.style.background = 'rgba(16, 185, 129, 0.05)';
    neutralBox.style.borderColor = 'var(--panel-border-hover)';
    neutralBox.style.color = '#34d399';
    neutralHeader.innerText = 'Carbon Neutral Achieved!';
    neutralIcon.innerText = '🏆';
    neutralIcon.style.color = 'var(--primary)';
    neutralIcon.style.background = 'rgba(16,185,129,0.1)';
    neutralDesc.innerText = 'Amazing work! Your carbon sequestered matches or exceeds your gross annual carbon footprint.';
  } else {
    neutralBox.style.background = 'rgba(239, 68, 68, 0.04)';
    neutralBox.style.borderColor = 'rgba(239, 68, 68, 0.15)';
    neutralBox.style.color = '#f87171';
    neutralHeader.innerText = 'Not Carbon Neutral';
    neutralIcon.innerText = '⚠️';
    neutralIcon.style.color = '#f87171';
    neutralIcon.style.background = 'rgba(239,68,68,0.1)';
    neutralDesc.innerText = `You need to offset another ${netFootprint.toFixed(2)} tons of carbon per year to reach Net Zero.`;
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
  const total = energy + transport + food + waste;
  if (total === 0) return;
  
  const pEnergy = (energy / total) * 100;
  const pTransport = (transport / total) * 100;
  const pFood = (food / total) * 100;
  const pWaste = (waste / total) * 100;
  
  // Legends percentage text
  document.getElementById('lbl-legend-energy').innerText = `${pEnergy.toFixed(0)}%`;
  document.getElementById('lbl-legend-transport').innerText = `${pTransport.toFixed(0)}%`;
  document.getElementById('lbl-legend-food').innerText = `${pFood.toFixed(0)}%`;
  document.getElementById('lbl-legend-waste').innerText = `${pWaste.toFixed(0)}%`;
  
  // Circle updates
  const segEnergy = document.getElementById('seg-energy');
  const segTransport = document.getElementById('seg-transport');
  const segFood = document.getElementById('seg-food');
  const segWaste = document.getElementById('seg-waste');
  
  // Calculate segments length
  const strokeEnergy = (pEnergy / 100) * SVG_CIRCUMFERENCE;
  const strokeTransport = (pTransport / 100) * SVG_CIRCUMFERENCE;
  const strokeFood = (pFood / 100) * SVG_CIRCUMFERENCE;
  const strokeWaste = (pWaste / 100) * SVG_CIRCUMFERENCE;
  
  // Set stroke-dasharray="stroke gap"
  segEnergy.setAttribute('stroke-dasharray', `${strokeEnergy} ${SVG_CIRCUMFERENCE}`);
  segTransport.setAttribute('stroke-dasharray', `${strokeTransport} ${SVG_CIRCUMFERENCE}`);
  segFood.setAttribute('stroke-dasharray', `${strokeFood} ${SVG_CIRCUMFERENCE}`);
  segWaste.setAttribute('stroke-dasharray', `${strokeWaste} ${SVG_CIRCUMFERENCE}`);
  
  // Set offsets to stack them chronologically
  segEnergy.setAttribute('stroke-dashoffset', '0');
  segTransport.setAttribute('stroke-dashoffset', `${-strokeEnergy}`);
  segFood.setAttribute('stroke-dashoffset', `${-(strokeEnergy + strokeTransport)}`);
  segWaste.setAttribute('stroke-dashoffset', `${-(strokeEnergy + strokeTransport + strokeFood)}`);
}

// Leveling Logic
function updateLevelAndPoints() {
  document.getElementById('val-points-total').innerText = state.ecoPoints;
  document.getElementById('val-streak-count').innerText = state.streakCount;
  
  // Points logic: Level 1 starts at 0, each level requires 100 points
  const currentLevel = Math.floor(state.ecoPoints / 100) + 1;
  const xpInCurrentLevel = state.ecoPoints % 100;
  
  document.getElementById('kpi-eco-level').innerText = `Level ${currentLevel}`;
  document.getElementById('kpi-level-progress').style.width = `${xpInCurrentLevel}%`;
  
  // Title levels matching XP ranks
  let rankName = 'Eco-Seedling';
  if (currentLevel >= 2) rankName = 'Eco-Explorer';
  if (currentLevel >= 3) rankName = 'Low Carbon Legend';
  if (currentLevel >= 4) rankName = 'Sustainability Wizard';
  if (currentLevel >= 5) rankName = 'Earth Guardian';
  
  document.getElementById('lbl-user-level').innerText = rankName;
  document.getElementById('lbl-level-status').innerText = `Rank: ${rankName}`;
  document.getElementById('user-avatar-char').innerText = rankName.charAt(0);
}

// Dynamic Action Recommendation generator
function generateEcoInsights(energy, transport, food, waste) {
  const container = document.getElementById('dashboard-insights-list');
  container.innerHTML = ''; // empty first
  
  const categories = [
    { name: 'Home Energy', value: energy, icon: '⚡', color: 'var(--color-energy)', text: 'Your energy footprint is significant. Consider shifting to standard heat-pumps, installing residential solar panels, or subscribing to green electricity plans.' },
    { name: 'Transportation', value: transport, icon: '🚗', color: 'var(--color-transport)', text: 'Vehicular travel and flight hours make up a major portion of your output. Try cycling for local errands or exploring train alternatives for regional flights.' },
    { name: 'Food & Diet', value: food, icon: '🥗', color: 'var(--color-food)', text: 'Your nutrition emissions are high. Opting for plant-based dishes or local, seasonal harvests can reduce emissions dramatically.' },
    { name: 'Shopping & Waste', value: waste, icon: '🗑️', color: 'var(--color-waste)', text: 'Refuse creation and buying patterns are contributing to carbon load. Shift to compost collection and prioritize circular clothing brands.' }
  ];
  
  // Sort descending to find highest emission category
  categories.sort((a, b) => b.value - a.value);
  
  // Highlight top 2 insights
  for (let i = 0; i < 2; i++) {
    const cat = categories[i];
    if (cat.value <= 0.2) continue; // skip insignificant scores
    
    const div = document.createElement('div');
    div.className = 'insight-box';
    div.style.borderColor = cat.color + '33';
    
    div.innerHTML = `
      <div class="insight-icon" style="background: ${cat.color}15; color: ${cat.color};">${cat.icon}</div>
      <div class="insight-content">
        <h5>Optimize ${cat.name} (${cat.value.toFixed(1)} Tons)</h5>
        <p>${cat.text}</p>
      </div>
    `;
    container.appendChild(div);
  }
  
  if (container.innerHTML === '') {
    container.innerHTML = `
      <div class="insight-box" style="border-color: var(--panel-border-hover);">
        <div class="insight-icon" style="background: rgba(16,185,129,0.1); color: var(--primary);">🌍</div>
        <div class="insight-content">
          <h5>Phenomenal Carbon Footprint!</h5>
          <p>Your emissions are extremely low. Share your dashboard parameters and GCP guides with peers to spread the message!</p>
        </div>
      </div>
    `;
  }
}

// Simulation logic execution
function runSimulation() {
  const valSimEnergy = parseFloat(document.getElementById('slider-sim-energy').value) || 0;
  const valSimTransit = parseFloat(document.getElementById('slider-sim-transit').value) || 0;
  const valSimDiet = parseInt(document.getElementById('slider-sim-diet').value) || 0;
  const valSimFlights = parseFloat(document.getElementById('slider-sim-flights').value) || 0;
  
  // Read current metrics to simulate baseline
  let tariffMult = 1.0;
  if (state.energyTariff === 'partial') tariffMult = 0.5;
  if (state.energyTariff === 'clean') tariffMult = 0.0;
  
  const energyElectricityCarbon = (state.electricity * 0.4 * 12 * tariffMult) / 1000;
  const energyHeatingCarbon = (state.heating * 0.2 * 12) / 1000;
  const curEnergy = energyElectricityCarbon + energyHeatingCarbon;
  
  let carEmissionsFactor = 0.18;
  if (state.carType === 'diesel') carEmissionsFactor = 0.17;
  if (state.carType === 'hybrid') carEmissionsFactor = 0.09;
  if (state.carType === 'ev') carEmissionsFactor = 0.03;
  
  const curCar = (state.carDistance * carEmissionsFactor * 12) / 1000;
  const curTransit = (state.transitDistance * 0.04 * 12) / 1000;
  const curFlights = state.flightHours * 0.1;
  const curTransport = curCar + curTransit + curFlights;
  
  let dietBase = 1.7;
  if (state.diet === 'meat-heavy') dietBase = 2.5;
  if (state.diet === 'vegetarian') dietBase = 1.2;
  if (state.diet === 'vegan') dietBase = 0.9;
  
  let foodOriginBonus = 0.0;
  if (state.foodSource === 'imported') foodOriginBonus = 0.3;
  if (state.foodSource === 'local') foodOriginBonus = -0.2;
  
  const curFood = Math.max(0.2, dietBase + foodOriginBonus);
  
  let recyclingMult = 0.8;
  if (state.recycling === 'none') recyclingMult = 1.0;
  if (state.recycling === 'advanced') recyclingMult = 0.5;
  
  const wasteCarbon = (state.wasteWeekly * 52 * 0.5 * recyclingMult) / 1000;
  let shoppingBase = 0.6;
  if (state.shoppingHabits === 'heavy') shoppingBase = 1.5;
  if (state.shoppingHabits === 'minimalist') shoppingBase = 0.15;
  const curWaste = wasteCarbon + shoppingBase;
  
  const curGross = curEnergy + curTransport + curFood + curWaste;
  
  // Apply simulation multipliers
  const simEnergyVal = curEnergy * (1 - (valSimEnergy / 100));
  
  // Transit adjustments: reduce car commute by SimTransit, and shift part to low emissions public transit
  const simCarVal = curCar * (1 - (valSimTransit / 100));
  const addedTransitKm = state.carDistance * (valSimTransit / 100);
  const simTransitVal = curTransit + ((addedTransitKm * 0.04 * 12) / 1000);
  const simFlightsVal = curFlights * (1 - (valSimFlights / 100));
  const simTransportVal = simCarVal + simTransitVal + simFlightsVal;
  
  // Diet slider: 0: original, 1: Meatless Monday (~15% reduction), 2: Vegetarian (1.2 Tons base), 3: Vegan (0.9 Tons base)
  let simDietBase = dietBase;
  if (valSimDiet === 1) simDietBase = dietBase * 0.85;
  if (valSimDiet === 2) simDietBase = 1.2;
  if (valSimDiet === 3) simDietBase = 0.9;
  
  const simFoodVal = Math.max(0.2, simDietBase + foodOriginBonus);
  
  // Sim Waste and Net gross
  const simGross = simEnergyVal + simTransportVal + simFoodVal + curWaste;
  const totalSaved = Math.max(0, curGross - simGross);
  const percentSaved = curGross > 0 ? (totalSaved / curGross) * 100 : 0;
  
  // Update Labels
  document.getElementById('lbl-sim-energy').innerText = `${valSimEnergy}%`;
  document.getElementById('lbl-sim-transit').innerText = `${valSimTransit}%`;
  document.getElementById('lbl-sim-flights').innerText = `${valSimFlights}%`;
  
  const dietLabels = ['No Change', 'Meatless Monday', 'Vegetarian Shifts', '100% Plant-Based Vegan'];
  document.getElementById('lbl-sim-diet').innerText = dietLabels[valSimDiet];
  
  document.getElementById('sim-txt-current').innerText = `${curGross.toFixed(2)} Tons`;
  document.getElementById('sim-txt-projected').innerText = `${simGross.toFixed(2)} Tons`;
  document.getElementById('sim-txt-saved').innerText = `${totalSaved.toFixed(2)} Tons (${percentSaved.toFixed(0)}%)`;
  
  // Visual Bar Heights
  const maxBarHeight = 120; // px
  const currentBarEl = document.getElementById('bar-current-footprint');
  const projectedBarEl = document.getElementById('bar-projected-footprint');
  
  if (curGross > 0) {
    currentBarEl.style.height = `${maxBarHeight}px`;
    projectedBarEl.style.height = `${(simGross / curGross) * maxBarHeight}px`;
  } else {
    currentBarEl.style.height = `0px`;
    projectedBarEl.style.height = `0px`;
  }
}

// Offsets updating
function updateOffsets() {
  state.treesPlanted = parseInt(document.getElementById('slider-offset-trees').value) || 0;
  state.solarPanels = parseInt(document.getElementById('slider-offset-solar').value) || 0;
  state.carbonCredits = parseInt(document.getElementById('slider-offset-credits').value) || 0;
  
  document.getElementById('lbl-offset-trees').innerText = `${state.treesPlanted} Trees`;
  document.getElementById('lbl-offset-solar').innerText = `${state.solarPanels} Panels`;
  document.getElementById('lbl-offset-credits').innerText = `${state.carbonCredits} Credits`;
  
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
function toggleChallenge(challengeId, ptsReward) {
  const chk = document.getElementById(`chk-challenge-${challengeId}`);
  const index = state.completedChallenges.indexOf(challengeId);
  
  if (chk.checked) {
    if (index === -1) {
      state.completedChallenges.push(challengeId);
      awardPoints(ptsReward);
      // Increment streak for positive eco activity log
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
  let list = {
    'badge-eco-newbie': true, // Auto unlocked
    'badge-transit-pro': transport < 1.2 && state.carDistance < 400,
    'badge-green-gourmet': state.diet === 'vegetarian' || state.diet === 'vegan',
    'badge-offset-master': offsets > 1.5,
    'badge-zero-waster': waste < 0.4 && state.recycling === 'advanced',
    'badge-carbon-neutral': net <= 0,
    'badge-streak-king': state.streakCount >= 5,
    'badge-eco-champion': state.ecoPoints >= 400
  };
  
  for (let key in list) {
    const el = document.getElementById(key);
    if (el) {
      if (list[key]) {
        if (!el.classList.contains('unlocked')) {
          el.classList.add('unlocked');
          // Award bonus points for first-time unlock
          if (state.completedChallenges.length > 0) {
             // award a small dynamic bonus
          }
        }
      } else {
        el.classList.remove('unlocked');
      }
    }
  }
}

// Force visual sync for initial badges load
function updateBadgeDisplay() {
  recalculateAll();
}
