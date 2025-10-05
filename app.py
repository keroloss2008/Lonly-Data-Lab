from flask import Flask, render_template, jsonify, request
import requests
import math
import certifi
from datetime import datetime, timedelta
import json

app = Flask(__name__)

# ==============================
#  NASA API Integration
# ==============================
def fetch_nasa_asteroids(api_key="DEMO_KEY", days=7):
    """Fetch Near-Earth asteroid data from NASA"""
    try:
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        url = f"https://api.nasa.gov/neo/rest/v1/feed"
        params = {
            "start_date": start_date.strftime("%Y-%m-%d"),
            "end_date": end_date.strftime("%Y-%m-%d"),
            "api_key": api_key
        }
        
        response = requests.get(url, params=params, verify=certifi.where(), timeout=15)
        response.raise_for_status()
        data = response.json()
        
        asteroids = []
        for date, objs in data.get("near_earth_objects", {}).items():
            for obj in objs:
                try:
                    asteroids.append({
                        "id": obj["id"],
                        "name": obj["name"],
                        "date": date,
                        "diameter_km": obj["estimated_diameter"]["kilometers"]["estimated_diameter_max"],
                        "diameter_min_km": obj["estimated_diameter"]["kilometers"]["estimated_diameter_min"],
                        "velocity_km_s": float(obj["close_approach_data"][0]["relative_velocity"]["kilometers_per_second"]),
                        "miss_distance_km": float(obj["close_approach_data"][0]["miss_distance"]["kilometers"]),
                        "hazardous": obj["is_potentially_hazardous_asteroid"],
                        "absolute_magnitude": obj.get("absolute_magnitude_h", 0)
                    })
                except (KeyError, IndexError, ValueError):
                    continue
        
        return {"success": True, "data": asteroids, "count": len(asteroids)}
    except Exception as e:
        return {"success": False, "error": str(e), "data": []}


def fetch_jpl_sbdb(object_name="Eros"):
    """Fetch small-body data from NASA JPL"""
    try:
        url = f"https://ssd-api.jpl.nasa.gov/sbdb.api"
        params = {"sstr": object_name}
        
        response = requests.get(url, params=params, verify=certifi.where(), timeout=10)
        response.raise_for_status()
        data = response.json()
        
        name = data.get("object", {}).get("fullname", object_name)
        orbit = data.get("orbit", {}).get("elements", [])
        
        return {"success": True, "name": name, "orbit_elements": orbit}
    except Exception as e:
        return {"success": False, "error": str(e)}


# ==============================
#  USGS Earthquake Integration
# ==============================
def fetch_usgs_earthquakes(limit=50, min_magnitude=4.5):
    """Fetch earthquake data from USGS"""
    try:
        url = "https://earthquake.usgs.gov/fdsnws/event/1/query"
        params = {
            "format": "geojson",
            "limit": limit,
            "minmagnitude": min_magnitude,
            "orderby": "time"
        }
        
        response = requests.get(url, params=params, verify=certifi.where(), timeout=10)
        response.raise_for_status()
        data = response.json()
        
        quakes = []
        for feature in data.get("features", []):
            props = feature.get("properties", {})
            geom = feature.get("geometry", {})
            coords = geom.get("coordinates", [None, None, None])
            
            quakes.append({
                "place": props.get("place", "Unknown"),
                "magnitude": props.get("mag", 0),
                "longitude": coords[0],
                "latitude": coords[1],
                "depth_km": coords[2],
                "time": props.get("time", 0),
                "tsunami": props.get("tsunami", 0)
            })
        
        return {"success": True, "data": quakes, "count": len(quakes)}
    except Exception as e:
        return {"success": False, "error": str(e), "data": []}


# ==============================
#  Physics Calculations
# ==============================
def calculate_impact_energy(diameter_m, velocity_mps, density_kgm3=3000):
    """Calculate impact energy in tons of TNT"""
    radius = diameter_m / 2
    volume = (4 / 3) * math.pi * radius**3
    mass = volume * density_kgm3
    kinetic_energy = 0.5 * mass * velocity_mps**2
    return kinetic_energy / 4.184e9  # Joules → tons TNT


def estimate_crater_diameter(energy_tnt):
    """Estimate crater diameter in km"""
    if energy_tnt <= 0:
        return 0
    return (energy_tnt ** (1/3)) * 0.01


def estimate_seismic_magnitude(energy_tnt):
    """Estimate seismic magnitude (Richter scale)"""
    if energy_tnt <= 0:
        return 0
    joules = energy_tnt * 4.184e9
    return (2 / 3) * (math.log10(joules) - 4.8)


def estimate_blast_radius(energy_tnt):
    """Estimate blast radius in km"""
    if energy_tnt <= 0:
        return 0
    return (energy_tnt ** 0.33) * 0.5


def estimate_casualties(energy_tnt, population_density=100):
    """Estimate potential casualties based on blast radius and population density"""
    blast_radius = estimate_blast_radius(energy_tnt)
    affected_area = math.pi * blast_radius**2
    return int(affected_area * population_density)


def calculate_deflection_delta_v(mass_kg, deflection_distance_km, time_years):
    """Calculate required velocity change for deflection"""
    if time_years <= 0 or mass_kg <= 0:
        return 0
    
    # Simplified calculation
    acceleration = (deflection_distance_km * 1000) / ((time_years * 365.25 * 24 * 3600) ** 2)
    delta_v = acceleration * (time_years * 365.25 * 24 * 3600)
    return delta_v * 1000  # m/s to mm/s


# ==============================
#  Flask Routes
# ==============================
@app.route('/')
def index():
    """Main page"""
    return render_template('index.html')


@app.route('/api/asteroids')
def api_asteroids():
    """API endpoint for asteroid data"""
    days = request.args.get('days', 7, type=int)
    result = fetch_nasa_asteroids(days=days)
    return jsonify(result)


@app.route('/api/asteroid/<name>')
def api_asteroid_detail(name):
    """API endpoint for specific asteroid details"""
    result = fetch_jpl_sbdb(name)
    return jsonify(result)


@app.route('/api/earthquakes')
def api_earthquakes():
    """API endpoint for earthquake data"""
    limit = request.args.get('limit', 50, type=int)
    min_mag = request.args.get('min_magnitude', 4.5, type=float)
    result = fetch_usgs_earthquakes(limit=limit, min_magnitude=min_mag)
    return jsonify(result)


@app.route('/api/simulate', methods=['POST'])
def api_simulate():
    """API endpoint for impact simulation"""
    try:
        data = request.get_json()
        
        # Extract parameters
        diameter_m = float(data.get('diameter_m', 100))
        velocity_mps = float(data.get('velocity_mps', 20000))
        density_kgm3 = float(data.get('density_kgm3', 3000))
        angle_deg = float(data.get('angle_deg', 45))
        latitude = float(data.get('latitude', 0))
        longitude = float(data.get('longitude', 0))
        population_density = float(data.get('population_density', 100))
        
        # Calculate impact effects
        energy_tnt = calculate_impact_energy(diameter_m, velocity_mps, density_kgm3)
        crater_diameter = estimate_crater_diameter(energy_tnt)
        seismic_magnitude = estimate_seismic_magnitude(energy_tnt)
        blast_radius = estimate_blast_radius(energy_tnt)
        casualties = estimate_casualties(energy_tnt, population_density)
        
        # Calculate mass for deflection scenarios
        radius = diameter_m / 2
        volume = (4 / 3) * math.pi * radius**3
        mass_kg = volume * density_kgm3
        
        result = {
            "success": True,
            "input": {
                "diameter_m": diameter_m,
                "diameter_km": diameter_m / 1000,
                "velocity_mps": velocity_mps,
                "velocity_km_s": velocity_mps / 1000,
                "density_kgm3": density_kgm3,
                "angle_deg": angle_deg,
                "latitude": latitude,
                "longitude": longitude,
                "mass_kg": mass_kg,
                "mass_tons": mass_kg / 1000
            },
            "results": {
                "energy_tnt": energy_tnt,
                "energy_megatons": energy_tnt / 1e6,
                "crater_diameter_km": crater_diameter,
                "seismic_magnitude": seismic_magnitude,
                "blast_radius_km": blast_radius,
                "estimated_casualties": casualties
            },
            "comparison": {
                "hiroshima_equivalent": energy_tnt / 15000,
                "tsar_bomba_equivalent": energy_tnt / 50e6
            }
        }
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})


@app.route('/api/deflection', methods=['POST'])
def api_deflection():
    """API endpoint for deflection strategy simulation"""
    try:
        data = request.get_json()
        
        diameter_m = float(data.get('diameter_m', 100))
        density_kgm3 = float(data.get('density_kgm3', 3000))
        deflection_distance_km = float(data.get('deflection_distance_km', 10000))
        time_years = float(data.get('time_years', 5))
        strategy = data.get('strategy', 'kinetic_impactor')
        
        # Calculate mass
        radius = diameter_m / 2
        volume = (4 / 3) * math.pi * radius**3
        mass_kg = volume * density_kgm3
        
        # Calculate required delta-v
        delta_v = calculate_deflection_delta_v(mass_kg, deflection_distance_km, time_years)
        
        # Strategy-specific calculations
        strategies = {
            "kinetic_impactor": {
                "name": "Kinetic Impactor",
                "description": "High-speed spacecraft collision",
                "efficiency": 0.7,
                "cost_million_usd": 500,
                "preparation_years": 2
            },
            "gravity_tractor": {
                "name": "Gravity Tractor",
                "description": "Gravitational pull from spacecraft",
                "efficiency": 0.3,
                "cost_million_usd": 1000,
                "preparation_years": 5
            },
            "nuclear_device": {
                "name": "Nuclear Device",
                "description": "Nuclear explosion near surface",
                "efficiency": 0.9,
                "cost_million_usd": 2000,
                "preparation_years": 3
            },
            "laser_ablation": {
                "name": "Laser Ablation",
                "description": "Laser vaporization of surface material",
                "efficiency": 0.5,
                "cost_million_usd": 1500,
                "preparation_years": 4
            }
        }
        
        strategy_info = strategies.get(strategy, strategies["kinetic_impactor"])
        required_energy = delta_v / strategy_info["efficiency"]
        
        success_probability = min(100, max(0, 100 - (required_energy / 1000)))
        
        result = {
            "success": True,
            "strategy": strategy_info,
            "parameters": {
                "asteroid_mass_kg": mass_kg,
                "deflection_distance_km": deflection_distance_km,
                "time_available_years": time_years,
                "required_delta_v_mm_s": delta_v,
                "required_energy_relative": required_energy
            },
            "assessment": {
                "success_probability": success_probability,
                "feasibility": "High" if success_probability > 70 else "Medium" if success_probability > 40 else "Low",
                "recommended": success_probability > 50
            }
        }
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
