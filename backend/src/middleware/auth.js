import jwt from 'jsonwebtoken';

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters long.');
  }
  return secret;
};

export function signToken(userId, username) {
  return jwt.sign({ sub: String(userId), username }, getSecret(), { expiresIn: '7d' });
}

export function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  try {
    const payload = verifyToken(token);
    req.userId = Number(payload.sub);
    req.username = payload.username;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}
