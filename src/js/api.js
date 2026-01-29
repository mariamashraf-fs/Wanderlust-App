export class WanderlustAPI {
  constructor() {
    /**keys* */
    this.ticketmasterKey = "iEMF1UKkxN7q6oHrMET01eZiqYHASL36";
    this.currencyKey = "b07405375b28a07d32e3b696";

     /**base**/
    this.nagerBase = "https://date.nager.at/api/v3";
    this.restCountriesBase = "https://restcountries.com/v3.1";
    this.ticketmasterBase =
      "https://app.ticketmaster.com/discovery/v2/events.json";
    this.weatherBase = "https://api.open-meteo.com/v1/forecast";
    this.currencyBase = `https://v6.exchangerate-api.com/v6/${this.currencyKey}`;
    this.sunBase = "https://api.sunrise-sunset.org/json";
  }

  /**********countries***********/
  async getAvailableCountries() {
    try {
      const response = await fetch(`${this.nagerBase}/AvailableCountries`);
      if (!response.ok) throw new Error("Failed");
      return await response.json();
    } catch (error) {
      console.error("Countries Error:", error);
      return [];
    }
  }

  /*************details***********/
  async getCountryDetails(code) {
    try {
      const response = await fetch(`${this.restCountriesBase}/alpha/${code}`);
      const data = await response.json();
      return data[0];
    } catch (error) {
      console.error("Details Error:", error);
      return null;
    }
  }

  /*******************holidays********/
  async getPublicHolidays(year, countryCode) {
    try {
      const response = await fetch(
        `${this.nagerBase}/PublicHolidays/${year}/${countryCode}`,
      );
      return await response.json();
    } catch (error) {
      console.error("Holidays Error:", error);
      return [];
    }
  }

  /*****************long Weekends****************/
  async getLongWeekends(year, countryCode) {
    try {
      const response = await fetch(
        `${this.nagerBase}/LongWeekend/${year}/${countryCode}`,
      );

      if (!response.ok) {
        return [];
      }

      return await response.json();
    } catch (error) {
      console.error("Long Weekends Error:", error);
      return [];
    }
  }

  /***************weather***********/
  async getWeather(lat, lng) {
    try {
      const params = `latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto`;

      const response = await fetch(`${this.weatherBase}?${params}`);
      return await response.json();
    } catch (error) {
      console.error("Weather Error:", error);
      return null;
    }
  }

  /****************events****************/
  async getEvents(city, countryCode) {
    try {
      let searchParam = "";

      if (countryCode) {
        countryCode = countryCode.toUpperCase();
      }

      const today = new Date();
      const startDateTime = today.toISOString().split(".")[0] + "Z";

      if (city && city !== "Select City") {
        searchParam = `&city=${city}`;
      } else if (countryCode) {
        searchParam = `&countryCode=${countryCode}`;
      } else {
        return [];
      }

      const url = `${this.ticketmasterBase}?apikey=${this.ticketmasterKey}${searchParam}&startDateTime=${startDateTime}&size=20&sort=date,asc`;

      const response = await fetch(url);

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      return data._embedded ? data._embedded.events : [];
    } catch (error) {
      console.error("Events Error:", error);
      return [];
    }
  }

  /*******sun times**********/
  async getSunTimes(lat, lng) {
    try {
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);

      const response = await fetch(
        `https://api.sunrise-sunset.org/json?lat=${latitude}&lng=${longitude}&formatted=0`,
      );

      const data = await response.json();

      if (data.status === "OK") {
        return data;
      } else {
        return null;
      }
    } catch (error) {
      console.error("Sun Times Error:", error);
      return null;
    }
  }

  /***********currency exchange rates**************/
  async getExchangeRates(baseCode = "USD") {
    try {
      const response = await fetch(`${this.currencyBase}/latest/${baseCode}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching rates:", error);
      return null;
    }
  }

  /******************convert currency************* */
  async convertCurrency(from, to, amount) {
    try {
      const response = await fetch(
        `${this.currencyBase}/pair/${from}/${to}/${amount}`,
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Conversion Error:", error);
      return null;
    }
  }
}

export const api = new WanderlustAPI();
