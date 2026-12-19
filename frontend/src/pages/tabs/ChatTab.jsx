import { useEffect, useRef, useState } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { api } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { useI18n } from '../../i18n.jsx';
import { formatTime } from '../../format.js';

function merge(list, incoming) {
  const seen = new Set(list.map((m) => m.id));
  return [...list, ...incoming.filter((m) => !seen.has(m.id))];
}

export default function ChatTab() {
  const { id } = useParams();
  const { members } = useOutletContext();
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const logRef = useRef(null);

  useEffect(() => {
    let last = 0;
    let timer;
    let cancelled = false;

    async function tick() {
      try {
        const data = await api.get(`/servers/${id}/messages?after=${last}`);
        if (cancelled) return;
        if (data.messages.length) {
          last = data.messages[data.messages.length - 1].id;
          setMessages((prev) => merge(prev, data.messages));
        }
      } catch (err) {
        setError(err.message);
      }
      timer = setTimeout(tick, 4000);
    }

    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [id]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);

  async function send(event) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText('');
    try {
      const data = await api.post(`/servers/${id}/messages`, { body });
      setMessages((prev) => merge(prev, [data.message]));
    } catch (err) {
      setText(body);
      setError(err.message);
    }
  }

  return (
    <div className="chat">
      <div className="chat-main">
        <div className="log" ref={logRef}>
          {messages.map((m) => (
            <div key={m.id} className={m.user_id === user.id ? 'msg msg--mine' : 'msg'}>
              <span className="msg-head">
                <span className="msg-name">{m.username}</span>
                <span className="muted">{formatTime(m.created_at, lang)}</span>
              </span>
              <p>{m.body}</p>
            </div>
          ))}
          {messages.length === 0 && <p className="muted empty">{t('chat.empty')}</p>}
        </div>
        {error && <p className="error">{error}</p>}
        <form onSubmit={send} className="chat-form">
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t('chat.placeholder')}
            maxLength={1000}
            aria-label={t('chat.inputAria')}
          />
          <button type="submit" className="btn btn--sm">{t('chat.send')}</button>
        </form>
      </div>

      <aside className="members">
        <h2 className="section-title">{t('chat.members')}</h2>
        <ul className="member-list">
          {members.map((m) => (
            <li key={m.id}>
              <span className={m.online ? 'dot dot--on' : 'dot'} />
              <span>{m.username}</span>
              <span className="muted member-role">{m.role === 'admin' ? t('common.admin') : ''}</span>
            </li>
          ))}
        </ul>
        <p className="muted note">{t('chat.discordNote')}</p>
      </aside>
    </div>
  );
}
