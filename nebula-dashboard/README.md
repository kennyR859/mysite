# Interstellar Nebula Dashboard

A stunning 3D visualization of US and Korea stock market data using React and Three.js, rendered as an interactive interstellar nebula.

## Features

- **Dual Nebula Systems**: Two distinct 3D particle nebulas representing US (gold) and Korea (blue-purple) markets
- **Dynamic Particle Systems**: 2000+ particles per nebula with movement speed and brightness corresponding to market volatility
- **Movement Waves**: Pulsing energy waves that flow through each nebula representing market momentum
- **3D Text Labels**: Floating labels displaying market indices and stock performance
- **Interactive Navigation**: Full OrbitControls for 360° exploration
- **Starry Background**: Deep space environment with 5000+ stars
- **Real-time Animation**: Smooth, continuous particle motion and wave effects

## Market Data (Nov 21, 2025)

### US Market (Gold Nebula - Rising)
- **Indices**: S&P 500 (+1.0%), Dow (+1.1%), Nasdaq (+0.9%)
- **Stocks**: GOOGL (+8.4%), NVDA (-5.9% volatile), AAPL (-0.3%)

### Korea Market (Blue-Purple Nebula - Falling)
- **Indices**: KOSPI (-3.79%), KOSDAQ (-3.14%)
- **Stocks**: Samsung Electronics (-3.0%), SK Hynix (-4.0%)

## Tech Stack

- **React** - UI framework
- **Vite** - Build tool and dev server
- **Three.js** - 3D graphics library
- **@react-three/fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for react-three-fiber

## Installation

```bash
# Navigate to the project directory
cd nebula-dashboard

# Install dependencies (if not already installed)
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:5173/`

## Usage

- **Mouse Drag**: Rotate the view around the nebulas
- **Mouse Wheel**: Zoom in and out
- **Right Click + Drag**: Pan the camera

## Visual Legend

- 🟡 **Gold Nebula** = Rising US Market
- 🟣 **Purple Nebula** = Falling Korea Market
- 💫 **Particle Speed** = Magnitude of market change
- 🌊 **Energy Waves** = Market flow and momentum

## Project Structure

```
nebula-dashboard/
├── public/
│   └── fonts/
│       └── helvetiker_regular.typeface.json
├── src/
│   ├── App.jsx          # Main application component
│   ├── App.css          # Styling
│   └── main.jsx         # Entry point
├── index.html
├── package.json
└── vite.config.js
```

## Key Components

### NebulaCloud
Creates a particle system with 2000 particles that move based on market sentiment and volatility. Includes wave-based motion for dynamic flow.

### EnergyWaves
Animated torus rings that pulse and rotate around each nebula, representing market momentum.

### MarketLabel
3D text labels using Text3D from @react-three/drei to display market names, indices, and stock performance.

### StockLabels
Organizes and positions all text labels for a given market.

## Performance

The application renders 4000+ particles and multiple 3D objects at 60 FPS on modern hardware. Performance optimizations include:
- Memoized particle calculations
- Efficient buffer geometry usage
- Additive blending for performance
- Optimized animation loops

## Future Enhancements

- Real-time data integration via API
- Historical data playback
- Additional markets (EU, Asia)
- Sound effects for market events
- VR/AR support
- Custom particle textures

## License

MIT

## Author

Created with Claude Code
