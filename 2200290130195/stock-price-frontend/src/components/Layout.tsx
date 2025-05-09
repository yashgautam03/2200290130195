import React from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Container, 
  Box, 
  Tab, 
  Tabs,
  useTheme,
  CssBaseline,
  ThemeProvider,
  createTheme
} from '@mui/material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const theme = useTheme();
  
  const darkTheme = createTheme({
    palette: {
      mode: 'dark',
    },
  });
  
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="static" color="primary">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Stock Price Aggregation
            </Typography>
          </Toolbar>
          <Tabs 
            value={pathname} 
            textColor="inherit"
            indicatorColor="secondary"
            variant="fullWidth"
            sx={{ bgcolor: 'primary.dark' }}
          >
            <Tab 
              label="Stock Prices" 
              value="/" 
              component={Link} 
              href="/"
            />
            <Tab 
              label="Correlation Heatmap" 
              value="/correlation" 
              component={Link} 
              href="/correlation"
            />
          </Tabs>
        </AppBar>
        <Container>
          {children}
        </Container>
        <Box component="footer" sx={{ mt: 5, p: 2, bgcolor: 'primary.dark', color: 'white', textAlign: 'center' }}>
          <Typography variant="body2">
            Stock Price Aggregation Application - {new Date().getFullYear()}
          </Typography>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default Layout; 