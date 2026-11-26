const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in to access this resource.',
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'sheroute_dev_jwt_secret_change_in_production_2026';
    const decoded = jwt.verify(token, secret);
    req.user = {
      user_id: decoded.user_id,
      email: decoded.email,
      full_name: decoded.full_name,
    };
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token. Please log in again.',
    });
  }
}

module.exports = { authenticateToken };
