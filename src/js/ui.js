const POPULAR_CITIES = {
  EG: ["Cairo", "Alexandria"],
  US: ["New York", "Los Angeles", "Chicago", "Miami", "San Francisco"],
  PT: ["Lisbon", "Porto", "Faro"],
  ES: ["Madrid", "Barcelona", "Seville", "Valencia", "Bilbao"],
  GR: ["Athens", "Thessaloniki"],
  BR: ["São Paulo", "Rio de Janeiro"],
  MX: ["Mexico City", "Cancun", "Guadalajara", "Monterrey"],
  IT: ["Rome", "Milan", "Naples"],
  FR: ["Paris", "Marseille", "Lyon"],
  PS: ["Ramallah", "Gaza City", "Jerusalem", "Hebron", "Bethlehem"],
  SA: ["Riyadh", "Jeddah"],
  DE: ["Berlin", "Munich", "Hamburg", "Frankfurt"],
  ZA: ["Cape Town", "Johannesburg", "Pretoria"],
  CA: ["Toronto", "Vancouver", "Montreal","Ottawa"],
};

/*************************/

export class UI {
  constructor() {
    this.countrySelect = document.getElementById("global-country");
    this.citySelect = document.getElementById("global-city");
    this.yearSelect = document.getElementById("global-year");

    this.headerTimeEl = document.getElementById("current-datetime");

    /***drop*****/
    this.dropdowns = {
      country: {
        wrapper: document.getElementById("country-custom-select"),
        trigger: document.querySelector(
          "#country-custom-select .select-trigger",
        ),
        list: document.getElementById("country-options-list"),
        search: document.getElementById("country-search-input"),
      },
      city: {
        wrapper: document.getElementById("city-custom-select"),
        trigger: document.querySelector(
          "#city-custom-select .simple-select-trigger",
        ),
        list: document.getElementById("city-options-list"),
        text: document.querySelector("#city-custom-select .selected-text"),
      },
      year: {
        wrapper: document.getElementById("year-custom-select"),
        trigger: document.querySelector(
          "#year-custom-select .simple-select-trigger",
        ),
        list: document.getElementById("year-options-list"),
        text: document.querySelector("#year-custom-select .selected-text"),
      },
    };

    this.allCountries = [];

    /**dash*******/
    this.dashboardEls = {
      flag: document.querySelector(".dashboard-country-flag"),
      title: document.querySelector(".dashboard-country-title h3"),
      officialName: document.querySelector(".official-name"),
      region: document.querySelector(".region"),
      timeDisplay: document.querySelector(".local-time-display"),
      detailsGrid: document.querySelector(".dashboard-country-grid"),
      extras: document.querySelector(".dashboard-country-extras"),
      mapBtn: document.querySelector(".btn-map-link"),
    };

    this.selectionEls = {
      flag: document.getElementById("selected-country-flag"),
      name: document.getElementById("selected-country-name"),
      city: document.getElementById("selected-city-name"),
    };

    this.clockInterval = null;

    this.initCustomSelects();
    this.populateYears();
    this.initSystemClock();
  }

  /**********init***********/
  initCustomSelects() {
    const closeAll = () => {
      Object.values(this.dropdowns).forEach((d) =>
        d.wrapper.classList.remove("open"),
      );
    };
    const { country } = this.dropdowns;
    country.trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = country.wrapper.classList.contains("open");
      closeAll();
      if (!wasOpen) {
        country.wrapper.classList.add("open");
        country.search.value = "";
        this.renderCustomOptions(this.allCountries);
        country.search.focus();
      }
    });

    country.search.addEventListener("input", (e) => {
      const value = e.target.value.toLowerCase();
      const filtered = this.allCountries.filter(
        (c) =>
          c.name.toLowerCase().includes(value) ||
          c.countryCode.toLowerCase().includes(value),
      );
      this.renderCustomOptions(filtered);
    });

    country.search.addEventListener("click", (e) => e.stopPropagation());

    const setupSimpleDropdown = (type) => {
      const dropdown = this.dropdowns[type];
      dropdown.trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasOpen = dropdown.wrapper.classList.contains("open");
        closeAll();
        if (!wasOpen) dropdown.wrapper.classList.add("open");
      });
    };

    setupSimpleDropdown("city");
    setupSimpleDropdown("year");

    document.addEventListener("click", closeAll);
  }

  /**********countries********/
  populateCountries(countries) {
    countries.sort((a, b) => a.name.localeCompare(b.name));
    this.allCountries = countries;

    this.countrySelect.innerHTML =
      '<option value="" disabled selected>Select Country</option>';
    countries.forEach((c) => {
      this.countrySelect.innerHTML += `<option value="${c.countryCode}">${c.name}</option>`;
    });

    this.renderCustomOptions(countries);
  }

  renderCustomOptions(countries) {
    const { country } = this.dropdowns;
    country.list.innerHTML = "";

    if (countries.length === 0) {
      country.list.innerHTML =
        '<li class="option-item text-muted" style="cursor:default;">No results</li>';
      return;
    }

    countries.forEach((c) => {
      const li = document.createElement("li");
      li.className = "option-item";
      const flagUrl = `https://flagcdn.com/24x18/${c.countryCode.toLowerCase()}.png`;

      li.innerHTML = `
            <img src="${flagUrl}" class="option-flag">
            <span class="option-text">${c.name}</span>
            <span class="option-code">${c.countryCode}</span>
        `;

      li.addEventListener("click", () => {
        country.wrapper.querySelector(".trigger-text").innerHTML =
          `<img src="${flagUrl}" style="width:20px; margin-right:8px; border-radius:2px;"> ${c.name}`;
        this.countrySelect.value = c.countryCode;
        this.countrySelect.dispatchEvent(new Event("change"));
      });

      country.list.appendChild(li);
    });
  }

  /*********dashboard******** */

  updateCityDropdown(countryCode, capital) {
    const { city } = this.dropdowns;
    city.list.innerHTML = "";
    this.citySelect.innerHTML = "";
    let cities = POPULAR_CITIES[countryCode] || (capital ? [capital] : []);
    const isCapitalFallback = !POPULAR_CITIES[countryCode] && capital;
    const hasMultipleCities = cities.length > 1;

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select City";
    defaultOption.disabled = true;
    if (hasMultipleCities) defaultOption.selected = true;
    this.citySelect.appendChild(defaultOption);

    if (hasMultipleCities) {
      const customDefault = document.createElement("div");
      customDefault.className = "simple-select-option";
      customDefault.innerHTML = `<span class="text-muted">Select City</span>`;

      customDefault.addEventListener("click", () => {
        city.text.innerHTML = `<i class="fa-solid fa-city text-primary-icon"></i> Select City`;
        city.text.classList.add("placeholder");
        this.citySelect.value = "";
        if (this.selectionEls.city) this.selectionEls.city.textContent = "";
      });
      city.list.appendChild(customDefault);
    }

    if (cities.length > 0) {
      cities.forEach((cityName) => {
        const nativeOption = document.createElement("option");
        nativeOption.value = cityName;
        nativeOption.textContent = cityName;
        this.citySelect.appendChild(nativeOption);

        const div = document.createElement("div");
        div.className = "simple-select-option";
        const displayText = isCapitalFallback
          ? `${cityName} (Capital)`
          : cityName;
        div.textContent = displayText;

        div.addEventListener("click", () => {
          city.text.innerHTML = `<i class="fa-solid fa-city text-primary-icon"></i> ${displayText}`;
          city.text.classList.remove("placeholder");
          this.citySelect.value = cityName;

          if (this.selectionEls.city)
            this.selectionEls.city.textContent = `• ${cityName}`;
        });
        city.list.appendChild(div);
      });

      if (!hasMultipleCities) {
        const firstCity = cities[0];
        const disp = isCapitalFallback ? `${firstCity} (Capital)` : firstCity;
        city.text.innerHTML = `<i class="fa-solid fa-city text-primary-icon"></i> ${disp}`;
        city.text.classList.remove("placeholder");
        this.citySelect.value = firstCity;
      } else {
        city.text.innerHTML = `<i class="fa-solid fa-city text-primary-icon"></i> Select City`;
        city.text.classList.add("placeholder");
        this.citySelect.value = "";
      }
    } else {
      city.text.innerHTML = `<i class="fa-solid fa-city text-primary-icon"></i> Select City`;
      city.text.classList.add("placeholder");
      this.citySelect.value = "";
    }
  }
  /*******white box********* */
  updateSelectionBox(country) {
    if (!country) return;
    const selectedDest = document.getElementById("selected-destination");
    const clearBtn = document.getElementById("clear-selection-btn");

    if (selectedDest) selectedDest.style.display = "flex";
    if (clearBtn) clearBtn.style.display = "flex";

    this.selectionEls.flag.src = country.flags.png;
    this.selectionEls.name.textContent = country.name.common;

    const flagUrl = `https://flagcdn.com/24x18/${country.cca2.toLowerCase()}.png`;
    this.dropdowns.country.wrapper.querySelector(".trigger-text").innerHTML =
      `<img src="${flagUrl}" style="width:20px; margin-right:8px; border-radius:2px;"> ${country.name.common}`;

    this.countrySelect.value = country.cca2;

    if (this.selectionEls.city) {
      const currentCity = this.citySelect.value;
      this.selectionEls.city.textContent = currentCity
        ? `• ${currentCity}`
        : "";
    }
  }
  /**date**/
  populateYears() {
    const startYear = 2026;
    const endYear = 2028;
    const { year } = this.dropdowns;

    year.list.innerHTML = "";
    year.text.innerHTML = `<i class="fa-solid fa-calendar text-primary-icon"></i> ${startYear}`;

    for (let y = startYear; y <= endYear; y++) {
      const div = document.createElement("div");
      div.className = "simple-select-option";
      div.textContent = y;
      if (y === startYear) div.classList.add("selected");

      div.addEventListener("click", () => {
        year.text.innerHTML = `<i class="fa-solid fa-calendar text-primary-icon"></i> ${y}`;
        this.yearSelect.value = y;

        year.list
          .querySelectorAll(".simple-select-option")
          .forEach((el) => el.classList.remove("selected"));
        div.classList.add("selected");
      });
      year.list.appendChild(div);
    }
  }

  /****header clock***********************/

  initSystemClock() {
    const updateHeaderTime = () => {
      if (!this.headerTimeEl) return;

      const now = new Date();

      const formatted = now.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      this.headerTimeEl.textContent = formatted;
    };

    updateHeaderTime();
    setInterval(updateHeaderTime, 1000);
  }
  /*************country clock*************/

  startLiveClock(offsetString) {
    if (this.clockInterval) clearInterval(this.clockInterval);

    const updateTime = () => {
      let timeStr = "";
      let offsetDisplay = offsetString || "UTC";

      if (!offsetString || offsetString === "UTC") {
        timeStr = new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
      } else {
        const symbol = offsetString.includes("-") ? -1 : 1;
        const cleanOffset = offsetString
          .replace("UTC", "")
          .replace("+", "")
          .replace("-", "");
        const [hours, minutes] = cleanOffset.split(":").map(Number);

        const now = new Date();
        const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;
        const totalOffsetMs = (hours * 60 + (minutes || 0)) * 60000 * symbol;
        const countryDate = new Date(utcTime + totalOffsetMs);

        timeStr = countryDate.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
      }
      this.dashboardEls.timeDisplay.innerHTML = `
        <div class="flex-center-gap">
            <i class="fa-solid fa-clock"></i> 
            <span class="local-time-value font-mono-bold">${timeStr}</span> 
            <span class="badge-offset">${offsetDisplay}</span>
        </div>
      `;
    };

    updateTime();
    this.clockInterval = setInterval(updateTime, 1000);
  }

  /******display****************/
  displayCountryDetails(country) {
    if (!country) return;

    const selectedDest = document.getElementById("selected-destination");
    const clearBtn = document.getElementById("clear-selection-btn");

    if (selectedDest) selectedDest.style.display = "flex";
    if (clearBtn) clearBtn.style.display = "flex";

    const capital = country.capital ? country.capital[0] : "N/A";
    const population = country.population
      ? country.population.toLocaleString()
      : "N/A";
    const area = country.area ? country.area.toLocaleString() + " km²" : "N/A";
    const callingCode =
      country.idd.root + (country.idd.suffixes ? country.idd.suffixes[0] : "");
    const driving = country.car.side
      ? country.car.side.charAt(0).toUpperCase() + country.car.side.slice(1)
      : "N/A";
    const weekStart = country.startOfWeek
      ? country.startOfWeek.charAt(0).toUpperCase() +
        country.startOfWeek.slice(1)
      : "Monday";

    const currencyHTML = country.currencies
      ? Object.entries(country.currencies)
          .map(
            ([code, info]) =>
              `<span class="extra-tag">${info.name} (${code} ${info.symbol || ""})</span>`,
          )
          .join(" ")
      : `<span class="extra-tag">N/A</span>`;

    const langHTML = country.languages
      ? Object.values(country.languages)
          .map((lang) => `<span class="extra-tag">${lang}</span>`)
          .join(" ")
      : `<span class="extra-tag">N/A</span>`;

    let neighborsHTML = "";
    if (country.borders && country.borders.length > 0) {
      const bordersBadges = country.borders
        .map(
          (b) =>
            `<span class="extra-tag border-tag neighbor-badge" data-code="${b}">${b}</span>`,
        )
        .join(" ");
      neighborsHTML = `
        <div class="dashboard-country-extra">
            <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
            <div class="extra-tags">${bordersBadges}</div>
        </div>`;
    }

    const container = document.getElementById("dashboard-country-info");

    container.innerHTML = `
      <div class="dashboard-country-header">
        <img src="${country.flags.svg}" alt="${country.name.common}" class="dashboard-country-flag">
        <div class="dashboard-country-title">
          <h3>${country.name.common}</h3>
          <p class="official-name">${country.name.official}</p>
          <span class="region"><i class="fa-solid fa-location-dot"></i> ${country.region} • ${country.subregion || ""}</span>
        </div>
      </div>
      
      <div class="dashboard-local-time">
        <div class="local-time-display">
             <div class="flex-center-gap">
                <i class="fa-solid fa-clock"></i> 
                <span class="local-time-value font-mono-bold">--:--:--</span> 
             </div>
        </div>
      </div>
      
      <div class="dashboard-country-grid">
        <div class="dashboard-country-detail"><i class="fa-solid fa-building-columns"></i><span class="label">Capital</span><span class="value">${capital}</span></div>
        <div class="dashboard-country-detail"><i class="fa-solid fa-users"></i><span class="label">Population</span><span class="value">${population}</span></div>
        <div class="dashboard-country-detail"><i class="fa-solid fa-ruler-combined"></i><span class="label">Area</span><span class="value">${area}</span></div>
        <div class="dashboard-country-detail"><i class="fa-solid fa-globe"></i><span class="label">Continent</span><span class="value">${country.region}</span></div>
        <div class="dashboard-country-detail"><i class="fa-solid fa-phone"></i><span class="label">Calling Code</span><span class="value">${callingCode}</span></div>
        <div class="dashboard-country-detail"><i class="fa-solid fa-car"></i><span class="label">Driving Side</span><span class="value">${driving}</span></div>
        <div class="dashboard-country-detail"><i class="fa-solid fa-calendar-week"></i><span class="label">Week Starts</span><span class="value">${weekStart}</span></div>
      </div>
      
      <div class="dashboard-country-extras">
        <div class="dashboard-country-extra">
            <h4><i class="fa-solid fa-coins"></i> Currency</h4> 
            <div class="extra-tags">${currencyHTML}</div>
        </div>
        <div class="dashboard-country-extra">
            <h4><i class="fa-solid fa-language"></i> Languages</h4> 
            <div class="extra-tags">${langHTML}</div>
        </div>
        ${neighborsHTML}
      </div>

      <div class="dashboard-country-actions">
        ${country.maps.googleMaps ? `<a href="${country.maps.googleMaps}" target="_blank" class="btn-map-link"><i class="fa-solid fa-map"></i> View on Google Maps</a>` : ""}
      </div>
    `;

    /*****nighbor*********/
    this.dashboardEls.timeDisplay = container.querySelector(
      ".local-time-display",
    );
    const timeZone = country.timezones ? country.timezones[0] : "UTC";
    this.startLiveClock(timeZone);

    const neighborBadges = container.querySelectorAll(".neighbor-badge");
    neighborBadges.forEach((badge) => {
      badge.addEventListener("click", () => {
        const code = badge.getAttribute("data-code");
        document.dispatchEvent(
          new CustomEvent("neighbor-click", { detail: code }),
        );
      });
    });
  }

  /*************reset*****************/
  resetDashboard() {
    this.countrySelect.value = "";
    this.citySelect.value = "";
    this.yearSelect.value = "2026";
    this.dropdowns.country.wrapper.querySelector(".trigger-text").textContent =
      "Select Country";
    this.dropdowns.city.wrapper.querySelector(".selected-text").textContent =
      "Select City";

    const selectedBadge = document.getElementById("selected-destination");
    if (selectedBadge) selectedBadge.style.display = "none";
    const infoContainer = document.getElementById("dashboard-country-info");
    if (infoContainer) {
      this.renderEmptyState(
        infoContainer,
        "fa-solid fa-earth-americas",
        "Ready to Explore?",
        "Select a country to view its details.",
      );
    }

    [
      "holidays-content",
      "events-content",
      "weather-content",
      "lw-content",
      "sun-times-content",
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = "";
    });

    document
      .querySelectorAll(".view-header-selection")
      .forEach((el) => (el.style.display = "none"));
  }

  /*****===================holiday===================*****/
  renderHolidays(holidays, countryName, countryCode) {
    const container = document.getElementById("holidays-content");

    this.updateViewHeader("holidays-view", countryName, countryCode);

    container.innerHTML = "";

    if (!holidays || holidays.length === 0) {
      return this.renderEmptyState(
        container,
        "fa-solid fa-calendar-xmark",
        "No holidays found",
        "We couldn't find any public holidays for this selection.",
      );
    }

    holidays.forEach((holiday) => {
      const dateObj = new Date(holiday.date);
      const day = dateObj.getDate();
      const month = dateObj.toLocaleString("en-US", { month: "short" });
      const dayName = dateObj.toLocaleString("en-US", { weekday: "long" });
      const formattedDate = dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      const holidayId = `hol-${holiday.date}-${holiday.name.substring(0, 5).replace(/\s/g, "")}`;

      const planData = JSON.stringify({
        id: holidayId,
        type: "holiday",
        title: holiday.localName.replace(/'/g, ""),
        date: formattedDate,
        subtitle: holiday.name.replace(/'/g, ""),
      }).replace(/"/g, "&quot;");

      /*****html****/

      container.innerHTML += `
            <div class="holiday-card">
              <div class="holiday-card-header">
                <div class="holiday-date-box">
                    <span class="day">${day}</span>
                    <span class="month">${month}</span>
                </div>
                
               ${this.renderSaveButton(holidayId, planData, "holiday-action-btn")}
              </div>

              <h3>${holiday.localName}</h3>
              <p class="holiday-name">${holiday.name}</p>
              
              <div class="holiday-card-footer">
                <span class="holiday-day-badge"><i class="fa-regular fa-calendar"></i> ${dayName}</span>
                <span class="holiday-type-badge">${holiday.types ? holiday.types[0] : "Public"}</span>
              </div>
            </div>
        `;
    });
  }

  /*====================Long Weekends====================*/
  renderLongWeekends(longWeekends, countryName, countryCode) {
    const container = document.getElementById("lw-content");

    this.updateViewHeader("long-weekends-view", countryName, countryCode);

    if (!container) return;
    container.innerHTML = "";

    if (!longWeekends || longWeekends.length === 0) {
      return this.renderEmptyState(
        container,
        "fa-solid fa-umbrella-beach",
        "No long weekends found",
        "Try checking the standard public holidays list.",
      );
    }

    longWeekends.forEach((lw, index) => {
      const startDate = new Date(lw.startDate);
      const endDate = new Date(lw.endDate);
      const dateOptions = { month: "short", day: "numeric", year: "numeric" };
      const dateRange = `${startDate.toLocaleDateString("en-US", dateOptions)} - ${endDate.toLocaleDateString("en-US", dateOptions)}`;
      const infoClass = lw.needBridgeDay ? "warning" : "success";
      const infoIcon = lw.needBridgeDay ? "fa-circle-info" : "fa-circle-check";
      const infoText = lw.needBridgeDay
        ? "Requires taking a bridge day off"
        : "No extra days off needed!";

      const lwId = `lw-${startDate.getTime()}-${index}`;

      const planData = JSON.stringify({
        id: lwId,
        type: "weekend",
        title: `${lw.dayCount} Day Long Weekend`,
        date: dateRange,
        subtitle: infoText,
      }).replace(/"/g, "&quot;");

      let daysHtml = "";
      for (let i = 0; i < lw.dayCount; i++) {
        const currentDay = new Date(startDate);
        currentDay.setDate(startDate.getDate() + i);
        const dayName = currentDay.toLocaleDateString("en-US", {
          weekday: "short",
        });
        const dayNum = currentDay.getDate();
        const isWeekend =
          currentDay.getDay() === 0 || currentDay.getDay() === 6;

        daysHtml += `
            <div class="lw-day ${isWeekend ? "weekend" : ""}">
                <span class="name">${dayName}</span>
                <span class="num">${dayNum}</span>
            </div>
          `;
      }
      /*****html****/
      container.innerHTML += `
        <div class="lw-card">
            <div class="lw-card-header">
                <span class="lw-badge"><i class="fa-solid fa-calendar-days"></i> ${lw.dayCount} Days</span>
                ${this.renderSaveButton(lwId, planData, "holiday-action-btn")}
            </div>
            
            <h3>Long Weekend #${index + 1}</h3>
            <div class="lw-dates"><i class="fa-regular fa-calendar"></i> ${dateRange}</div>
            
            <div class="lw-info-box ${infoClass}">
                <i class="fa-solid ${infoIcon}"></i> ${infoText}
            </div>
            
            <div class="lw-days-visual">
                ${daysHtml}
            </div>
        </div>
      `;
    });
  }
  /*==================event========= */
  renderEvents(events) {
    const container = document.getElementById("events-content");

    if (!container) return;

    const countrySelect = document.getElementById("global-country");
    const citySelect = document.getElementById("global-city");

    const countryCode =
      countrySelect && countrySelect.value
        ? countrySelect.value.toLowerCase()
        : "us";
    const countryName =
      countrySelect && countrySelect.selectedIndex !== -1
        ? countrySelect.options[countrySelect.selectedIndex].text
        : "Selected Country";

    const rawCity = citySelect ? citySelect.value : "";
    const cityName = rawCity && rawCity !== "Select City" ? rawCity : "";

    this.updateViewHeader("events-view", countryName, countryCode, cityName);

    container.innerHTML = "";

    if (!events || events.length === 0) {
      return this.renderEmptyState(
        container,
        "fa-solid fa-ticket",
        "No Events Found",
        "Try changing the city or date.",
      );
    }

    const savedPlans = this.getSavedPlans();

    events.forEach((event) => {
      try {
        const images = event.images || [];
        const imageUrl =
          images.find((img) => img.width > 600)?.url ||
          images[0]?.url ||
          "https://via.placeholder.com/400x200";

        const start = event.dates?.start || {};
        const formattedDate = start.localDate
          ? new Date(start.localDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "Date TBA";

        const venue = event._embedded?.venues?.[0];
        const locationString = venue?.city?.name
          ? `${venue.name}, ${venue.city.name}`
          : venue?.name || "TBA";
        const category = event.classifications?.[0]?.segment?.name || "Event";

        const isSaved = savedPlans.some((p) => p.id === event.id);
        const bottomBtnContent = isSaved
          ? `<i class="fa-solid fa-check"></i> Saved`
          : `<i class="fa-regular fa-heart"></i> Save`;

        const planData = JSON.stringify({
          id: event.id,
          type: "event",
          title: event.name.replace(/'/g, ""),
          date: formattedDate,
          subtitle: locationString,
        }).replace(/"/g, "&quot;");
        /***html**** */

        container.innerHTML += `
            <div class="event-card">
                <div class="event-card-image">
                    <img src="${imageUrl}" alt="${event.name}" loading="lazy">
                    <span class="event-card-category">${category}</span>
                    ${this.renderSaveButton(event.id, planData, "event-card-save")}
                </div>
                <div class="event-card-body">
                    <h3 title="${event.name}">${event.name}</h3>
                    <div class="event-card-info">
                        <div><i class="fa-regular fa-calendar"></i> ${formattedDate}</div>
                        <div><i class="fa-solid fa-location-dot"></i> ${locationString}</div>
                    </div>
                    <div class="event-card-footer">
                        <button class="btn-event" onclick='window.ui.togglePlan(this, ${planData}); this.innerHTML = this.innerHTML.includes("Saved") ? "<i class=\\"fa-regular fa-heart\\"></i> Save" : "<i class=\\"fa-solid fa-check\\"></i> Saved";'>
                            ${bottomBtnContent}
                        </button>
                        <a href="${event.url}" target="_blank" class="btn-buy-ticket"><i class="fa-solid fa-ticket"></i> Buy Tickets</a>
                    </div>
                </div>
            </div>`;
      } catch (err) {
        console.error("Event Card Error:", err);
      }
    });
  }
  /*======================weather====================*/

  /**icons* */
  getWeatherInfo(code, isDay = 1) {
    const weatherMap = {
      0: {
        label: "Clear sky",
        icon: isDay ? "fa-sun" : "fa-moon",
        cssClass: "weather-sunny",
      },
      1: {
        label: "Mainly clear",
        icon: isDay ? "fa-cloud-sun" : "fa-cloud-moon",
        cssClass: "weather-sunny",
      },
      2: {
        label: "Partly cloudy",
        icon: "fa-cloud-sun",
        cssClass: "weather-cloudy",
      },
      3: { label: "Overcast", icon: "fa-cloud", cssClass: "weather-cloudy" },
      45: { label: "Fog", icon: "fa-smog", cssClass: "weather-foggy" },
      48: { label: "Rime fog", icon: "fa-smog", cssClass: "weather-foggy" },
      51: {
        label: "Light drizzle",
        icon: "fa-cloud-rain",
        cssClass: "weather-rainy",
      },
      53: {
        label: "Drizzle",
        icon: "fa-cloud-rain",
        cssClass: "weather-rainy",
      },
      55: {
        label: "Heavy drizzle",
        icon: "fa-cloud-showers-heavy",
        cssClass: "weather-rainy",
      },
      61: {
        label: "Slight rain",
        icon: "fa-cloud-rain",
        cssClass: "weather-rainy",
      },
      63: {
        label: "Moderate rain",
        icon: "fa-cloud-showers-heavy",
        cssClass: "weather-rainy",
      },
      65: {
        label: "Heavy rain",
        icon: "fa-cloud-showers-water",
        cssClass: "weather-rainy",
      },
      71: {
        label: "Slight snow",
        icon: "fa-snowflake",
        cssClass: "weather-snowy",
      },
      73: {
        label: "Moderate snow",
        icon: "fa-snowflake",
        cssClass: "weather-snowy",
      },
      75: {
        label: "Heavy snow",
        icon: "fa-snowflake",
        cssClass: "weather-snowy",
      },
      95: {
        label: "Thunderstorm",
        icon: "fa-cloud-bolt",
        cssClass: "weather-stormy",
      },
      96: {
        label: "Thunderstorm & hail",
        icon: "fa-cloud-bolt",
        cssClass: "weather-stormy",
      },
      99: {
        label: "Heavy thunderstorm",
        icon: "fa-cloud-bolt",
        cssClass: "weather-stormy",
      },
    };
    return (
      weatherMap[code] || {
        label: "Unknown",
        icon: "fa-cloud",
        cssClass: "weather-default",
      }
    );
  }

  /***uv** */
  getUVClass(uv) {
    if (uv <= 2) return "low";
    if (uv <= 5) return "moderate";
    if (uv <= 7) return "high";
    return "very-high";
  }

  renderWeather(data, countryName, cityName) {
    const container = document.getElementById("weather-content");
    const selectElement = document.getElementById("global-country");
    const countryCode = selectElement
      ? selectElement.value.toLowerCase()
      : "eg";
    const cleanCityName =
      cityName && cityName !== "Select City" ? cityName : "";

    this.updateViewHeader(
      "weather-view",
      countryName,
      countryCode,
      cleanCityName,
    );

    if (!container) return;
    container.innerHTML = "";

    if (!data || !data.current) {
      this.renderEmptyState(
        container,
        "fa-solid fa-cloud-sun-rain",
        "No Weather Data",
        "Select a city to see the detailed 7-day forecast.",
      );
      return;
    }

    const current = data.current;
    const daily = data.daily;
    const hourly = data.hourly;
    const weatherInfo = this.getWeatherInfo(
      current.weather_code,
      current.is_day,
    );

    const todayDate = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    const locationName = cleanCityName || countryName;

    const uvIndex = daily.uv_index_max ? daily.uv_index_max[0] : 0;
    const uvClass = this.getUVClass(uvIndex);
    const precipProb = daily.precipitation_probability_max
      ? daily.precipitation_probability_max[0]
      : 0;
    const precipAmount =
      daily.precipitation_sum && daily.precipitation_sum[0] !== null
        ? daily.precipitation_sum[0].toFixed(1)
        : "0.0";

    const formatTime = (iso) =>
      new Date(iso).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    const sunrise = daily.sunrise ? formatTime(daily.sunrise[0]) : "--:--";
    const sunset = daily.sunset ? formatTime(daily.sunset[0]) : "--:--";
    /*****html****/
    let html = `
    <div class="weather-hero-card ${weatherInfo.cssClass}">
        <div class="weather-hero-bg"></div>
        <div class="weather-hero-content">
            <div class="weather-location">
                <i class="fa-solid fa-location-dot"></i>
                <span>${locationName}</span>
                <span class="weather-time">${todayDate}</span>
            </div>
            
            <div class="weather-hero-main">
                <div class="weather-hero-left">
                    <div class="weather-hero-icon"><i class="fa-solid ${weatherInfo.icon}"></i></div>
                    <div class="weather-hero-temp">
                        <span class="temp-value">${Math.round(current.temperature_2m)}</span>
                        <span class="temp-unit">°C</span>
                    </div>
                </div>
                
                <div class="weather-hero-right">
                    <div class="weather-condition">${weatherInfo.label}</div>
                    <div class="weather-feels">Feels like ${Math.round(current.apparent_temperature)}°C</div>
                    <div class="weather-high-low">
                        <span class="high"><i class="fa-solid fa-arrow-up"></i> ${Math.round(daily.temperature_2m_max[0])}°</span>
                        <span class="low"><i class="fa-solid fa-arrow-down"></i> ${Math.round(daily.temperature_2m_min[0])}°</span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="weather-details-grid">
        <div class="weather-detail-card">
            <div class="detail-icon humidity"><i class="fa-solid fa-droplet"></i></div>
            <div class="detail-info">
                <span class="detail-label">Humidity</span>
                <span class="detail-value">${current.relative_humidity_2m}%</span>
            </div>
            <div class="detail-bar">
                <div class="detail-bar-fill" style="width: ${current.relative_humidity_2m}%"></div>
            </div>
        </div>

        <div class="weather-detail-card">
            <div class="detail-icon wind"><i class="fa-solid fa-wind"></i></div>
            <div class="detail-info">
                <span class="detail-label">Wind</span>
                <span class="detail-value">${current.wind_speed_10m} <small>km/h</small></span>
            </div>
        </div>

        <div class="weather-detail-card">
            <div class="detail-icon uv"><i class="fa-solid fa-sun"></i></div>
            <div class="detail-info">
                <span class="detail-label">UV Index</span>
                <span class="detail-value">${uvIndex}</span>
                <span class="uv-level ${uvClass}" style="margin-top:4px; font-size:10px;">${uvClass.replace("-", " ")}</span>
            </div>
        </div>

        <div class="weather-detail-card">
            <div class="detail-icon precip"><i class="fa-solid fa-cloud-rain"></i></div>
            <div class="detail-info">
                <span class="detail-label">Precipitation</span>
                <span class="detail-value">${precipProb}%</span>
                <span class="detail-extra" style="font-size: 11px; color: #64748b; margin-top: 4px;">${precipAmount}mm expected</span>
            </div>
        </div>

        <div class="weather-detail-card sunrise-sunset">
             <div class="sun-times-visual">
                <div class="sun-time sunrise">
                    <i class="fa-regular fa-sun"></i>
                    <span class="sun-label">Sunrise</span>
                    <span class="sun-value">${sunrise}</span>
                </div>
                <div class="sun-time sunset">
                    <i class="fa-solid fa-moon"></i>
                    <span class="sun-label">Sunset</span>
                    <span class="sun-value">${sunset}</span>
                </div>
             </div>
        </div>
    </div>

    <div class="weather-section">
        <h3 class="weather-section-title"><i class="fa-solid fa-clock"></i> Hourly Forecast</h3>
        <div class="hourly-scroll">`;
    /*hourly****/

    const currentHour = new Date().getHours();
    for (let i = currentHour; i < currentHour + 24; i++) {
      if (!hourly.time[i]) break;
      const timeObj = new Date(hourly.time[i]);
      const timeStr =
        i === currentHour
          ? "Now"
          : timeObj.toLocaleTimeString([], { hour: "numeric", hour12: true });
      const hCode = hourly.weather_code[i];
      const hIcon = this.getWeatherInfo(hCode, 1).icon;
      const hTemp = Math.round(hourly.temperature_2m[i]);
      const isNowClass = i === currentHour ? "now" : "";

      html += `
            <div class="hourly-item ${isNowClass}">
                <span class="hourly-time">${timeStr}</span>
                <div class="hourly-icon"><i class="fa-solid ${hIcon}"></i></div>
                <span class="hourly-temp">${hTemp}°</span>
            </div>
        `;
    }
    html += `</div></div>`;

    /***7days*****/

    html += `
    <div class="weather-section">
        <h3 class="weather-section-title"><i class="fa-solid fa-calendar-week"></i> 7-Day Forecast</h3>
        <div class="forecast-list">`;

    for (let i = 0; i < 7; i++) {
      const dDate = new Date(daily.time[i]);
      const dayName =
        i === 0
          ? "Today"
          : dDate.toLocaleDateString("en-US", { weekday: "short" });
      const dayNum = dDate.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
      });
      const dCode = daily.weather_code[i];
      const dInfo = this.getWeatherInfo(dCode, 1);
      const maxT = Math.round(daily.temperature_2m_max[i]);
      const minT = Math.round(daily.temperature_2m_min[i]);
      const precip = daily.precipitation_probability_max[i];
      const activeClass = i === 0 ? "today" : "";

      html += `
            <div class="forecast-day ${activeClass}">
                <div class="forecast-day-name">
                    <span class="day-label">${dayName}</span>
                    <span class="day-date">${dayNum}</span>
                </div>
                <div class="forecast-icon"><i class="fa-solid ${dInfo.icon}"></i></div>
                <div class="forecast-temps">
                    <span class="temp-max">${maxT}°</span>
                    <span class="temp-min">${minT}°</span>
                </div>
                <div class="forecast-precip">
                    ${precip > 0 ? `<i class="fa-solid fa-droplet"></i> <span>${precip}%</span>` : ""}
                </div>
            </div>
        `;
    }
    html += `</div></div>`;

    container.innerHTML = html;
  }
  /*=============sun============= */

  /****** calculate******/

  calculateLocalTime(isoTime, utcOffsetStr) {
    if (!isoTime) return "--:--";

    const date = new Date(isoTime);
    let offsetHours = 0;
    let offsetMinutes = 0;

    if (utcOffsetStr && utcOffsetStr !== "UTC") {
      const sign = utcOffsetStr.includes("-") ? -1 : 1;
      const cleanStr = utcOffsetStr
        .replace("UTC", "")
        .replace("+", "")
        .replace("-", "");
      const parts = cleanStr.split(":");
      if (parts.length >= 1) offsetHours = parseInt(parts[0]) * sign;
      if (parts.length >= 2) offsetMinutes = parseInt(parts[1]) * sign;
    }

    date.setUTCHours(date.getUTCHours() + offsetHours);
    date.setUTCMinutes(date.getUTCMinutes() + offsetMinutes);

    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC",
    });
  }

  updateSunTimesView(data, countryName, cityName, timezone) {
    const container = document.getElementById("sun-times-content");

    const selectElement = document.getElementById("global-country");
    const countryCode = selectElement
      ? selectElement.value.toLowerCase()
      : "eg";
    const cleanCityName =
      cityName && cityName !== "Select City" ? cityName : "";

    this.updateViewHeader(
      "sun-times-view",
      countryName,
      countryCode,
      cleanCityName,
    );

    if (!container) return;
    container.innerHTML = "";

    if (!data || data.status !== "OK") {
      this.renderEmptyState(
        container,
        "fa-solid fa-sun",
        "No City Selected",
        "Select a city from the dashboard to see sunrise, sunset, and golden hour times.",
      );
      return;
    }

    const res = data.results;
    const dateObj = new Date();
    const dateStr = dateObj.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const dayStr = dateObj.toLocaleDateString("en-US", { weekday: "long" });

    /****time****** */
    const t = (time) => this.calculateLocalTime(time, timezone);
    const dawn = t(res.civil_twilight_begin);
    const sunrise = t(res.sunrise);
    const noon = t(res.solar_noon);
    const sunset = t(res.sunset);
    const dusk = t(res.civil_twilight_end);

    /**length day*** */

    const dayLenSec = res.day_length;
    const h = Math.floor(dayLenSec / 3600);
    const m = Math.floor((dayLenSec % 3600) / 60);
    const dayLenStr = `${h}h ${m}m`;

    const percent = (dayLenSec / 86400) * 100;

    const darkSec = 86400 - dayLenSec;
    const darkH = Math.floor(darkSec / 3600);
    const darkM = Math.floor((darkSec % 3600) / 60);

    /********html**************/

    container.innerHTML = `
        <div class="sun-location-card">
            <div class="sun-loc-info">
                <h2><i class="fa-solid fa-location-dot"></i> ${cleanCityName || countryName}</h2>
                <p>Sun times calculated for this location</p>
            </div>
            <div class="sun-loc-date">
                <span class="date">${dateStr}</span>
                <span class="day">${dayStr}</span>
            </div>
        </div>

        <div class="sun-times-grid">
            <div class="sun-time-card dawn">
                <div class="icon"><i class="fa-solid fa-moon"></i></div>
                <div class="label">Dawn</div>
                <div class="time">${dawn}</div>
                <div class="sub-label">Civil Twilight</div>
            </div>
            <div class="sun-time-card sunrise">
                <div class="icon"><i class="fa-solid fa-sun"></i></div>
                <div class="label">Sunrise</div>
                <div class="time">${sunrise}</div>
                <div class="sub-label">Golden Hour Start</div>
            </div>
            <div class="sun-time-card noon">
                <div class="icon"><i class="fa-solid fa-sun"></i></div>
                <div class="label">Solar Noon</div>
                <div class="time">${noon}</div>
                <div class="sub-label">Sun at Highest</div>
            </div>
            <div class="sun-time-card sunset">
                <div class="icon"><i class="fa-solid fa-sun"></i></div>
                <div class="label">Sunset</div>
                <div class="time">${sunset}</div>
                <div class="sub-label">Golden Hour End</div>
            </div>
            <div class="sun-time-card dusk">
                <div class="icon"><i class="fa-solid fa-moon"></i></div>
                <div class="label">Dusk</div>
                <div class="time">${dusk}</div>
                <div class="sub-label">Civil Twilight</div>
            </div>
            <div class="sun-time-card daylight">
                <div class="icon"><i class="fa-solid fa-hourglass-half"></i></div>
                <div class="label">Day Length</div>
                <div class="time">${dayLenStr}</div>
                <div class="sub-label">Total Daylight</div>
            </div>
        </div>
        
        <div class="day-length-card">
            <h3><i class="fa-solid fa-chart-pie"></i> Daylight Distribution</h3>
            <div class="day-progress">
                <div class="day-progress-bar">
                    <div class="day-progress-fill" style="width: ${percent}%"></div>
                </div>
            </div>
            <div class="day-length-stats">
                <div class="day-stat">
                    <div class="value">${dayLenStr}</div>
                    <div class="label">Daylight</div>
                </div>
                <div class="day-stat">
                    <div class="value">${percent.toFixed(1)}%</div>
                    <div class="label">of 24 Hours</div>
                </div>
                <div class="day-stat">
                    <div class="value">${darkH}h ${darkM}m</div>
                    <div class="label">Darkness</div>
                </div>
            </div>
        </div>
    `;
  }
  /*=============currency========= */

  /***dropdwan****** */

  populateCurrencyDropdowns(rates, defaultFrom = "USD", defaultTo = "EGP") {
    const fromSelect = document.getElementById("currency-from");
    const toSelect = document.getElementById("currency-to");

    if (!fromSelect || !toSelect || !rates) return;

    const sortedCodes = Object.keys(rates).sort();
    const optionsHtml = sortedCodes
      .map((code) => `<option value="${code}">${code}</option>`)
      .join("");

    fromSelect.innerHTML = optionsHtml;
    toSelect.innerHTML = optionsHtml;

    if (rates[defaultFrom]) fromSelect.value = defaultFrom;
    if (rates[defaultTo]) toSelect.value = defaultTo;
  }

  /***display****** */

  displayConversionResult(amount, from, to, result, rate, date) {
    const resultBox = document.getElementById("currency-result");
    if (!resultBox) return;

    resultBox.style.display = "block";

    resultBox.innerHTML = `
      <div class="conversion-display">
        <div class="conversion-from">
          <span class="amount">${parseFloat(amount).toFixed(2)}</span>
          <span class="currency-code">${from}</span>
        </div>
        <div class="conversion-equals"><i class="fa-solid fa-equals"></i></div>
        <div class="conversion-to">
          <span class="amount">${parseFloat(result).toFixed(2)}</span>
          <span class="currency-code">${to}</span>
        </div>
      </div>
      <div class="exchange-rate-info">
        <p>1 ${from} = ${rate} ${to}</p>
        <small>Last updated: ${date}</small>
      </div>
    `;
  }

  /****convert******* */
  updateQuickConvertGrid(base, rates) {
    const grid = document.getElementById("popular-currencies");
    if (!grid || !rates) return;

    const popularCodes = [
      "EUR",
      "GBP",
      "EGP",
      "AED",
      "SAR",
      "JPY",
      "CAD",
      "INR",
    ];

    grid.innerHTML = popularCodes
      .map((code) => {
        if (!rates[code]) return "";

        const rateVal = rates[code].toFixed(2);
        const flagCode = code.slice(0, 2).toLowerCase();

        return `
        <div class="popular-currency-card" onclick="window.ui.setCurrencyTo('${code}')">
          <img src="https://flagcdn.com/w40/${flagCode}.png" alt="${code}" class="flag">
          <div class="info">
            <div class="code">${code}</div>
          </div>
          <div class="rate">${rateVal}</div>
        </div>
      `;
      })
      .join("");
  }

  setCurrencyTo(code) {
    const toSelect = document.getElementById("currency-to");
    if (toSelect) {
      toSelect.value = code;
      document.getElementById("convert-btn").click();
    }
  }
  /*====================plans====================*/

  getSavedPlans() {
    return JSON.parse(localStorage.getItem("wanderlust_plans")) || [];
  }

  /**counter******/

  updateSidebarBadge() {
    const plans = this.getSavedPlans();
    const count = plans.length;

   
    const dashboardStat = document.getElementById("stat-saved");
    if (dashboardStat) {
      dashboardStat.textContent = count;
    }

    const sidebarBadge = document.getElementById("plans-count");
    if (sidebarBadge) {
      sidebarBadge.textContent = count;

      if (count > 0) {
        sidebarBadge.classList.remove("hidden");
      } else {
        sidebarBadge.classList.add("hidden");
      }
    }
  }

  /**save action***/

  togglePlan(btn, plan) {
    let plans = this.getSavedPlans();
    const exists = plans.some((p) => p.id === plan.id);

    if (exists) {
      this.showToast("Already saved!", "info");
      btn.classList.add("saved");
      const icon = btn.querySelector("i");
      if (icon) {
        icon.classList.remove("fa-regular");
        icon.classList.add("fa-solid");
      }
    } else {
      plans.push(plan);
      localStorage.setItem("wanderlust_plans", JSON.stringify(plans));

      btn.classList.add("saved");
      const icon = btn.querySelector("i");
      if (icon) {
        icon.classList.remove("fa-regular");
        icon.classList.add("fa-solid");
      }

      this.showToast("Saved to My Plans!", "success");
      this.updateSidebarBadge();
    }
  }

  renderSavedPlans(filter = "all") {
    const container = document.getElementById("plans-content");
    const filterContainer = document.querySelector(".plans-filter-bar");

    const plans = this.getSavedPlans();
    const counts = {
      all: plans.length,
      holiday: plans.filter((p) => p.type === "holiday").length,
      event: plans.filter((p) => p.type === "event").length,
      weekend: plans.filter(
        (p) => p.type === "weekend" || p.type === "longweekend",
      ).length,
    };

    if (filterContainer) {
      const allCount = document.getElementById("filter-all-count");
      if (allCount) allCount.textContent = counts.all;

      const holCount = document.getElementById("filter-holiday-count");
      if (holCount) holCount.textContent = counts.holiday;

      const evtCount = document.getElementById("filter-event-count");
      if (evtCount) evtCount.textContent = counts.event;

      const lwCount = document.getElementById("filter-lw-count");
      if (lwCount) lwCount.textContent = counts.weekend;

      filterContainer.querySelectorAll(".plan-filter").forEach((btn) => {
        btn.classList.remove("active");
        if (btn.dataset.filter === filter) btn.classList.add("active");
      });
    }

    if (!container) return;

    const filteredPlans =
      filter === "all"
        ? plans
        : plans.filter((p) =>
            p.type === "weekend" && filter === "longweekend"
              ? true
              : p.type === filter,
          );

    if (filteredPlans.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
            <h3>No Saved Plans Yet</h3>
            <p>Start exploring and save holidays, events, or long weekends you like!</p>
            <button class="btn-primary" onclick="document.querySelector('[data-view=\\'dashboard\\']').click()">
                <i class="fa-solid fa-compass"></i> Start Exploring
            </button>
        </div>
      `;
      return;
    }

    container.innerHTML = filteredPlans
      .map((plan) => {
        const typeClass = plan.type === "weekend" ? "longweekend" : plan.type;
        const typeLabel = plan.type === "weekend" ? "Long Weekend" : plan.type;

        return `
        <div class="plan-card">
            <span class="plan-card-type ${typeClass}">
                ${typeLabel}
            </span>
            
            <div class="plan-card-content">
                <h4>${plan.title}</h4>
                
                <div class="plan-card-details">
                    <div><i class="fa-regular fa-calendar"></i> ${plan.date}</div>
                    ${plan.subtitle ? `<div><i class="${plan.type === "event" ? "fa-solid fa-location-dot" : "fa-solid fa-circle-info"}"></i> ${plan.subtitle}</div>` : ""}
                </div>
                
                <div class="plan-card-actions">
                    <button class="btn-plan-remove" onclick="window.ui.removePlan('${plan.id}')">
                        <i class="fa-solid fa-trash"></i> Remove
                    </button>
                </div>
            </div>
        </div>
        `;
      })
      .join("");
  }

  /************moodel*******/

  initCustomModal() {
    if (document.getElementById("custom-modal")) return;
    const html = `
      <div id="custom-modal" class="custom-modal-overlay">
        <div class="custom-modal-box">
           <div id="modal-icon-container"></div>
           <h2 id="modal-title" class="modal-title"></h2>
           <p id="modal-text" class="modal-text"></p>
           <div id="modal-actions" class="modal-actions"></div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", html);
  }

  showConfirmModal(title, text, confirmBtnText, onConfirm) {
    this.initCustomModal();
    const modal = document.getElementById("custom-modal");

    document.getElementById("modal-icon-container").innerHTML =
      `<div class="modal-icon-wrapper modal-icon-warning"><i class="fa-solid fa-exclamation"></i></div>`;

    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-text").textContent = text;

    const actions = document.getElementById("modal-actions");

    actions.innerHTML = `
        <button id="modal-yes-btn" class="modal-btn btn-confirm-red">${confirmBtnText}</button>
        <button id="modal-cancel-btn" class="modal-btn btn-cancel-gray">Cancel</button>
    `;

    modal.classList.add("active");

    document.getElementById("modal-yes-btn").onclick = () => {
      modal.classList.remove("active");
      setTimeout(() => onConfirm(), 200);
    };
    document.getElementById("modal-cancel-btn").onclick = () => {
      modal.classList.remove("active");
    };
  }

  showSuccessModal(title, text) {
    this.initCustomModal();
    const modal = document.getElementById("custom-modal");

    document.getElementById("modal-icon-container").innerHTML =
      `<div class="modal-icon-wrapper modal-icon-success"><i class="fa-solid fa-check"></i></div>`;

    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-text").textContent = text;
    document.getElementById("modal-actions").innerHTML = "";

    modal.classList.add("active");
    setTimeout(() => {
      modal.classList.remove("active");
    }, 2000);
  }

  /****clearall******/
  clearAllPlans() {
    this.showConfirmModal(
      "Clear All Plans?",
      "This will permanently delete all your saved plans. This action cannot be undone!",
      "Yes, clear all!",
      () => {
        localStorage.removeItem("wanderlust_plans");
        this.updateSidebarBadge();
        this.renderSavedPlans();

        document
          .querySelectorAll(".holiday-action-btn, .event-card-save")
          .forEach((btn) => {
            btn.style.color = "";
            const icon = btn.querySelector("i");
            if (icon) icon.className = "fa-regular fa-heart";
          });
        document.querySelectorAll(".btn-event").forEach((btn) => {
          btn.innerHTML = `<i class="fa-regular fa-heart"></i> Save`;
        });

        this.showSuccessModal("Cleared!", "All your plans have been removed.");
      },
    );
  }

  /****remove***** */
  removePlan(id) {
    this.showConfirmModal(
      "Remove Plan?",
      "Are you sure you want to remove this plan?",
      "Yes, remove it!",
      () => {
        let plans = this.getSavedPlans();
        plans = plans.filter((p) => p.id !== id);
        localStorage.setItem("wanderlust_plans", JSON.stringify(plans));

        this.updateSidebarBadge();
        this.renderSavedPlans();

        const relatedBtns = document.querySelectorAll(
          `button[onclick*='${id}']`,
        );
        relatedBtns.forEach((btn) => {
          btn.style.color = "";
          btn.classList.remove("saved");
          if (btn.classList.contains("btn-event")) {
            btn.innerHTML = `<i class="fa-regular fa-heart"></i> Save`;
          } else {
            const icon = btn.querySelector("i");
            if (icon) icon.className = "fa-regular fa-heart";
          }
        });

        this.showSuccessModal("Removed!", "The plan has been removed.");
      },
    );
  }

  /****repeat fun****/
  updateViewHeader(viewId, countryName, countryCode, cityName = "") {
    const selectionBadge = document.querySelector(
      `#${viewId} .current-selection-badge`,
    );
    const viewHeaderSelection = document.querySelector(
      `#${viewId} .view-header-selection`,
    );

    if (selectionBadge && viewHeaderSelection) {
      viewHeaderSelection.style.display = "flex";

      const year = document.getElementById("global-year").value || "2026";
      const nameStr =
        typeof countryName === "object" ? countryName.common : countryName;

      const isCityView =
        viewId === "events-view" ||
        viewId === "weather-view" ||
        viewId === "sun-times-view";

      let extraContent = "";

      if (isCityView) {
        const displayCity =
          cityName && cityName !== "Select City" ? cityName : "";
        extraContent = `<span class="selection-city">${displayCity}</span>`;
      } else {
        extraContent = `<span class="selection-year">${year}</span>`;
      }

      selectionBadge.innerHTML = `
            <img src="https://flagcdn.com/w40/${countryCode.toLowerCase()}.png" class="selection-flag">
            <span style="font-weight: 700;">${nameStr}</span>
            ${extraContent}
        `;
    }
  }
  /****save****/

  renderSaveButton(id, planDataJson, extraClass = "") {
    const plans = this.getSavedPlans();
    const isSaved = plans.some((p) => p.id === id);

    const btnClass = isSaved ? `${extraClass} saved` : extraClass;
    const iconClass = isSaved ? "fa-solid fa-heart" : "fa-regular fa-heart";

    return `
      <button class="${btnClass}" 
              data-id="${id}" 
              onclick='window.ui.togglePlan(this, ${planDataJson})'>
          <i class="${iconClass}"></i>
      </button>
    `;
  }

  /***empty state****/

  renderEmptyState(container, iconClass, title, message) {
    container.innerHTML = `
      <div class="empty-state-container">
         <i class="${iconClass}"></i>
         <h3>${title}</h3>
         <p>${message}</p>
      </div>`;
  }
  /******notifications**********/

  showToast(message, type = "success") {
    let icon = "";
    let cssClass = "custom-toast";

    switch (type) {
      case "success":
        icon = '<i class="fa-solid fa-circle-check"></i>';
        cssClass += " success";
        break;
      case "info":
        icon = '<i class="fa-solid fa-circle-info"></i>';
        cssClass += " info";
        break;
      case "explore":
        icon = '<i class="fa-solid fa-circle-check"></i>';
        cssClass += " explore";
        break;
      default:
        icon = '<i class="fa-solid fa-circle-check"></i>';
        cssClass += " success";
    }

    const toast = document.createElement("div");
    toast.className = cssClass;
    toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
            <div style="font-size: 1.2rem;">${icon}</div>
            <span style="font-weight: 600; font-size: 0.95rem;">${message}</span>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fa-solid fa-xmark"></i>
        </button>
    `;

    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    container.innerHTML = "";
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentElement) toast.remove();
    }, 3000);
  }
}
