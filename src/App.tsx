import { useState } from 'react'
import { $api } from './api/client'
import styles from './App.module.css'

function App() {
  const pets = $api.useQuery('get', '/pet/findByStatus', {
    params: { query: { status: 'available' } },
  })
  const order = $api.useMutation('post', '/store/order')
  const [purchasedIds, setPurchasedIds] = useState<Set<number>>(new Set())

  const orderPetId = order.variables?.body?.petId

  function buy(petId: number) {
    order.mutate(
      {
        body: {
          petId,
          quantity: 1,
          shipDate: new Date().toISOString(),
          status: 'placed',
          complete: false,
        },
      },
      { onSuccess: () => setPurchasedIds((ids) => new Set(ids).add(petId)) },
    )
  }

  return (
    <main className={styles.appContainer}>
      <header className={styles.header}>
        <h1>Tienda de mascotas</h1>
        <p>Encuentra a tu nuevo compañero entre las mascotas disponibles.</p>
      </header>

      {pets.isPending && <p className={styles.message}>Cargando mascotas…</p>}

      {pets.isError && (
        <p className={styles.message}>No pudimos cargar las mascotas. Intenta de nuevo más tarde.</p>
      )}

      {pets.isSuccess && pets.data.length === 0 && (
        <p className={styles.message}>No hay mascotas disponibles por ahora.</p>
      )}

      {pets.isSuccess && pets.data.length > 0 && (
        <ul className={styles.petGrid}>
          {pets.data.map((pet) => {
            const petId = pet.id!
            const isOrderPet = orderPetId === petId

            return (
              <li key={petId} className={styles.petCard}>
                <img className={styles.petPhoto} src={pet.photoUrls[0]} alt={pet.name} />
                <h2 className={styles.petName}>{pet.name}</h2>
                {pet.category?.name && <p className={styles.petCategory}>{pet.category.name}</p>}
                {pet.tags && pet.tags.length > 0 && (
                  <ul className={styles.petTags}>
                    {pet.tags.map((tag, index) => (
                      <li key={tag.id ?? index} className={styles.petTag}>
                        {tag.name}
                      </li>
                    ))}
                  </ul>
                )}

                {purchasedIds.has(petId) ? (
                  <p className={styles.purchased}>¡Es tuya! Pedido registrado.</p>
                ) : (
                  <button
                    type="button"
                    className={styles.buttonPrimary}
                    disabled={order.isPending}
                    onClick={() => buy(petId)}
                  >
                    {order.isPending && isOrderPet ? 'Comprando…' : 'Comprar'}
                  </button>
                )}
                {order.isError && isOrderPet && (
                  <p className={styles.purchaseError}>No se pudo completar la compra.</p>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}

export default App
