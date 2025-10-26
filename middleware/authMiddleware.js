import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    let token;
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ message: "No token, not authorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // accept several common id names in token payload
    const userId = decoded.id || decoded._id || decoded.userId || decoded.sub;
    console.log(
      "authMiddleware.protect - decoded token:",
      decoded,
      "using id:",
      userId
    );

    if (!userId) {
      return res.status(401).json({ message: "Token missing user id" });
    }

    // populate role in case role is stored as a ref
    const user = await User.findById(userId)
      .select("-password")
      .populate("role");
    if (!user) {
      return res
        .status(401)
        .json({ message: "User not found, not authorized" });
    }

    // normalize role fields so roleMiddleware sees them reliably
    // if role is an object with .name (populated), set role string too
    let normalizedRole = null;
    if (user.role) {
      if (typeof user.role === "string") normalizedRole = user.role;
      else if (typeof user.role === "object" && user.role.name)
        normalizedRole = user.role.name;
    }
    // attach user and convenient fields
    req.user = user;
    if (normalizedRole) req.user.role = normalizedRole;
    // also provide roles array if schema uses roles
    if (!req.user.roles && user.roles && Array.isArray(user.roles))
      req.user.roles = user.roles;

    console.log("authMiddleware.protect - req.user (sent to routes):", {
      id: req.user._id?.toString?.(),
      email: req.user.email,
      role: req.user.role,
      roles: req.user.roles,
    });

    next();
  } catch (err) {
    console.error(
      "authMiddleware.protect error:",
      err && err.message ? err.message : err
    );
    return res.status(401).json({ message: "Token failed" });
  }
};

export const admin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Not authenticated" });
  const role = (req.user.role || "").toString().toLowerCase();
  if (role === "admin") return next();
  return res.status(403).json({ message: "Forbidden" });
};
