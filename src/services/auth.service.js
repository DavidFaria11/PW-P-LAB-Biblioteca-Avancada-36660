const prisma = require("../prisma/prismaClient");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const signup = async (data) => {
  const { name, email, password } = data;
  if (!name || !email || !password) {
    const error = new Error("Campos obrigatórios em falta");
    error.statusCode = 400;
    throw error;
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const error = new Error("Email já registado");
    error.statusCode = 409;
    throw error;
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword },
  });
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

const signin = async (data) => {
  const { email, password } = data;
  if (!email || !password) {
    const error = new Error("Campos obrigatórios em falta");
    error.statusCode = 400;
    throw error;
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const error = new Error("Credenciais inválidas");
    error.statusCode = 401;
    throw error;
  }
  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    const error = new Error("Credenciais inválidas");
    error.statusCode = 401;
    throw error;
  }
  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "24h" }
  );
  return { token };
};

const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    const error = new Error("Utilizador não encontrado");
    error.statusCode = 404;
    throw error;
  }
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

module.exports = { signup, signin, getProfile };