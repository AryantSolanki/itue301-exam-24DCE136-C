const express = require("express");

const auth = require("../middleware/auth");
const Parcel = require("../models/Parcel");

const router = express.Router();

const generateTrackingId = () =>
    `SP${Date.now().toString(36).toUpperCase()}${Math.random()
        .toString(36)
        .slice(2, 7)
        .toUpperCase()}`;

router.post("/", auth, async (req, res) => {
    try {
        const { originHub, destinationCity, weightKg, serviceType } = req.body;
        const weight = Number(weightKg);

        if (
            !originHub ||
            !destinationCity ||
            !Number.isFinite(weight) ||
            weight < 0.1 ||
            weight > 30
        ) {
            return res.status(400).json({
                message: "Please provide valid parcel details"
            });
        }

        if (!["standard", "express"].includes(serviceType)) {
            return res.status(400).json({
                message: "Service type must be standard or express"
            });
        }

        const charge = Math.round(
            (50 + 20 * weight) *
                (serviceType === "express" ? 1.5 : 1)
        );

        const parcel = await Parcel.create({
            customer: req.user.id,
            trackingId: generateTrackingId(),
            originHub,
            destinationCity,
            weightKg: weight,
            serviceType,
            charge,
            status: "booked"
        });

        return res.status(201).json({ parcel });
    } catch (error) {
        return res.status(500).json({
            message: "Unable to book the parcel"
        });
    }
});

router.get("/my", auth, async (req, res) => {
    try {
        const parcels = await Parcel.find({ customer: req.user.id })
            .sort({ createdAt: -1 });

        return res.json({ parcels });
    } catch (error) {
        return res.status(500).json({
            message: "Unable to load parcels"
        });
    }
});

router.patch("/:id/cancel", auth, async (req, res) => {
    try {
        const parcel = await Parcel.findOne({
            _id: req.params.id,
            customer: req.user.id
        });

        if (!parcel) {
            return res.status(404).json({
                message: "Parcel not found"
            });
        }

        if (parcel.status !== "booked") {
            return res.status(400).json({
                message: "Only booked parcels can be cancelled"
            });
        }

        parcel.status = "cancelled";
        await parcel.save();

        return res.json({ parcel });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid parcel ID"
            });
        }

        return res.status(500).json({
            message: "Unable to cancel the parcel"
        });
    }
});

module.exports = router;
