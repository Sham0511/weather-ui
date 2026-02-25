import axios from "axios";

export const getWeather = async (city) => {
  const url = `https://wttr.in/${city}?format=j1`;
  const res = await axios.get(url);
  return res.data;
};