const devices = [
{ id: 1, name: "LED Light", icon: "💡", watts: 10, on: false },
{ id: 2, name: "Ceiling Fan", icon: "🌀", watts: 75, on: false },
{ id: 3, name: "Air Conditioner",icon: "❄️", watts: 1500, on: false },
{ id: 4, name: "Refrigerator", icon: "🧊", watts: 150, on: false },
{ id: 5, name: "Television", icon: "📺", watts: 100, on: false },
{ id: 6, name: "Washing Machine",icon: "🫧", watts: 500, on: false },
{ id: 7, name: "Microwave", icon: "📡", watts: 1000, on: false },
{ id: 8, name: "Laptop", icon: "💻", watts: 65, on: false },
{ id: 9, name: "Water Heater", icon: "🚿", watts: 2000, on: false },
{ id: 10,name: "Phone Charger", icon: "🔋", watts: 20, on: false },
];

// Electricity tips based on which device is ON
const deviceTips = {
"Air Conditioner": "⚠️ AC uses the most power! Set temperature to 24°C to save up to 24% energy.",
"Water Heater": "⚠️ Water heater is very high wattage. Use it only when needed.",
"Microwave": "💡 Microwave uses 1000W. Use it for short durations only.",
"Refrigerator": "💡 Keep refrigerator coils clean — dirty coils waste 25% more energy.",
"Washing Machine": "💡 Use cold water in washing machine — saves 90% of energy used for heating.",
"Television": "💡 Switch TV off completely instead of standby — standby wastes power.",
"Ceiling Fan": "✅ Ceiling fan is energy efficient! Good choice over AC.",
"LED Light": "✅ LED lights are the most efficient lighting option.",
"Laptop": "✅ Laptop uses much less power than a desktop computer.",
"Phone Charger": "✅ Phone chargers use very little power.",
};

// Chart.js chart instances (stored so we can update them)
let barChart, doughnutChart, lineChart;

// =============================================
// CREATE DEVICE CARDS
// Runs once when page loads
// Builds HTML for each device dynamically
// =============================================

function createDeviceCards() {
const grid = document.getElementById('devices-grid');
grid.innerHTML = ''; // clear grid

devices.forEach(function(device) {
// Create the card div
const card = document.createElement('div');
card.className = 'device-card' + (device.on ? ' on' : ''); // add "on" class if ON
card.id = 'card-' + device.id;

// Set inner HTML of the card
card.innerHTML =
'<span class="device-icon">' + device.icon + '</span>' +
'<div class="device-name">' + device.name + '</div>' +
'<div class="device-watts">' + device.watts + ' W</div>' +
'<button class="toggle-btn ' + (device.on ? 'on-btn' : 'off-btn') + '" id="btn-' + device.id + '">' +
(device.on ? 'ON' : 'OFF') +
'</button>' +
'<div class="power-bar-bg">' +
'<div class="power-bar-fill" id="bar-' + device.id + '" style="width:' + (device.on ? '100%' : '0%') + '"></div>' +
'</div>';

// Click anywhere on card = toggle device
card.onclick = function() {
toggleDevice(device.id);
};

grid.appendChild(card); // add to grid
});
}

// =============================================
// TOGGLE DEVICE
// Called when user clicks a device card
// Switches ON to OFF or OFF to ON
// =============================================

function toggleDevice(id) {
// Find device in array by id
const device = devices.find(function(d) { return d.id === id; });

// Flip the on/off state
device.on = !device.on;

// Update that specific card's appearance
const card = document.getElementById('card-' + id);
const btn = document.getElementById('btn-' + id);
const bar = document.getElementById('bar-' + id);

if (device.on) {
card.classList.add('on'); // green border
btn.className = 'toggle-btn on-btn';
btn.textContent = 'ON';
bar.style.width = '100%'; // full power bar
} else {
card.classList.remove('on'); // remove green border
btn.className = 'toggle-btn off-btn';
btn.textContent = 'OFF';
bar.style.width = '0%'; // empty power bar
}

// After any toggle, recalculate everything
updateAll();
}

// =============================================
// SET ALL ON or OFF
// Called by "All ON" and "All OFF" buttons
// =============================================

function setAll(state) {
// Loop through all devices and set .on to true or false
devices.forEach(function(device) {
device.on = state;
});

// Rebuild all cards (easier than updating each one)
createDeviceCards();
updateAll();
}

// =============================================
// UPDATE ALL
// Master function - recalculates everything
// Called every time any device is toggled
// =============================================

function updateAll() {
updateSummaryCards();
updateCharts();
updateBill();
updateTips();
}

// =============================================
// UPDATE SUMMARY CARDS
// Recalculates total power, active count, costs
// =============================================

function updateSummaryCards() {
// Get only the devices that are ON
const activeDevices = devices.filter(function(d) { return d.on; });

// Add up all watts of active devices
const totalWatts = activeDevices.reduce(function(sum, d) { return sum + d.watts; }, 0);

// How many are active
const activeCount = activeDevices.length;

// kWh per day = watts / 1000 * hours
// We use 8 hours as default here
const hours = parseFloat(document.getElementById('hours-slider').value) || 8;
const rate = parseFloat(document.getElementById('rate-input').value) || 6;

const dailyKwh = (totalWatts / 1000) * hours;
const dailyCost = dailyKwh * rate;
const monthlyCost = dailyCost * 30;

// Update the HTML elements
document.getElementById('total-power').textContent = totalWatts + ' W';
document.getElementById('active-count').textContent = activeCount;
document.getElementById('daily-cost').textContent = '₹' + dailyCost.toFixed(2);
document.getElementById('monthly-bill').textContent = '₹' + monthlyCost.toFixed(2);
}

// =============================================
// UPDATE CHARTS
// Redraws all 3 Chart.js charts
// =============================================

function updateCharts() {
// Get only ON devices
const activeDevices = devices.filter(function(d) { return d.on; });

const labels = activeDevices.map(function(d) { return d.name; }); // device names
const watts = activeDevices.map(function(d) { return d.watts; }); // power values

// Colors for doughnut chart segments
const colors = [
'#00d4ff','#22c55e','#f59e0b','#ef4444',
'#8b5cf6','#06b6d4','#84cc16','#f97316',
'#ec4899','#14b8a6'
];

// ---- BAR CHART ----
if (barChart) barChart.destroy(); // destroy old chart before making new one

const barCtx = document.getElementById('barChart').getContext('2d');

barChart = new Chart(barCtx, {
type: 'bar',
data: {
labels: labels.length ? labels : ['No devices ON'],
datasets: [{
label: 'Watts',
data: watts.length ? watts : [0],
backgroundColor: 'rgba(0, 212, 255, 0.6)',
borderColor: '#00d4ff',
borderWidth: 2,
borderRadius: 6, // rounded bars
}]
},
options: {
responsive: true,
plugins: {
legend: { display: false } // hide legend
},
scales: {
x: {
ticks: { color: '#64748b', font: { size: 10 } },
grid: { color: '#1e2d45' }
},
y: {
ticks: { color: '#64748b' },
grid: { color: '#1e2d45' },
beginAtZero: true
}
}
}
});

// ---- DOUGHNUT CHART ----
if (doughnutChart) doughnutChart.destroy();

const doughCtx = document.getElementById('doughnutChart').getContext('2d');

doughnutChart = new Chart(doughCtx, {
type: 'doughnut',
data: {
labels: labels.length ? labels : ['No devices ON'],
datasets: [{
data: watts.length ? watts : [1],
backgroundColor: colors.slice(0, watts.length || 1),
borderColor: '#080c14',
borderWidth: 3,
}]
},
options: {
responsive: true,
plugins: {
legend: {
position: 'bottom',
labels: { color: '#64748b', font: { size: 11 }, padding: 12 }
}
}
}
});

// ---- LINE CHART (simulated 24hr data) ----
if (lineChart) lineChart.destroy();

const lineCtx = document.getElementById('lineChart').getContext('2d');

// Generate 24 hours of simulated data
// At night (0-6h) usage is low, peaks at morning and evening
const hours24 = [];
const kwhData = [];
const totalWatts = watts.reduce(function(a, b) { return a + b; }, 0);

for (let h = 0; h < 24; h++) {
hours24.push(h + ':00');

// Simulate usage pattern:
// Night 0-6: 20% usage, Morning 6-9: 80%, Day 9-17: 60%, Evening 17-22: 100%, Night 22-24: 40%
let factor;
if (h < 6) factor = 0.2;
else if (h < 9) factor = 0.8;
else if (h < 17) factor = 0.6;
else if (h < 22) factor = 1.0;
else factor = 0.4;

// Add some random variation to make it look realistic
const randomVariation = 0.9 + Math.random() * 0.2; // between 0.9 and 1.1
const kwh = (totalWatts / 1000) * factor * randomVariation;
kwhData.push(parseFloat(kwh.toFixed(3)));
}

lineChart = new Chart(lineCtx, {
type: 'line',
data: {
labels: hours24,
datasets: [{
label: 'kWh',
data: kwhData,
borderColor: '#00d4ff',
backgroundColor: 'rgba(0, 212, 255, 0.1)',
fill: true, // fill area under line
tension: 0.4, // curved line
pointRadius: 2,
pointBackgroundColor: '#00d4ff',
}]
},
options: {
responsive: true,
plugins: {
legend: { display: false }
},
scales: {
x: {
ticks: { color: '#64748b', font: { size: 9 }, maxTicksLimit: 12 },
grid: { color: '#1e2d45' }
},
y: {
ticks: { color: '#64748b' },
grid: { color: '#1e2d45' },
beginAtZero: true
}
}
}
});
}

// =============================================
// UPDATE BILL
// Calculates cost for each device and total
// Called when slider/rate changes OR device toggled
// =============================================

function updateBill() {
const hours = parseFloat(document.getElementById('hours-slider').value) || 8;
const rate = parseFloat(document.getElementById('rate-input').value) || 6;

// Update the slider value display
document.getElementById('hours-val').textContent = hours + ' hrs';

const onDevices = devices.filter(function(d) { return d.on; });
const billRows = document.getElementById('bill-rows');
billRows.innerHTML = ''; // clear old rows

let totalW = 0;
let totalKwh = 0;
let totalCost = 0;

onDevices.forEach(function(device) {
// kWh per day = (watts / 1000) * hours
const dailyKwh = (device.watts / 1000) * hours;
// Monthly kWh = daily * 30 days
const monthlyKwh = dailyKwh * 30;
// Monthly cost = kWh * rate per unit
const monthlyCost = monthlyKwh * rate;

// Add to totals
totalW += device.watts;
totalKwh += dailyKwh;
totalCost += monthlyCost;

// Create a row div
const row = document.createElement('div');
row.className = 'bill-row bill-data-row';
row.innerHTML =
'<span>' + device.icon + ' ' + device.name + '</span>' +
'<span>' + device.watts + ' W</span>' +
'<span>' + dailyKwh.toFixed(2) + ' kWh</span>' +
'<span>₹' + monthlyCost.toFixed(2) + '</span>';

billRows.appendChild(row);
});

// Update total row
document.getElementById('bill-total-w').textContent = totalW + ' W';
document.getElementById('bill-total-kwh').textContent = totalKwh.toFixed(2) + ' kWh';
document.getElementById('bill-total-cost').textContent = '₹' + totalCost.toFixed(2);

// Also update summary cards since hours/rate may have changed
updateSummaryCards();
}

// =============================================
// UPDATE TIPS
// Shows relevant tips based on which devices are ON
// =============================================

function updateTips() {
const tipsGrid = document.getElementById('tips-grid');
tipsGrid.innerHTML = '';

const onDevices = devices.filter(function(d) { return d.on; });

if (onDevices.length === 0) {
// No devices on - show default tip
tipsGrid.innerHTML = '<div class="tip-card good">✅ All devices are OFF. Great job saving energy!</div>';
return;
}

// Show tip for each ON device that has a tip
onDevices.forEach(function(device) {
const tipText = deviceTips[device.name];
if (tipText) {
const div = document.createElement('div');
// good class = green border, otherwise yellow
div.className = 'tip-card' + (tipText.startsWith('✅') ? ' good' : '');
div.textContent = tipText;
tipsGrid.appendChild(div);
}
});
}

// =============================================
// INIT - runs when page loads
// =============================================

// Create device cards
createDeviceCards();

// Draw initial empty charts
updateCharts();

// Set up bill table (empty initially)
updateBill();

// Show default tip
updateTips();
