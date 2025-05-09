import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { calculateAverage } from '@/services/api';
import { Box, Typography, Paper, useTheme } from '@mui/material';

interface StockChartProps {
  stockData: any[];
  stockName: string;
}

const StockChart: React.FC<StockChartProps> = ({ stockData, stockName }) => {
  const theme = useTheme();
  const [average, setAverage] = useState<number>(0);
  
  // Format data for the chart
  const chartData = stockData.map((item) => ({
    time: new Date(item.lastUpdatedAt).toLocaleTimeString(),
    price: parseFloat(item.price),
  }));
  
  useEffect(() => {
    if (stockData.length > 0) {
      const avg = calculateAverage(stockData);
      setAverage(avg);
    }
  }, [stockData]);
  
  // Format tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2, boxShadow: 2 }}>
          <Typography variant="body2">Time: {label}</Typography>
          <Typography variant="body2" color="primary">
            Price: ${payload[0].value.toFixed(2)}
          </Typography>
        </Paper>
      );
    }
    return null;
  };
  
  return (
    <Box sx={{ width: '100%', height: 400, p: 2 }}>
      <Typography variant="h6" gutterBottom>
        {stockName} Price Chart
      </Typography>
      <Typography variant="subtitle1" gutterBottom color="text.secondary">
        Average Price: ${average.toFixed(2)}
      </Typography>
      <ResponsiveContainer width="100%" height="80%">
        <LineChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="time" 
            label={{ value: 'Time', position: 'insideBottomRight', offset: 0 }}
          />
          <YAxis 
            label={{ value: 'Price ($)', angle: -90, position: 'insideLeft' }} 
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <ReferenceLine 
            y={average} 
            stroke={theme.palette.secondary.main} 
            strokeDasharray="3 3" 
            label={{ 
              value: 'Average', 
              position: 'right',
              fill: theme.palette.secondary.main,
              fontSize: 12
            }} 
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke={theme.palette.primary.main}
            activeDot={{ r: 8 }} 
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default StockChart; 