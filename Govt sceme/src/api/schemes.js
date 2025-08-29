// src/api/schemes.js
const API_KEY = "579b464db66ec23bdd0000018c9c315a5287474f5d46cb94082403c9";

export async function fetchSchemes(resourceId, state, sector, limit = 20, offset = 0) {
  let url = `https://api.data.gov.in/resource/${resourceId}?api-key=${API_KEY}&format=json&limit=${limit}&offset=${offset}`;

  if (state) url += `&filters[state]=${encodeURIComponent(state)}`;
  if (sector) url += `&filters[sector]=${encodeURIComponent(sector)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const data = await res.json();
    return data.records || [];
  } catch (err) {
    console.error("Failed to fetch schemes:", err);
    return [];
  }
}
