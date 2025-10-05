// ==============================
//  Global Variables
// ==============================
let asteroidData = [];
let earthquakeData = [];
let asteroidChart = null;
let earthquakeChart = null;
let selectedStrategy = 'kinetic_impactor';
let scene, camera, renderer, earth, asteroid;

// ==============================
//  Initialization
// ==============================
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeSliders();
    initializeStrategyCards();
    loadDashboardData();
    init3DVisualization();
});

// ==============================
//  Navigation
// ==============================
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links and sections
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show corresponding section
            const sectionId = this.getAttribute('data-section');
            document.getElementById(sectionId).classList.add('active');
        });
    });
}

// ==============================
//  Sliders
// ==============================
function initializeSliders() {
    // Simulator sliders
    const sliders = [
        { id: 'diameter', suffix: ' m', format: v => parseInt(v).toLocaleString() },
        { id: 'velocity', suffix: ' m/s', format: v => parseInt(v).toLocaleString() },
        { id: 'density', suffix: ' kg/m³', format: v => parseInt(v).toLocaleString() },
        { id: 'angle', suffix: '°', format: v => parseInt(v) },
        { id: 'population', suffix: '', format: v => parseInt(v).toLocaleString() }
    ];
    
    sliders.forEach(slider => {
        const input = document.getElementById(slider.id);
        const value = document.getElementById(`${slider.id}-value`);
        
        if (input && value) {
            input.addEventListener('input', function() {
                value.textContent = slider.format(this.value) + slider.suffix;
            });
        }
    });
    
    // Deflection sliders
    const defSliders = [
        { id: 'def-diameter', suffix: ' m', format: v => parseInt(v).toLocaleString() },
        { id: 'def-density', suffix: ' kg/m³', format: v => parseInt(v).toLocaleString() },
        { id: 'def-distance', suffix: ' km', format: v => parseInt(v).toLocaleString() },
        { id: 'def-time', suffix: ' years', format: v => parseInt(v) }
    ];
    
    defSliders.forEach(slider => {
        const input = document.getElementById(slider.id);
        const value = document.getElementById(`${slider.id}-value`);
        
        if (input && value) {
            input.addEventListener('input', function() {
                value.textContent = slider.format(this.value) + slider.suffix;
            });
        }
    });
}

// ==============================
//  Strategy Cards
// ==============================
function initializeStrategyCards() {
    const cards = document.querySelectorAll('.strategy-card');
    
    cards.forEach(card => {
        card.addEventListener('click', function() {
            cards.forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            selectedStrategy = this.getAttribute('data-strategy');
        });
    });
    
    // Select first strategy by default
    if (cards.length > 0) {
        cards[0].classList.add('selected');
    }
}

// ==============================
//  Dashboard Data Loading
// ==============================
async function loadDashboardData() {
    await Promise.all([
        loadAsteroidData(),
        loadEarthquakeData()
    ]);
    
    updateDashboardStats();
    createCharts();
}

async function loadAsteroidData() {
    try {
        const response = await fetch('/api/asteroids?days=7');
        const result = await response.json();
        
        if (result.success) {
            asteroidData = result.data;
            populateAsteroidsTable();
        }
    } catch (error) {
        console.error('Error loading asteroid data:', error);
    }
}

async function loadEarthquakeData() {
    try {
        const response = await fetch('/api/earthquakes?limit=50&min_magnitude=4.5');
        const result = await response.json();
        
        if (result.success) {
            earthquakeData = result.data;
        }
    } catch (error) {
        console.error('Error loading earthquake data:', error);
    }
}

function updateDashboardStats() {
    const hazardousCount = asteroidData.filter(a => a.hazardous).length;
    const avgMagnitude = earthquakeData.length > 0 
        ? (earthquakeData.reduce((sum, e) => sum + e.magnitude, 0) / earthquakeData.length).toFixed(1)
        : '0';
    
    document.getElementById('asteroid-count').textContent = asteroidData.length;
    document.getElementById('hazardous-count').textContent = hazardousCount;
    document.getElementById('earthquake-count').textContent = earthquakeData.length;
    document.getElementById('avg-magnitude').textContent = avgMagnitude;
}

function populateAsteroidsTable() {
    const tbody = document.getElementById('asteroids-tbody');
    
    if (asteroidData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No data available</td></tr>';
        return;
    }
    
    tbody.innerHTML = asteroidData.slice(0, 10).map(asteroid => `
        <tr>
            <td>${asteroid.name}</td>
            <td>${asteroid.date}</td>
            <td>${asteroid.diameter_km.toFixed(3)}</td>
            <td>${asteroid.velocity_km_s.toFixed(2)}</td>
            <td>${asteroid.miss_distance_km.toLocaleString()}</td>
            <td>
                <span class="badge ${asteroid.hazardous ? 'badge-danger' : 'badge-success'}">
                    ${asteroid.hazardous ? 'Yes' : 'No'}
                </span>
            </td>
        </tr>
    `).join('');
}

// ==============================
//  Charts
// ==============================
function createCharts() {
    createAsteroidChart();
    createEarthquakeChart();
}

function createAsteroidChart() {
    const ctx = document.getElementById('asteroidChart');
    if (!ctx) return;
    
    if (asteroidChart) {
        asteroidChart.destroy();
    }
    
    const hazardous = asteroidData.filter(a => a.hazardous);
    const safe = asteroidData.filter(a => !a.hazardous);
    
    asteroidChart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [
                {
                    label: 'Potentially Hazardous',
                    data: hazardous.map(a => ({ x: a.diameter_km, y: a.velocity_km_s })),
                    backgroundColor: 'rgba(245, 87, 108, 0.6)',
                    borderColor: 'rgba(245, 87, 108, 1)',
                    pointRadius: 6
                },
                {
                    label: 'Safe',
                    data: safe.map(a => ({ x: a.diameter_km, y: a.velocity_km_s })),
                    backgroundColor: 'rgba(0, 212, 170, 0.6)',
                    borderColor: 'rgba(0, 212, 170, 1)',
                    pointRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#a0a0b0' }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Diameter (km)', color: '#a0a0b0' },
                    ticks: { color: '#a0a0b0' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                y: {
                    title: { display: true, text: 'Velocity (km/s)', color: '#a0a0b0' },
                    ticks: { color: '#a0a0b0' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
}

function createEarthquakeChart() {
    const ctx = document.getElementById('earthquakeChart');
    if (!ctx) return;
    
    if (earthquakeChart) {
        earthquakeChart.destroy();
    }
    
    earthquakeChart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Earthquakes',
                data: earthquakeData.map(e => ({ x: e.longitude, y: e.latitude, r: e.magnitude * 2 })),
                backgroundColor: 'rgba(254, 202, 87, 0.6)',
                borderColor: 'rgba(254, 202, 87, 1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#a0a0b0' }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Longitude', color: '#a0a0b0' },
                    ticks: { color: '#a0a0b0' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                y: {
                    title: { display: true, text: 'Latitude', color: '#a0a0b0' },
                    ticks: { color: '#a0a0b0' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
}

// ==============================
//  Impact Simulation
// ==============================
async function runSimulation() {
    const diameter = parseFloat(document.getElementById('diameter').value);
    const velocity = parseFloat(document.getElementById('velocity').value);
    const density = parseFloat(document.getElementById('density').value);
    const angle = parseFloat(document.getElementById('angle').value);
    const latitude = parseFloat(document.getElementById('latitude').value);
    const longitude = parseFloat(document.getElementById('longitude').value);
    const population = parseFloat(document.getElementById('population').value);
    
    const data = {
        diameter_m: diameter,
        velocity_mps: velocity,
        density_kgm3: density,
        angle_deg: angle,
        latitude: latitude,
        longitude: longitude,
        population_density: population
    };
    
    try {
        const response = await fetch('/api/simulate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            displaySimulationResults(result);
            update3DVisualization(result);
        } else {
            alert('Simulation error: ' + result.error);
        }
    } catch (error) {
        console.error('Error running simulation:', error);
        alert('Failed to run simulation');
    }
}

function displaySimulationResults(result) {
    const container = document.getElementById('simulation-results');
    
    const html = `
        <div class="result-item">
            <h4>Impact Energy</h4>
            <p>${result.results.energy_tnt.toExponential(2)} tons TNT</p>
            <small>${result.results.energy_megatons.toFixed(2)} megatons</small>
        </div>
        
        <div class="result-item">
            <h4>Crater Diameter</h4>
            <p>${result.results.crater_diameter_km.toFixed(2)} km</p>
            <small>Estimated impact crater size</small>
        </div>
        
        <div class="result-item">
            <h4>Seismic Magnitude</h4>
            <p>${result.results.seismic_magnitude.toFixed(2)} Mw</p>
            <small>Richter scale equivalent</small>
        </div>
        
        <div class="result-item">
            <h4>Blast Radius</h4>
            <p>${result.results.blast_radius_km.toFixed(2)} km</p>
            <small>Destructive blast zone</small>
        </div>
        
        <div class="result-item">
            <h4>Estimated Casualties</h4>
            <p>${result.results.estimated_casualties.toLocaleString()}</p>
            <small>Based on population density</small>
        </div>
        
        <div class="result-item">
            <h4>Comparison</h4>
            <p>${result.comparison.hiroshima_equivalent.toFixed(1)}x Hiroshima</p>
            <small>${result.comparison.tsar_bomba_equivalent.toFixed(4)}x Tsar Bomba</small>
        </div>
    `;
    
    container.innerHTML = html;
}

// ==============================
//  Deflection Strategy
// ==============================
async function evaluateDeflection() {
    const diameter = parseFloat(document.getElementById('def-diameter').value);
    const density = parseFloat(document.getElementById('def-density').value);
    const distance = parseFloat(document.getElementById('def-distance').value);
    const time = parseFloat(document.getElementById('def-time').value);
    
    const data = {
        diameter_m: diameter,
        density_kgm3: density,
        deflection_distance_km: distance,
        time_years: time,
        strategy: selectedStrategy
    };
    
    try {
        const response = await fetch('/api/deflection', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            displayDeflectionResults(result);
        } else {
            alert('Evaluation error: ' + result.error);
        }
    } catch (error) {
        console.error('Error evaluating deflection:', error);
        alert('Failed to evaluate deflection strategy');
    }
}

function displayDeflectionResults(result) {
    const container = document.getElementById('deflection-results');
    
    const successColor = result.assessment.success_probability > 70 ? '#00d4aa' : 
                        result.assessment.success_probability > 40 ? '#feca57' : '#f5576c';
    
    const html = `
        <div class="result-item">
            <h4>Selected Strategy</h4>
            <p>${result.strategy.name}</p>
            <small>${result.strategy.description}</small>
        </div>
        
        <div class="result-item">
            <h4>Asteroid Mass</h4>
            <p>${result.parameters.asteroid_mass_kg.toExponential(2)} kg</p>
            <small>${(result.parameters.asteroid_mass_kg / 1000).toExponential(2)} tons</small>
        </div>
        
        <div class="result-item">
            <h4>Required Delta-V</h4>
            <p>${result.parameters.required_delta_v_mm_s.toFixed(2)} mm/s</p>
            <small>Velocity change needed</small>
        </div>
        
        <div class="result-item">
            <h4>Mission Cost</h4>
            <p>$${result.strategy.cost_million_usd.toLocaleString()}M</p>
            <small>Estimated budget required</small>
        </div>
        
        <div class="result-item">
            <h4>Preparation Time</h4>
            <p>${result.strategy.preparation_years} years</p>
            <small>Minimum lead time</small>
        </div>
        
        <div class="result-item" style="border-left-color: ${successColor};">
            <h4>Success Probability</h4>
            <p style="color: ${successColor};">${result.assessment.success_probability.toFixed(1)}%</p>
            <small>Feasibility: ${result.assessment.feasibility}</small>
        </div>
        
        <div class="result-item" style="border-left-color: ${result.assessment.recommended ? '#00d4aa' : '#f5576c'};">
            <h4>Recommendation</h4>
            <p>${result.assessment.recommended ? 'RECOMMENDED' : 'NOT RECOMMENDED'}</p>
            <small>${result.assessment.recommended ? 'Strategy is viable' : 'Consider alternatives'}</small>
        </div>
    `;
    
    container.innerHTML = html;
}

// ==============================
//  3D Visualization
// ==============================
function init3DVisualization() {
    const container = document.getElementById('three-container');
    if (!container) return;
    
    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f0f23);
    
    // Camera
    camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 5;
    
    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);
    
    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);
    
    // Earth
    const earthGeometry = new THREE.SphereGeometry(1, 32, 32);
    const earthMaterial = new THREE.MeshPhongMaterial({
        color: 0x2233ff,
        emissive: 0x112244,
        shininess: 10
    });
    earth = new THREE.Mesh(earthGeometry, earthMaterial);
    scene.add(earth);
    
    // Asteroid
    const asteroidGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    const asteroidMaterial = new THREE.MeshPhongMaterial({
        color: 0xaa6644,
        emissive: 0x442211
    });
    asteroid = new THREE.Mesh(asteroidGeometry, asteroidMaterial);
    asteroid.position.set(3, 1, 0);
    scene.add(asteroid);
    
    // Animation loop
    animate3D();
}

function animate3D() {
    requestAnimationFrame(animate3D);
    
    if (earth) {
        earth.rotation.y += 0.005;
    }
    
    if (asteroid) {
        asteroid.rotation.x += 0.01;
        asteroid.rotation.y += 0.01;
    }
    
    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

function update3DVisualization(result) {
    if (!asteroid) return;
    
    // Update asteroid size based on simulation
    const scale = Math.min(result.input.diameter_km * 0.5, 0.5);
    asteroid.scale.set(scale, scale, scale);
    
    // Update color based on energy
    const energy = result.results.energy_megatons;
    const hue = Math.max(0, 1 - (energy / 100));
    asteroid.material.color.setHSL(hue * 0.1, 0.8, 0.5);
}

// ==============================
//  Data Refresh Functions
// ==============================
async function refreshAsteroidData() {
    await loadAsteroidData();
    updateDashboardStats();
    createAsteroidChart();
    
    const container = document.getElementById('nasa-data-container');
    container.innerHTML = `
        <div style="padding: 20px; text-align: center; color: #00d4aa;">
            <i class="fas fa-check-circle" style="font-size: 2rem; margin-bottom: 10px;"></i>
            <p>Data refreshed successfully!</p>
            <p style="color: #a0a0b0; font-size: 0.9rem;">Found ${asteroidData.length} asteroids</p>
        </div>
    `;
}

async function refreshEarthquakeData() {
    await loadEarthquakeData();
    updateDashboardStats();
    createEarthquakeChart();
    
    const container = document.getElementById('usgs-data-container');
    container.innerHTML = `
        <div style="padding: 20px; text-align: center; color: #00d4aa;">
            <i class="fas fa-check-circle" style="font-size: 2rem; margin-bottom: 10px;"></i>
            <p>Data refreshed successfully!</p>
            <p style="color: #a0a0b0; font-size: 0.9rem;">Found ${earthquakeData.length} earthquakes</p>
        </div>
    `;
}

// ==============================
//  Window Resize Handler
// ==============================
window.addEventListener('resize', function() {
    if (renderer && camera) {
        const container = document.getElementById('three-container');
        if (container) {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        }
    }
});
