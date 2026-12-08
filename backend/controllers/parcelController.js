const Parcel = require("../models/Parcel");

const generateTrackingId = () =>
    `SP${Date.now().toString(36).toUpperCase()}${Math.random()
        .toString(36)
        .slice(2, 7)
        .toUpperCase()}`;

const bookParcel = async (req, res, next) => {
    try {
        const { originHub, destinationCity, weightKg, serviceType } = req.body;

        if (typeof originHub !== "string" || !originHub.trim()) {
            return res.status(400).json({
                success: false,
                message: "originHub is required"
            });
        }

        const charge = Math.round(
            (50 + 20 * weightKg) *
                (serviceType === "express" ? 1.5 : 1)
        );

        const parcel = await Parcel.create({
            customer: req.user.id,
            trackingId: generateTrackingId(),
            originHub: originHub.trim(),
            destinationCity,
            weightKg,
            serviceType,
            charge
        });

        return res.status(201).json({
            success: true,
            parcel,
            trackingId: parcel.trackingId
        });
    } catch (error) {
        return next(error);
    }
};

const getMyParcels = async (req, res, next) => {
    try {
        const parcels = await Parcel.find({ customer: req.user.id })
            .sort({ createdAt: -1 });

        return res.json({ success: true, parcels });
    } catch (error) {
        return next(error);
    }
};

const cancelParcel = async (req, res, next) => {
    try {
        const parcel = await Parcel.findById(req.params.id);

        if (!parcel) {
            return res.status(404).json({
                success: false,
                message: "Parcel not found"
            });
        }

        if (String(parcel.customer) !== String(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "You can only cancel your own parcels"
            });
        }

        if (parcel.status !== "booked") {
            return res.status(400).json({
                success: false,
                message: "Only booked parcels can be cancelled"
            });
        }

        parcel.status = "cancelled";
        await parcel.save();

        return res.json({ success: true, parcel });
    } catch (error) {
        return next(error);
    }
};

const updateParcelStatus = async (req, res, next) => {
    try {
        const parcel = await Parcel.findById(req.params.id);

        if (!parcel) {
            return res.status(404).json({
                success: false,
                message: "Parcel not found"
            });
        }

        const nextStatus = {
            booked: "in-transit",
            "in-transit": "out-for-delivery",
            "out-for-delivery": "delivered"
        };

        if (!nextStatus[parcel.status]) {
            return res.status(400).json({
                success: false,
                message: "Parcel status cannot be advanced"
            });
        }

        parcel.status = nextStatus[parcel.status];
        await parcel.save();

        return res.json({ success: true, parcel });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    bookParcel,
    getMyParcels,
    cancelParcel,
    updateParcelStatus
};
