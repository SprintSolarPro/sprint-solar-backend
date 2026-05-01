const express = require('express');
const cors = require('cors');

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ Health check (for browser test)
app.get('/', (req, res) => {
  res.send('Sprint Solar API is running');
});

// ✅ MAIN CALCULATION ROUTE
app.post('/calculate', (req, res) => {
  try {
    const load = req.body.load;
    const hours = req.body.hours || 6;
    const backup = req.body.backup || 5;

    if (!load || isNaN(load)) {
      return res.status(400).json({ error: 'Valid load is required' });
    }

    // 🔋 DAILY ENERGY
    const dailyEnergyWh = load * hours;
    const dailyEnergyKWh = (dailyEnergyWh / 1000).toFixed(2);

    // 🔌 INVERTER SIZING
    const inverterSize = load * 1.25;

    let inverter;
    if (inverterSize <= 1000) inverter = '1kVA';
    else if (inverterSize <= 2000) inverter = '2kVA';
    else if (inverterSize <= 3000) inverter = '3kVA';
    else inverter = '5kVA';

    const inverterRecommendation = 'Hybrid Inverter';

    // ⚡ AUTO SYSTEM VOLTAGE
    let voltage;
    if (load <= 1000) voltage = 12;
    else if (load <= 3000) voltage = 24;
    else voltage = 48;

    // 🔋 BATTERY (IMPROVED)
    const depthOfDischarge = 0.7;   // 70%
    const systemEfficiency = 0.85;  // 85%

    const batteryAhRequired =
      (load * backup) / (voltage * depthOfDischarge * systemEfficiency);

    const batteryUnit = 200;
    const batteryCount = Math.ceil(batteryAhRequired / batteryUnit);

    const battery = `${batteryCount} x ${batteryUnit}Ah`;
    const batteryDetails = `${batteryCount} batteries @ ${voltage}V`;

    // ☀️ PANEL (IMPROVED)
    const panelWatt = 400;
    const sunHours = 5;
    const systemLossFactor = 0.75;

    const panelCount = Math.ceil(
      dailyEnergyWh / (panelWatt * sunHours * systemLossFactor)
    );

    const panels = `${panelCount} x ${panelWatt}W`;

    // 💰 PRICING (adjust to your market)
const inverterPrices = {
  '1kVA': 150000,
  '2kVA': 250000,
  '3kVA': 350000,
  '5kVA': 600000,
};

const batteryPricePerUnit = 400000; // per 200Ah battery
const panelPricePerUnit = 150000;   // per 400W panel

const inverterCost = inverterPrices[inverter] || 0;
const batteryCost = batteryCount * batteryPricePerUnit;
const panelCost = panelCount * panelPricePerUnit;

const totalCost = inverterCost + batteryCost + panelCost;

    // ✅ FINAL RESPONSE
    res.json({
  load,
  inverter,
  inverterRecommendation,
  battery,
  batteryDetails,
  panels,
  panelCount,
  dailyEnergy: dailyEnergyKWh,
  systemVoltage: voltage,

  // 💰 NEW PRICING
  pricing: {
    inverterCost,
    batteryCost,
    panelCost,
    totalCost,
  },
});

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});
// ✅ START SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});