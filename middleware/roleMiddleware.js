/**
 * Robust role check middleware:
 * - Accepts req.user.role (string or object with .name)
 * - Accepts req.user.roles (array of strings or objects)
 * - Case-insensitive
 */
const normalizeRole = (v) => {
  if (!v) return null;
  if (typeof v === "string") return v.trim().toLowerCase();
  if (typeof v === "object") {
    if (v.name) return v.name.toString().trim().toLowerCase();
    if (v.role) return v.role.toString().trim().toLowerCase();
  }
  return null;
};

const userHasAnyRole = (user, allowedRoles) => {
  if (!user) return false;
  const wanted = allowedRoles.map((r) =>
    r ? r.toString().trim().toLowerCase() : r
  );

  // single role field (string or object)
  const single = normalizeRole(
    user.role ?? user.roleName ?? user.role?.name ?? user.role?.role
  );
  // roles array
  let userRoles = [];
  if (Array.isArray(user.roles))
    userRoles = user.roles.map(normalizeRole).filter(Boolean);
  // also include possible single
  if (single) userRoles.push(single);

  // remove duplicates
  userRoles = Array.from(new Set(userRoles));

  // debug: print what we will compare
  console.log(
    "roleMiddleware debug - wantedRoles:",
    wanted,
    "userRoles:",
    userRoles
  );

  return userRoles.some((ur) => wanted.includes(ur));
};

export const restrictTo =
  (...roles) =>
  (req, res, next) => {
    console.log("roleMiddleware.restrictTo - req.user (raw):", req.user);
    if (!req.user)
      return res.status(401).json({ message: "Not authenticated" });

    if (!userHasAnyRole(req.user, roles)) {
      console.log(
        "roleMiddleware.restrictTo - FAILED allowed:",
        roles,
        "user.role:",
        req.user.role,
        "user.roles:",
        req.user.roles
      );
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };

// aliases for existing imports
export const authorize = (...roles) => restrictTo(...roles);
export const authorizeRoles = (...roles) => restrictTo(...roles);
export const requireRole = (...roles) => restrictTo(...roles);
