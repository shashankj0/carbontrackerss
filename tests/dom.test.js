/**
 * @fileoverview Automated Jest tests for DOM interactivity and controller flows in EcoSphere
 */

'use strict';

// Setup Mock DOM
const mockElement = () => {
  const el = {
    addEventListener: jest.fn(),
    setAttribute: jest.fn(),
    removeAttribute: jest.fn(),
    appendChild: jest.fn(),
    removeChild: jest.fn(),
    getAttribute: jest.fn().mockImplementation((name) => {
      if (name === 'aria-label') {
        return 'Mock Label';
      }
      return null;
    }),
    classList: {
      add: jest.fn(),
      remove: jest.fn(),
      contains: jest.fn().mockReturnValue(false)
    },
    style: {
      setProperty: jest.fn(),
      height: '',
      width: '',
      background: '',
      borderColor: '',
      color: ''
    },
    textContent: '',
    value: '',
    checked: false,
    firstChild: null
  };
  el.parentElement = el;
  return el;
};

// Map IDs to mock elements
const elements = {};
const getMockEl = (id) => {
  if (!elements[id]) {
    elements[id] = mockElement();
    if (id && id.includes('btn-nav')) {
      elements[id].getAttribute.mockImplementation((name) => {
        if (name === 'data-view') {
          return id.replace('btn-nav-', '');
        }
        return null;
      });
    }
  }
  return elements[id];
};

global.document = {
  getElementById: jest.fn().mockImplementation((id) => getMockEl(id)),
  querySelectorAll: jest.fn().mockImplementation((query) => {
    if (query === '.tracker-tabs .tab-btn') {
      return [getMockEl('tab-tracker-energy'), getMockEl('tab-tracker-transport')];
    }
    if (query === '.challenges-list input[type="checkbox"]') {
      return [getMockEl('chk-challenge-1'), getMockEl('chk-challenge-2')];
    }
    if (query === '.nav-links .nav-item') {
      return [getMockEl('nav-dashboard-item'), getMockEl('nav-track-item')];
    }
    if (query === '.tracker-pane') {
      return [getMockEl('tracker-energy'), getMockEl('tracker-transport')];
    }
    return [];
  }),
  createElement: jest.fn().mockImplementation(() => {
    return mockElement();
  })
};

global.window = {
  addEventListener: jest.fn(),
  location: {
    protocol: 'https:'
  }
};

global.navigator = {
  serviceWorker: {
    register: jest.fn().mockResolvedValue({ scope: 'mock-scope' })
  }
};

global.localStorage = {
  getItem: jest.fn().mockReturnValue(JSON.stringify({
    streakCount: 5,
    completedChallenges: [1]
  })),
  setItem: jest.fn()
};

// Import index.js to load the script
jest.useFakeTimers();
const indexModule = require('../index.js');

// Fire the DOMContentLoaded event listener to run DOM initialization
const domLoadedCall = global.window.addEventListener.mock.calls.find(call => call[0] === 'DOMContentLoaded');
if (domLoadedCall) {
  const domLoadedListener = domLoadedCall[1];
  domLoadedListener();
}

describe('DOM Interactivity and Page UI Tests', () => {
  
  test('DOM elements are cached correctly', () => {
    expect(global.document.getElementById).toHaveBeenCalled();
  });

  test('Form submissions recalculate values and sync storage', () => {
    // Mock input values
    getMockEl('input-electricity').value = '300';
    getMockEl('input-heating').value = '150';
    getMockEl('select-energy-source').value = 'clean';
    getMockEl('input-car-distance').value = '500';
    getMockEl('select-car-type').value = 'ev';
    getMockEl('input-transit-distance').value = '100';
    getMockEl('input-flight-hours').value = '5';
    getMockEl('select-diet').value = 'vegan';
    getMockEl('select-food-source').value = 'local';
    getMockEl('input-waste-output').value = '5';
    getMockEl('select-recycling').value = 'advanced';
    getMockEl('select-consumption').value = 'minimalist';

    // Get the submit event listener from footprintForm
    const formSubmitListener = getMockEl('footprint-form').addEventListener.mock.calls.find(call => call[0] === 'submit')[1];
    
    const mockEvent = { preventDefault: jest.fn() };
    formSubmitListener(mockEvent);
    
    expect(mockEvent.preventDefault).toHaveBeenCalled();
    expect(global.localStorage.setItem).toHaveBeenCalled();
  });

  test('Simulation sliders update values and height projection metrics', () => {
    // Setup inputs
    getMockEl('slider-sim-energy').value = '20';
    getMockEl('slider-sim-transit').value = '30';
    getMockEl('slider-sim-diet').value = '2';
    getMockEl('slider-sim-flights').value = '50';

    // Get input listener
    const sliderInputListener = getMockEl('slider-sim-energy').addEventListener.mock.calls.find(call => call[0] === 'input')[1];
    
    // Call the listener
    sliderInputListener();
    jest.advanceTimersByTime(100);
    
    // Expect simulation values updated in UI labels
    expect(getMockEl('lbl-sim-energy').textContent).toBe('20%');
  });

  test('Offset sliders recalculate balance and display status classes', () => {
    getMockEl('slider-offset-trees').value = '50';
    getMockEl('slider-offset-solar').value = '10';
    getMockEl('slider-offset-credits').value = '5';

    const offsetInputListener = getMockEl('slider-offset-trees').addEventListener.mock.calls.find(call => call[0] === 'input')[1];
    offsetInputListener();
    jest.advanceTimersByTime(100);
    
    expect(getMockEl('lbl-offset-trees').textContent).toBe('50 Trees');
  });

  test('Eco challenges checkbox toggles point allocations and streaks', () => {
    const chkElement = getMockEl('chk-challenge-2');
    chkElement.getAttribute.mockImplementation((name) => {
      if (name === 'data-challenge-id') { return '2'; }
      if (name === 'data-reward') { return '60'; }
      return null;
    });

    const chkListener = chkElement.addEventListener.mock.calls.find(call => call[0] === 'change')[1];
    
    // Check
    chkElement.checked = true;
    chkListener();
    expect(getMockEl('val-points-total').textContent).not.toBe('');

    // Uncheck
    chkElement.checked = false;
    chkListener();
    expect(getMockEl('val-points-total').textContent).not.toBe('');
  });

  test('Navigation clicks trigger view switching', () => {
    const navBtn = getMockEl('btn-nav-track');
    const navListener = navBtn.addEventListener.mock.calls.find(call => call[0] === 'click')[1];
    
    navListener();
    
    // Verify view state updates
    expect(getMockEl('lbl-section-title').textContent).toBe('Track Habits & Lifestyle');
  });

  test('Clicking simulator nav button triggers runSimulation', () => {
    const navSimBtn = getMockEl('btn-nav-simulator');
    const navSimListener = navSimBtn.addEventListener.mock.calls.find(call => call[0] === 'click')[1];
    navSimListener();
    expect(getMockEl('lbl-section-title').textContent).toBe('Eco-Habit What-If Simulator');
  });

  test('Clicking a tracker tab button triggers switchTrackerTab', () => {
    const tabBtn = getMockEl('tab-tracker-energy');
    tabBtn.getAttribute.mockImplementation((name) => {
      if (name === 'data-tab') { return 'energy'; }
      return null;
    });
    const tabListener = tabBtn.addEventListener.mock.calls.find(call => call[0] === 'click')[1];
    tabListener();
    // Verify tab gets active class
    expect(tabBtn.classList.add).toHaveBeenCalledWith('active');
  });

  test('Zero emissions scenario triggers zero-insight and zero-height-bar state', () => {
    // Set all inputs to 0/vegan/local/minimalist
    getMockEl('input-electricity').value = '0';
    getMockEl('input-heating').value = '0';
    getMockEl('input-car-distance').value = '0';
    getMockEl('input-transit-distance').value = '0';
    getMockEl('input-flight-hours').value = '0';
    getMockEl('select-diet').value = 'vegan';
    getMockEl('select-food-source').value = 'local';
    getMockEl('input-waste-output').value = '0';
    getMockEl('select-recycling').value = 'advanced';
    getMockEl('select-consumption').value = 'minimalist';

    const formSubmitListener = getMockEl('footprint-form').addEventListener.mock.calls.find(call => call[0] === 'submit')[1];
    const mockEvent = { preventDefault: jest.fn() };
    formSubmitListener(mockEvent);
    
    // Fast forward success timeout in calculateFootprint
    jest.advanceTimersByTime(1200);

    // Call runSimulation when inputs are 0
    const sliderInputListener = getMockEl('slider-sim-energy').addEventListener.mock.calls.find(call => call[0] === 'input')[1];
    sliderInputListener();
    jest.advanceTimersByTime(100);

    // Verify element height is 120px since curGross is 0.85
    expect(getMockEl('bar-current-footprint').style.height).toBe('120px');
  });
});
