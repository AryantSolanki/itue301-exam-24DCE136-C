const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");

const generateTrackingId = () =>
    `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

const bookParcel = async (req, res, next) => {
    try {
        const {
            originHubId,
            originHub,
            destinationCity,
            weightKg,
            serviceType
        } = req.body;

        let hub;

        if (originHubId) {
            hub = await Hub.findById(originHubId);
        } else if (typeof originHub === "string" && originHub.trim()) {
            const originName = originHub.trim();
            hub = await Hub.findOne({
                $or: [
                    { name: originName },
                    { city: originName }
                ]
            });
        }

        if (!hub) {
            return res.status(400).json({
                success: false,
                message: "Origin hub does not exist"
            });
        }

        if (!hub.isOperational) {
            return res.status(400).json({
                success: false,
                message: "Origin hub is not operational"
            });
        }

        const charge = Math.round(
            (50 + 20 * weightKg) *
                (serviceType === "express" ? 1.5 : 1)
        );

        const parcel = await Parcel.create({
            customerId: req.user.id,
            trackingId: generateTrackingId(),
            originHubId: hub._id,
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
        const parcels = await Parcel.find({ customerId: req.user.id })
            .populate("originHubId", "name city")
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

        if (String(parcel.customerId) !== String(req.user.id)) {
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

        const FLOW = [
            "booked",
            "in-transit",
            "out-for-delivery",
            "delivered"
        ];
        const newStatus = req.body.status;
        const currentIndex = FLOW.indexOf(parcel.status);
        const newIndex = FLOW.indexOf(newStatus);

        if (
            currentIndex === -1 ||
            newIndex !== currentIndex + 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Status can only move forward one step"
            });
        }

        parcel.status = newStatus;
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
