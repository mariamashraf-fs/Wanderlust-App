export class WanderlustAPI {
  constructor() {
    /**keys**/
    this.ticketmasterKey = "iEMF1UKkxN7q6oHrMET01eZiqYHASL36";
    this.currencyKey = "b07405375b28a07d32e3b696";
    this.restCountriesKey = "rc_live_2493ada355894925bff7475044943244";

    /**base**/
    this.nagerBase = "https://date.nager.at/api/v3";
    this.restCountriesBase = "https://api.restcountries.com/countries/v5";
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
      const upperCode = String(code).trim().toUpperCase();
      const codeField =
        upperCode.length === 3 ? "codes.alpha_3" : "codes.alpha_2";

      const response = await fetch(
        `${this.restCountriesBase}/${codeField}/${upperCode}`,
        {
          headers: {
            Authorization: `Bearer ${this.restCountriesKey}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(`REST Countries HTTP ${response.status}`);
      }

      const payload = await response.json();
      const c =
        payload?.data?.objects?.[0] ||
        payload?.data?.[0] ||
        payload?.data ||
        payload;
      if (!c) return null;

      // Map v5 shape to the v3.1 shape expected by ui.js and main.js
      const capitalItem = Array.isArray(c.capitals) ? c.capitals[0] : null;
      const capitalName =
        typeof capitalItem === "string"
          ? capitalItem
          : capitalItem?.name || (Array.isArray(c.capital) ? c.capital[0] : "");

      const lat =
        c.coordinates?.latitude ??
        c.coordinates?.lat ??
        capitalItem?.coordinates?.latitude ??
        c.latlng?.[0] ??
        0;
      const lng =
        c.coordinates?.longitude ??
        c.coordinates?.lng ??
        capitalItem?.coordinates?.longitude ??
        c.latlng?.[1] ??
        0;

      const flagCode = (c.codes?.alpha_2 || c.cca2 || upperCode).toLowerCase();
      const flagPng =
        c.flag?.png ||
        c.flag?.urls?.png ||
        c.flags?.png ||
        `https://flagcdn.com/w320/${flagCode}.png`;
      const flagSvg =
        c.flag?.svg ||
        c.flag?.urls?.svg ||
        c.flags?.svg ||
        `https://flagcdn.com/${flagCode}.svg`;

      let currencies = {};
      if (Array.isArray(c.currencies)) {
        c.currencies.forEach((cur) => {
          const curCode = cur?.code || cur?.iso_4217;
          if (curCode) {
            currencies[curCode] = {
              name: cur?.name || curCode,
              symbol: cur?.symbol || "",
            };
          }
        });
      } else if (c.currencies && typeof c.currencies === "object") {
        currencies = c.currencies;
      }

      let languages = {};
      if (Array.isArray(c.languages)) {
        c.languages.forEach((lang, idx) => {
          const key = lang?.code || lang?.iso_639_1 || `lang_${idx}`;
          languages[key] = typeof lang === "string" ? lang : lang?.name || key;
        });
      } else if (c.languages && typeof c.languages === "object") {
        languages = c.languages;
      }

      const rawCallingCode = Array.isArray(c.calling_codes)
        ? c.calling_codes[0]
        : c.calling_code;
      const callingRoot = rawCallingCode
        ? String(rawCallingCode).startsWith("+")
          ? String(rawCallingCode)
          : `+${rawCallingCode}`
        : "";

      const drivingSide =
        c.cars?.side ||
        c.cars?.driving_side ||
        c.car?.side ||
        c.driving_side ||
        "";

      return {
        name: {
          common: c.names?.common || c.name?.common || upperCode,
          official:
            c.names?.official || c.name?.official || c.names?.common || "",
        },
        cca2: c.codes?.alpha_2 || c.cca2 || upperCode,
        cca3: c.codes?.alpha_3 || c.cca3 || "",
        capital: capitalName ? [capitalName] : [],
        region: c.region || "",
        subregion: c.subregion || "",
        population: c.population ?? 0,
        area:
          typeof c.area === "object"
            ? (c.area?.kilometers ?? 0)
            : (c.area ?? 0),
        latlng: [lat, lng],
        borders: Array.isArray(c.borders) ? c.borders : [],
        timezones: Array.isArray(c.timezones) ? c.timezones : [],
        currencies,
        languages,
        flags: {
          png: flagPng,
          svg: flagSvg,
          alt: c.flag?.description || c.flags?.alt || "",
        },
        flag: c.flag?.emoji || "",
        maps: {
          googleMaps: c.links?.google_maps || c.maps?.googleMaps || "",
          openStreetMaps:
            c.links?.open_street_maps || c.maps?.openStreetMaps || "",
        },
        idd: {
          root: c.idd?.root || callingRoot,
          suffixes:
            Array.isArray(c.idd?.suffixes) && c.idd.suffixes.length > 0
              ? c.idd.suffixes
              : [""],
        },
        car: { side: drivingSide },
        startOfWeek: c.start_of_week || c.startOfWeek || "monday",
      };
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
