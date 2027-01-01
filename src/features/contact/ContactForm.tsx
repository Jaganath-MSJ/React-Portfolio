import { useState, type ChangeEvent, type FormEvent } from 'react';
import data from '@/data/data.json';
import { IcSend } from '@/shared/icons';
import styles from './Contact.module.css';

const EMPTY = { name: '', email: '', message: '' };

type Status = 'idle' | 'sending' | 'sent' | 'failed';

/**
 * Sends the message through Netlify Forms, which knows the form from its hidden
 * copy in index.html. Field names must be the same in both places.
 */
export function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [err, setErr] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const cc = data.contact;
  const subject = `Portfolio message from ${form.name.trim()}`;
  const mailto = `mailto:${data.profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(form.message)}`;

  function change(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErr('');
    setStatus('idle');
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;
    const fields = new FormData(e.currentTarget);
    const emailInput = e.currentTarget.elements.namedItem('email') as HTMLInputElement;
    if (form.name.trim().length < 2) return setErr('Name is too short');
    if (!emailInput.validity.valid) return setErr('Enter a valid email address');
    if (form.message.trim().length < 10) return setErr('Message is too short');

    fields.set('form-name', 'contact');
    fields.set('subject', subject);
    setErr('');
    setStatus('sending');
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(fields as unknown as Record<string, string>).toString(),
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setForm(EMPTY);
      setStatus('sent');
    } catch {
      // the text stays in the form, and the link below takes it to a mail app
      setStatus('failed');
    }
  }

  const sending = status === 'sending';
  const isError = Boolean(err) || status === 'failed';
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      {/* people never see this field; Netlify drops messages where a bot filled it in */}
      <div hidden>
        <input name="bot-field" aria-label="Leave this empty" tabIndex={-1} autoComplete="off" />
      </div>
      <div className={styles.field}>
        <label htmlFor="cf-name">{cc.nameLabel}</label>
        <input
          id="cf-name"
          name="name"
          value={form.name}
          onChange={change}
          placeholder={cc.namePlaceholder}
          autoComplete="name"
          readOnly={sending}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="cf-email">{cc.replyLabel}</label>
        <input
          id="cf-email"
          name="email"
          type="email"
          required
          value={form.email}
          onChange={change}
          placeholder={cc.replyPlaceholder}
          autoComplete="email"
          readOnly={sending}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="cf-msg">{cc.messageLabel}</label>
        <textarea
          id="cf-msg"
          name="message"
          value={form.message}
          onChange={change}
          placeholder={cc.messagePlaceholder}
          readOnly={sending}
        />
      </div>
      <div className={styles.formFooter}>
        <p className={`${styles.status} ${isError ? styles.statusErr : ''}`} role="status">
          {err || (status === 'sent' ? cc.formSent : status === 'failed' ? cc.formFailed : cc.formHint)}
          {status === 'failed' && (
            <>
              {' '}
              <a href={mailto}>{cc.formFallback}</a>
            </>
          )}
        </p>
        <button type="submit" className="btn btn-primary" aria-disabled={sending}>
          {sending ? cc.sending : cc.submit} <IcSend width={14} height={14} />
        </button>
      </div>
    </form>
  );
}
