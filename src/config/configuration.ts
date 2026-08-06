export default () => ({
  port: process.env.PORT,

  mongodb: {
    uri: process.env.MONGODB_URI,
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN,

    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
  },

  mail: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  otp: {
    expiry: Number(process.env.OTP_EXPIRES_MINUTES),
  },

  appName: process.env.APP_NAME,
});