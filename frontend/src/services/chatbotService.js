const CHATBOT_URL = 'http://localhost:5001'

export const chatbotService = {
  sendMessage: async (message, history = []) => {
    const res = await fetch(`${CHATBOT_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history })
    })
    if (!res.ok) throw new Error('Chat service unavailable')
    return res.json()
  },

  getQuickTips: async () => {
    const res = await fetch(`${CHATBOT_URL}/quick-tips`)
    if (!res.ok) return { tips: [] }
    return res.json()
  },

  health: async () => {
    const res = await fetch(`${CHATBOT_URL}/health`)
    return res.ok
  }
}
