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
    const voltage = req.body.voltage || 24;

    if (!load || isNaN(load)) {
      return res.status(400).json({ error: 'Valid load is required' });
    }

    // 🔋 DAILY ENERGY (Wh → kWh)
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

    // 🔋 BATTERY SIZING
    const batteryAhRequired = (load * backup) / voltage;

    const batteryUnit = 200; // standard battery
    const batteryCount = Math.ceil(batteryAhRequired / batteryUnit);

    const battery = `${batteryCount} x ${batteryUnit}Ah`;
    const batteryDetails = `${batteryCount} batteries @ ${voltage}V`;

    // ☀️ PANEL SIZING
    const panelWatt = 400;
    const sunHours = 5;

    const panelCount = Math.ceil(
      dailyEnergyWh / (panelWatt * sunHours)
    );

    const panels = `${panelCount} x ${panelWatt}W`;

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