interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let installPrompt: InstallPromptEvent | undefined
let installed = false
const initialController = navigator.serviceWorker?.controller

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  installPrompt = event as InstallPromptEvent
})
window.addEventListener('appinstalled', () => {
  installed = true
  installPrompt = undefined
})

export async function installApplication(): Promise<string> {
  if (installed || window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone) {
    return 'Приложение уже установлено.'
  }
  const prompt = installPrompt
  if (!prompt) {
    return 'Откройте меню браузера и выберите «Установить приложение» или «Добавить на главный экран». В Safari используйте меню «Поделиться».'
  }
  installPrompt = undefined
  await prompt.prompt()
  const choice = await prompt.userChoice
  if (choice.outcome === 'accepted') installed = true
  return choice.outcome === 'accepted' ? 'Установка подтверждена.' : 'Установка отменена.'
}

export async function updateApplication(): Promise<string> {
  if (!navigator.onLine) return 'Нет подключения к интернету.'
  if (!('serviceWorker' in navigator)) return 'Обновление PWA не поддерживается браузером.'
  const registration = await navigator.serviceWorker.getRegistration()
  if (!registration) return 'Обновление недоступно. Откройте опубликованную версию приложения.'
  const before = navigator.serviceWorker.controller
  if (initialController && before && initialController !== before) {
    window.location.reload()
    return 'Применяем обновление…'
  }

  // The worker precaches the new build before skipWaiting and claims clients on activation.
  await registration.update()
  if (navigator.serviceWorker.controller !== before && navigator.serviceWorker.controller) {
    window.location.reload()
    return 'Применяем обновление…'
  }
  const worker = registration.installing ?? registration.waiting ??
    (registration.active !== before ? registration.active : null)
  if (!worker || worker.state === 'activated') {
    if (worker && navigator.serviceWorker.controller === worker && worker !== before) {
      window.location.reload()
      return 'Применяем обновление…'
    }
    return 'У вас актуальная версия приложения.'
  }

  return new Promise<string>(resolve => {
    const finish = (message: string, reload = false) => {
      window.clearTimeout(timeout)
      navigator.serviceWorker.removeEventListener('controllerchange', check)
      worker.removeEventListener('statechange', check)
      resolve(message)
      if (reload) window.location.reload()
    }
    const check = () => {
      if (navigator.serviceWorker.controller === worker && worker.state === 'activated') {
        finish('Применяем обновление…', true)
      } else if (worker.state === 'redundant') {
        finish('Не удалось установить обновление. Попробуйте ещё раз.')
      }
    }
    const timeout = window.setTimeout(() => finish('Обновление ещё не завершено. Попробуйте позже.'), 30000)
    navigator.serviceWorker.addEventListener('controllerchange', check)
    worker.addEventListener('statechange', check)
    check()
  })
}
