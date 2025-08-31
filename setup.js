const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Create .env file for backend if it doesn't exist
const envFile = path.join(__dirname, 'backend', '.env');
const envExampleContent = `PORT=5000
MONGODB_URI=mongodb://localhost:27017/traffic-prediction
NODE_ENV=development
OPENWEATHER_API_KEY=your_openweather_api_key
EVENT_API_KEY=your_event_api_key`;

if (!fs.existsSync(envFile)) {
  console.log('Creating .env file for backend...');
  fs.writeFileSync(envFile, envExampleContent);
  console.log('✅ Backend .env file created');
} else {
  console.log('⚠️ Backend .env file already exists, skipping...');
}

// Install backend dependencies
console.log('Installing backend dependencies...');
try {
  execSync('cd backend && npm install', { stdio: 'inherit' });
  console.log('✅ Backend dependencies installed');
} catch (error) {
  console.error('❌ Failed to install backend dependencies', error);
  process.exit(1);
}

// Install frontend dependencies
console.log('Installing frontend dependencies...');
try {
  execSync('cd frontend && npm install', { stdio: 'inherit' });
  console.log('✅ Frontend dependencies installed');
} catch (error) {
  console.error('❌ Failed to install frontend dependencies', error);
  process.exit(1);
}

console.log('\n🎉 Setup complete!');
console.log('\nTo start the backend server:');
console.log('  cd backend && npm start');
console.log('\nTo start the frontend development server:');
console.log('  cd frontend && npm start');
console.log('\nMake sure you have MongoDB running on your system before starting the backend.');
console.log('You can update your API keys in the backend/.env file.'); 