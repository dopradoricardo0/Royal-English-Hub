import { useState } from 'react'
import { useLocation } from 'wouter'
import { motion } from 'framer-motion'
import { Loader2, Eye, EyeOff, Crown, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

export default function Signup() {
  const [, setLocation] = useLocation()
  const { signUp, error, isConfigured } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLocalError('')
    if (!name || !email || !password) { setLocalError('Preencha todos os campos.'); return }
    if (password.length < 6) { setLocalError('A senha deve ter ao menos 6 caracteres.'); return }
    setLoading(true)
    const { data, error: authError } = await signUp(email, password, name)
    setLoading(false)
    if (authError) { setLocalError(authError.message || 'Erro ao criar conta.'); return }
    if (data?.user) setSuccess(true)
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#0A0F1E] flex flex-col items-center justify-center px-6 text-center gap-6">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <CheckCircle2 className="w-20 h-20 text-[#C9A84C] mx-auto" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="space-y-3">
          <h2 className="text-2xl font-black text-[#F5D17A]">Conta criada! 🎉</h2>
          <p className="text-[#8A95A5]">Confirme seu e-mail e depois entre para começar sua jornada.</p>
        </motion.div>
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={() => setLocation('/login')}
          className="w-full max-w-sm h-14 bg-[#C62828] hover:bg-[#E53935] text-white font-bold text-base rounded-xl transition-colors"
        >
          Ir para o Login
        </motion.button>
      </div>
    )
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
          <h1 className="text-2xl font-black text-[#F5D17A]">Criar conta grátis</h1>
          <p className="text-[#8A95A5] text-sm">Comece sua jornada rumo à fluência</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-[#8A95A5] uppercase tracking-wider">Seu nome</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="João Silva"
              className="w-full bg-[#111827] border border-[#1E2A3A] rounded-xl px-4 py-3.5 text-[#F0F0F0] placeholder:text-[#8A95A5]/50 focus:outline-none focus:border-[#C9A84C] transition-colors"
            />
          </div>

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
                placeholder="mínimo 6 caracteres"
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
              ⚠️ Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para ativar o cadastro.
            </div>
          )}

          <motion.button
            type="submit"
            disabled={loading || !isConfigured}
            whileTap={{ scale: 0.98 }}
            className="w-full h-14 bg-[#C62828] hover:bg-[#E53935] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-base rounded-xl transition-colors flex items-center justify-center"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Criar conta grátis'}
          </motion.button>

          <button
            type="button"
            onClick={() => setLocation('/login')}
            className="w-full text-center text-[#8A95A5] text-sm hover:text-[#F5D17A] transition-colors py-2"
          >
            Já tem conta? <span className="text-[#C9A84C] font-semibold">Entrar</span>
          </button>
        </form>
      </motion.div>
    </div>
  )
}
