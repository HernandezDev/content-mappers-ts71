import styles from './App.module.css'

function App() {
  return (
    <main className={styles.appContainer}>
      <h1>Mensaje</h1>
      <div className={styles.actions}>
        <button type="button" className={`${styles.button} ${styles.buttonPrimary}`}>
          Primario
        </button>
        <button type="button" className={`${styles.button} ${styles.buttonSecondary}`}>
          Secundario
        </button>
      </div>
    </main>
  )
}

export default App
