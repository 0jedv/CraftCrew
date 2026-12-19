import { useCallback, useEffect, useState } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { api } from '../../api.js';
import { useI18n } from '../../i18n.jsx';

function startOfWeek(base) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return d;
}

function addDays(base, amount) {
  const d = new Date(base);
  d.setDate(d.getDate() + amount);
  return d;
}

function iso(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function EventsTab() {
  const { id } = useParams();
  const { admin } = useOutletContext();
  const { t, lang } = useI18n();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const locale = lang === 'en' ? 'en-GB' : 'es-ES';
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const todayIso = iso(new Date());
  const weekFrom = iso(weekStart);
  const weekTo = iso(addDays(weekStart, 6));

  const load = useCallback(() => {
    api.get(`/servers/${id}/events?from=${weekFrom}&to=${weekTo}`)
      .then((data) => setEvents(data.events))
      .catch((err) => setError(err.message));
  }, [id, weekFrom, weekTo]);

  useEffect(() => {
    load();
  }, [load]);

  async function create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError('');
    try {
      await api.post(`/servers/${id}/events`, values);
      form.reset();
      const target = startOfWeek(new Date(`${values.event_date}T00:00:00`));
      if (iso(target) === weekFrom) {
        load();
      } else {
        setWeekStart(target);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function vote(ev, going) {
    const next = ev.mine === going ? null : going;
    setBusy(true);
    setError('');
    try {
      await api.post(`/events/${ev.id}/vote`, { going: next });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(ev) {
    if (!window.confirm(t('events.confirmDelete'))) return;
    setError('');
    try {
      await api.del(`/events/${ev.id}`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const dayName = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const dayMonth = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
  const range = `${t('events.range', { from: dayMonth.format(weekStart), to: dayMonth.format(addDays(weekStart, 6)) })} ${addDays(weekStart, 6).getFullYear()}`;

  const byDate = {};
  for (const ev of events) {
    (byDate[ev.event_date] ||= []).push(ev);
  }

  return (
    <div className="stack">
      {admin && (
        <form onSubmit={create} className="panel stack">
          <h2 className="section-title">{t('events.new')}</h2>
          <div className="grid-2">
            <label className="field">
              <span>{t('events.title')}</span>
              <input name="title" required minLength={3} maxLength={120} placeholder={t('events.titlePlaceholder')} />
            </label>
            <label className="field">
              <span>{t('events.date')}</span>
              <input name="event_date" type="date" required defaultValue={todayIso} />
            </label>
          </div>
          <div className="grid-2">
            <label className="field">
              <span>{t('events.time')}</span>
              <input name="event_time" type="time" />
            </label>
            <label className="field">
              <span>{t('events.description')}</span>
              <input name="description" maxLength={500} />
            </label>
          </div>
          <button type="submit" className="btn btn--sm" disabled={busy}>{t('events.create')}</button>
        </form>
      )}

      {error && <p className="error">{error}</p>}

      <div className="events-bar">
        <div className="week-nav">
          <button type="button" className="btn btn--line btn--sm" onClick={() => setWeekStart(addDays(weekStart, -7))}>{t('events.prev')}</button>
          <button type="button" className="btn btn--line btn--sm" onClick={() => setWeekStart(startOfWeek(new Date()))}>{t('events.today')}</button>
          <button type="button" className="btn btn--line btn--sm" onClick={() => setWeekStart(addDays(weekStart, 7))}>{t('events.next')}</button>
        </div>
        <p className="num week-range">{range}</p>
      </div>

      <div className="week-grid">
        {days.map((day) => {
          const key = iso(day);
          const list = byDate[key] || [];
          return (
            <section key={key} className={key === todayIso ? 'week-day week-day--today' : 'week-day'}>
              <header className="week-day-head">
                <span className="week-day-name">{dayName.format(day)}</span>
                <span className="num week-day-num">{day.getDate()}</span>
              </header>
              {list.map((ev) => (
                <article key={ev.id} className="event-card">
                  <div className="event-top">
                    {ev.event_time && <span className="event-time num">{ev.event_time}</span>}
                    {admin && <button type="button" className="link link--danger" onClick={() => remove(ev)}>{t('mods.delete')}</button>}
                  </div>
                  <h3>{ev.title}</h3>
                  {ev.description && <p className="muted">{ev.description}</p>}
                  <p className="muted voters">{t('events.by', { name: ev.creator })}</p>
                  <div className="event-votes">
                    <button
                      type="button"
                      className={ev.mine === true ? 'vote-btn vote-btn--on' : 'vote-btn'}
                      onClick={() => vote(ev, true)}
                      disabled={busy}
                      aria-pressed={ev.mine === true}
                    >
                      {t('events.going')} <span className="num">{ev.going.length}</span>
                    </button>
                    <button
                      type="button"
                      className={ev.mine === false ? 'vote-btn vote-btn--no' : 'vote-btn'}
                      onClick={() => vote(ev, false)}
                      disabled={busy}
                      aria-pressed={ev.mine === false}
                    >
                      {t('events.notGoing')} <span className="num">{ev.not_going.length}</span>
                    </button>
                  </div>
                  {ev.going.length > 0 && <p className="muted voters">{t('events.goingNames', { names: ev.going.join(', ') })}</p>}
                  {ev.not_going.length > 0 && <p className="muted voters">{t('events.notGoingNames', { names: ev.not_going.join(', ') })}</p>}
                </article>
              ))}
            </section>
          );
        })}
      </div>

      {events.length === 0 && <p className="muted empty">{t('events.empty')}</p>}
    </div>
  );
}
