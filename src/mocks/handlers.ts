import { createOpenApiHttp } from 'openapi-msw'
import type { Pet } from '../api/client'
import type { paths } from '../api/petstore.openapi.jsonc'

const http = createOpenApiHttp<paths>({
  baseUrl: 'https://petstore3.swagger.io/api/v3',
})

const dogs = { id: 1, name: 'Perros' }
const cats = { id: 2, name: 'Gatos' }

const pets: Pet[] = [
  {
    id: 1,
    name: 'Luna',
    category: dogs,
    photoUrls: ['https://images.dog.ceo/breeds/labrador/img_4709.jpg'],
    tags: [{ id: 1, name: 'cariñosa' }],
    status: 'available',
  },
  {
    id: 2,
    name: 'Thor',
    category: dogs,
    photoUrls: ['https://images.dog.ceo/breeds/husky/n02110185_9846.jpg'],
    tags: [{ id: 2, name: 'enérgico' }],
    status: 'available',
  },
  {
    id: 3,
    name: 'Coco',
    category: dogs,
    photoUrls: ['https://images.dog.ceo/breeds/beagle/n02088364_161.jpg'],
    tags: [{ id: 3, name: 'juguetón' }],
    status: 'available',
  },
  {
    id: 4,
    name: 'Toby',
    category: dogs,
    photoUrls: ['https://images.dog.ceo/breeds/corgi-cardigan/n02113186_13272.jpg'],
    tags: [{ id: 4, name: 'tranquilo' }],
    status: 'available',
  },
  {
    id: 5,
    name: 'Mía',
    category: cats,
    photoUrls: ['https://cdn2.thecatapi.com/images/8p8.jpg'],
    tags: [{ id: 5, name: 'curiosa' }],
    status: 'available',
  },
  {
    id: 6,
    name: 'Simba',
    category: cats,
    photoUrls: ['https://cdn2.thecatapi.com/images/c8.jpg'],
    tags: [{ id: 6, name: 'dormilón' }],
    status: 'available',
  },
]

let nextOrderId = 1

export const handlers = [
  http.get('/pet/findByStatus', ({ query, response }) => {
    const status = query.get('status') ?? 'available'
    return response(200).json(pets.filter((pet) => pet.status === status))
  }),

  http.post('/store/order', async ({ request, response }) => {
    const order = await request.json()
    return response(200).json({ ...order, id: nextOrderId++ })
  }),
]
