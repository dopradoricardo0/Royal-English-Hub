import { useState } from 'react'
import { useLocation } from 'wouter'
import { motion } from 'framer-motion'
import { Loader2, Eye, EyeOff, Crown } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

export default function Login() {
  const [, setLocation] = useLocation()
  const { signIn, error, isConfigured } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLocalError('')
    if (!email || !password) { setLocalError('Preencha todos os campos.'); return }
    setLoading(true)
    const { error: authError } = await signIn(email, password)
    setLoading(false)
    if (authError) { setLocalError(authError.message || 'Erro ao entrar. Tente novamente.'); return }
    setLocation('/home')
  }

  return (
    <div className="min-h-screen bg-[#0A0F1E] flex flex-col items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-8"
      >
        {/* Logo */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-[rgba(201,168,76,0.15)] border border-[#C9A84C]/30 flex items-center justify-center mx-auto">
            <Crown className="w-8 h-8 text-[#C9A84C]" />
          </div>
          <h1 className="text-3xl font-black text-[#F5D17A]">Royal App</h1>
          <p className="text-[#8A95A5] text-sm">Destrava seu inglês em 8 semanas</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-[#8A95A5] uppercase tracking-wider">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full bg-[#111827] border border-[#1E2A3A] rounded-xl px-4 py-3.5 text-[#F0F0F0] placeholder:text-[#8A95A5]/50 focus:outline-none focus:border-[#C9A84C] transition-colors"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-[#8A95A5] uppercase tracking-wider">Senha</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#111827] border border-[#1E2A3A] rounded-xl px-4 py-3.5 pr-12 text-[#F0F0F0] placeholder:text-[#8A95A5]/50 focus:outline-none focus:border-[#C9A84C] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A95A5] hover:text-[#F0F0F0] transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {(localError || error) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-[rgba(198,40,40,0.15)] border border-[#C62828]/40 rounded-xl px-4 py-3 text-[#E53935] text-sm"
            >
              {localError || error}
            </motion.div>
          )}

          {!isConfigured && (
            <div className="bg-[rgba(201,168,76,0.1)] border border-[#C9A84C]/30 rounded-xl px-4 py-3 text-[#C9A84C] text-xs">
              ⚠️ Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para ativar o login.
            </div>
          )}

          <motion.button
            type="submit"
            disabled={loading || !isConfigured}
            whileTap={{ scale: 0.98 }}
            className="w-full h-14 bg-[#C62828] hover:bg-[#E53935] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-base rounded-xl transition-colors flex items-center justify-center"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Entrar'}
          </motion.button>

          <button
            type="button"
            onClick={() => setLocation('/signup')}
            className="w-full text-center text-[#8A95A5] text-sm hover:text-[#F5D17A] transition-colors py-2"
          >
            Não tem conta? <span className="text-[#C9A84C] font-semibold">Criar conta grátis</span>
          </button>

          <button
            type="button"
            onClick={() => setLocation('/onboarding')}
            className="w-full text-center text-[#8A95A5] text-xs hover:text-[#F0F0F0] transition-colors py-1"
          >
            Continuar sem conta →
          </button>
        </form>
      </motion.div>
    </div>
  )
}
