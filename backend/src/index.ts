import { buildServer } from './server'
import { config } from './config'

async function main() {
  const app = await buildServer()
  await app.listen({ port: config.PORT, host: '0.0.0.0' })
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
