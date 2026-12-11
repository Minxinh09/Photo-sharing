const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "photo-sharing-secret-key";
const revokedTokens = new Set();

function extractToken(request) {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.split(" ")[1];
}

function verifyToken(request, response, next) {
  const token = extractToken(request);
  if (!token || revokedTokens.has(token)) {
    return response.status(401).send("Unauthorized");
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    request.user = decoded;
    request.token = token;
    next();
  } catch (err) {
    return response.status(401).send("Unauthorized");
  }
}

module.exports = {
  JWT_SECRET,
  revokedTokens,
  extractToken,
  verifyToken,
};