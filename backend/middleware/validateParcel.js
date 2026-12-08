const validateParcel = (req, res, next) => {
    const {
        destinationCity,
        weightKg,
        serviceType,
        originHubId,
        originHub
    } = req.body;
    const weight = Number(weightKg);

    if (!originHubId && (!originHub || !String(originHub).trim())) {
        return res.status(400).json({
            success: false,
            message: "originHubId or originHub is required"
        });
    }

    if (typeof destinationCity !== "string" || !destinationCity.trim()) {
        return res.status(400).json({
            success: false,
            message: "destinationCity is required"
        });
    }

    if (typeof weightKg !== "number" && typeof weightKg !== "string") {
        return res.status(400).json({
            success: false,
            message: "weightKg must be a number"
        });
    }

    if (!Number.isFinite(weight) || weight < 0.1 || weight > 30) {
        return res.status(400).json({
            success: false,
            message: "weightKg must be a number between 0.1 and 30"
        });
    }

    if (!["standard", "express"].includes(serviceType)) {
        return res.status(400).json({
            success: false,
            message: "serviceType must be standard or express"
        });
    }

    req.body.weightKg = weight;
    req.body.destinationCity = destinationCity.trim();
    return next();
};

module.exports = validateParcel;
