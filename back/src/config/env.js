import "dotenv/config";

const required = (key) => {
  const value = process.env[key];
  if (!value) throw new Error(`Variable d'environnement manquante : ${key}`);
  return value;
};

export const env = {
  port: parseInt(process.env.PORT ?? "5001", 10),
  nodeEnv: process.env.NODE_ENV ?? "development",
  isDev: (process.env.NODE_ENV ?? "development") === "development",
  isProd: process.env.NODE_ENV === "production",

  jwt: {
    secret: required("JWT_SECRET"),
    expiresIn: process.env.JWT_EXPIRES_IN ?? "8h",
  },

  cookie: {
    secret: required("COOKIE_SECRET"),
    name: "banque_sid",
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 8 * 60 * 60 * 1000,
      path: "/",
    },
  },

  cors: {
    origin: process.env.FRONTEND_URL ?? "http://localhost:5173",
  },
};
