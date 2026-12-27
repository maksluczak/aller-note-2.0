const Location = require("../models/Location");
const AppError = require("../utils/AppError");

const DEFAULT_LOCATION = "Małopolskie";

const findLocation = async (locationId) => {
    const location = await Location.findById(locationId);
    if (!location) {
        throw new AppError(404, "locations.not_found");
    }
    return location;
};

const getDefaultLocation = async () => {
    const location = await Location.findOne({ name: DEFAULT_LOCATION });
    if (!location) {
        throw new AppError(404, "locations.not_found");
    }
    return location;
};

const getLocations = () =>
    Location.find().collation({ locale: "pl" }).sort({ name: 1 });

const updateLocation = async (locationId, data) => {
    const location = await findLocation(locationId);

    if (await Location.exists({ name: data.name, _id: { $ne: location._id } })) {
        throw new AppError(409, "locations.name_taken");
    }

    location.set(data);
    return location.save();
};

module.exports = {
    DEFAULT_LOCATION,
    findLocation,
    getDefaultLocation,
    getLocations,
    updateLocation
};
