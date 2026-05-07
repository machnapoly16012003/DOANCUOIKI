const userRepository = require("../repositories/userRepository");

class AuthService {
  async login(email, password) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw { statusCode: 401, message: "Invalid email or password" };
    }

    // Trong thực tế cần dùng bcrypt.compare, ở đây check text thường theo mock
    if (user.password !== password) {
      throw { statusCode: 401, message: "Invalid email or password" };
    }

    // Xóa password trước khi trả về
    const { password: _, ...userWithoutPassword } = user;
    return {
      user: {
        id: userWithoutPassword.id.toString(),
        name: userWithoutPassword.name,
        email: userWithoutPassword.email,
        role: userWithoutPassword.role
      },
      token: "fake-jwt-token-for-" + user.id
    };
  }

  async register(name, email, password) {
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw { statusCode: 400, message: "Email already exists" };
    }

    const user = await userRepository.createUser(name, email, password);
    return {
      user: {
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
      },
      token: "fake-jwt-token-for-" + user.id
    };
  }
}

module.exports = new AuthService();
