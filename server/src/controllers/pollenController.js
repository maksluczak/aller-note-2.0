const pollenService = require("../services/pollenService");
const { idSchema } = require("../validation/validationSchemas");

const getPollen = async (req, res) => {
    const { id } = idSchema.parse(req.params);
    const pollen = await pollenService.getPollen(id);
    res.json(pollen);
};

module.exports = {
    getPollen
};
