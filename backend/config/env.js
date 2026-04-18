const isProd = () => process.env.NODE_ENV === 'production';

const required = name => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const getMongoUri = () => {
  if (isProd()) return required('MONGO_URI');
  return process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dsa_sheet';
};

const getJwtSecret = () => {
  if (isProd()) return required('JWT_SECRET');
  return process.env.JWT_SECRET || 'dsa-secret';
};

const getCorsOrigins = () => {
  const value = process.env.CORS_ORIGIN;
  if (!value) return null;
  if (value.trim() === '*') return '*';
  const origins = value
    .split(',')
    .map(x => x.trim())
    .filter(Boolean);
  return origins.length ? origins : null;
};

const shouldSeedDb = () => String(process.env.SEED_DB || '').toLowerCase() === 'true';

module.exports = { isProd, getMongoUri, getJwtSecret, getCorsOrigins, shouldSeedDb };
