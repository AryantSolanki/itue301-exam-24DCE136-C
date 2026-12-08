const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Authentication required" });
    }

    try {
        const token = authorization.split(" ")[1];
        req.user = jwt.verify(
            token,
            process.env.JWT_SECRET || "swiftparcel-local-development-secret"
        );
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

module.exports = auth;
