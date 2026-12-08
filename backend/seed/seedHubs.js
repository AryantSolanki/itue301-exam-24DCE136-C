require("dotenv").config();

const mongoose = require("mongoose");
const Hub = require("../models/Hub");

const hubs = [
    { name: "Ahmedabad Hub", city: "Ahmedabad", pincode: "380001", isOperational: true },
    { name: "Mumbai Hub", city: "Mumbai", pincode: "400001", isOperational: true },
    { name: "Delhi Hub", city: "Delhi", pincode: "110001", isOperational: false }
];

const seed = async () => {
    await mongoose.connect(
        process.env.MONGO_URI ||
        process.env.MONGODB_URI
    );

    for (const hub of hubs) {
        await Hub.findOneAndUpdate(
            { name: hub.name },
            hub,
            { upsert: true, runValidators: true, returnDocument: "after" }
        );
    }

    console.log("Seeded 3 hubs.");
    await mongoose.disconnect();
};

seed().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
