import { useState } from "react";

const API_KEY = "9bbc6f58bbecf6a2f389c98e103bbc55";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

function getWeatherIcon(condition) {
  const c = condition?.toLowerCase() || "";
  if (c.includes("clear")) return "☀️";
  if (c.includes("cloud")) return "☁️";
  if (c.includes("rain") || c.includes("drizzle")) return "🌧️";
  if (c.includes("thunder")) return "⛈️";
  if (c.includes("snow")) return "❄️";
  if (c.includes("mist") || c.includes("fog") || c.includes("haze")) return "🌫️";
  return "🌤️";
}

function StatCard({ label, value, unit, color }) {
  return (
    <div style={{
      background: "#fff",
      borderRadius: 12,
      padding: "16px 20px",
      // Let the parent CSS Grid handle the sizing
      boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
      borderTop: `3px solid ${color}`
    }}>
      <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "#1a1a2e" }}>
        {value !== null && value !== undefined ? `${value}${unit}` : "—"}
      </div>
    </div>
  );
}

function WeatherCard({ day }) {
  return (
    <div style={{
      background: "#fff",
      borderRadius: 12,
      padding: "14px 16px",
      boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
      display: "flex",
      alignItems: "center",
      gap: 16, // Increased gap slightly for wrapping breathing room
      flexWrap: "wrap", // Allows content to stack on very small screens
      transition: "transform 0.15s, box-shadow 0.15s",
    }}
    onMouseEnter={e => {
      e.currentTarget.style.transform = "translateY(-2px)";
      e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.12)";
    }}
    onMouseLeave={e => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.07)";
    }}
    >
      <div style={{ fontSize: 28 }}>{getWeatherIcon(day.condition)}</div>
      
      {/* Added flex-grow to ensure this pushes the right-side stats over */}
      <div style={{ flex: "1 1 120px" }}> 
        <div style={{ fontWeight: 600, fontSize: 14, color: "#1a1a2e" }}>{day.date}</div>
        <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{day.condition}</div>
      </div>
      
      {/* Used margin-left auto to keep it right-aligned even when wrapped */}
      <div style={{ textAlign: "right", marginLeft: "auto" }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#e84393" }}>{day.temp}°C</div>
        <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>
          💧 {day.humidity}% &nbsp;·&nbsp; 🔵 {day.pressure} hPa
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [city, setCity] = useState("Delhi");
  const [filterMode, setFilterMode] = useState("month");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [weatherData, setWeatherData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [stats, setStats] = useState(null);
  const [fetchedCity, setFetchedCity] = useState("");

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 20 }, (_, i) => currentYear - i);

  async function fetchWeather() {
    if (!city.trim()) { setError("Please enter a city name"); return; }
    setLoading(true); setError(""); setWeatherData([]); setStats(null);

    try {
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city.trim())}&limit=1&appid=${API_KEY}`
      );
      const geoData = await geoRes.json();
      if (!geoData.length) throw new Error(`City "${city}" not found. Try another name.`);
      const { lat, lon, name, country } = geoData[0];
      setFetchedCity(`${name}, ${country}`);

      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
      );
      const forecastData = await forecastRes.json();
      if (forecastData.cod !== "200") throw new Error(forecastData.message || "API error");

      const dailyMap = {};
      forecastData.list.forEach(item => {
        const date = item.dt_txt.split(" ")[0];
        if (!dailyMap[date]) {
          dailyMap[date] = {
            temps: [], humidities: [], pressures: [],
            condition: item.weather[0].description
          };
        }
        dailyMap[date].temps.push(item.main.temp);
        dailyMap[date].humidities.push(item.main.humidity);
        dailyMap[date].pressures.push(item.main.pressure);
      });

      const processed = Object.entries(dailyMap).map(([date, vals]) => ({
        date,
        temp: Math.round(vals.temps.reduce((a, b) => a + b, 0) / vals.temps.length),
        humidity: Math.round(vals.humidities.reduce((a, b) => a + b, 0) / vals.humidities.length),
        pressure: Math.round(vals.pressures.reduce((a, b) => a + b, 0) / vals.pressures.length),
        condition: vals.condition.charAt(0).toUpperCase() + vals.condition.slice(1),
      }));

      const filtered = processed.filter(d => {
        const [y, m] = d.date.split("-").map(Number);
        return filterMode === "month"
          ? (m === selectedMonth && y === selectedYear)
          : y === selectedYear;
      });

      const final = filtered.length > 0 ? filtered : processed;
      if (filtered.length === 0) {
        setError(`⚠️ No data for selected ${filterMode}. Showing all available forecast days instead.`);
      }

      setWeatherData(final);

      if (final.length > 0) {
        const allTemps = final.map(d => d.temp).sort((a, b) => a - b);
        setStats({
          high: Math.max(...allTemps),
          low: Math.min(...allTemps),
          median: allTemps[Math.floor(allTemps.length / 2)],
          avgHumidity: Math.round(final.reduce((s, d) => s + d.humidity, 0) / final.length),
          avgPressure: Math.round(final.reduce((s, d) => s + d.pressure, 0) / final.length),
        });
      }
    } catch (e) {
      setError(e.message || "Failed to fetch weather data");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") fetchWeather();
  }

  return (
    <div style={{
      minHeight: "100vh",
      width: "100%",
      boxSizing: "border-box",
      background: "linear-gradient(135deg, #f5f7fa 0%, #e8ecf4 100%)",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: "clamp(16px, 4vw, 32px) clamp(12px, 4vw, 24px)" 
    }}>
      <div style={{ maxWidth: 860, margin: "0 auto", width: "100%" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🌦️</div>
          <h1 style={{
            margin: 0, fontSize: "clamp(24px, 5vw, 32px)", fontWeight: 800,
            background: "linear-gradient(135deg, #667eea, #e84393)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
          }}>
            Weather Dashboard
          </h1>
          <p style={{ color: "#888", marginTop: 8, fontSize: 14 }}>
            Search any city · Filter by month or year
          </p>
        </div>

        {/* Filter Card */}
        <div style={{
          background: "#fff", borderRadius: 16, 
          padding: "clamp(16px, 4vw, 24px) clamp(16px, 4vw, 28px)", // Fluid padding
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)", marginBottom: 24, width: "100%", boxSizing: "border-box"
        }}>

          {/* City Search */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, color: "#555", fontWeight: 600, marginBottom: 6, display: "block" }}>
              🌍 City Name
            </label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input
                type="text"
                value={city}
                onChange={e => setCity(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="e.g. Mumbai, London, New York..."
                style={{
                  flex: "1 1 200px", // Allows input to fill space
                  width: "100%",
                  padding: "10px 14px", borderRadius: 8,
                  border: "1.5px solid #e0e0e0", fontSize: 14, outline: "none",
                  transition: "border 0.2s"
                }}
                onFocus={e => e.target.style.border = "1.5px solid #667eea"}
                onBlur={e => e.target.style.border = "1.5px solid #e0e0e0"}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {["month", "year"].map(mode => (
              <button key={mode} onClick={() => setFilterMode(mode)} style={{
                flex: "1 1 120px", // Buttons span out nicely on small screens
                padding: "8px 18px", borderRadius: 20, border: "none",
                fontSize: 13, fontWeight: 600, cursor: "pointer",
                background: filterMode === mode
                  ? "linear-gradient(135deg, #667eea, #e84393)" : "#f0f0f0",
                color: filterMode === mode ? "#fff" : "#666",
                transition: "all 0.2s"
              }}>
                {mode === "month" ? "📅 By Month" : "📆 By Year"}
              </button>
            ))}
          </div>

          {/* Dropdowns + Button */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
            {filterMode === "month" && (
              <div style={{ flex: "1 1 120px" }}> {/* Added flex wrapper */}
                <label style={{ fontSize: 13, color: "#555", fontWeight: 600, marginBottom: 4, display: "block" }}>Month</label>
                <select
                  value={selectedMonth}
                  onChange={e => setSelectedMonth(Number(e.target.value))}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1.5px solid #e0e0e0", fontSize: 14, background: "#fff", cursor: "pointer" }}
                >
                  {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                </select>
              </div>
            )}

            <div style={{ flex: "1 1 120px" }}> {/* Added flex wrapper */}
              <label style={{ fontSize: 13, color: "#555", fontWeight: 600, marginBottom: 4, display: "block" }}>Year</label>
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(Number(e.target.value))}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1.5px solid #e0e0e0", fontSize: 14, background: "#fff", cursor: "pointer" }}
              >
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            <button
              onClick={fetchWeather}
              disabled={loading}
              style={{
                flex: "1 1 200px", // Ensures the button drops to a new line on mobile and fills width
                padding: "10px 28px", borderRadius: 8, border: "none",
                background: loading ? "#ccc" : "linear-gradient(135deg, #667eea, #e84393)",
                color: "#fff", fontSize: 14, fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                transition: "opacity 0.2s"
              }}
            >
              {loading ? "⏳ Fetching..." : "🔍 Fetch Weather"}
            </button>
          </div>
        </div>

        {error && (
          <div style={{
            background: "#fff0f0", border: "1px solid #ffc0cb", borderRadius: 10,
            padding: "12px 16px", color: "#c0392b", marginBottom: 20, fontSize: 14
          }}>
            {error}
          </div>
        )}

        {stats && (
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ margin: "0 0 12px", fontSize: 15, color: "#555", fontWeight: 700 }}>
              📊 Summary — {fetchedCity}
            </h3>
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", 
              gap: 12 
            }}>
              <StatCard label="High Temp" value={stats.high} unit="°C" color="#e84393" />
              <StatCard label="Median Temp" value={stats.median} unit="°C" color="#667eea" />
              <StatCard label="Low Temp" value={stats.low} unit="°C" color="#00b4d8" />
              <StatCard label="Avg Humid" value={stats.avgHumidity} unit="%" color="#06d6a0" />
              <StatCard label="Avg Press" value={stats.avgPressure} unit="hPa" color="#f4a261" />
            </div>
          </div>
        )}

        {/* Weather Cards */}
        {weatherData.length > 0 && (
          <div>
            <h3 style={{ margin: "0 0 12px", fontSize: 15, color: "#555", fontWeight: 700 }}>
              🗓️ {fetchedCity} &nbsp;—&nbsp;
              {filterMode === "month" ? `${MONTHS[selectedMonth - 1]} ${selectedYear}` : selectedYear}
              <span style={{ fontWeight: 400, color: "#aaa", marginLeft: 8 }}>
                ({weatherData.length} day{weatherData.length > 1 ? "s" : ""})
              </span>
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {weatherData.map(day => <WeatherCard key={day.date} day={day} />)}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && weatherData.length === 0 && !error && (
          <div style={{ textAlign: "center", padding: "56px 0", color: "#aaa" }}>
            <div style={{ fontSize: 52, marginBottom: 12 }}>🌤️</div>
            <div style={{ fontSize: 15 }}>Enter a city and click <strong>Fetch Weather</strong></div>
          </div>
        )}

        {/* Footer note */}
        <div style={{
          marginTop: 32, padding: "12px 16px", background: "#fffbea",
          borderRadius: 10, border: "1px solid #ffe082", fontSize: 12, color: "#999"
        }}>
          ℹ️ Free OpenWeatherMap tier provides <strong>5-day forecast</strong> only. Historical data requires the paid API or a local backend.
        </div>
      </div>
    </div>
  );
}