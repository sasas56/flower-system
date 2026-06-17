const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, 'db', 'flower.db');
if (!fs.existsSync(dbPath)) {
  require('./db/init');
}

const ownerRoutes = require('./routes/owner');
const employeeRoutes = require('./routes/employee');
const customerRoutes = require('./routes/customer');
const authRoutes = require('./routes/auth');

app.use('/api/auth', authRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/customer', customerRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '花店零售管理系统 API 运行中' });
});

app.listen(PORT, () => {
  console.log(`花店零售管理系统后端已启动: http://localhost:${PORT}`);
});
