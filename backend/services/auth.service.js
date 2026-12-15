const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { enqueueWrite } = require('../utils/fileQueue');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

async function readUsers() {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeUsers(users) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

async function registerUser({ name, email, password }) {
  return enqueueWrite(USERS_FILE, async () => {
    const users = await readUsers();
    const normalizedEmail = email.trim().toLowerCase();

    const exists = users.some((u) => u.email === normalizedEmail);
    if (exists) {
      const error = new Error('Există deja un cont cu această adresă de email.');
      error.statusCode = 409;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const nextId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;

    const newUser = {
      id: nextId,
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    };

    users.push(newUser);
    await writeUsers(users);

    return { id: newUser.id, name: newUser.name, email: newUser.email };
  });
}

async function loginUser({ email, password }) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET nu este configurat.');
  }

  const users = await readUsers();
  const normalizedEmail = email.trim().toLowerCase();

  const user = users.find((u) => u.email === normalizedEmail);
  if (!user) {
    const error = new Error('Email sau parolă incorectă.');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const error = new Error('Email sau parolă incorectă.');
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email }
  };
}

module.exports = {
  registerUser,
  loginUser
};
