# Traffic Prediction System

An AI-powered traffic prediction system for hackathons, featuring event-aware predictions, real-time crowd-sourced alerts, and accident risk prediction.

## Features

- **Event-Aware Prediction Engine:** Predicts traffic congestion based on local events (concerts, parades, sports games, etc.)
- **Real-Time Crowd-Sourced Alerts:** Allows users to report traffic anomalies like accidents, construction, or roadblocks
- **Accident Risk Prediction:** Uses road and weather data to predict accident-prone zones and alert users
- **Weather Impact Analysis:** Integrates with OpenWeatherMap API to analyze weather impact on traffic
- **MongoDB Database:** Uses MongoDB for storing traffic data, events, alerts, and predictions
- **Modern React Frontend:** Responsive web interface with real-time updates

## Tech Stack

- **Backend:** Node.js/Express
- **Frontend:** React.js with modern hooks and context
- **Database:** MongoDB
- **Real-time Updates:** Socket.io
- **External APIs:** OpenWeatherMap, Event APIs
- **Styling:** CSS3 with responsive design

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── controllers/    # Business logic
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # External services
│   │   └── index.js        # Main server file
│   ├── .env                # Environment variables
│   └── package.json        # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── hooks/          # Custom React hooks
│   │   └── App.js          # Main app component
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
└── README.md               # Project documentation
```

## Setup and Installation

1. **Clone the repository**

```bash
git clone <your-repository-url>
cd trafic
```

2. **Install backend dependencies**

```bash
cd backend
npm install
```

3. **Install frontend dependencies**

```bash
cd ../frontend
npm install
```

4. **Configure environment variables**

Create a `.env` file in the backend directory with the following variables:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/traffic-prediction
NODE_ENV=development
OPENWEATHER_API_KEY=your_openweather_api_key
EVENT_API_KEY=your_event_api_key
```

5. **Start the MongoDB server**

Make sure MongoDB is installed and running on your system.

6. **Start the backend server**

```bash
cd backend
npm start
```

The server will start on the port specified in your .env file (default: 5000).

7. **Start the frontend development server**

```bash
cd frontend
npm start
```

The React app will open in your browser at `http://localhost:3000`.

## Available Scripts

### Backend
- `npm start` - Start the production server
- `npm run dev` - Start the development server with nodemon

### Frontend
- `npm start` - Start the development server
- `npm run build` - Build the app for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## API Endpoints

### Traffic Data

- `GET /api/traffic` - Get all traffic data
- `GET /api/traffic/location?longitude=X&latitude=Y` - Get traffic by location
- `GET /api/traffic/city/:city` - Get traffic by city
- `POST /api/traffic` - Add traffic data
- `GET /api/traffic/history?longitude=X&latitude=Y&hours=24` - Get traffic history

### Events

- `GET /api/events` - Get all events
- `GET /api/events/location?longitude=X&latitude=Y` - Get events by location
- `GET /api/events/city/:city` - Get events by city
- `GET /api/events/upcoming` - Get upcoming events
- `POST /api/events` - Add a new event
- `GET /api/events/external/:city` - Fetch events from external API

### Alerts

- `GET /api/alerts` - Get all active alerts
- `GET /api/alerts/location?longitude=X&latitude=Y` - Get alerts by location
- `GET /api/alerts/city/:city` - Get alerts by city
- `GET /api/alerts/type/:type` - Get alerts by type
- `POST /api/alerts` - Create a new alert
- `PUT /api/alerts/verify/:id` - Verify an alert
- `PUT /api/alerts/deactivate/:id` - Deactivate an alert

### Predictions

- `GET /api/predictions/current?longitude=X&latitude=Y` - Get current predictions
- `GET /api/predictions/location?longitude=X&latitude=Y` - Get predictions for location
- `POST /api/predictions/generate` - Generate predictions
- `GET /api/predictions/accident-risk?longitude=X&latitude=Y` - Calculate accident risk

### Weather

- `GET /api/weather/current?longitude=X&latitude=Y` - Get current weather
- `GET /api/weather/forecast?longitude=X&latitude=Y` - Get weather forecast
- `GET /api/weather/city/:city` - Get weather by city
- `GET /api/weather/fetch?city=City` - Fetch weather from OpenWeatherMap API

## Real-time Updates with Socket.io

The application uses Socket.io for real-time updates. You can connect to the WebSocket server and listen for the following events:

- `new-alert`: Emitted when a new traffic alert is reported
- `alert-verified`: Emitted when an alert is verified
- `alert-deactivated`: Emitted when an alert is deactivated
- `new-event`: Emitted when a new event is added

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.