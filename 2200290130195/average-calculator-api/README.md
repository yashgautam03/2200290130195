# Average Calculator Microservice

A RESTful API service for calculating averages of different types of numbers, including prime, fibonacci, even, and random numbers.

## Technologies Used

- Node.js with Express
- TypeScript
- Axios for API requests

## Setup and Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the TypeScript code:
   ```bash
   npm run build
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Run in development mode (with auto-reload):
   ```bash
   npm run dev
   ```

## API Endpoints

### GET /numbers/:type

Calculates the average of numbers based on the specified type, where type can be:

- `p` - Prime numbers
- `f` - Fibonacci numbers
- `e` - Even numbers
- `r` - Random numbers

#### Response Format

```json
{
  "windowPrevState": [1, 2, 3, 4],
  "windowCurrState": [3, 4, 5, 6],
  "numbers": [5, 6, 7, 8],
  "avg": 4.5
}
```

## Features

- Fetches numbers from the test server based on the requested type
- Maintains a sliding window of numbers for each type
- Calculates and returns the average of numbers in the window
- Handles timeouts and errors gracefully
- Removes duplicate numbers to ensure uniqueness
- Provides a REST API for accessing the calculator service

## Project Structure

```
├── src/
│   ├── index.ts           # Main application file
│   ├── routes/            # API routes
│   │   └── numbers.ts     # Numbers endpoint routes
│   └── services/          # Business logic
│       └── numberService.ts # Number calculations
└── dist/                  # Compiled JavaScript output
``` 