import { createContext, useState, useContext } from 'react'
import { en } from '../i18n/en'
import { ro } from '../i18n/ro'
import { fa } from '../i18n/fa'

const translations = { en, ro, fa }

export const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() =>
    localStorage.getItem('harmony_lang') || 'en'
  )

  const t = (key) => {
    const keys = key.split('.')
    let val = translations[lang]
    for (const k of keys) val = val?.[k]
    return val || key
  }

  const changeLang = (l) => {
    localStorage.setItem('harmony_lang', l)
    setLang(l)
    // Set RTL for Persian
    document.documentElement.dir = l === 'fa' ? 'rtl' : 'ltr'
  }

  // Apply dir on mount
  if (typeof document !== 'undefined') {
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr'
  }

  return (
    <LangContext.Provider value={{ lang, changeLang, t }}>
      {children}
    </LangContext.Provider>
  )
}

export const useLang = () => useContext(LangContext)
