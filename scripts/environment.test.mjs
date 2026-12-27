import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadConfigFromFile } from 'vite'

async function config(url, command = 'build', mode = 'production') {
  const old = process.env.VITE_API_URL
  process.env.VITE_API_URL = url
  try {
    const result = await loadConfigFromFile({ command, mode }, 'vite.config.ts', undefined, 'silent')
    return result.config
  } finally {
    if (old === undefined) delete process.env.VITE_API_URL
    else process.env.VITE_API_URL = old
  }
}

test('deployment builds reject unsafe or placeholder API settings', async () => {
  for (const url of ['http://api.test', 'https://localhost:7000', 'https://api.your-domain.com',
    'https://user:password@api.test', 'https://api.test/?token=example']) {
    await assert.rejects(config(url), /HTTPS API origin/)
  }
})

test('only explicitly public settings are defined', async () => {
  const result = await config('https://api.test')
  assert.deepEqual(result.envPrefix, [])
  assert.deepEqual(Object.keys(result.define).sort(), [
    'import.meta.env.VITE_API_URL', 'import.meta.env.VITE_GOOGLE_MAPS_API_KEY',
  ])
  assert.equal(JSON.parse(result.define['import.meta.env.VITE_API_URL']), 'https://api.test')
})

test('development and local staging allow loopback HTTP', async () => {
  await config('http://localhost:7000', 'serve', 'development')
  await config('http://localhost:7001', 'serve', 'staging')
})

test('Nginx same-origin API path is allowed exactly', async () => {
  const result = await config('/api')
  assert.equal(JSON.parse(result.define['import.meta.env.VITE_API_URL']), '/api')
  for (const path of ['//other.test', '/api/', '/api?token=test']) {
    await assert.rejects(config(path))
  }
})
