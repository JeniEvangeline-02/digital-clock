// =========================================================
// Digital Clock — Vanilla JavaScript
// Displays real-time IST (Asia/Kolkata) clock in HH:MM:SS
// Supports 12-hour (AM/PM) and 24-hour modes with smooth updates
// =========================================================

// DOM Elements
const hoursElement = document.getElementById("hours");
const minutesElement = document.getElementById("minutes");
const secondsElement = document.getElementById("seconds");
const periodElement = document.getElementById("period");
const dayNameElement = document.getElementById("day-name");
const fullDateElement = document.getElementById("full-date");
const timeDisplayElement = document.getElementById("time-display");

const btn12Hour = document.getElementById("btn-12h");
const btn24Hour = document.getElementById("btn-24h");

// Clock State
let is24HourFormat = false;

// Track previously displayed values so we only animate units that change
const previousValues = {
  hours: "",
  minutes: "",
  seconds: "",
  day: "",
  date: ""
};

// Reusable formatters locked to India Standard Time (Asia/Kolkata)
const istTimeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23"
});

const istDayFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  weekday: "long"
});

const istDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  month: "long",
  day: "numeric",
  year: "numeric"
});

/**
 * Pads single-digit numbers with a leading zero (e.g., 5 -> "05").
 * @param {number} value
 * @returns {string}
 */
function padZero(value) {
  return String(value).padStart(2, "0");
}

/**
 * Extracts clean IST hour, minute, and second numbers from a Date object.
 * @param {Date} date
 * @returns {{ hours24: number, minutes: number, seconds: number }}
 */
function getISTTimeParts(date) {
  const parts = istTimeFormatter.formatToParts(date);
  const partMap = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      partMap[part.type] = Number(part.value);
    }
  }

  // Some browsers format midnight as 24 in hour12: false; normalize to 0
  const rawHour = partMap.hour === 24 ? 0 : partMap.hour;

  return {
    hours24: rawHour,
    minutes: partMap.minute,
    seconds: partMap.second
  };
}

/**
 * Updates a time unit element and plays a subtle transition when its value changes.
 * @param {HTMLElement} element
 * @param {string} newValue
 * @param {keyof previousValues} key
 */
function updateTimeUnit(element, newValue, key) {
  if (previousValues[key] === newValue) {
    return;
  }

  element.textContent = newValue;

  // Trigger smooth CSS animation only after initial render
  if (previousValues[key] !== "") {
    element.classList.remove("is-updating");
    // Force reflow so the keyframe restarts cleanly
    void element.offsetWidth;
    element.classList.add("is-updating");
  }

  previousValues[key] = newValue;
}

/**
 * Reads the current time in IST and updates the DOM.
 */
function updateClock() {
  const now = new Date();
  const { hours24, minutes, seconds } = getISTTimeParts(now);

  let displayHours = hours24;
  const period = hours24 >= 12 ? "PM" : "AM";

  if (!is24HourFormat) {
    displayHours = hours24 % 12 || 12;
  }

  const formattedHours = padZero(displayHours);
  const formattedMinutes = padZero(minutes);
  const formattedSeconds = padZero(seconds);

  updateTimeUnit(hoursElement, formattedHours, "hours");
  updateTimeUnit(minutesElement, formattedMinutes, "minutes");
  updateTimeUnit(secondsElement, formattedSeconds, "seconds");

  // Update AM/PM badge visibility and text
  periodElement.textContent = period;
  periodElement.classList.toggle("is-hidden", is24HourFormat);
  periodElement.setAttribute("aria-hidden", String(is24HourFormat));

  // Keep semantic <time> attribute accurate
  timeDisplayElement.setAttribute(
    "datetime",
    `${padZero(hours24)}:${formattedMinutes}:${formattedSeconds}+05:30`
  );

  // Update day and date only when they change
  const currentDay = istDayFormatter.format(now);
  const currentDate = istDateFormatter.format(now);

  if (previousValues.day !== currentDay) {
    dayNameElement.textContent = currentDay;
    previousValues.day = currentDay;
  }

  if (previousValues.date !== currentDate) {
    fullDateElement.textContent = currentDate;
    previousValues.date = currentDate;
  }
}

/**
 * Switches between 12-hour and 24-hour clock modes.
 * @param {boolean} use24Hour
 */
function setTimeFormat(use24Hour) {
  is24HourFormat = use24Hour;

  btn12Hour.classList.toggle("is-active", !use24Hour);
  btn12Hour.setAttribute("aria-pressed", String(!use24Hour));

  btn24Hour.classList.toggle("is-active", use24Hour);
  btn24Hour.setAttribute("aria-pressed", String(use24Hour));

  updateClock();
}

// Event Listeners for 12H / 24H toggle buttons
btn12Hour.addEventListener("click", () => setTimeFormat(false));
btn24Hour.addEventListener("click", () => setTimeFormat(true));

// Initial render, then align updates to each second boundary
updateClock();
const msUntilNextSecond = 1000 - (Date.now() % 1000);
setTimeout(() => {
  updateClock();
  setInterval(updateClock, 1000);
}, msUntilNextSecond);
