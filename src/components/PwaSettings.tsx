import { useState } from 'react'
import { installApplication, updateApplication } from '../services/pwa'

export function PwaSettings() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function run(operation: () => Promise<string>) {
    setBusy(true)
    setMessage('')
    try {
      setMessage(await operation())
    } catch {
      setMessage('Не удалось выполнить действие. Проверьте подключение и попробуйте ещё раз.')
    } finally {
      setBusy(false)
    }
  }

  return <section className="panel stack">
    <h2>Приложение</h2>
    <p className="muted">Установите Medtracker на устройство или проверьте наличие новой версии. Перед обновлением сохраните изменения в настройках.</p>
    <div className="row-actions">
      <button className="btn secondary" type="button" disabled={busy}
        onClick={() => void run(installApplication)}>Скачать приложение</button>
      <button className="btn secondary" type="button" disabled={busy}
        onClick={() => void run(updateApplication)}>Обновить приложение</button>
    </div>
    {busy && <p role="status">Выполняется…</p>}
    {message && <p role="status">{message}</p>}
  </section>
}
