
# 🌦 Weather Data Dashboard (UI Intern Assessment)

## 📌 Overview

This project is a **React-based weather analytics dashboard** built as part of the UI Intern assessment.

The application consumes backend APIs that provide **20 years of Delhi weather data**, including:

* Temperature
* Humidity
* Pressure
* Weather condition
* Monthly temperature statistics (max / median / min)

The goal is to present weather insights through an **intuitive and responsive UI** with strong API integration.

---

## 🎯 Features

### ✅ Weather data retrieval

* Fetch weather details by:

  * specific **date**
  * specific **month across years**
* Display:

  * temperature
  * humidity
  * pressure
  * weather condition

### ✅ Monthly temperature analytics

* View **high / median / minimum temperature**
* Filter by year
* Interactive charts for trend visualization

### ✅ UI capabilities

* Responsive design
* Modular React architecture
* Error handling + loading states
* Clean API abstraction layer

---

## 🏗 Architecture

```
React UI
   ↓
Service Layer (API calls)
   ↓
Weather API (backend)
   ↓
Processed weather dataset (20 years)
```

---

## ⚙ Tech Stack

| Layer            | Technology                                   |
| ---------------- | -------------------------------------------- |
| UI               | React.js                                     |
| Styling          | CSS / Tailwind / MUI (update based on yours) |
| Charts           | Chart.js / Recharts (update if used)         |
| API Calls        | Axios / Fetch                                |
| State Management | React Hooks                                  |

---

## 📂 Project Structure

```
src/
 ├── components/
 │    ├── WeatherCard.jsx
 │    ├── Filters.jsx
 │    ├── TemperatureChart.jsx
 │
 ├── pages/
 │    ├── Dashboard.jsx
 │
 ├── services/
 │    ├── weatherApi.js
 │
 ├── hooks/
 │
 ├── utils/
 │
 └── App.jsx
```

---

## 🔌 API Integration

### 1️⃣ Get weather by date

```
GET /weather?date=YYYY-MM-DD
```

### 2️⃣ Get weather by month

```
GET /weather?month=MM
```

### 3️⃣ Monthly temperature stats

```
GET /temperature-stats?year=YYYY
```

---

## 🚀 Setup & Run

### Clone repo

```bash
git clone <repo-url>
cd weather-dashboard
```

### Install dependencies

```bash
npm install
```

### Run project

```bash
npm start
```

---

## 💡 Key Design Decisions

* Modular component structure for scalability
* Dedicated API service layer to isolate backend dependency
* Reusable filter components
* Chart-based visualization for analytics clarity

---

## 📊 Future Improvements

* Authentication layer
* Advanced filtering (multi-year comparison)
* Export analytics to CSV
* Dark mode
* Performance optimization with memoization

---

## 👤 Author

Sham0511

---

## output 
<img width="1919" height="1153" alt="image" src="https://github.com/user-attachments/assets/6e398817-4b56-4260-bcc8-c897141deea5" />
<img width="1919" height="1149" alt="image" src="https://github.com/user-attachments/assets/044d05a3-bf70-4506-ba14-0fc9876702f8" />

