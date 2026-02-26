const jwt = require("jsonwebtoken");
const User = require("../model/user.model");

module.exports = async function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [, token] = header.split(" ");

    if (!token) return res.status(401).json({ message: "Missing token" });
    if (!process.env.JWT_SECRET)
      return res.status(500).json({ message: "JWT_SECRET is not configured" });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select("_id email isVerified");
    if (!user) return res.status(401).json({ message: "Invalid token" });

    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
};
