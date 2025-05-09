import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Container, 
  Paper, 
  Grid, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  TextField, 
  Card, 
  CardContent, 
  CircularProgress
} from '@mui/material';
import { getStocks, getStockHistory } from '@/services/api';
import StockChart from './StockChart';

const StockPage: React.FC = () => {
  const [stocks, setStocks] = useState<Record<string, string>>({});
  const [selectedStock, setSelectedStock] = useState<string>('');
  const [stockName, setStockName] = useState<string>('');
  const [timeInterval, setTimeInterval] = useState<number>(50);
  const [stockData, setStockData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  
  // Fetch all stocks on component mount
  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const stocksData = await getStocks();
        setStocks(stocksData);
        
        // Select first stock by default if available
        if (Object.keys(stocksData).length > 0) {
          const firstStockTicker = Object.values(stocksData)[0];
          setSelectedStock(firstStockTicker);
          setStockName(Object.keys(stocksData).find(name => stocksData[name] === firstStockTicker) || '');
        }
      } catch (error) {
        console.error('Error fetching stocks:', error);
      }
    };
    
    fetchStocks();
  }, []);
  
  // Fetch stock data when selected stock or time interval changes
  useEffect(() => {
    if (selectedStock) {
      fetchStockData();
    }
  }, [selectedStock, timeInterval]);
  
  const fetchStockData = async () => {
    try {
      setLoading(true);
      const data = await getStockHistory(selectedStock, timeInterval);
      setStockData(data);
    } catch (error) {
      console.error('Error fetching stock data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleStockChange = (event: any) => {
    const ticker = event.target.value;
    setSelectedStock(ticker);
    setStockName(Object.keys(stocks).find(name => stocks[name] === ticker) || '');
  };
  
  const handleTimeIntervalChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    if (!isNaN(value) && value > 0) {
      setTimeInterval(value);
    }
  };
  
  return (
    <Container maxWidth="lg">
      <Paper sx={{ p: 3, mt: 3, mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Stock Price Analysis
        </Typography>
        
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel id="stock-select-label">Select Stock</InputLabel>
              <Select
                labelId="stock-select-label"
                id="stock-select"
                value={selectedStock}
                label="Select Stock"
                onChange={handleStockChange}
              >
                {Object.entries(stocks).map(([name, ticker]) => (
                  <MenuItem key={ticker} value={ticker}>
                    {name} ({ticker})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Time Interval (minutes)"
              type="number"
              value={timeInterval}
              onChange={handleTimeIntervalChange}
              InputProps={{ inputProps: { min: 1 } }}
              helperText="Number of minutes to display"
            />
          </Grid>
        </Grid>
        
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : stockData.length > 0 ? (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <StockChart stockData={stockData} stockName={stockName} />
            </CardContent>
          </Card>
        ) : (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography>No stock data available</Typography>
          </Box>
        )}
        
        {stockData.length > 0 && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Stock Details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                    <Typography variant="body1">
                      <strong>Latest Price:</strong> ${parseFloat(stockData[stockData.length - 1]?.price).toFixed(2)}
                    </Typography>
                    <Typography variant="body1">
                      <strong>Last Updated:</strong> {new Date(stockData[stockData.length - 1]?.lastUpdatedAt).toLocaleString()}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                    <Typography variant="body1">
                      <strong>Highest Price:</strong> ${Math.max(...stockData.map(item => parseFloat(item.price))).toFixed(2)}
                    </Typography>
                    <Typography variant="body1">
                      <strong>Lowest Price:</strong> ${Math.min(...stockData.map(item => parseFloat(item.price))).toFixed(2)}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}
      </Paper>
    </Container>
  );
};

export default StockPage; 