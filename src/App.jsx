import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CalendarClock,
  Coins,
  Percent,
  ReceiptText,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

const TAX_THRESHOLD = 7_500_000
const TAX_RATE = 0.2

// Tenor berbasis hari memakai basis 365 hari, tenor bulan memakai basis 12 bulan (pro-rata)
const TENORS = [
  { id: '14d', label: '14 Hari', fraction: 14 / 365 },
  { id: '1m', label: '1 Bulan', fraction: 1 / 12 },
  { id: '3m', label: '3 Bulan', fraction: 3 / 12 },
  { id: '6m', label: '6 Bulan', fraction: 6 / 12 },
  { id: '12m', label: '12 Bulan', fraction: 12 / 12 },
]

const RATES = [4.25, 5.25, 5.75, 6.0, 6.5, 6.75, 7.0, 7.5, 8.0]

const idr = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const thousands = new Intl.NumberFormat('id-ID')

const rateLabel = (r) => `${r.toFixed(2).replace('.', ',')}%`

function parsePrincipal(text) {
  const digits = text.replace(/\D/g, '')
  return digits ? Number(digits) : 0
}

/** Animasi count-up: nilai bergerak halus menuju target setiap kali berubah */
function useAnimatedNumber(target, duration = 550) {
  const [display, setDisplay] = useState(target)
  const fromRef = useRef(target)

  useEffect(() => {
    const from = fromRef.current
    if (from === target) return
    let raf
    const start = performance.now()
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const value = from + (target - from) * eased
      setDisplay(value)
      if (progress < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        fromRef.current = target
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      fromRef.current = target
      cancelAnimationFrame(raf)
    }
  }, [target, duration])

  return display
}

/** Hiasan latar: blob cahaya mengambang + pola grid halus */
function Backdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, oklch(0.5 0.02 255 / 0.14) 1px, transparent 1px), linear-gradient(to bottom, oklch(0.5 0.02 255 / 0.14) 1px, transparent 1px)',
          backgroundSize: '3.5rem 3.5rem',
          maskImage:
            'radial-gradient(ellipse 80% 60% at 50% 0%, black 30%, transparent 75%)',
        }}
      />
      <div className="animate-float absolute -top-32 -left-24 size-[28rem] rounded-full bg-emerald-500/16 blur-3xl" />
      <div className="animate-float-slow absolute top-1/3 -right-32 size-[26rem] rounded-full bg-teal-400/12 blur-3xl" />
      <div className="animate-glow-pulse absolute -bottom-40 left-1/3 size-[30rem] rounded-full bg-emerald-400/10 blur-3xl" />
    </div>
  )
}

function ResultRow({ icon: Icon, label, value, negative = false }) {
  const animated = useAnimatedNumber(value)
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <span className="text-muted-foreground flex items-center gap-2.5 text-sm">
        <Icon className="size-4 text-emerald-400/70" />
        {label}
      </span>
      <span
        className={cn(
          'font-semibold tabular-nums transition-colors',
          negative && value > 0 ? 'text-amber-400' : 'text-foreground',
        )}
      >
        {negative && value > 0 ? '− ' : ''}
        {idr.format(animated)}
      </span>
    </div>
  )
}

export default function App() {
  const [principalText, setPrincipalText] = useState('')
  const [rateText, setRateText] = useState('')
  const [tenorId, setTenorId] = useState('1m')
  const [manualTax, setManualTax] = useState(false)

  const principal = parsePrincipal(principalText)
  const rate = rateText ? Number(rateText) : 0
  const tenor = TENORS.find((t) => t.id === tenorId)

  // Auto-trigger: modal >= Rp7.500.000 memaksa pajak aktif; di bawahnya pengguna bebas memilih
  const isAutoTax = principal >= TAX_THRESHOLD
  const taxActive = isAutoTax || manualTax

  const { gross, tax, net, total } = useMemo(() => {
    const gross = principal * (rate / 100) * tenor.fraction
    const tax = taxActive ? gross * TAX_RATE : 0
    const net = gross - tax
    return { gross, tax, net, total: principal + net }
  }, [principal, rate, tenor, taxActive])

  const animatedTotal = useAnimatedNumber(total)

  const handlePrincipalChange = (e) => {
    const value = parsePrincipal(e.target.value)
    setPrincipalText(value ? thousands.format(value) : '')
  }

  return (
    <div className="relative min-h-screen px-4 py-10 sm:py-16">
      <Backdrop />

      <main className="relative mx-auto w-full max-w-3xl">
        <header className="animate-fade-up mb-10 text-center">
          <Badge
            variant="outline"
            className="mb-4 gap-1.5 border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-emerald-300"
          >
            <Sparkles className="size-3.5" />
            Kalkulator Finansial
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            Kalkulator{' '}
            <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Pendapatan Bunga
            </span>
          </h1>
          <p className="text-muted-foreground mx-auto mt-3 max-w-md text-sm text-pretty">
            Hitung estimasi laba kotor, pajak, laba bersih, dan total dana
            akhir Anda secara instan — tanpa tombol hitung.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          {/* ── Panel Input ─────────────────────────────── */}
          <Card className="animate-fade-up bg-card/70 border-white/8 shadow-xl shadow-black/20 backdrop-blur-sm transition-shadow duration-300 [animation-delay:120ms] hover:shadow-emerald-950/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-300">
                  <Wallet className="size-4" />
                </span>
                Data Investasi
              </CardTitle>
              <CardDescription>
                Semua hasil diperbarui otomatis saat Anda mengetik.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="grid gap-2">
                <Label htmlFor="principal">Modal Utama (Dana Pokok)</Label>
                <div className="relative">
                  <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-semibold">
                    Rp
                  </span>
                  <Input
                    id="principal"
                    type="text"
                    inputMode="numeric"
                    placeholder="10.000.000"
                    value={principalText}
                    onChange={handlePrincipalChange}
                    className="h-11 pl-10 font-semibold tabular-nums"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="rate">Suku Bunga (% p.a)</Label>
                <Select value={rateText} onValueChange={setRateText}>
                  <SelectTrigger
                    id="rate"
                    className="h-11 w-full data-[size=default]:h-11"
                  >
                    <Percent className="size-4 text-emerald-400/70" />
                    <SelectValue placeholder="Pilih suku bunga" />
                  </SelectTrigger>
                  <SelectContent>
                    {RATES.map((r) => (
                      <SelectItem key={r} value={String(r)}>
                        <span className="font-semibold tabular-nums">
                          {rateLabel(r)}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          per tahun
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Tenor (Jangka Waktu)</Label>
                <div className="grid grid-cols-3 gap-2" role="radiogroup">
                  {TENORS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={tenorId === t.id}
                      onClick={() => setTenorId(t.id)}
                      className={cn(
                        'rounded-lg border px-2 py-2.5 text-sm font-semibold transition-all duration-200 select-none',
                        tenorId === t.id
                          ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-300 shadow-[0_0_16px_-4px] shadow-emerald-400/40'
                          : 'border-input text-muted-foreground hover:border-emerald-400/40 hover:text-foreground bg-transparent',
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <label
                htmlFor="tax"
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all duration-300 select-none',
                  isAutoTax
                    ? 'border-amber-400/50 bg-amber-400/10 shadow-[0_0_20px_-6px] shadow-amber-400/30'
                    : taxActive
                      ? 'border-emerald-400/50 bg-emerald-400/10'
                      : 'border-input hover:border-emerald-400/40',
                )}
              >
                <Checkbox
                  id="tax"
                  checked={taxActive}
                  disabled={isAutoTax}
                  onCheckedChange={(checked) => setManualTax(checked === true)}
                  className="mt-0.5 disabled:opacity-100"
                />
                <span className="grid gap-1">
                  <span className="text-sm font-semibold">
                    Potongan Pajak 20%
                  </span>
                  {isAutoTax ? (
                    <Badge className="animate-fade-up border-transparent bg-amber-400/20 text-amber-300">
                      <Zap className="size-3" />
                      Aktif otomatis — modal ≥ {idr.format(TAX_THRESHOLD)}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground text-xs">
                      Tercentang otomatis jika modal mencapai{' '}
                      {idr.format(TAX_THRESHOLD)}
                    </span>
                  )}
                </span>
              </label>
            </CardContent>
          </Card>

          {/* ── Panel Hasil ─────────────────────────────── */}
          <Card className="animate-fade-up bg-card/70 border-white/8 shadow-xl shadow-black/20 backdrop-blur-sm transition-shadow duration-300 [animation-delay:240ms] hover:shadow-emerald-950/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-300">
                  <TrendingUp className="size-4" />
                </span>
                Estimasi Hasil
              </CardTitle>
              <CardDescription>
                Proyeksi untuk tenor {tenor.label.toLowerCase()}
                {rateText ? ` dengan bunga ${rateLabel(rate)} p.a` : ''}.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex grow flex-col">
              <div>
                <ResultRow
                  icon={Coins}
                  label="Laba Kotor (sebelum pajak)"
                  value={gross}
                />
                <Separator />
                <ResultRow
                  icon={ReceiptText}
                  label={`Pajak ${taxActive ? '(20%)' : '(tidak aktif)'}`}
                  value={tax}
                  negative
                />
                <Separator />
                <ResultRow icon={Wallet} label="Laba Bersih" value={net} />
              </div>

              <div className="mt-auto pt-5">
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white shadow-lg shadow-emerald-950/50">
                  <div className="animate-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                  <p className="text-xs font-semibold tracking-wide text-emerald-50/80 uppercase">
                    Total Akhir (Modal + Laba Bersih)
                  </p>
                  <p className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums">
                    {idr.format(animatedTotal)}
                  </p>
                </div>
                <p className="text-muted-foreground/70 mt-4 flex items-center justify-center gap-1.5 text-center text-xs">
                  <CalendarClock className="size-3.5" />
                  Pro-rata: 14 hari basis 365 hari, tenor bulanan basis 12
                  bulan.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
