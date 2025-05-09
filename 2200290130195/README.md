# Stock Price Aggregation Application

This project consists of two main components:

1. **Stock Price Frontend**: A React-based web application for visualizing stock prices and correlations.
2. **Average Calculator API**: A microservice for calculating averages of different types of numbers.

## Project Structure

```
├── stock-price-frontend/     # React frontend application
└── average-calculator-api/   # Express backend microservice
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Running the Stock Price Frontend

```bash
cd stock-price-frontend
npm install
npm run dev
```

The application will be available at http://localhost:3000.

### Running the Average Calculator API

```bash
cd average-calculator-api
npm install
npm run build
npm run start
```

The API will be available at http://localhost:9876.

## Features

### Stock Price Frontend

- Display stock prices over specified time intervals
- Show correlation heatmap between different stocks
- Real-time data visualization with Material UI components

### Average Calculator API

- Calculate averages for different types of numbers (prime, fibonacci, even, random)
- Maintain a window of numbers for calculation
- RESTful API endpoints for retrieving calculated averages 