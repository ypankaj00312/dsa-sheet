const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const topicRoutes = require('./routes/topics');
const progressRoutes = require('./routes/progress');
const seedDatabase = require('./seed');
const { getCorsOrigins, shouldSeedDb, isProd } = require('./config/env');

dotenv.config();
connectDB().then(() => {
  if (!isProd() || shouldSeedDb()) {
    return seedDatabase();
  }
  return null;
});

const app = express();
const corsOrigins = getCorsOrigins();
if (corsOrigins === '*') {
  app.use(cors({ origin: true, credentials: true }));
} else if (Array.isArray(corsOrigins) && corsOrigins.length) {
  app.use(cors({ origin: corsOrigins, credentials: true }));
} else {
  // Default:
  // - dev: allow any origin for local setup
  // - prod: do not emit CORS headers (same-origin works without CORS)
  app.use(cors({ origin: isProd() ? false : true, credentials: true }));
}
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/progress', progressRoutes);

app.get('/', (req, res) => {
  res.send({ message: 'DSA Sheet API is running' });
});

app.get('/health', (req, res) => {
  res.status(200).send({ status: 'ok' });
});

if (isProd()) {
  const staticDir = path.join(__dirname, 'public');
  const indexPath = path.join(staticDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    app.use(express.static(staticDir));
    app.get(/^\/(?!api).*/, (req, res) => {
      res.sendFile(indexPath);
    });
  }
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
