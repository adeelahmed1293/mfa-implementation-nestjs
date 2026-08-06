export default () => ({
  mongo: {
    uri: process.env.MONGO_URI,
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    tempSecret: process.env.JWT_TEMP_SECRET,
    tempExpiresIn: process.env.JWT_TEMP_EXPIRES_IN || '5m',
  },
  mail: {
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASS,
  },
  otp: {
    expiresInMinutes: Number(process.env.OTP_EXPIRES_IN_MINUTES) || 5,
  },
  backupCodesCount: Number(process.env.BACKUP_CODES_COUNT) || 10,
});