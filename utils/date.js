// Date utility functions for ICS file generation
// Note: These are optional utilities. The main functionality is in background.js

/**
 * Converts various date formats to ISO 8601
 * @param {string|Date} date - Date input
 * @returns {string} ISO 8601 formatted date string
 */
function toISO8601(date) {
  if (date instanceof Date) {
    return date.toISOString();
  }
  
  if (typeof date === 'string') {
    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) {
      throw new Error(`Invalid date string: ${date}`);
    }
    return parsed.toISOString();
  }
  
  throw new Error('Invalid date input');
}

/**
 * Parses natural language date strings (with help from AI)
 * This is a placeholder - actual parsing would be done by the LLM
 * @param {string} dateStr - Natural language date string
 * @returns {string} ISO 8601 formatted date
 */
function parseNaturalDate(dateStr) {
  // This function is mainly for reference
  // The actual parsing is done by OpenAI in the background script
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    throw new Error(`Could not parse date: ${dateStr}`);
  }
  return date.toISOString();
}

/**
 * Adds duration to a date
 * @param {string} startDate - ISO 8601 start date
 * @param {number} hours - Hours to add
 * @returns {string} ISO 8601 end date
 */
function addHours(startDate, hours) {
  const date = new Date(startDate);
  date.setHours(date.getHours() + hours);
  return date.toISOString();
}

/**
 * Gets current date/time in ISO 8601 format
 * @returns {string} Current date/time
 */
function now() {
  return new Date().toISOString();
}

