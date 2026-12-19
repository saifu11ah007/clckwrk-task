import 'dotenv/config'

const required = ['MONGO_URI', 'JWT_SECRET']
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing ${key} in server/.env`)
  }
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGO_URI,
  mongoUriTest: process.env.MONGO_URI_TEST,
  jwtSecret: process.env.JWT_SECRET,
  sessionMinutes: Number(process.env.SESSION_MINUTES) || 30,
  isProduction: process.env.NODE_ENV === 'production',
}
