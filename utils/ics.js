// ICS file generation utility
// Helper functions for creating ICS calendar files
// Note: These are optional utilities. The main functionality is in background.js
// These can be used if you want to modularize the code further

/**
 * Generates ICS content from event data
 * @param {Object} eventData - Event information
 * @param {string} eventData.title - Event title (required)
 * @param {string} [eventData.description] - Event description
 * @param {string} eventData.startDate - Start date in ISO 8601 format (required)
 * @param {string} [eventData.endDate] - End date in ISO 8601 format
 * @param {string} [eventData.location] - Event location
 * @returns {string} ICS file content
 */
function generateICS(eventData) {
  const { title, description, startDate, endDate, location } = eventData;

  if (!title || !startDate) {
    throw new Error('Missing required fields: title and startDate are required');
  }

  const now = new Date();
  const uid = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}@ics-maker`;

  const dtstart = formatICSDate(startDate);
  const dtend = formatICSDate(endDate || startDate);
  const dtstamp = formatICSDate(now.toISOString());

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ICS Maker//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${dtstart}`,
    `DTEND:${dtend}`,
    `SUMMARY:${escapeICS(title)}`,
  ];

  if (description) {
    lines.push(`DESCRIPTION:${escapeICS(description)}`);
  }

  if (location) {
    lines.push(`LOCATION:${escapeICS(location)}`);
  }

  lines.push('END:VEVENT');
  lines.push('END:VCALENDAR');

  return lines.join('\r\n');
}

/**
 * Formats a date string to ICS format (YYYYMMDDTHHmmssZ)
 * @param {string} dateStr - ISO 8601 date string
 * @returns {string} ICS formatted date
 */
function formatICSDate(dateStr) {
  const date = new Date(dateStr);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const seconds = String(date.getUTCSeconds()).padStart(2, '0');
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

/**
 * Escapes text for ICS format
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeICS(text) {
  if (!text) return '';
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

