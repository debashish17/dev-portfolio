import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, useTransform } from 'motion/react';
import { useRoute, useIsMobile, useMouseParallaxMV, easeOut, clamp, remap, LogoMark, Circle, Bar, Triangle, Wedge, Ring, Halftone, LiveClock, SectionMarker } from '../components/primitives.jsx';
import Resumes from '../components/resumes.jsx';
// CONTACT PAGE
// Big propaganda-style "TRANSMIT" panel with form + contact details

export default function ContactPage() {
  const isMobile = useIsMobile();
  // MotionValue parallax — same feel, but no page re-render per mousemove
  const mouse = useMouseParallaxMV(isMobile ? 0 : 5);
  const ringParallax = useTransform([mouse.x, mouse.y], ([x, y]) => `translate(${x * 4}px, ${y * 4}px)`);
  const cardParallax = useTransform([mouse.x, mouse.y], ([x, y]) => `translate(${x * -2}px, ${y * -2}px)`);


  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errMsg, setErrMsg] = useState('');
  const [bot, setBot] = useState(''); // honeypot — real people never fill this

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setStatus('sending');
    setErrMsg('');
    try {
      // /api/contact holds the Web3Forms key and applies origin + rate limits.
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, botcheck: bot }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setStatus('sent');
        setTimeout(() => {
          setStatus('idle');
          setForm({ name: '', email: '', message: '' });
        }, 4000);
      } else {
        setErrMsg(data.error || '');
        setStatus('error');
        setTimeout(() => setStatus('idle'), 6000);
      }
    } catch {
      setErrMsg('');
      setStatus('error');
      setTimeout(() => setStatus('idle'), 6000);
    }
  };

  return (
    <div className="paper-bg" style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div className="grid-overlay" />

      {/* Background giant ring */}
      <motion.div className="contact-decor-ring" style={{
        position: 'absolute',
        right: -300, top: -200,
        width: 800, height: 800,
        border: '3px solid var(--ink)',
        borderRadius: '50%',
        opacity: 0.1,
        transform: ringParallax,
      }} />
      <div className="contact-decor-circle" style={{
        position: 'absolute',
        left: -120, bottom: -120,
        width: 380, height: 380,
        background: 'var(--red)',
        borderRadius: '50%',
        opacity: 0.12,
      }} />

      {/* Big background type */}
      <div style={{
        position: 'absolute',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        textAlign: 'center',
      }}>
        <div className="display contact-bg-title" style={{
          fontSize: '15vw',
          color: 'var(--ink)',
          letterSpacing: '-0.06em',
          lineHeight: 0.85,
          opacity: 0.06,
        }}>
          TRANSMIT
        </div>
      </div>

      {/* Content scrolls over the fixed artwork; when it fits, it centres. */}
      <div className="contact-scroll">
      <div className="contact-page-header">
        <div className="label folio-kicker">FOLIO № V · TRANSMIT</div>
      </div>

      {/* Two column layout */}
      <div className="contact-grid">
        {/* LEFT: contact details */}
        <div style={{ position: 'relative' }}>
          <div className="display contact-title" style={{
            fontSize: 'clamp(48px, min(8vw, 12vh), 120px)',
            color: 'var(--ink)',
            letterSpacing: '-0.04em',
            lineHeight: 0.85,
            marginBottom: 24,
          }}>
            LET'S<br />
            <span style={{ color: 'var(--red)' }}>BUILD.</span>
          </div>

          <div style={{
            fontSize: 17,
            lineHeight: 1.5,
            maxWidth: 480,
            marginBottom: 'clamp(12px, 3.5vh, 32px)',
            textWrap: 'pretty',
          }}>
            Open to full-time software engineering roles — AI, backend or
            full-stack — and to collaboration. Pen the message, or reach out direct.
          </div>

          {/* Contact rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 520 }}>
            <ContactRow label="EMAIL" value="ddev54081@gmail.com" href="mailto:ddev54081@gmail.com" />

            <ContactRow label="GITHUB" value="@debashish17" href="https://github.com/debashish17" />
            <ContactRow label="LINKEDIN" value="Dibya Debashish Bhoi" href="https://www.linkedin.com/in/debashish1729/" />
            <ContactRow label="INSTAGRAM" value="@debashish_1719" href="https://instagram.com/debashish_1719" />
          </div>
          <Resumes />
        </div>

        {/* RIGHT: transmission card */}
        <motion.div style={{
          position: 'relative',
          transform: cardParallax,
        }}>
          {/* Behind shadow */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'var(--red)',
            transform: 'translate(14px, 14px)',
          }} />
          <div className="contact-transmit-card" style={{
            position: 'relative',
            background: 'var(--ink)',
            color: 'var(--cream)',
            padding: 'clamp(20px, 4.5vh, 40px) clamp(24px, 3vw, 40px)',
            border: '3px solid var(--ink)',
          }}>
            {/* Corner block */}
            <div style={{
              position: 'absolute',
              top: 0, right: 0,
              width: 0, height: 0,
              borderTop: '60px solid var(--ochre)',
              borderLeft: '60px solid transparent',
            }} />

            <div className="label" style={{ color: 'var(--ochre)', marginBottom: 8 }}>· TRANSMISSION FORM ·</div>
            <div className="display" style={{ fontSize: 36, marginBottom: 'clamp(10px, 2.6vh, 24px)', letterSpacing: '-0.02em' }}>
              SEND<span style={{ color: 'var(--red)' }}>.</span>
            </div>

            {status === 'sent' ? (
              <div style={{
                padding: '40px 0',
                textAlign: 'center',
              }}>
                <div style={{
                  width: 80, height: 80,
                  margin: '0 auto 20px',
                  background: 'var(--red)',
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 40,
                  animation: 'pulseScale 0.8s ease-out',
                }}>
                  ✓
                </div>
                <div className="display" style={{ fontSize: 24, color: 'var(--ochre)' }}>
                  TRANSMITTED.
                </div>
                <div className="mono" style={{ fontSize: 11, opacity: 0.6, marginTop: 8 }}>
                  RECEIPT NO. {Math.floor(Math.random() * 9000 + 1000)}-XX
                </div>
                <style>{`
                  @keyframes pulseScale {
                    0% { transform: scale(0); }
                    60% { transform: scale(1.15); }
                    100% { transform: scale(1); }
                  }
                `}</style>
              </div>
            ) : (
              <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(8px, 1.8vh, 16px)' }}>
                <Field
                  label="DESIGNATION"
                  value={form.name}
                  onChange={(v) => setForm({ ...form, name: v })}
                  placeholder="Your name"
                />
                <Field
                  label="SIGNAL"
                  value={form.email}
                  onChange={(v) => setForm({ ...form, email: v })}
                  placeholder="Your email"
                  type="email"
                />
                <input
                  type="text"
                  name="botcheck"
                  value={bot}
                  onChange={(e) => setBot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
                />
                <FieldArea
                  label="MESSAGE"
                  value={form.message}
                  onChange={(v) => setForm({ ...form, message: v })}
                  placeholder="What are we building?"
                />
                {status === 'error' && (
                  <div className="mono" style={{ fontSize: 11, color: 'var(--red)', letterSpacing: '0.1em' }}>
                    {errMsg ? errMsg.toUpperCase() : 'TRANSMISSION FAILED · TRY AGAIN'}
                  </div>
                )}
                <button type="submit" disabled={status === 'sending'} style={{
                  marginTop: 8,
                  padding: '16px 24px',
                  background: status === 'sending' ? 'var(--ochre)' : 'var(--red)',
                  color: 'var(--cream)',
                  border: '2px solid var(--cream)',
                  cursor: status === 'sending' ? 'not-allowed' : 'pointer',
                  fontFamily: 'Archivo, sans-serif',
                  fontWeight: 800,
                  letterSpacing: '0.18em',
                  fontSize: 13,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'background 0.2s',
                }} className="clickable" data-magnet>
                  <span>{status === 'sending' ? 'TRANSMITTING...' : 'TRANSMIT'}</span>
                  <span>{status === 'sending' ? '···' : '→'}</span>
                </button>
              </form>
            )}

            <div style={{
              marginTop: 'clamp(12px, 2.6vh, 24px)',
              paddingTop: 'clamp(10px, 2.2vh, 20px)',
              borderTop: '1px solid rgba(242,234,211,0.15)',
              display: 'flex', justifyContent: 'space-between',
            }}>
              <div className="mono" style={{ fontSize: 10, opacity: 0.6 }}>
                CHANNEL · DIRECT
              </div>
              <div className="mono" style={{ fontSize: 10, opacity: 0.6 }}>
                <LiveClock />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
      </div>
    </div>
  );
}

function ContactRow({ label, value, href }) {
  const Tag = href ? 'a' : 'div';
  return (
    <Tag
      href={href}
      target={href && href.startsWith('http') ? '_blank' : undefined}
      data-magnet={href ? '' : undefined}
      className="contact-row"
      style={{
        display: 'grid',
        gridTemplateColumns: '90px 1fr 24px',
        alignItems: 'center',
        gap: 16,
        padding: 'clamp(8px, 1.6vh, 14px) 0',
        borderBottom: '1px solid rgba(10,10,10,0.15)',
        textDecoration: 'none',
        color: 'var(--ink)',
        cursor: href ? 'pointer' : 'default',
        transition: 'transform 0.2s, color 0.2s',
      }}
      onMouseEnter={(e) => {
        if (href) {
          e.currentTarget.style.transform = 'translateX(8px)';
          e.currentTarget.style.color = 'var(--red)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = '';
        e.currentTarget.style.color = '';
      }}
    >
      <div className="label" style={{ color: 'var(--red)' }}>{label}</div>
      <div className="contact-row-value" style={{
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 14,
        fontWeight: 600,
      }}>{value}</div>
      {href && <div style={{ fontWeight: 800 }}>↗</div>}
    </Tag>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <div className="label" style={{ color: 'var(--ochre)', marginBottom: 6 }}>{label}</div>
      <input
        value={value}
        type={type}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '12px 14px',
          background: 'transparent',
          border: 'none',
          borderBottom: '2px solid var(--cream)',
          color: 'var(--cream)',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 14,
          outline: 'none',
        }}
      />
    </div>
  );
}

function FieldArea({ label, value, onChange, placeholder }) {
  return (
    <div>
      <div className="label" style={{ color: 'var(--ochre)', marginBottom: 6 }}>{label}</div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        style={{
          width: '100%',
          padding: '12px 14px',
          background: 'transparent',
          border: 'none',
          borderBottom: '2px solid var(--cream)',
          color: 'var(--cream)',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 14,
          outline: 'none',
          resize: 'none',
        }}
      />
    </div>
  );
}

window.ContactPage = ContactPage;

