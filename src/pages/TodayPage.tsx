import { useState } from 'react'
import type { Dose, Settings } from '../domain/models'
import { summarize } from '../domain/planning'
import { dateLabel } from '../domain/time'
import type { Tracker } from '../services/tracker'
import { DoseList } from '../components/Doses'
import { Icon } from '../components/Icon'
import { OneOffDose } from '../components/OneOffDose'
import { Header } from '../components/common'

export function TodayPage({
  today,
  settings,
  now,
  doses,
  tracker,
  ready,
  editable,
}: {
  today: string
  settings: Settings
  now: number
  doses: Dose[]
  tracker: Tracker
  ready: boolean
  editable: boolean
}) {
  const [adding, setAdding] = useState(false)
  const active = doses.filter((dose) => dose.status !== 'canceled')
  const total = summarize(active, now)
  const summary = (
    <div className="metrics" aria-label="Статистика за сегодня">
      <div className="metric green">
        <strong>{total.taken}/{total.planned}</strong>
        <span>Подтверждено</span>
      </div>
      <div className="metric red">
        <strong>{total.overdue}</strong>
        <span>Просрочено</span>
      </div>
      <div className="metric amber">
        <strong>{total.waiting}</strong>
        <span>Ожидает</span>
      </div>
      <div className="metric">
        <strong>{total.skipped}</strong>
        <span>Пропущено</span>
      </div>
    </div>
  )
  return (
    <>
      <Header title="Сегодня" subtitle={dateLabel(today)}>
        <button className="btn today-add" onClick={() => setAdding(true)} disabled={!editable}>
          <Icon name="plus" /> Добавить приём
        </button>
      </Header>
      {adding && <OneOffDose tracker={tracker} settings={settings} today={today} editable={editable} close={() => setAdding(false)} />}
      {!ready ? (
        <p role="status">Загрузка расписания…</p>
      ) : (
        <>
          <DoseList
            doses={active}
            now={now}
            tracker={tracker}
            editable={editable}
            canRead
            todaySummary={summary}
            empty="На этот логический день приёмов нет."
          />
          {!active.length && (
            <div className="row-actions">
              <a href="#/meds/new" className="btn secondary">
                Добавить лекарство
              </a>
            </div>
          )}
        </>
      )}
    </>
  )
}
