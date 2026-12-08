require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");
const authRoutes = require("./routes/auth");
const parcelRoutes = require("./routes/parcels");
const hubRoutes = require("./routes/hubs");
const Hub = require("./models/Hub");

const app = express();

app.use(requestLogger);
app.use(express.json());
app.use(cors());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/parcels", parcelRoutes);
app.use("/api/v1/hubs", hubRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

app.use((error, req, res, next) => {
    let statusCode = error.statusCode || 500;
    let message = "Internal server error";

    if (error.name === "CastError") {
        statusCode = 400;
        message = "Invalid ObjectId";
    } else if (error.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(error.errors).map((item) => item.message);
    } else if (error.code === 11000) {
        statusCode = 409;
        message = "Duplicate key: this value already exists";
    } else if (error.statusCode) {
        message = error.message;
    }

    res.status(statusCode).json({
        success: false,
        message
    });
});

const PORT = process.env.PORT || 5000;

connectDB()
    .then(async () => {
        const hubCount = await Hub.countDocuments();

        if (hubCount === 0) {
            await Hub.insertMany([
                { name: "Ahmedabad Hub", city: "Ahmedabad", pincode: "380001" },
                { name: "Mumbai Hub", city: "Mumbai", pincode: "400001" },
                { name: "Delhi Hub", city: "Delhi", pincode: "110001", isOperational: false }
            ]);
        }

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });
