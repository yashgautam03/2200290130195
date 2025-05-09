import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Container, 
  Paper, 
  Grid, 
  TextField, 
  CircularProgress, 
  Card, 
  CardContent,
  Tooltip,
  useTheme
} from '@mui/material';
import { getStocks, getStockHistory, calculateCorrelation, calculateStandardDeviation } from '@/services/api';

const CorrelationHeatmap: React.FC = () => {
  const theme = useTheme();
  const [stocks, setStocks] = useState<Record<string, string>>({});
  const [timeInterval, setTimeInterval] = useState<number>(50);
  const [stockData, setStockData] = useState<Record<string, any[]>>({});
  const [correlationMatrix, setCorrelationMatrix] = useState<Record<string, Record<string, number>>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [hoveredStock, setHoveredStock] = useState<string | null>(null);
  
  // Fetch all stocks on component mount
  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const stocksData = await getStocks();
        setStocks(stocksData);
      } catch (error) {
        console.error('Error fetching stocks:', error);
      }
    };
    
    fetchStocks();
  }, []);
  
  // Fetch stock data when time interval changes
  useEffect(() => {
    if (Object.keys(stocks).length > 0) {
      fetchAllStockData();
    }
  }, [stocks, timeInterval]);
  
  // Calculate correlation matrix when stock data changes
  useEffect(() => {
    calculateCorrelationMatrix();
  }, [stockData]);
  
  const fetchAllStockData = async () => {
    try {
      setLoading(true);
      const stockDataPromises = Object.values(stocks).map(ticker => 
        getStockHistory(ticker, timeInterval)
      );
      
      const allStockData = await Promise.all(stockDataPromises);
      
      const stockDataMap: Record<string, any[]> = {};
      Object.values(stocks).forEach((ticker, index) => {
        stockDataMap[ticker] = allStockData[index];
      });
      
      setStockData(stockDataMap);
    } catch (error) {
      console.error('Error fetching all stock data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const calculateCorrelationMatrix = () => {
    const matrix: Record<string, Record<string, number>> = {};
    
    // Initialize matrix
    Object.values(stocks).forEach(ticker1 => {
      matrix[ticker1] = {};
      Object.values(stocks).forEach(ticker2 => {
        if (ticker1 === ticker2) {
          matrix[ticker1][ticker2] = 1; // Perfect correlation with self
        } else {
          const correlation = calculateCorrelation(stockData[ticker1], stockData[ticker2]);
          matrix[ticker1][ticker2] = parseFloat(correlation.toFixed(2));
        }
      });
    });
    
    setCorrelationMatrix(matrix);
  };
  
  const handleTimeIntervalChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    if (!isNaN(value) && value > 0) {
      setTimeInterval(value);
    }
  };
  
  const getColorForCorrelation = (correlation: number) => {
    // Strong positive correlation: green
    // No correlation: white
    // Strong negative correlation: red
    if (correlation >= 0.7) return theme.palette.success.main;
    if (correlation >= 0.3) return theme.palette.success.light;
    if (correlation > -0.3) return '#e0e0e0';
    if (correlation > -0.7) return theme.palette.error.light;
    return theme.palette.error.main;
  };
  
  const getStockNameByTicker = (ticker: string) => {
    return Object.keys(stocks).find(name => stocks[name] === ticker) || ticker;
  };
  
  const handleCellHover = (ticker: string) => {
    setHoveredStock(ticker);
  };
  
  const handleCellLeave = () => {
    setHoveredStock(null);
  };
  
  return (
    <Container maxWidth="lg">
      <Paper sx={{ p: 3, mt: 3, mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Stock Correlation Heatmap
        </Typography>
        
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Time Interval (minutes)"
              type="number"
              value={timeInterval}
              onChange={handleTimeIntervalChange}
              InputProps={{ inputProps: { min: 1 } }}
              helperText="Number of minutes to analyze"
            />
          </Grid>
        </Grid>
        
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : Object.keys(correlationMatrix).length > 0 ? (
          <Card>
            <CardContent>
              <Box sx={{ overflowX: 'auto' }}>
                <Box sx={{ display: 'flex', mb: 2 }}>
                  <Box sx={{ width: 120 }}></Box>
                  {Object.keys(correlationMatrix).map(ticker => (
                    <Box 
                      key={ticker} 
                      sx={{ 
                        width: 60, 
                        textAlign: 'center',
                        fontWeight: hoveredStock === ticker ? 'bold' : 'normal',
                        color: hoveredStock === ticker ? theme.palette.primary.main : 'inherit'
                      }}
                    >
                      {ticker}
                    </Box>
                  ))}
                </Box>
                
                {Object.entries(correlationMatrix).map(([ticker1, correlations]) => (
                  <Box key={ticker1} sx={{ display: 'flex', mb: 1 }}>
                    <Box 
                      sx={{ 
                        width: 120, 
                        textAlign: 'right', 
                        pr: 2,
                        fontWeight: hoveredStock === ticker1 ? 'bold' : 'normal',
                        color: hoveredStock === ticker1 ? theme.palette.primary.main : 'inherit'
                      }}
                    >
                      {ticker1}
                    </Box>
                    
                    {Object.entries(correlations).map(([ticker2, correlation]) => (
                      <Tooltip
                        key={`${ticker1}-${ticker2}`}
                        title={
                          <React.Fragment>
                            <Typography variant="body2">
                              {getStockNameByTicker(ticker1)} vs {getStockNameByTicker(ticker2)}
                            </Typography>
                            <Typography variant="body2">
                              Correlation: {correlation}
                            </Typography>
                            {stockData[ticker1] && (
                              <Typography variant="body2">
                                StdDev {ticker1}: {calculateStandardDeviation(stockData[ticker1])}
                              </Typography>
                            )}
                            {stockData[ticker2] && (
                              <Typography variant="body2">
                                StdDev {ticker2}: {calculateStandardDeviation(stockData[ticker2])}
                              </Typography>
                            )}
                          </React.Fragment>
                        }
                      >
                        <Box 
                          sx={{ 
                            width: 60, 
                            height: 40, 
                            backgroundColor: getColorForCorrelation(correlation),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            border: '1px solid #fff'
                          }}
                          onMouseEnter={() => handleCellHover(ticker2)}
                          onMouseLeave={handleCellLeave}
                        >
                          <Typography variant="body2" color={correlation > 0.3 || correlation < -0.3 ? 'white' : 'black'}>
                            {correlation}
                          </Typography>
                        </Box>
                      </Tooltip>
                    ))}
                  </Box>
                ))}
              </Box>
              
              <Box sx={{ mt: 4, display: 'flex', flexDirection: 'row', justifyContent: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
                  <Box sx={{ width: 20, height: 20, backgroundColor: theme.palette.error.main, mr: 1 }}></Box>
                  <Typography variant="body2">Strong Negative</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
                  <Box sx={{ width: 20, height: 20, backgroundColor: theme.palette.error.light, mr: 1 }}></Box>
                  <Typography variant="body2">Weak Negative</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
                  <Box sx={{ width: 20, height: 20, backgroundColor: '#e0e0e0', mr: 1 }}></Box>
                  <Typography variant="body2">No Correlation</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
                  <Box sx={{ width: 20, height: 20, backgroundColor: theme.palette.success.light, mr: 1 }}></Box>
                  <Typography variant="body2">Weak Positive</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ width: 20, height: 20, backgroundColor: theme.palette.success.main, mr: 1 }}></Box>
                  <Typography variant="body2">Strong Positive</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography>No correlation data available</Typography>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default CorrelationHeatmap; 