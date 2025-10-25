import jwt from "jsonwebtoken";
// changed: use the actual model filename (common name is userModel.js)
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    let token;
    const authHeader = req.headers.authorization || req.headers.Authorization;

    // robust token extraction
    if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ message: "No token, not authorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res
        .status(401)
        .json({ message: "User not found, not authorized" });
    }

    req.user = user;
    console.log("authMiddleware.protect - req.user:", {
      id: req.user._id?.toString?.(),
      email: req.user.email,
      role: req.user.role,
    });

    next();
  } catch (err) {
    console.error("authMiddleware.protect error:", err.message);
    return res.status(401).json({ message: "Token failed" });
  }
};

// add this admin middleware
export const admin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const role = (req.user.role || "").toString().toLowerCase();
  if (role === "admin") return next();

  return res.status(403).json({ message: "Forbidden" });
};
