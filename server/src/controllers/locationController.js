const locationService = require("../services/locationService");

const getLocations = async (req, res) => {
    const locations = await locationService.getLocations();
    res.json(locations);
};

module.exports = {
    getLocations
};
