import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../weather-ui/src/pages/Home";
import Details from "../weather-ui/src/pages/Details";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/details" element={<Details />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;