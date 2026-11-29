import AuthService from '../services/auth/AuthService.js';
import UserService from '../services/users/UserService.js';

const authService = new AuthService();
const userService = new UserService();

/**
 * JWTを検証し、ログイン中のユーザーを取得する
 */
const authenticate = async function authenticate(req, res, next) {
  let payload;
  try {
    const token = authService.extractTokenFromHeader(req.headers.authorization);
    payload = authService.checkToken(token);
    if (typeof payload.email !== 'string' || !payload.email.trim()) {
      return res.status(401).json({ error: 'Invalid token payload' });
    }
  } catch (err) {
    return res.status(401).json({
      message: 'Not authenticated',
    });
  }

  try {
    const [user] = await userService.searchUser(undefined, undefined, payload.email);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    req.jwtPayload = payload;
    req.user = user;
  } catch (error) {
    console.error(error);
    return res.status(500).json({});
  }

  return next();
};

export default authenticate;
