const TIME_ZONE = "Europe/Warsaw";

const todayInPoland = () => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());

const currentHourInPoland = () => {
    const hour = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", hourCycle: "h23" }).format(new Date());
    return `${todayInPoland()}T${hour}:00`;
};

const isValidDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

module.exports = { TIME_ZONE, todayInPoland, currentHourInPoland, isValidDate };
