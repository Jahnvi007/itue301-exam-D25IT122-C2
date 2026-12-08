// authorize("doctor") or authorize("doctor", "admin"): must run AFTER authGuard
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "You are not allowed to do this" });
    }
    next();
  };
}

export default authorize;