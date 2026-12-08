const Hub = require("../models/Hub");

const getHubs = async (req, res, next) => {
    try {
        const hubs = await Hub.find().sort({ name: 1 });
        return res.json({ success: true, hubs });
    } catch (error) {
        return next(error);
    }
};

const updateHub = async (req, res, next) => {
    try {
        const hub = await Hub.findById(req.params.id);

        if (!hub) {
            return res.status(404).json({
                success: false,
                message: "Hub not found"
            });
        }

        hub.isOperational = !hub.isOperational;
        await hub.save();

        return res.json({ success: true, hub });
    } catch (error) {
        return next(error);
    }
};

module.exports = { getHubs, updateHub };
