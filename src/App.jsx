import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import {
  BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './App.css';

function App() {
  const [rawData, setRawData] = useState([]);
  const [processedData, setProcessedData] = useState([]);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('preprocessing');

  // Step 1: Load CSV Data
  useEffect(() => {
    loadCSVData();
  }, []);

  const loadCSVData = async () => {
    try {
      setLoading(true);
      
      // Path relative to public folder - just use the filename
      const filePath = '/Weather_Data_Major_Cities.csv';
      
      const response = await fetch(filePath);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const csvText = await response.text();
      
      // Parse CSV using PapaParse
      Papa.parse(csvText, {
        header: true,
        dynamicTyping: false,
        skipEmptyLines: true,
        complete: (results) => {
          console.log('Parsed data:', results.data);
          setRawData(results.data);
          preprocessData(results.data);
          setLoading(false);
        },
        error: (error) => {
          throw new Error('CSV parsing error: ' + error.message);
        }
      });
      
    } catch (err) {
      console.error('Error details:', err);
      setError('Error loading CSV file: ' + err.message);
      setLoading(false);
    }
  };

  // Step 2: Data Preprocessing
  const preprocessData = (data) => {
    const processed = data.map((row, index) => {
      // Clean and parse data - handle different possible column names
      const temp = parseFloat(row.Temperature_C || row['Temperature_C'] || row.temperature);
      const humidity = parseFloat(row.Humidity_Percent || row['Humidity_Percent'] || row.humidity);
      const windSpeed = parseFloat(row.Wind_Speed_kmh || row['Wind_Speed_kmh'] || row.wind_speed);
      const precipitation = parseFloat(row.Precipitation_mm || row['Precipitation_mm'] || row.precipitation);
      
      // Parse date - handle DD-MM-YYYY format
      const dateStr = row.Date || row.date;
      let date = null;
      if (dateStr) {
        const dateParts = dateStr.split('-');
        if (dateParts.length === 3) {
          date = new Date(
            parseInt(dateParts[2]), // year
            parseInt(dateParts[1]) - 1, // month (0-indexed)
            parseInt(dateParts[0]) // day
          );
        }
      }

      const city = (row.City || row.city || '').trim();
      const condition = (row.Weather_Condition || row['Weather_Condition'] || row.condition || '').trim();

      return {
        id: index,
        city: city,
        date: date,
        dateString: dateStr,
        temperature: isNaN(temp) ? null : temp,
        humidity: isNaN(humidity) ? null : humidity,
        windSpeed: isNaN(windSpeed) ? null : windSpeed,
        precipitation: isNaN(precipitation) ? null : precipitation,
        condition: condition,
        // Derived fields
        tempCategory: categorizeTemp(temp),
        humidityCategory: categorizeHumidity(humidity),
        month: date ? date.toLocaleString('default', { month: 'short' }) : null
      };
    }).filter(row => 
      row.temperature !== null && 
      row.city && 
      row.condition
    );

    console.log('Processed data:', processed);
    setProcessedData(processed);
    performAnalysis(processed);
  };

  // Helper functions for categorization
  const categorizeTemp = (temp) => {
    if (isNaN(temp)) return 'Unknown';
    if (temp < 0) return 'Freezing';
    if (temp < 10) return 'Cold';
    if (temp < 20) return 'Cool';
    if (temp < 30) return 'Warm';
    return 'Hot';
  };

  const categorizeHumidity = (humidity) => {
    if (isNaN(humidity)) return 'Unknown';
    if (humidity < 30) return 'Low';
    if (humidity < 60) return 'Medium';
    return 'High';
  };

  // Step 3: Data Analysis
  const performAnalysis = (data) => {
    if (data.length === 0) {
      setError('No valid data found in CSV file');
      return;
    }

    // City-wise statistics
    const cityStats = {};
    data.forEach(row => {
      if (!cityStats[row.city]) {
        cityStats[row.city] = {
          temps: [],
          humidity: [],
          wind: [],
          precip: [],
          conditions: {}
        };
      }
      cityStats[row.city].temps.push(row.temperature);
      cityStats[row.city].humidity.push(row.humidity);
      cityStats[row.city].wind.push(row.windSpeed);
      cityStats[row.city].precip.push(row.precipitation);
      cityStats[row.city].conditions[row.condition] = 
        (cityStats[row.city].conditions[row.condition] || 0) + 1;
    });

    // Calculate averages
    const cityAverages = Object.keys(cityStats).map(city => ({
      city,
      avgTemp: average(cityStats[city].temps),
      avgHumidity: average(cityStats[city].humidity),
      avgWind: average(cityStats[city].wind),
      avgPrecip: average(cityStats[city].precip),
      mostCommonCondition: getMostCommon(cityStats[city].conditions),
      dataPoints: cityStats[city].temps.length
    }));

    // Weather condition distribution
    const conditionCount = {};
    data.forEach(row => {
      conditionCount[row.condition] = (conditionCount[row.condition] || 0) + 1;
    });

    const conditionDistribution = Object.keys(conditionCount).map(condition => ({
      name: condition,
      value: conditionCount[condition]
    }));

    // Temperature categories
    const tempCategoryCount = {};
    data.forEach(row => {
      tempCategoryCount[row.tempCategory] = 
        (tempCategoryCount[row.tempCategory] || 0) + 1;
    });

    const tempCategories = Object.keys(tempCategoryCount).map(category => ({
      category,
      count: tempCategoryCount[category]
    }));

    // Monthly trends
    const monthlyData = {};
    data.forEach(row => {
      if (row.month) {
        if (!monthlyData[row.month]) {
          monthlyData[row.month] = { temps: [], humidity: [], precip: [] };
        }
        monthlyData[row.month].temps.push(row.temperature);
        monthlyData[row.month].humidity.push(row.humidity);
        monthlyData[row.month].precip.push(row.precipitation);
      }
    });

    const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTrends = monthOrder
      .filter(month => monthlyData[month])
      .map(month => ({
        month,
        avgTemp: average(monthlyData[month].temps),
        avgHumidity: average(monthlyData[month].humidity),
        avgPrecip: average(monthlyData[month].precip)
      }));

    setAnalysisResults({
      cityAverages,
      conditionDistribution,
      tempCategories,
      monthlyTrends,
      totalRecords: data.length,
      uniqueCities: Object.keys(cityStats).length
    });
  };

  // Utility functions
  const average = (arr) => {
    const sum = arr.reduce((a, b) => a + b, 0);
    return (sum / arr.length).toFixed(2);
  };

  const getMostCommon = (obj) => {
    return Object.keys(obj).reduce((a, b) => 
      obj[a] > obj[b] ? a : b
    );
  };

  // Color palettes
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];
  const TEMP_COLORS = {
    'Freezing': '#4A90E2',
    'Cold': '#7ED6DF',
    'Cool': '#F8EFBA',
    'Warm': '#FFA07A',
    'Hot': '#E74C3C'
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading weather data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <div className="help-text">
          <h3>Troubleshooting Steps:</h3>
          <ol style={{ textAlign: 'left', marginTop: '1rem' }}>
            <li>Make sure "Weather_Data_Major_Cities.csv" is in the <strong>public</strong> folder</li>
            <li>The file should be directly in public folder: <code>public/Weather_Data_Major_Cities.csv</code></li>
            <li>Restart your development server after adding the file</li>
            <li>Check browser console (F12) for more details</li>
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="app-header">
        <h1>🌤️ Weather Data Analysis Dashboard</h1>
        <p>Complete Data Pipeline: Preprocessing → Analysis → Visualization</p>
      </header>

      <div className="tabs">
        <button 
          className={activeTab === 'preprocessing' ? 'active' : ''} 
          onClick={() => setActiveTab('preprocessing')}
        >
          Step 1: Preprocessing
        </button>
        <button 
          className={activeTab === 'analysis' ? 'active' : ''} 
          onClick={() => setActiveTab('analysis')}
        >
          Step 2: Analysis
        </button>
        <button 
          className={activeTab === 'visualization' ? 'active' : ''} 
          onClick={() => setActiveTab('visualization')}
        >
          Step 3: Visualization
        </button>
      </div>

      <div className="content">
        {/* Step 1: Preprocessing */}
        {activeTab === 'preprocessing' && (
          <div className="section">
            <h2>Data Preprocessing</h2>
            
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Raw Records</h3>
                <p className="stat-number">{rawData.length}</p>
              </div>
              <div className="stat-card">
                <h3>Processed Records</h3>
                <p className="stat-number">{processedData.length}</p>
              </div>
              <div className="stat-card">
                <h3>Cleaned Records</h3>
                <p className="stat-number">{processedData.length}</p>
              </div>
              <div className="stat-card">
                <h3>Data Quality</h3>
                <p className="stat-number">
                  {rawData.length > 0 ? ((processedData.length / rawData.length) * 100).toFixed(1) : 0}%
                </p>
              </div>
            </div>

            <div className="preprocessing-details">
              <h3>Preprocessing Steps Applied:</h3>
              <ul>
                <li>✓ Parsed CSV file with PapaParse library</li>
                <li>✓ Parsed and validated date formats (DD-MM-YYYY)</li>
                <li>✓ Converted string numbers to numeric types</li>
                <li>✓ Removed records with missing critical data</li>
                <li>✓ Trimmed whitespace from text fields</li>
                <li>✓ Created derived fields (temperature categories, months)</li>
                <li>✓ Categorized temperature (Freezing, Cold, Cool, Warm, Hot)</li>
                <li>✓ Categorized humidity (Low, Medium, High)</li>
              </ul>
            </div>

            <div className="data-preview">
              <h3>Sample Processed Data (First 5 Records)</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>City</th>
                      <th>Date</th>
                      <th>Temp (°C)</th>
                      <th>Temp Category</th>
                      <th>Humidity (%)</th>
                      <th>Wind (km/h)</th>
                      <th>Condition</th>
                    </tr>
                  </thead>
                  <tbody>
                    {processedData.slice(0, 5).map(row => (
                      <tr key={row.id}>
                        <td>{row.city}</td>
                        <td>{row.dateString}</td>
                        <td>{row.temperature}</td>
                        <td>{row.tempCategory}</td>
                        <td>{row.humidity}</td>
                        <td>{row.windSpeed}</td>
                        <td>{row.condition}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Analysis */}
        {activeTab === 'analysis' && analysisResults && (
          <div className="section">
            <h2>Data Analysis Results</h2>

            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Records</h3>
                <p className="stat-number">{analysisResults.totalRecords}</p>
              </div>
              <div className="stat-card">
                <h3>Unique Cities</h3>
                <p className="stat-number">{analysisResults.uniqueCities}</p>
              </div>
              <div className="stat-card">
                <h3>Weather Conditions</h3>
                <p className="stat-number">{analysisResults.conditionDistribution.length}</p>
              </div>
              <div className="stat-card">
                <h3>Temp Categories</h3>
                <p className="stat-number">{analysisResults.tempCategories.length}</p>
              </div>
            </div>

            <div className="analysis-section">
              <h3>City-wise Average Statistics</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>City</th>
                      <th>Avg Temp (°C)</th>
                      <th>Avg Humidity (%)</th>
                      <th>Avg Wind (km/h)</th>
                      <th>Avg Precip (mm)</th>
                      <th>Most Common Condition</th>
                      <th>Data Points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysisResults.cityAverages
                      .sort((a, b) => b.avgTemp - a.avgTemp)
                      .map(city => (
                        <tr key={city.city}>
                          <td><strong>{city.city}</strong></td>
                          <td>{city.avgTemp}</td>
                          <td>{city.avgHumidity}</td>
                          <td>{city.avgWind}</td>
                          <td>{city.avgPrecip}</td>
                          <td>{city.mostCommonCondition}</td>
                          <td>{city.dataPoints}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="analysis-section">
              <h3>Weather Condition Frequency</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Weather Condition</th>
                      <th>Frequency</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysisResults.conditionDistribution
                      .sort((a, b) => b.value - a.value)
                      .map(item => (
                        <tr key={item.name}>
                          <td>{item.name}</td>
                          <td>{item.value}</td>
                          <td>
                            {((item.value / analysisResults.totalRecords) * 100).toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Visualization */}
        {activeTab === 'visualization' && analysisResults && (
          <div className="section visualization">
            <h2>Data Visualization</h2>

            <div className="chart-grid">
              {/* Chart 1: Average Temperature by City */}
              <div className="chart-card">
                <h3>Average Temperature by City</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analysisResults.cityAverages}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="city" angle={-45} textAnchor="end" height={80} />
                    <YAxis label={{ value: 'Temperature (°C)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgTemp" fill="#FF6B6B" name="Avg Temperature" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Chart 2: Weather Condition Distribution */}
              <div className="chart-card">
                <h3>Weather Condition Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analysisResults.conditionDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analysisResults.conditionDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Chart 3: Temperature Categories */}
              <div className="chart-card">
                <h3>Temperature Category Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analysisResults.tempCategories}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" name="Count">
                      {analysisResults.tempCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={TEMP_COLORS[entry.category]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Chart 4: Monthly Temperature Trends */}
              <div className="chart-card">
                <h3>Monthly Average Temperature</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analysisResults.monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis label={{ value: 'Temperature (°C)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="avgTemp" stroke="#FF6B6B" name="Avg Temperature" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Chart 5: Humidity by City */}
              <div className="chart-card">
                <h3>Average Humidity by City</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analysisResults.cityAverages}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="city" angle={-45} textAnchor="end" height={80} />
                    <YAxis label={{ value: 'Humidity (%)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgHumidity" fill="#4ECDC4" name="Avg Humidity" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Chart 6: Monthly Precipitation */}
              <div className="chart-card">
                <h3>Monthly Average Precipitation</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analysisResults.monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis label={{ value: 'Precipitation (mm)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="avgPrecip" stroke="#95E1D3" name="Avg Precipitation" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Chart 7: Temperature vs Precipitation Scatter */}
              <div className="chart-card">
                <h3>Temperature vs Precipitation</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="temperature" name="Temperature" unit="°C" />
                    <YAxis dataKey="precipitation" name="Precipitation" unit="mm" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Legend />
                    <Scatter name="Weather Data" data={processedData.slice(0, 100)} fill="#8884d8" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>

              {/* Chart 8: Wind Speed by City */}
              <div className="chart-card">
                <h3>Average Wind Speed by City</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analysisResults.cityAverages}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="city" angle={-45} textAnchor="end" height={80} />
                    <YAxis label={{ value: 'Wind Speed (km/h)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgWind" fill="#F38181" name="Avg Wind Speed" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>

      <footer className="app-footer">
        <p>Weather Data Analysis System | Data Source: Weather_Data_Major_Cities.csv</p>
      </footer>
    </div>
  );
}

export default App;