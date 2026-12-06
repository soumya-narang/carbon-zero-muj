require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'MUJ Net-Zero MVP API' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/form-schema', require('./routes/formRoutes'));
app.use('/api/entries', require('./routes/entryRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/emission-factors', require('./routes/factorRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));