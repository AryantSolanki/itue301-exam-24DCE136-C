const mongoose = require("mongoose");

const connectDB = async () => {
    await mongoose.connect(
        process.env.MONGO_URI ||
        process.env.MONGODB_URI
    );
};

module.exports = connectDB;
