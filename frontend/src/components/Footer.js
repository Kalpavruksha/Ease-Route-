import React from 'react';
import { Box, Typography, Container, Link } from '@mui/material';

const Footer = () => {
  return (
    <Box 
      component="footer" 
      sx={{ 
        py: 3, 
        px: 2, 
        mt: 'auto',
        backgroundColor: (theme) => theme.palette.grey[900],
        color: 'white'
      }}
    >
      <Container maxWidth="lg">
        <Typography variant="body2" align="center">
          &copy; {new Date().getFullYear()} Traffic Prediction System - All rights reserved
        </Typography>
        <Typography variant="body2" align="center" sx={{ mt: 1 }}>
          Developed by Kalpavrukshaa G
        </Typography>
        <Typography variant="body2" align="center" sx={{ mt: 1 }}>
          <Link color="inherit" href="#">
            Privacy Policy
          </Link>{' | '}
          <Link color="inherit" href="#">
            Terms of Service
          </Link>{' | '}
          <Link color="inherit" href="#">
            Contact Us
          </Link>
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer; 