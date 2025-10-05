# 🌍 Asteroid Impact Simulator - Earth Defense System

An interactive web-based platform for simulating asteroid impact scenarios, predicting consequences, and evaluating deflection strategies using real NASA and USGS data.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Python](https://img.shields.io/badge/python-3.11-green.svg)
![Flask](https://img.shields.io/badge/flask-3.0.0-red.svg)
![License](https://img.shields.io/badge/license-MIT-yellow.svg)

## 🚀 Features

### 📊 Mission Control Dashboard
- **Real-time tracking** of Near-Earth Objects (NEOs) from NASA
- **Live seismic activity** monitoring from USGS
- **Interactive charts** showing asteroid size vs velocity
- **Geographic visualization** of recent earthquakes
- **Statistics cards** displaying key metrics

### 🎯 Impact Simulator
- **Customizable parameters**: diameter, velocity, density, impact angle
- **Physics-based calculations**:
  - Impact energy (tons of TNT)
  - Crater diameter estimation
  - Seismic magnitude prediction
  - Blast radius calculation
  - Casualty estimation
- **3D visualization** of asteroid approach and impact
- **Comparison metrics** (Hiroshima bomb, Tsar Bomba)

### 🛡️ Deflection Strategies
- **Multiple mitigation options**:
  - Kinetic Impactor
  - Gravity Tractor
  - Nuclear Device
  - Laser Ablation
- **Mission assessment**:
  - Success probability calculation
  - Cost estimation
  - Preparation time requirements
  - Feasibility analysis

### 📡 Live Data Feeds
- **NASA NEO API** integration
- **USGS Earthquake API** integration
- **Real-time data refresh** capabilities
- **Comprehensive data tables**

## 🛠️ Technology Stack

### Backend
- **Flask 3.0.0** - Python web framework
- **Python 3.11** - Core programming language
- **Requests** - HTTP library for API calls
- **Certifi** - SSL certificate validation

### Frontend
- **HTML5/CSS3** - Modern web standards
- **JavaScript ES6+** - Interactive functionality
- **Chart.js** - Data visualization
- **Three.js** - 3D graphics rendering
- **Font Awesome** - Icon library

### APIs
- **NASA NEO Web Service** - Asteroid data
- **NASA JPL SBDB** - Small-body database
- **USGS Earthquake API** - Seismic data

## 📦 Installation

### Prerequisites
- Python 3.11 or higher
- pip (Python package manager)
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Setup Instructions

1. **Clone or download the project**
```bash
cd asteroid_impact_tool
```

2. **Install Python dependencies**
```bash
pip3 install -r requirements.txt
```

3. **Run the application**
```bash
python3 app.py
```

4. **Open your browser**
Navigate to: `http://localhost:5000`

## 🎮 Usage Guide

### Dashboard
1. View real-time statistics on tracked asteroids and earthquakes
2. Analyze charts showing asteroid characteristics
3. Browse the table of recent Near-Earth Objects
4. Monitor potentially hazardous asteroids

### Impact Simulator
1. Navigate to the **Simulator** tab
2. Adjust asteroid parameters using sliders:
   - Diameter (10m - 10km)
   - Velocity (5,000 - 70,000 m/s)
   - Density (1,000 - 8,000 kg/m³)
   - Impact angle (15° - 90°)
   - Population density
3. Set impact location (latitude/longitude)
4. Click **Run Simulation**
5. View detailed results and 3D visualization

### Deflection Strategies
1. Navigate to the **Deflection** tab
2. Set mission parameters:
   - Asteroid diameter
   - Density
   - Required deflection distance
   - Available time
3. Select a deflection strategy
4. Click **Evaluate Strategy**
5. Review success probability and recommendations

### Live Data
1. Navigate to the **Live Data** tab
2. Click **Refresh Data** for latest information
3. View updated NASA and USGS datasets

## 🧮 Physics & Calculations

### Impact Energy
```
E = 0.5 × m × v²
```
Where:
- m = mass (derived from diameter and density)
- v = velocity

### Crater Diameter
```
D = (E^(1/3)) × 0.01
```
Where E is energy in tons of TNT

### Seismic Magnitude
```
M = (2/3) × (log₁₀(E) - 4.8)
```
Where E is energy in joules

### Deflection Delta-V
```
Δv = a × t
```
Where:
- a = acceleration needed
- t = time available

## 🌐 API Endpoints

### GET `/api/asteroids`
Fetch Near-Earth asteroid data
- **Parameters**: `days` (default: 7)
- **Returns**: JSON array of asteroid objects

### GET `/api/asteroid/<name>`
Get specific asteroid details
- **Parameters**: asteroid name
- **Returns**: JSON object with orbital elements

### GET `/api/earthquakes`
Fetch earthquake data
- **Parameters**: `limit`, `min_magnitude`
- **Returns**: JSON array of earthquake objects

### POST `/api/simulate`
Run impact simulation
- **Body**: JSON with asteroid parameters
- **Returns**: Simulation results

### POST `/api/deflection`
Evaluate deflection strategy
- **Body**: JSON with mission parameters
- **Returns**: Assessment results

## 📁 Project Structure

```
asteroid_impact_tool/
├── app.py                  # Flask application
├── requirements.txt        # Python dependencies
├── README.md              # Documentation
├── static/
│   ├── css/
│   │   └── style.css      # Styling
│   ├── js/
│   │   └── app.js         # JavaScript logic
│   └── images/            # Image assets
├── templates/
│   └── index.html         # Main HTML template
└── data/                  # Data storage
```

## 🎨 Design Features

- **Dark theme** optimized for data visualization
- **Gradient accents** for visual hierarchy
- **Smooth animations** and transitions
- **Responsive design** for all screen sizes
- **Interactive charts** with hover effects
- **3D visualization** with WebGL
- **Card-based layout** for content organization

## 🔒 Security Considerations

- Input validation on all parameters
- API rate limiting awareness
- HTTPS for production deployment
- Error handling and fallbacks
- No sensitive data storage

## 🚀 Deployment

### Local Development
```bash
python3 app.py
```

### Production (with Gunicorn)
```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Environment Variables
- `FLASK_ENV`: Set to `production` for deployment
- `PORT`: Server port (default: 5000)

## 📊 Performance

- **Fast loading**: Optimized assets
- **Efficient rendering**: Canvas-based charts
- **Async operations**: Non-blocking API calls
- **Caching**: Browser cache for static assets

## 🤝 Contributing

Contributions are welcome! Areas for enhancement:
- Additional deflection strategies
- More detailed physics models
- Machine learning predictions
- AR/VR visualization
- Mobile app version
- Multi-language support

## 📝 License

MIT License - feel free to use for educational and research purposes.

## 🙏 Acknowledgments

- **NASA** for providing NEO data
- **USGS** for earthquake data
- **Chart.js** for visualization library
- **Three.js** for 3D graphics
- **Font Awesome** for icons

## 📧 Contact

For questions, suggestions, or issues, please open an issue on the project repository.

## 🌟 Future Enhancements

- [ ] Machine learning impact predictions
- [ ] Historical impact database
- [ ] Multi-asteroid scenarios
- [ ] Atmospheric entry modeling
- [ ] Tsunami propagation simulation
- [ ] Economic impact assessment
- [ ] Real-time alert system
- [ ] Mobile application
- [ ] VR/AR experience
- [ ] Educational modules

---

**Built with 💙 for planetary defense and scientific education**

*Last updated: October 2025*
