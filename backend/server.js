const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const topicRoutes = require('./routes/topics');
const progressRoutes = require('./routes/progress');
const seedDatabase = require('./seed');

dotenv.config();
connectDB().then(() => seedDatabase());

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/progress', progressRoutes);

app.get('/', (req, res) => {
  res.send({ message: 'DSA Sheet API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
