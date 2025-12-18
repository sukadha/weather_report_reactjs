# 🌤️ Weather Data Analysis Dashboard

A comprehensive React-based web application for analyzing weather data from major cities worldwide. This project demonstrates the complete data pipeline: **Preprocessing → Analysis → Visualization**.

## 🌐 Live Demo

**Deployed on Vercel:** [https://weatherdata.vercel.app](https://weatherdata.vercel.app)

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Data Pipeline](#data-pipeline)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Project Overview

The Weather Data Analysis Dashboard is a data science project that processes and visualizes weather data from 10 major cities:
- **Paris** 🇫🇷
- **Tokyo** 🇯🇵
- **Moscow** 🇷🇺
- **New York** 🇺🇸
- **Sydney** 🇦🇺
- **Dubai** 🇦🇪
- **Berlin** 🇩🇪
- **London** 🇬🇧
- **Toronto** 🇨🇦
- **San Francisco** 🇺🇸

The application analyzes **500 weather records** with metrics including temperature, humidity, wind speed, precipitation, and weather conditions.

---

## ✨ Features

### Step 1: Data Preprocessing
- ✅ CSV file parsing with PapaParse
- ✅ Date format validation (DD-MM-YYYY)
- ✅ Type conversion (string to numeric)
- ✅ Missing data handling
- ✅ Data quality metrics (100% quality rate)
- ✅ Derived field generation:
  - Temperature categories (Freezing, Cold, Cool, Warm, Hot)
  - Humidity categories (Low, Medium, High)
  - Month extraction for trend analysis

### Step 2: Data Analysis
- 📊 **City-wise Statistics:**
  - Average temperature, humidity, wind speed, precipitation
  - Most common weather condition per city
  - Data point count per city
- 📈 **Weather Condition Frequency Analysis**
- 🌡️ **Temperature Category Distribution**
- 📅 **Monthly Trend Analysis**

### Step 3: Data Visualization
Eight interactive charts powered by Recharts:
1. **Average Temperature by City** - Bar Chart
2. **Weather Condition Distribution** - Pie Chart
3. **Temperature Category Distribution** - Colored Bar Chart
4. **Monthly Average Temperature** - Line Chart
5. **Average Humidity by City** - Bar Chart
6. **Monthly Average Precipitation** - Line Chart
7. **Temperature vs Precipitation** - Scatter Plot
8. **Average Wind Speed by City** - Bar Chart

---

## 🛠️ Technology Stack

| Technology | Purpose | Version |
|------------|---------|---------|
| **React** | Frontend Framework | 18.x |
| **PapaParse** | CSV Parsing | 5.x |
| **Recharts** | Data Visualization | 2.x |
| **CSS3** | Styling & Animations | - |
| **Vercel** | Deployment Platform | - |

---

## 📁 Project Structure

```
weatherdata/
├── public/
│   ├── Weather_Data_Major_Cities.csv    # Main dataset (500 records)
│   └── index.html
├── src/
│   ├── App.jsx                          # Main application component
│   ├── App.css                          # Application styling
│   ├── index.js                         # React entry point
│   └── index.css
├── package.json                         # Project dependencies
├── README.md                            # Project documentation
└── vercel.json                          # Vercel configuration
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/weatherdata.git
   cd weatherdata
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Required packages**
   ```bash
   npm install papaparse recharts
   ```

4. **Add your data file**
   - Place `Weather_Data_Major_Cities.csv` in the `public/` folder
   - Ensure the file format matches:
     ```
     City,Date,Temperature_C,Humidity_Percent,Wind_Speed_kmh,Precipitation_mm,Weather_Condition
     Paris,08-01-2025,14.7,53,10.6,20.4,Sunny
     ```

5. **Start the development server**
   ```bash
   npm start
   ```
   
6. **Open in browser**
   - Navigate to `http://localhost:3000`

---

## 🔄 Data Pipeline

### 1️⃣ Data Preprocessing (Step 1)

**Input:** Raw CSV file with 500 weather records

**Process:**
```javascript
// Date parsing
const dateParts = dateStr.split('-');
const date = new Date(year, month-1, day);

// Type conversion
const temp = parseFloat(row.Temperature_C);
const humidity = parseFloat(row.Humidity_Percent);

// Categorization
const tempCategory = categorizeTemp(temp);
// Freezing: < 0°C, Cold: 0-10°C, Cool: 10-20°C, 
// Warm: 20-30°C, Hot: > 30°C
```

**Output:** Clean, structured data with derived fields

---

### 2️⃣ Data Analysis (Step 2)

**Statistical Analysis:**
- Group by city
- Calculate averages (mean temperature, humidity, wind speed, precipitation)
- Identify most common weather conditions
- Compute frequency distributions

**Key Metrics:**
- Total Records: **500**
- Unique Cities: **10**
- Weather Conditions: **7** (Sunny, Cloudy, Rainy, Snowy, Foggy, Windy, Thunderstorm)
- Temperature Categories: **5**

---

### 3️⃣ Data Visualization (Step 3)

**Chart Library:** Recharts (React + D3.js)

**Interactive Features:**
- Hover tooltips showing exact values
- Responsive design (mobile-friendly)
- Color-coded categories
- Smooth animations

---

## 🌐 Deployment

### Deploy to Vercel

1. **Install Vercel CLI** (optional)
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

### Automatic Deployment via GitHub

1. Push code to GitHub repository
2. Connect repository to Vercel dashboard
3. Configure build settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

4. Deploy automatically on every push to main branch

### Environment Variables
No environment variables required for this project.

---

## 📸 Screenshots

### Step 1: Data Preprocessing
![Preprocessing](https://via.placeholder.com/800x400?text=Data+Preprocessing+View)
- Raw, Processed, and Cleaned record counts
- Data quality percentage
- Preprocessing steps applied
- Sample data preview

### Step 2: Data Analysis
![Analysis](https://via.placeholder.com/800x400?text=Data+Analysis+View)
- Total records and unique cities
- City-wise statistics table
- Weather condition frequency table

### Step 3: Data Visualization
![Visualization](https://via.placeholder.com/800x400?text=Data+Visualization+View)
- 8 interactive charts
- Responsive grid layout
- Hover tooltips with detailed information

---

## 📊 Dataset Information

**File:** `Weather_Data_Major_Cities.csv`

**Columns:**
| Column Name | Data Type | Description |
|-------------|-----------|-------------|
| City | String | City name |
| Date | String | Date in DD-MM-YYYY format |
| Temperature_C | Float | Temperature in Celsius |
| Humidity_Percent | Integer | Humidity percentage (0-100) |
| Wind_Speed_kmh | Float | Wind speed in km/h |
| Precipitation_mm | Float | Precipitation in millimeters |
| Weather_Condition | String | Weather description |

**Sample Record:**
```csv
Paris,08-01-2025,14.7,53,10.6,20.4,Sunny
```

---

## 🔧 Configuration Files

### package.json
```json
{
  "name": "weatherdata",
  "version": "1.0.0",
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "papaparse": "^5.4.1",
    "recharts": "^2.10.3"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  }
}
```

### vercel.json (Optional)
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "framework": "create-react-app"
}
```

---

## 🎨 Design Features

### Color Palette
- **Primary Gradient:** `#667eea` to `#764ba2` (Purple gradient)
- **Temperature Colors:**
  - Freezing: `#4A90E2` (Blue)
  - Cold: `#7ED6DF` (Cyan)
  - Cool: `#F8EFBA` (Yellow)
  - Warm: `#FFA07A` (Orange)
  - Hot: `#E74C3C` (Red)

### UI Components
- **Cards:** Rounded corners, shadow effects, hover animations
- **Tables:** Striped rows, hover highlights, responsive scrolling
- **Charts:** Interactive tooltips, legends, responsive sizing
- **Tabs:** Active state highlighting, smooth transitions

---

## 🐛 Troubleshooting

### Common Issues

**1. "Failed to fetch" error**
- **Solution:** Ensure `Weather_Data_Major_Cities.csv` is in the `public/` folder
- **Path:** `public/Weather_Data_Major_Cities.csv`
- Restart development server after adding the file

**2. Charts not displaying**
- **Solution:** Check that Recharts is installed
  ```bash
  npm install recharts
  ```

**3. Data not loading**
- **Solution:** Verify CSV file format matches expected columns
- Check browser console (F12) for parsing errors

**4. Deployment fails on Vercel**
- **Solution:** Ensure build completes successfully locally
  ```bash
  npm run build
  ```

---

## 📈 Performance Optimization

- **Lazy Loading:** Charts render only when tab is active
- **Memoization:** Analysis results cached to avoid recalculation
- **Efficient Parsing:** PapaParse handles large CSV files efficiently
- **Responsive Images:** Charts adapt to screen size

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 Future Enhancements

- [ ] Add data export functionality (PDF, Excel)
- [ ] Implement date range filtering
- [ ] Add city comparison feature
- [ ] Include weather forecasting with ML models
- [ ] Add real-time weather API integration
- [ ] Implement user authentication
- [ ] Add data upload functionality
- [ ] Create downloadable reports

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)
- Email: your.email@example.com

---

## 🙏 Acknowledgments

- **Recharts** - Amazing charting library for React
- **PapaParse** - Robust CSV parsing library
- **Vercel** - Seamless deployment platform
- **React** - Powerful UI framework

---

## 📞 Support

For support, email your.email@example.com or open an issue on GitHub.

---

## 🌟 Star History

If you find this project useful, please consider giving it a ⭐️ on GitHub!

---

**Built with ❤️ using React and deployed on Vercel**

**Live Demo:** [https://weatherdata.vercel.app](https://weatherdata.vercel.app)
