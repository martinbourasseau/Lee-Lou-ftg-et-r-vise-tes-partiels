import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Cat, FloatingHearts, Heart, Icon } from './deco'
import { isShared, useStore } from './store'
import { DAYS, EXAM_DAYS, EXAM_START, NAMES, other, type Item, type ItemKind, type Msg, type MsgKind, type Person } from './types'

const uid = () => crypto.randomUUID()
const now = () => new Date().toISOString()

const fmtMin = (m: number) => {
  if (!m) return '0 min'
  const h = Math.floor(m / 60)
  const r = m % 60
  return h ? `${h} h${r ? ` ${String(r).padStart(2, '0')}` : ''}` : `${r} min`
}

const dayLabel = (d: string) => {
  const dt = new Date(`${d}T12:00:00`)
  return {
    weekday: dt.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', ''),
    num: dt.getDate(),
    long: dt.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }),
  }
}

const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function daysLeft(at: Date) {
  const start = new Date(at)
  start.setHours(0, 0, 0, 0)
  const exam = new Date(EXAM_START)
  exam.setHours(0, 0, 0, 0)
  return Math.round((exam.getTime() - start.getTime()) / 86_400_000)
}

function pingText(kind: Exclude<MsgKind, 'message'>, sender: Person, mine: boolean) {
  const name = NAMES[sender]
  const pro = sender === 'leelou' ? 'la' : 'le'
  if (mine) return { cafe: 'Tu pars prendre un café', sos: 'Tu en as marre, appel demandé', coeur: 'Tu as envoyé un cœur' }[kind]
  return { cafe: `${name} part prendre un café`, sos: `${name} en a marre : appelle-${pro} vite`, coeur: `${name} t'envoie un cœur` }[kind]
}

const SUGGESTIONS = ['Tu gères, continue', 'Fière / fier de toi', 'Pause dans 20 min ?', 'Bois de l\'eau', 'Plus que quelques jours']

interface Toast {
  id: string
  text: string
  kind: MsgKind
}

export default function App() {
  const [me, setMe] = useState<Person | null>(() => {
    try {
      return (localStorage.getItem('ll:me') as Person | null) ?? null
    } catch {
      return null
    }
  })
  const [toasts, setToasts] = useState<Toast[]>([])
  const [clock, setClock] = useState(() => new Date())
  const [day, setDay] = useState(() => (DAYS.includes(todayISO()) ? todayISO() : DAYS[0]))
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission,
  )
  const meRef = useRef(me)
  meRef.current = me

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])

  const pushToast = useCallback((text: string, kind: MsgKind) => {
    const id = uid()
    setToasts((t) => [...t, { id, text, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'sos' ? 12_000 : 6_000)
  }, [])

  const onIncoming = useCallback(
    (m: Msg) => {
      const self = meRef.current
      if (!self || m.sender === self) return
      const from = NAMES[m.sender]
      const text = m.kind === 'message' ? `${from} : ${m.body}` : pingText(m.kind, m.sender, false)
      pushToast(text, m.kind)
      if (m.kind === 'sos') navigator.vibrate?.([200, 100, 200, 100, 400])
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && document.hidden) {
        try {
          new Notification(m.kind === 'sos' ? 'Appelle-moi !' : 'Lee-Lou & Martin', { body: text, tag: m.id })
        } catch {
          /* some mobile browsers only allow notifications from a service worker */
        }
      }
    },
    [pushToast],
  )

  const { items, msgs, ready, saveItem, removeItem, send } = useStore(onIncoming)

  const choose = (p: Person) => {
    setMe(p)
    try {
      localStorage.setItem('ll:me', p)
    } catch {
      /* ignore */
    }
  }

  const askNotif = async () => {
    if (typeof Notification === 'undefined') return
    setPerm(await Notification.requestPermission())
  }

  const ping = (kind: Exclude<MsgKind, 'message'>) => {
    if (!me) return
    send({ id: uid(), sender: me, kind, body: '', created_at: now() })
    const confirm: Record<typeof kind, string> = {
      cafe: `${NAMES[other(me)]} sait que tu pars en pause café`,
      sos: `Message envoyé, ${NAMES[other(me)]} va t'appeler`,
      coeur: 'Cœur envoyé',
    }
    pushToast(confirm[kind], kind)
  }

  if (!me) return <WhoAmI onPick={choose} />

  const left = daysLeft(clock)
  const revision = items.filter((i) => i.owner === 'leelou' && i.kind !== 'todo')
  const planned = revision.reduce((s, i) => s + (i.minutes ?? 0), 0)
  const done = revision.filter((i) => i.done).reduce((s, i) => s + (i.minutes ?? 0), 0)
  const pct = planned ? Math.round((done / planned) * 100) : 0

  return (
    <>
      <FloatingHearts />
      <header className="bar">
        <div className="wrap bar-in">
          <a className="wordmark" href="#top">
            <Cat size={34} mood="happy" />
            <span>Lee-Lou &amp; Martin</span>
          </a>
          <div className="bar-actions">
            {perm !== 'granted' && perm !== 'unsupported' && (
              <button className="btn ghost small" onClick={askNotif}>
                <Icon.bell />
                Activer les notifs
              </button>
            )}
            <button className="btn ghost small" onClick={() => choose(other(me))} title="Changer de personne">
              Je suis {NAMES[me]}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="wrap">
        <section className="hero">
          <div className="hero-count">
            <Countdown left={left} />
          </div>
          <div className="hero-side">
            <p className="hero-line">Partiels de Lee-Lou les 14 et 15 décembre. On révise ensemble, chacun sa liste.</p>
            <div className="progress-block">
              <div className="progress-head">
                <span>Révisions faites</span>
                <strong>{pct} %</strong>
              </div>
              <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progression des révisions">
                <span style={{ transform: `scaleX(${pct / 100})` }} />
                <Heart size={20} className="progress-heart" />
              </div>
              <p className="muted">
                {fmtMin(done)} sur {fmtMin(planned)} prévues
              </p>
            </div>
          </div>
          <Cat size={120} className="hero-cat" />
        </section>

        <nav className="days" aria-label="Jours">
          {DAYS.map((d) => {
            const l = dayLabel(d)
            const rev = items.filter((i) => i.day === d && i.owner === 'leelou' && i.kind !== 'todo')
            const tot = rev.reduce((s, i) => s + (i.minutes ?? 0), 0)
            const ok = rev.filter((i) => i.done).reduce((s, i) => s + (i.minutes ?? 0), 0)
            const exam = EXAM_DAYS.includes(d)
            return (
              <button key={d} className={`day ${d === day ? 'is-on' : ''} ${exam ? 'is-exam' : ''} ${d === todayISO() ? 'is-today' : ''}`} onClick={() => setDay(d)} aria-pressed={d === day}>
                <span className="day-wd">{l.weekday}</span>
                <span className="day-num">{l.num}</span>
                <span className="day-tag">{exam ? 'partiel' : tot ? `${Math.round((ok / tot) * 100)} %` : 'libre'}</span>
              </button>
            )
          })}
        </nav>

        <h2 className="day-title">
          {dayLabel(day).long}
          {EXAM_DAYS.includes(day) && <span className="pill">jour de partiel, courage</span>}
        </h2>

        {!ready ? (
          <p className="muted">Chargement…</p>
        ) : (
          <div className="columns">
            <article className="panel">
              <header className="panel-head">
                <Cat size={40} tone="var(--cat-alt)" />
                <div>
                  <h3>Lee-Lou</h3>
                  <p className="muted">{dayMinutes(items, day)}</p>
                </div>
              </header>
              <ItemList title="Matin, les cours" hint="Nom du cours" kind="cours" owner="leelou" day={day} items={items} save={saveItem} remove={removeItem} withMinutes />
              <ItemList title="Après-midi, les annales" hint="Annale (matière, année)" kind="annale" owner="leelou" day={day} items={items} save={saveItem} remove={removeItem} withMinutes />
              <ItemList title="Sa to-do" hint="Une chose à faire" kind="todo" owner="leelou" day={day} items={items} save={saveItem} remove={removeItem} withTime />
            </article>
            <article className="panel">
              <header className="panel-head">
                <Cat size={40} />
                <div>
                  <h3>Martin</h3>
                  <p className="muted">{todoCount(items, day, 'martin')}</p>
                </div>
              </header>
              <ItemList title="Sa to-do" hint="Une chose à faire" kind="todo" owner="martin" day={day} items={items} save={saveItem} remove={removeItem} withTime />
            </article>
          </div>
        )}

        <Messages me={me} msgs={msgs} send={send} />

        {!isShared && (
          <p className="notice">
            Mode local : les données restent dans ce navigateur. Branchez la base partagée pour vous synchroniser à deux.
          </p>
        )}
      </main>

      <aside className="dock" aria-label="Raccourcis">
        <button className="dock-btn cafe" onClick={() => ping('cafe')}>
          <Icon.cup />
          <span>Je prends un café</span>
        </button>
        <button className="dock-btn sos" onClick={() => ping('sos')}>
          <Icon.phone />
          <span>J'en ai marre, appelle-moi</span>
        </button>
        <button className="dock-btn love" onClick={() => ping('coeur')}>
          <Heart size={22} fill="currentColor" />
          <span>Envoyer un cœur</span>
        </button>
      </aside>

      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`}>
            {t.kind === 'cafe' ? <Icon.cup /> : t.kind === 'sos' ? <Icon.phone /> : t.kind === 'coeur' ? <Heart size={20} /> : <Cat size={28} mood="happy" />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </>
  )
}

function dayMinutes(items: Item[], day: string) {
  const rev = items.filter((i) => i.day === day && i.owner === 'leelou' && i.kind !== 'todo')
  if (!rev.length) return 'Rien de prévu pour l\'instant'
  const tot = rev.reduce((s, i) => s + (i.minutes ?? 0), 0)
  const ok = rev.filter((i) => i.done).reduce((s, i) => s + (i.minutes ?? 0), 0)
  return `${fmtMin(ok)} faites sur ${fmtMin(tot)}`
}

function todoCount(items: Item[], day: string, who: Person) {
  const t = items.filter((i) => i.day === day && i.owner === who && i.kind === 'todo')
  if (!t.length) return 'Rien de prévu pour l\'instant'
  return `${t.filter((i) => i.done).length} sur ${t.length} faites`
}

function Countdown({ left }: { left: number }) {
  if (left > 0)
    return (
      <>
        <p className="count-num">
          J-<span>{left}</span>
        </p>
        <h1 className="count-title">{left === 1 ? 'Dernier jour, on lâche rien' : `Encore ${left} jours, on lâche rien`}</h1>
      </>
    )
  if (left >= -1)
    return (
      <>
        <p className="count-num">Jour J</p>
        <h1 className="count-title">Tu vas tout déchirer, Lee-Lou</h1>
      </>
    )
  return (
    <>
      <p className="count-num">Fini</p>
      <h1 className="count-title">Partiels terminés, on fête ça</h1>
    </>
  )
}

function WhoAmI({ onPick }: { onPick: (p: Person) => void }) {
  return (
    <main className="who">
      <FloatingHearts />
      <Cat size={110} />
      <h1>Qui révise ici ?</h1>
      <p className="muted">On s'en souvient sur ce téléphone ou cet ordi.</p>
      <div className="who-btns">
        <button className="btn primary big" onClick={() => onPick('leelou')}>
          Je suis Lee-Lou
        </button>
        <button className="btn big" onClick={() => onPick('martin')}>
          Je suis Martin
        </button>
      </div>
    </main>
  )
}

interface ListProps {
  title: string
  hint: string
  kind: ItemKind
  owner: Person
  day: string
  items: Item[]
  save: (i: Item) => void
  remove: (id: string) => void
  withMinutes?: boolean
  withTime?: boolean
}

function ItemList({ title, hint, kind, owner, day, items, save, remove, withMinutes, withTime }: ListProps) {
  const [text, setText] = useState('')
  const [minutes, setMinutes] = useState('60')
  const [time, setTime] = useState('')
  const rows = useMemo(
    () =>
      items
        .filter((i) => i.day === day && i.owner === owner && i.kind === kind)
        .sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99') || a.created_at.localeCompare(b.created_at)),
    [items, day, owner, kind],
  )

  const add = (e: FormEvent) => {
    e.preventDefault()
    const title = text.trim()
    if (!title) return
    const m = parseInt(minutes, 10)
    save({ id: uid(), owner, day, kind, title, minutes: withMinutes && m > 0 ? m : null, time: withTime && time ? time : null, done: false, created_at: now() })
    setText('')
    setTime('')
  }

  return (
    <section className="list">
      <h4>{title}</h4>
      {rows.length > 0 && (
        <ul>
          {rows.map((r) => (
            <li key={r.id} className={r.done ? 'is-done' : ''}>
              <label className="check">
                <input type="checkbox" checked={r.done} onChange={() => save({ ...r, done: !r.done })} />
                <span className="check-box" aria-hidden="true">
                  <Heart size={16} fill="var(--card)" />
                </span>
                {r.time && <span className="row-time">{r.time}</span>}
                <span className="row-title">{r.title}</span>
              </label>
              {r.minutes != null && <span className="row-min">{fmtMin(r.minutes)}</span>}
              <button className="icon-btn" onClick={() => remove(r.id)} aria-label={`Supprimer ${r.title}`}>
                <Icon.trash />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form className="add" onSubmit={add}>
        {withTime && <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Horaire" className="add-time" />}
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={hint} aria-label={hint} className="add-text" />
        {withMinutes && (
          <label className="add-min">
            <input type="number" min={5} step={5} value={minutes} onChange={(e) => setMinutes(e.target.value)} aria-label="Temps en minutes" />
            <span>min</span>
          </label>
        )}
        <button className="btn primary small" type="submit" aria-label="Ajouter">
          <Icon.plus />
        </button>
      </form>
    </section>
  )
}

function Messages({ me, msgs, send }: { me: Person; msgs: Msg[]; send: (m: Msg) => void }) {
  const [text, setText] = useState('')
  const listRef = useRef<HTMLOListElement>(null)
  const shown = msgs.slice(-60)

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [shown.length])

  const post = (body: string) => {
    const b = body.trim()
    if (!b) return
    send({ id: uid(), sender: me, kind: 'message', body: b, created_at: now() })
    setText('')
  }

  return (
    <section className="messages" aria-labelledby="msg-title">
      <div className="messages-head">
        <Cat size={44} mood="happy" tone="var(--cat-alt)" />
        <h2 id="msg-title">Petits mots doux</h2>
      </div>
      <ol className="thread" ref={listRef}>
        {shown.length === 0 && <li className="muted empty">Pas encore de message. Lance le premier encouragement.</li>}
        {shown.map((m) => (
          <li key={m.id} className={`bubble ${m.sender === me ? 'mine' : 'theirs'} kind-${m.kind}`}>
            <span className="bubble-who">{m.sender === me ? 'Toi' : NAMES[m.sender]}</span>
            <span className="bubble-body">{m.kind === 'message' ? m.body : pingText(m.kind, m.sender, m.sender === me)}</span>
            <time className="bubble-time">{new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</time>
          </li>
        ))}
      </ol>
      <div className="chips">
        {SUGGESTIONS.map((s) => (
          <button key={s} className="chip" onClick={() => post(s)}>
            {s}
          </button>
        ))}
      </div>
      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault()
          post(text)
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Un mot pour ${NAMES[other(me)]}`} aria-label="Message" />
        <button className="btn primary" type="submit">
          <Icon.send />
          Envoyer
        </button>
      </form>
    </section>
  )
}
