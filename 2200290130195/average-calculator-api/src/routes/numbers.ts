import express from 'express';
import { getResponse } from '../services/numberService';

const router = express.Router();

// Route for handling number requests with specific type
router.get('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    
    // Validate number type
    if (!['p', 'f', 'e', 'r'].includes(type)) {
      return res.status(400).json({ error: 'Invalid number type. Use p, f, e, or r.' });
    }
    
    // Get the response from the service
    const response = await getResponse(type);
    
    // Send the response
    res.json(response);
  } catch (error) {
    console.error('Error handling number request:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router; 