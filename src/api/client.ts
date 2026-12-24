import createClient from 'openapi-fetch'
import type { components, paths } from './petstore.openapi.jsonc'

export const api = createClient<paths>({
  baseUrl: 'https://petstore3.swagger.io/api/v3',
})

export type Pet = components['schemas']['Pet']
