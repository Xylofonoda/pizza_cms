import path from 'node:path'
import dotenv from 'dotenv'
import { defineConfig } from 'prisma/config'

dotenv.config()

export default defineConfig({
  earlyAccess: true,
  datasource: {
    url: process.env.DATABASE_URL!,
  },
  migrate: {
    async url() {
      return process.env.DATABASE_URL ?? ''
    },
  },
  schema: path.join('prisma', 'schema.prisma'),
})
