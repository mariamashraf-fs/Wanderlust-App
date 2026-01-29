import { api } from "./api.js";
import { UI } from "./ui.js";

let ui;
let currentCountryCode = null;

async function init() {
  console.log("Wanderlust App Initializing");

  ui = new UI();
  window.ui = ui;
  ui.updateSidebarBadge();

  /****currency*****/
  setupCurrencyLogic();

  try {
    const currencyData = await api.getExchangeRates("USD");
    if (currencyData && currencyData.conversion_rates) {
      ui.populateCurrencyDropdowns(currencyData.conversion_rates, "USD", "EGP");
      ui.updateQuickConvertGrid("USD", currencyData.conversion_rates);
    }
  } catch (err) {
    console.error("Currency Error", err);
  }

  /*******load******/
  try {
    const countries = await api.getAvailableCountries();
    ui.populateCountries(countries);
  } catch (error) {
    console.error("Countries Error", error);
  }

  const countrySelect = document.getElementById("global-country");
  const exploreBtn = document.getElementById("global-search-btn");

  /*****country*****/
  countrySelect.addEventListener("change", async (e) => {
    currentCountryCode = e.target.value;
    const details = await api.getCountryDetails(currentCountryCode);

    if (details) {
      ui.updateCityDropdown(currentCountryCode, details.capital?.[0]);
      ui.updateSelectionBox(details);

      if (details.currencies) {
        localStorage.setItem(
          "targetCurrency",
          Object.keys(details.currencies)[0],
        );
      }
    }
  });

  /*******explor*********/
  exploreBtn.addEventListener("click", async () => {
    const originalText = exploreBtn.innerHTML;
    exploreBtn.innerHTML =
      '<i class="fa-solid fa-spinner fa-spin"></i> Exploring...';

    try {
      const year = document.getElementById("global-year").value || "2026";
      let cityToDisplay = null;

      const cityText = document.querySelector(
        "#city-custom-select .selected-text",
      );
      if (cityText && cityText.textContent.trim() !== "Select City") {
        cityToDisplay = cityText.textContent.trim();
      }

      const cleanCity = cityToDisplay
        ? cityToDisplay.replace(" (Capital)", "").trim()
        : "";

      const details = await api.getCountryDetails(currentCountryCode);
      let lat = 30.04,
        lng = 31.23;
      if (details?.latlng) [lat, lng] = details.latlng;

      const [holidays, longWeekends, eventsData, weatherData, sunData] =
        await Promise.all([
          api.getPublicHolidays(year, currentCountryCode),
          api.getLongWeekends(year, currentCountryCode),
          api.getEvents(cleanCity, currentCountryCode), 
          api.getWeather(lat, lng),
          api.getSunTimes(lat, lng),
        ]);

      if (details) {
        const countryName = details.name.common;
        const timezone = details.timezones ? details.timezones[0] : "UTC";

        ui.displayCountryDetails(details);
        ui.renderHolidays(holidays, countryName, currentCountryCode);
        ui.renderLongWeekends(longWeekends, countryName, currentCountryCode);
        ui.renderEvents(eventsData);

     
        if (weatherData) {
          ui.renderWeather(weatherData, countryName, cleanCity);
        }

        ui.updateSunTimesView(sunData, countryName, cleanCity, timezone);

        const toastMsg = cleanCity
          ? `Exploring ${countryName}, ${cleanCity}!`
          : `Exploring ${countryName}!`;
        ui.showToast(toastMsg, "explore");
      }
    } catch (error) {
      console.error("Explore Error:", error);
    } finally {
      exploreBtn.innerHTML = originalText;
    }
  });
  /*****clear******* */
  const clearBtn = document.getElementById("clear-selection-btn");

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      ui.resetDashboard();
      ui.showToast("Selection cleared", "info");

      currentCountryCode = null;
    });
  }

  /******nav*******/
  const navItems = document.querySelectorAll(".nav-item");
  const views = document.querySelectorAll(".view");
  const pageTitle = document.getElementById("page-title");

  navItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const targetViewId = item.getAttribute("data-view");

      navItems.forEach((nav) => nav.classList.remove("active"));
      item.classList.add("active");

      views.forEach((view) => {
        view.classList.remove("active");
        if (view.id === `${targetViewId}-view`) {
          view.classList.add("active");
        }
      });

      if (pageTitle) {
        pageTitle.textContent =
          targetViewId.charAt(0).toUpperCase() +
          targetViewId.slice(1).replace("-", " ");
      }

      if (targetViewId === "my-plans") {
        console.log("Updating Plans View");
        ui.renderSavedPlans();
      }
    });
  });

  /** neighbor*******/
  document.addEventListener("neighbor-click", async (e) => {
    const details = await api.getCountryDetails(e.detail);
    if (details) ui.displayCountryDetails(details);
  });
}


  
/******curreny****/

function setupCurrencyLogic() {
  const convertBtn = document.getElementById("convert-btn");
  const swapBtn = document.getElementById("swap-currencies-btn");

  if (convertBtn) {
    convertBtn.addEventListener("click", async () => {
      const amount = parseFloat(
        document.getElementById("currency-amount").value,
      );
      const from = document.getElementById("currency-from").value;
      const to = document.getElementById("currency-to").value;

      if (!amount) return ui.showToast("Please enter an amount", "info");

      convertBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
      
      try {
        const data = await api.convertCurrency(from, to, amount);

        if (data?.result === "success") {
          ui.displayConversionResult(
            amount,
            from,
            to,
            data.conversion_result,
            data.conversion_rate,
            new Date().toLocaleDateString(),
          );
        }
      } catch (err) {
        console.error("Conversion Error:", err);
      } finally {
        convertBtn.innerHTML = '<i class="fa-solid fa-calculator"></i> Convert';
      }
    }); 
  }

  if (swapBtn) {
    swapBtn.addEventListener("click", () => {
      const f = document.getElementById("currency-from");
      const t = document.getElementById("currency-to");
      const temp = f.value;
      f.value = t.value;
      t.value = temp;
    });
  }
}

document.addEventListener("DOMContentLoaded", init);
