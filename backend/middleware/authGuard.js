import jwt from "jsonwebtoken";

function authGuard(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication token is missing",
    });
  }

  const token = authorization.slice("Bearer ".length);
  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  req.user = { id: decoded.id, role: decoded.role };
  return next();
}

export default authGuard;
