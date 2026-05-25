import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle, X, Send, Bot, User, Ticket, Zap, Loader } from 'lucide-react'
import { chatbotService } from '../../services/chatbotService'

const WELCOME_MSG = {
  id: 1,
  role: 'assistant',
  content: '👋 Bună! Sunt **IT Helper**, asistentul tău virtual.\n\nDescrieți problema cu dispozitivul vostru și vă voi ajuta să o rezolvați rapid. Dacă nu reușim, vă ajut să creați un ticket de suport.',
  timestamp: new Date()
}

export default function ITHelperChat() {
  const [open, setOpen]           = useState(false)
  const [messages, setMessages]   = useState([WELCOME_MSG])
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [quickTips, setQuickTips] = useState([])
  const [showTips, setShowTips]   = useState(true)
  const [unread, setUnread]       = useState(0)
  const [online, setOnline]       = useState(true)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)
  const navigate  = useNavigate()

  useEffect(() => {
    chatbotService.getQuickTips().then(d => setQuickTips(d.tips || []))
    chatbotService.health().then(setOnline)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (open) { setUnread(0); setTimeout(() => inputRef.current?.focus(), 100) }
  }, [open])

  const getHistory = () =>
    messages
      .filter(m => m.id !== 1)
      .map(m => ({ role: m.role, content: m.content }))

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    setShowTips(false)

    const userMsg = { id: Date.now(), role: 'user', content: msg, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const data = await chatbotService.sendMessage(msg, getHistory())

      const botMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
        suggestTicket: data.suggest_ticket,
        ticketTitle: data.ticket_title,
        ticketDesc: data.ticket_desc
      }
      setMessages(prev => [...prev, botMsg])
      if (!open) setUnread(u => u + 1)
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: '⚠️ Serviciul este momentan indisponibil. Vă rugăm să creați un ticket direct.',
        timestamp: new Date()
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTicket = (title, desc) => {
    setOpen(false)
    navigate('/complaints/new', { state: { prefillTitle: title, prefillDesc: desc } })
  }

  const formatContent = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>')
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 1000,
          width: 58, height: 58, borderRadius: '50%',
          background: online ? 'var(--teal)' : '#999',
          color: '#fff', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(0,137,123,.5)',
          transition: 'transform .2s, box-shadow .2s',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.boxShadow = '0 6px 28px rgba(0,137,123,.6)' }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,137,123,.5)' }}
        title="IT Helper - Suport instant"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
        {!open && unread > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            background: '#f44336', color: '#fff',
            borderRadius: '50%', width: 20, height: 20,
            fontSize: 11, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {unread}
          </span>
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 100, right: 28, zIndex: 999,
          width: 380, height: 540,
          background: 'var(--surface)',
          borderRadius: 20,
          boxShadow: '0 20px 60px rgba(0,0,0,.2)',
          border: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideUp .25s ease'
        }}>
          <style>{`
            @keyframes slideUp {
              from { opacity: 0; transform: translateY(20px) scale(.95); }
              to   { opacity: 1; transform: translateY(0) scale(1); }
            }
            .chat-bubble { animation: fadeIn .2s ease; }
            @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
          `}</style>

          {/* Header */}
          <div style={{
            padding: '16px 20px',
            background: 'linear-gradient(135deg, var(--teal-dark), var(--teal))',
            color: '#fff',
            display: 'flex', alignItems: 'center', gap: 12
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Bot size={22} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>IT Helper</div>
              <div style={{ fontSize: 12, opacity: .8, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: online ? '#69f0ae' : '#ff5252',
                  display: 'inline-block'
                }} />
                {online ? 'Online · Suport instant' : 'Offline'}
              </div>
            </div>
            <button onClick={() => setOpen(false)}
              style={{ background: 'none', color: '#fff', padding: 4, borderRadius: 6, opacity: .7 }}>
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '16px 14px',
            display: 'flex', flexDirection: 'column', gap: 12
          }}>
            {messages.map(msg => (
              <div key={msg.id} className="chat-bubble"
                style={{ display: 'flex', gap: 8, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                {/* Avatar */}
                <div style={{
                  width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                  background: msg.role === 'user' ? 'var(--teal)' : 'var(--teal-bg)',
                  color: msg.role === 'user' ? '#fff' : 'var(--teal)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>

                {/* Bubble */}
                <div style={{ maxWidth: '78%' }}>
                  <div style={{
                    padding: '10px 14px',
                    borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                    background: msg.role === 'user' ? 'var(--teal)' : 'var(--bg)',
                    color: msg.role === 'user' ? '#fff' : 'var(--text)',
                    fontSize: 13, lineHeight: 1.6,
                    border: msg.role === 'assistant' ? '1px solid var(--border)' : 'none'
                  }}
                    dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }}
                  />

                  {/* Ticket suggestion button */}
                  {msg.suggestTicket && (
                    <button
                      onClick={() => handleCreateTicket(msg.ticketTitle, msg.ticketDesc)}
                      style={{
                        marginTop: 8, padding: '9px 14px',
                        background: 'var(--teal)', color: '#fff',
                        borderRadius: 10, fontSize: 13, fontWeight: 600,
                        display: 'flex', alignItems: 'center', gap: 6,
                        cursor: 'pointer', border: 'none', width: '100%',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(0,137,123,.3)'
                      }}>
                      <Ticket size={15} />
                      Creează ticket de suport
                    </button>
                  )}

                  <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 4,
                    textAlign: msg.role === 'user' ? 'right' : 'left' }}>
                    {msg.timestamp?.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="chat-bubble" style={{ display: 'flex', gap: 8 }}>
                <div style={{
                  width: 30, height: 30, borderRadius: '50%',
                  background: 'var(--teal-bg)', color: 'var(--teal)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <Bot size={14} />
                </div>
                <div style={{
                  padding: '12px 16px', borderRadius: '4px 16px 16px 16px',
                  background: 'var(--bg)', border: '1px solid var(--border)',
                  display: 'flex', gap: 4, alignItems: 'center'
                }}>
                  {[0, 1, 2].map(i => (
                    <span key={i} style={{
                      width: 7, height: 7, borderRadius: '50%',
                      background: 'var(--teal)',
                      animation: `bounce .8s ${i * 0.15}s infinite`,
                      display: 'inline-block'
                    }} />
                  ))}
                  <style>{`@keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }`}</style>
                </div>
              </div>
            )}

            {/* Quick tips */}
            {showTips && quickTips.length > 0 && (
              <div style={{ marginTop: 4 }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 8, fontWeight: 600 }}>
                  <Zap size={11} style={{ display: 'inline', marginRight: 4 }} />
                  PROBLEME FRECVENTE
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {quickTips.map((tip, i) => (
                    <button key={i} onClick={() => sendMessage(tip)}
                      style={{
                        padding: '5px 10px', borderRadius: 99,
                        background: 'var(--teal-bg)', color: 'var(--teal-dark)',
                        border: '1px solid var(--teal-light)',
                        fontSize: 11, fontWeight: 500, cursor: 'pointer'
                      }}>
                      {tip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '12px 14px',
            borderTop: '1px solid var(--border)',
            display: 'flex', gap: 8, alignItems: 'flex-end'
          }}>
            <textarea
              ref={inputRef}
              rows={1}
              className="form-input"
              placeholder="Descrieți problema..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  sendMessage()
                }
              }}
              style={{
                flex: 1, resize: 'none', minHeight: 40, maxHeight: 100,
                padding: '10px 12px', fontSize: 13,
                borderRadius: 12, overflowY: 'auto'
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: input.trim() && !loading ? 'var(--teal)' : 'var(--border)',
                color: '#fff', border: 'none', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'background .15s'
              }}>
              {loading ? <Loader size={16} style={{ animation: 'spin .7s linear infinite' }} /> : <Send size={16} />}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
