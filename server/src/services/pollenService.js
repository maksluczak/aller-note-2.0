const AppError = require("../utils/AppError");
const { TIME_ZONE, currentHourInPoland } = require("../utils/dates");
const locationService = require("./locationService");

const OPEN_METEO_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const ALLERGENS = ["alder", "birch", "grass", "mugwort", "olive", "ragweed"];

const toLevel = (value) => {
    if (value <= 1) return 0;
    if (value < 50) return 1;
    return 2;
};

const fetchHourlyPollen = async (location) => {
    const params = new URLSearchParams({
        latitude: location.latitude,
        longitude: location.longitude,
        hourly: ALLERGENS.map((allergen) => `${allergen}_pollen`).join(","),
        timezone: TIME_ZONE,
        forecast_days: 1
    });

    try {
        const response = await fetch(`${OPEN_METEO_URL}?${params}`, { signal: AbortSignal.timeout(8000) });
        const data = await response.json();
        if (!response.ok || !data.hourly?.time) throw new Error(`Open-Meteo answered ${response.status}`);
        return data.hourly;
    } catch (err) {
        console.error("Pollen:", err.message);
        throw new AppError(502, "pollen.unavailable");
    }
};

const getPollen = async (locationId) => {
    const location = await locationService.findLocation(locationId);
    const hourly = await fetchHourlyPollen(location);

    const index = Math.max(0, hourly.time.indexOf(currentHourInPoland()));

    const allergens = ALLERGENS.map((key) => {
        const value = hourly[`${key}_pollen`]?.[index] ?? 0;
        return { key, value, level: toLevel(value) };
    });

    const strongest = allergens.reduce((max, allergen) => (allergen.value > max.value ? allergen : max));

    return {
        location: { id: location.id, name: location.name, nameLocative: location.nameLocative },
        time: hourly.time[index],
        allergens,
        dominant: strongest.level > 0 ? strongest.key : null
    };
};

module.exports = {
    getPollen
};
