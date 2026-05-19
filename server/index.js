const express = require('express');
const cors = require('cors');
const agentRoutes = require('./routes/agentRoutes');

const app = express();
const PORT = process.env.PORT || 6000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/agent', agentRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'SkillLink AI Backend Running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
