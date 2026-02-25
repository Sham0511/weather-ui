import { useLocation, useNavigate } from "react-router-dom";

function Details() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return <p>No data</p>;

  const current = state.current_condition[0];

  return (
    <div style={{ padding: 40 }}>
      <button onClick={() => navigate("/")}>Back</button>

      <h2>Weather Details</h2>

      <p>Temperature: {current.temp_C} °C</p>
      <p>Humidity: {current.humidity}</p>
      <p>Wind: {current.windspeedKmph} km/h</p>
      <p>Pressure: {current.pressure}</p>
      <p>Feels Like: {current.FeelsLikeC} °C</p>
      <p>Visibility: {current.visibility}</p>
    </div>
  );
}

export default Details;