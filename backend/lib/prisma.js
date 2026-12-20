const { PrismaClient } = require('@prisma/client');

// One client for the whole process (and across hot reloads in development).
const prisma = globalThis.__prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalThis.__prisma = prisma;

module.exports = prisma;
