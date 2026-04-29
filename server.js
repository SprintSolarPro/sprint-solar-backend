const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.send('Sprint Solar API is running');
});

// Main calculation route
app.post('/calculate', (req, res) => {
  const { load } = req.body;

  if (!load) {
    return res.status(400).json({ error: 'Load is required' });
  }

  // ⚙️ ASSUMPTIONS (you can later make these user inputs)
  const hoursPerDay = 6;        // usage hours
  const backupHours = 5;        // battery backup
  const systemVoltage = 24;     // volts
  const panelWatt = 400;        // panel rating
  const sunHours = 5;           // avg sunlight

  // 🔹 1. Daily Energy
  const dailyEnergy = load * hoursPerDay; // Wh

  // 🔹 2. Inverter sizing (25% margin)
  const inverterSize = load * 1.25;

  let inverter;
  if (inverterSize <= 1000) inverter = '1kVA';
  else if (inverterSize <= 2000) inverter = '2kVA';
  else if (inverterSize <= 3000) inverter = '3kVA';
  else inverter = '5kVA';

  // 🔹 3. Battery sizing (Ah)
  const batteryAh = (load * backupHours) / systemVoltage;

  // Round to standard sizes
  const battery = batteryAh <= 100 ? '100Ah'
    : batteryAh <= 200 ? '200Ah'
    : batteryAh <= 300 ? '300Ah'
    : '400Ah+';

  // 🔹 4. Panel calculation
  const panelCount = Math.ceil(dailyEnergy / (panelWatt * sunHours));

  res.json({
    load,
    inverter,
    battery,
    panels: panelCount,
    dailyEnergy: Math.round(dailyEnergy),
  });
});
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});