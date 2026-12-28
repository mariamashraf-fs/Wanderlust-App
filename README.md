# Wanderlust App

A frontend travel companion web application that brings destination insights, discovery tools, trip planning, and live currency conversion together in one place.

**Live Demo:** https://mariamashraf-fs.github.io/Wanderlust-App/

## Demo

https://github.com/user-attachments/assets/d03e3426-e376-4d4e-bfff-c6b928acd4ce

---

## Features

### 1. Dashboard View
- Select from **204 countries**, choose a city, and pick a travel year.
- Displays quick **stats cards** and detailed country information (flag, official name, capital, population, area, continent, local clock, calling code, driving side, week start, currency, languages, and neighboring countries).
- Click any **neighboring country** badge to jump straight to its details.

### 2. Discovery Tools
All discovery views dynamically update based on the selected destination:
- **Holidays**: Official public holidays for the chosen country and year.
- **Events**: Concerts, cultural happenings, and sporting events in the selected city or country.
- **Weather**: Detailed **7-day weather forecast** including temperature, humidity, wind speed, UV index, and daily conditions.
- **Long Weekends**: Upcoming long weekend opportunities to plan trips efficiently.

### 3. Travel Tools
- **Currency Converter**: Live exchange rates and currency conversion to estimate travel expenses.
- **Sun Times**: Daily sunrise and sunset times based on the destination's coordinates.

### 4. My Plans (`localStorage`)
- Save favorite **holidays**, **events**, or **long weekends** directly from the discovery views.
- Persisted locally in the browser using `localStorage`.
- View and delete saved items anytime in the **My Plans** page.

---

## Tech Stack
- **HTML5 & CSS3** (modular stylesheets under `src/css/`)
- **JavaScript (ES6+ Modules)**
- **REST APIs**:
  - [Nager.Date API](https://date.nager.at/) (Countries, Public Holidays & Long Weekends)
  - [REST Countries API v5](https://restcountries.com/) (Country Details)
  - [Open-Meteo API](https://open-meteo.com/) (Weather Forecast)
  - [Ticketmaster Discovery API](https://developer.ticketmaster.com/) (Events)
  - [ExchangeRate-API](https://www.exchangerate-api.com/) (Currency Conversion)
  - [Sunrise-Sunset API](https://sunrise-sunset.org/) (Sun Times)
- **Font Awesome 6** icons and **Google Fonts** (Poppins / Inter)
- **Browser LocalStorage** for saving user plans
- **GitHub Pages** for deployment

---

## Project Structure

```text
Wanderlust-App/
├── src/
│   ├── css/           # Modular styles (base, layout, components, dashboard, views, weather, widgets, utilities)
│   └── js/
│       ├── api.js     # API integrations & REST Countries v5 adapter
│       ├── main.js    # App initialization & event handling
│       └── ui.js      # UI rendering & DOM updates
└── index.html         # Main entry point
```

---

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/mariamashraf-fs/Wanderlust-App.git
   ```

2. **Run locally**
   Open `index.html` with the **Live Server** extension in VS Code (recommended for ES modules).

---

## Author
**Mariam Ashraf** — [GitHub](https://github.com/mariamashraf-fs)
