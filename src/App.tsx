import { useEffect, useState } from 'react'
import { api, type Pet } from './api/client'
import styles from './App.module.css'

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; pets: Pet[] }

// La API demo es pública y devuelve ids repetidos o mascotas sin nombre
function cleanPets(pets: Pet[]) {
  const seen = new Set<number>()
  return pets.filter((pet) => {
    if (pet.id === undefined || !pet.name?.trim() || seen.has(pet.id)) {
      return false
    }
    seen.add(pet.id)
    return true
  })
}

function App() {
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [buyingId, setBuyingId] = useState<number>()
  const [purchasedIds, setPurchasedIds] = useState<Set<number>>(new Set())
  const [failedId, setFailedId] = useState<number>()

  useEffect(() => {
    const controller = new AbortController()

    async function loadPets() {
      try {
        const { data } = await api.GET('/pet/findByStatus', {
          params: { query: { status: 'available' } },
          signal: controller.signal,
        })
        setState(data ? { status: 'ready', pets: cleanPets(data) } : { status: 'error' })
      } catch {
        if (!controller.signal.aborted) setState({ status: 'error' })
      }
    }

    loadPets()
    return () => controller.abort()
  }, [])

  async function buy(pet: Pet) {
    if (pet.id === undefined) return
    const petId = pet.id

    setBuyingId(petId)
    setFailedId(undefined)

    try {
      const { error } = await api.POST('/store/order', {
        body: {
          petId,
          quantity: 1,
          shipDate: new Date().toISOString(),
          status: 'placed',
          complete: false,
        },
      })
      if (error) {
        setFailedId(petId)
      } else {
        setPurchasedIds((ids) => new Set(ids).add(petId))
      }
    } catch {
      setFailedId(petId)
    } finally {
      setBuyingId(undefined)
    }
  }

  return (
    <main className={styles.appContainer}>
      <header className={styles.header}>
        <h1>Tienda de mascotas</h1>
        <p>Encuentra a tu nuevo compañero entre las mascotas disponibles.</p>
      </header>

      {state.status === 'loading' && <p className={styles.message}>Cargando mascotas…</p>}

      {state.status === 'error' && (
        <p className={styles.message}>No pudimos cargar las mascotas. Intenta de nuevo más tarde.</p>
      )}

      {state.status === 'ready' && state.pets.length === 0 && (
        <p className={styles.message}>No hay mascotas disponibles por ahora.</p>
      )}

      {state.status === 'ready' && state.pets.length > 0 && (
        <ul className={styles.petGrid}>
          {state.pets.map((pet) => {
            const purchased = purchasedIds.has(pet.id!)
            const buying = buyingId === pet.id

            return (
              <li key={pet.id} className={styles.petCard}>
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

                {purchased ? (
                  <p className={styles.purchased}>¡Es tuya! Pedido registrado.</p>
                ) : (
                  <button
                    type="button"
                    className={styles.buttonPrimary}
                    disabled={buyingId !== undefined}
                    onClick={() => buy(pet)}
                  >
                    {buying ? 'Comprando…' : 'Comprar'}
                  </button>
                )}
                {failedId === pet.id && (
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
