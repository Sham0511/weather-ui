import { useState } from "react";
import { getWeather } from "../services/weatherApi";
import { useNavigate } from "react-router-dom";

function Home() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const fetchWeather = async () => {
    if (!city) return;
    setLoading(true);
    setError("");
    try {
      const data = await getWeather(city);
      setWeather(data);
    } catch (err) {
      setError("Failed to fetch weather");
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h2>Weather App</h2>

      <input
        placeholder="Enter city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        style={{ padding: 8 }}
      />

      <button onClick={fetchWeather} style={{ marginLeft: 10 }}>
        Search
      </button>

      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}

      {weather && (
        <div
          style={{
            marginTop: 20,
            padding: 20,
            border: "1px solid #ccc",
            width: 300,
            marginInline: "auto",
            cursor: "pointer",
          }}
          onClick={() => navigate("/details", { state: weather })}
        >
          <h3>{city}</h3>
          <p>Temp: {weather.current_condition[0].temp_C}°C</p>
          <p>Humidity: {weather.current_condition[0].humidity}</p>
          <p>Wind: {weather.current_condition[0].windspeedKmph} km/h</p>
        </div>
      )}
    </div>
  );
}

export default Home;