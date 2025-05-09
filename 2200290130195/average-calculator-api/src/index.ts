import express from 'express';
import cors from 'cors';
import numbersRouter from './routes/numbers';

const app = express();
const PORT = process.env.PORT || 9876;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/numbers', numbersRouter);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ status: 'Average Calculator API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app; 