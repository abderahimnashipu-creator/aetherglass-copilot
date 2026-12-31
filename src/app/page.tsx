'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  CreditCard,
  Eye,
  Globe,
  Layers,
  Mic,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';

type Lang = 'en' | 'ar';
type SceneKey = 'studio' | 'obsidian' | 'riyadh' | 'arctic';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  actionCard?: {
    title: string;
    subtitle: string;
    amount: string;
    gateway: string;
    paid: boolean;
  };
}

const SCENES: Record<
  SceneKey,
  {
    labelEn: string;
    labelAr: string;
    bgStyle: string;
    orbA: string;
    orbB: string;
  }
> = {
  studio: {
    labelEn: 'Studio Desk',
    labelAr: 'استوديو دافئ',
    bgStyle: 'radial-gradient(circle at 25% 20%, #3d2c1e 0%, #171311 52%, #09080a 100%)',
    orbA: 'bg-amber-500/35',
    orbB: 'bg-emerald-400/25',
  },
  obsidian: {
    labelEn: 'Obsidian Prism',
    labelAr: 'منشور داكن',
    bgStyle: 'radial-gradient(circle at 75% 15%, #162b4d 0%, #0b1120 55%, #05070d 100%)',
    orbA: 'bg-cyan-400/30',
    orbB: 'bg-indigo-500/30',
  },
  riyadh: {
    labelEn: 'Riyadh Dusk',
    labelAr: 'غروب الرياض',
    bgStyle: 'radial-gradient(circle at 30% 80%, #4c1d4b 0%, #1a1026 50%, #09060f 100%)',
    orbA: 'bg-rose-500/30',
    orbB: 'bg-amber-400/25',
  },
  arctic: {
    labelEn: 'Arctic Glass',
    labelAr: 'زجاج قطبي',
    bgStyle: 'radial-gradient(circle at 60% 25%, #134e4a 0%, #0c1f24 55%, #060d10 100%)',
    orbA: 'bg-teal-300/30',
    orbB: 'bg-sky-400/25',
  },
};

const INITIAL_MESSAGES: Record<Lang, ChatMessage[]> = {
  en: [
    {
      id: 'm1',
      sender: 'ai',
      text: 'AetherGlass Concierge online. Ask me to book a VIP consultation, track an escrow settlement, or generate an instant checkout card.',
      timestamp: 'Just now',
    },
  ],
  ar: [
    {
      id: 'm1',
      sender: 'ai',
      text: 'مساعد أثير جلاس الذكي جاهز. اطلب حجز استشارة، متابعة تسوية مالية، أو إنشاء رابط دفع فوري داخل الواجهة الزجاجية.',
      timestamp: 'الآن',
    },
  ],
};

export default function AetherGlassCopilotPage() {
  const [lang, setLang] = useState<Lang>('en');
  const [scene, setScene] = useState<SceneKey>('studio');
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [xrayMode, setXrayMode] = useState<boolean>(false);
  const [listening, setListening] = useState<boolean>(false);

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES.en);
  const [input, setInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);

  // 3D Tilt & Specular Glint coordinates
  const chassisRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 25 });

  // Live FPS telemetry for DEV X-RAY mode
  const [fps, setFps] = useState<number>(60);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const isAr = lang === 'ar';

  // Tactile Web Audio synthesizer (zero external audio files)
  function playGlassChime(freq = 640, duration = 0.07) {
    if (!soundOn || typeof window === 'undefined') return;
    try {
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.045, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore autoplay restrictions before gesture
    }
  }

  // Real-time FPS monitor for DEV X-RAY
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let rafId: number;

    const loop = (now: number) => {
      frameCount++;
      if (now - lastTime >= 1000) {
        setFps(Math.min(120, Math.round((frameCount * 1000) / (now - lastTime))));
        frameCount = 0;
        lastTime = now;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!chassisRef.current) return;
    const rect = chassisRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 10;
    const rx = (0.5 - py) * 10;
    setTilt({
      rx: Number(rx.toFixed(2)),
      ry: Number(ry.toFixed(2)),
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 25 });
  }

  function switchLanguage(next: Lang) {
    playGlassChime(780);
    setLang(next);
    setMessages(INITIAL_MESSAGES[next]);
  }

  function triggerPrompt(promptText: string, mode: 'pay' | 'book' | 'audit' | 'custom') {
    playGlassChime(680);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: promptText,
      timestamp: isAr ? 'الآن' : 'Now',
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      playGlassChime(920, 0.09);
      let aiMsg: ChatMessage;

      if (mode === 'pay') {
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: isAr
            ? 'تم إنشاء بطاقة تسوية فورية متوافقة مع Stripe و PayTabs. اضغط لإتمام الدفع التجريبي:'
            : 'Generated an idempotent instant checkout card wired for Stripe & PayTabs webhooks. Tap below to simulate settlement:',
          timestamp: isAr ? 'الآن' : 'Now',
          actionCard: {
            title: isAr ? 'باقة استشارة وتطوير MVP' : 'Sprint Milestone #1 — MVP Architecture',
            subtitle: isAr ? 'تشفير TLS 1.3 • تسوية فورية' : 'Idempotent Webhook • TLS 1.3 Verified',
            amount: '$450.00',
            gateway: 'Stripe / PayTabs',
            paid: false,
          },
        };
      } else if (mode === 'book') {
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: isAr
            ? 'تم تأكيد الموعد غداً الساعة 14:00 بتوقيت غرينتش مع رابط اجتماع WebRTC مشفر تلقائياً.'
            : 'Reserved tomorrow at 14:00 UTC and provisioned an encrypted WebRTC room link with calendar sync.',
          timestamp: isAr ? 'الآن' : 'Now',
        };
      } else if (mode === 'audit') {
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: isAr
            ? 'فحص الأمان مكتمل: سياسات RLS نشطة، زمن الاستجابة 18ms، وسجل التدقيق AUDIT-904X جاهز للتصدير.'
            : 'Security telemetry verified: Row-Level Security active, 18ms Edge latency, and immutable trail AUDIT-904X sealed.',
          timestamp: isAr ? 'الآن' : 'Now',
        };
      } else {
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: isAr
            ? `تمت معالجة طلبك "${promptText}" عبر محرك الذكاء الاصطناعي ثنائي اللغة جاهز للربط مع Supabase و Next.js.`
            : `Processed "${promptText}" via bilingual AI intent routing—ready to connect directly to your Next.js + Supabase backend.`,
          timestamp: isAr ? 'الآن' : 'Now',
        };
      }

      setIsTyping(false);
      setMessages((prev) => [...prev, aiMsg]);
    }, 520);
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    const q = input.trim();
    const lower = q.toLowerCase();
    const mode =
      lower.includes('pay') || lower.includes('invoice') || lower.includes('دفع')
        ? 'pay'
        : lower.includes('book') || lower.includes('call') || lower.includes('حجز')
          ? 'book'
          : 'custom';
    triggerPrompt(q, mode);
  }

  function handlePayCard(id: string) {
    playGlassChime(1040, 0.12);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id && m.actionCard
          ? { ...m, actionCard: { ...m.actionCard, paid: true } }
          : m
      )
    );
  }

  function handleVoicePulse() {
    playGlassChime(580, 0.1);
    setListening(true);
    setTimeout(() => {
      setListening(false);
      triggerPrompt(
        isAr ? 'أنشئ رابط دفع فوري بقيمة 450 دولار' : 'Generate an instant $450 milestone checkout card',
        'pay'
      );
    }, 1100);
  }

  const activeScene = SCENES[scene];

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      style={{ background: activeScene.bgStyle }}
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-3 py-6 sm:p-8 transition-all duration-700 overflow-hidden"
    >
      {/* Ambient Depth Orbs Behind Transparent Glass */}
      <div
        className={`pointer-events-none absolute -top-20 -left-16 h-80 w-80 rounded-full blur-3xl animate-ambient-orb ${activeScene.orbA}`}
      />
      <div
        className={`pointer-events-none absolute bottom-10 -right-16 h-96 w-96 rounded-full blur-3xl animate-ambient-orb ${activeScene.orbB}`}
      />
      {/* Subtle geometric grid visible through the frosted glass */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* Top Studio Bar: Backdrop Switcher + Engineer X-Ray Toggle */}
      <div className="relative z-20 w-full max-w-md mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-full spatial-glass-pill border border-white/15">
          {(Object.keys(SCENES) as SceneKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                playGlassChime(600);
                setScene(key);
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition ${
                scene === key
                  ? 'bg-white/25 text-white shadow-sm'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              {isAr ? SCENES[key].labelAr : SCENES[key].labelEn}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            playGlassChime(860);
            setXrayMode((v) => !v);
          }}
          className={`px-3 py-1 rounded-full text-[11px] font-mono font-semibold border transition flex items-center gap-1.5 ${
            xrayMode
              ? 'bg-cyan-400/25 border-cyan-300 text-cyan-200 shadow-lg shadow-cyan-500/20'
              : 'spatial-glass-pill border-white/20 text-white/80 hover:border-white/40'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          DEV X-RAY
        </button>
      </div>

      {/* 3D Interactive Transparent Glass Device Chassis */}
      <div
        ref={chassisRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 160ms ease-out',
        }}
        className={`relative z-10 w-full max-w-md rounded-[2.2rem] spatial-glass-chassis border p-4 sm:p-5 flex flex-col justify-between ${
          xrayMode ? 'border-cyan-300/80 ring-2 ring-cyan-400/30' : 'border-white/25'
        }`}
      >
        {/* Dynamic Specular Light Glint Following Touch/Cursor */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[2.2rem] opacity-45 transition-opacity"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28), transparent 55%)`,
          }}
        />

        {/* Engineer DEV X-RAY Live Telemetry Drawer */}
        {xrayMode && (
          <div className="relative z-20 mb-3 rounded-2xl bg-slate-950/75 border border-cyan-400/50 p-3 font-mono text-[11px] text-cyan-200 space-y-1.5">
            <div className="flex items-center justify-between text-cyan-300 font-bold">
              <span className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" /> COMPOSITOR & EDGE TELEMETRY
              </span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">{fps} FPS</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px] text-white/80">
              <div>Shader: backdrop-blur(26px)</div>
              <div>Tilt: {tilt.rx}° / {tilt.ry}°</div>
              <div>Dir: {isAr ? 'RTL (ar-SA)' : 'LTR (en-US)'}</div>
              <div>Audio: WebAudio Synth</div>
            </div>
          </div>
        )}

        {/* HUD Top Bar */}
        <header className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-white/15">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-2xl spatial-glass-pill border border-white/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-bold tracking-tight">
                  {isAr ? 'أثير جلاس AI' : 'AetherGlass Copilot'}
                </h1>
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-[11px] text-white/65">
                {isAr ? 'مساعد صوتي ومدفوعات فورية' : 'Spatial AI Concierge & Fintech HUD'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSoundOn((s) => !s);
              }}
              aria-label="Toggle Glass Audio"
              className="p-2 rounded-xl spatial-glass-pill border border-white/20 text-white/80 hover:text-white"
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => switchLanguage(isAr ? 'en' : 'ar')}
              className="px-2.5 py-1.5 rounded-xl spatial-glass-pill border border-white/25 text-xs font-semibold flex items-center gap-1 hover:border-cyan-300/60"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-300" />
              {isAr ? 'EN' : 'عربي'}
            </button>
          </div>
        </header>

        {/* Live Spatial Metrics Strip */}
        <div className="relative z-10 grid grid-cols-3 gap-2 my-3">
          <div className="rounded-2xl spatial-glass-pane border border-white/15 p-2.5">
            <div className="text-[10px] text-white/60 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-300" />
              {isAr ? 'الحماية' : 'RLS Guard'}
            </div>
            <div className="text-xs font-bold mt-0.5 text-emerald-300">
              {isAr ? 'مُفعّل 100%' : 'Enforced'}
            </div>
          </div>
          <div className="rounded-2xl spatial-glass-pane border border-white/15 p-2.5">
            <div className="text-[10px] text-white/60 flex items-center gap-1">
              <Layers className="w-3 h-3 text-cyan-300" />
              {isAr ? 'الاستجابة' : 'Latency'}
            </div>
            <div className="text-xs font-bold mt-0.5 text-cyan-200">18 ms</div>
          </div>
          <div className="rounded-2xl spatial-glass-pane border border-white/15 p-2.5">
            <div className="text-[10px] text-white/60 flex items-center gap-1">
              <Eye className="w-3 h-3 text-amber-300" />
              {isAr ? 'الوضع' : 'Viewport'}
            </div>
            <div className="text-xs font-bold mt-0.5 text-amber-200">
              {isAr ? 'ثنائي RTL' : 'Spatial 3D'}
            </div>
          </div>
        </div>

        {/* Transparent Glass Conversation Stream */}
        <div className="relative z-10 h-64 overflow-y-auto glass-scroll space-y-2.5 pr-1 my-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border ${
                  msg.sender === 'user'
                    ? 'bg-cyan-400/25 border-cyan-300/40 text-white'
                    : 'spatial-glass-pane border-white/20 text-white/95'
                }`}
              >
                <p>{msg.text}</p>

                {msg.actionCard && (
                  <div className="mt-2.5 rounded-xl bg-black/35 border border-white/20 p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-white text-xs">{msg.actionCard.title}</div>
                        <div className="text-[10px] text-white/65">{msg.actionCard.subtitle}</div>
                      </div>
                      <span className="text-sm font-extrabold text-emerald-300">
                        {msg.actionCard.amount}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={msg.actionCard.paid}
                      onClick={() => handlePayCard(msg.id)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                        msg.actionCard.paid
                          ? 'bg-emerald-500/30 border border-emerald-400/50 text-emerald-200'
                          : 'bg-white text-slate-950 hover:bg-cyan-100'
                      }`}
                    >
                      {msg.actionCard.paid ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isAr ? 'تمت التسوية بنجاح' : 'Settled via Webhook ✓'}
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-3.5 h-3.5" />
                          {isAr
                            ? `ادفع الآن (${msg.actionCard.gateway})`
                            : `1-Tap Pay (${msg.actionCard.gateway})`}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
              <span className="text-[10px] text-white/45 mt-1 px-1">{msg.timestamp}</span>
            </div>
          ))}

          {isTyping && (
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl spatial-glass-pane border border-white/15 text-[11px] text-cyan-200">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce" />
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce [animation-delay:120ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce [animation-delay:240ms]" />
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Quick Real-World Intent Chips */}
        <div className="relative z-10 flex items-center gap-1.5 overflow-x-auto py-2 no-scrollbar">
          <button
            type="button"
            onClick={() =>
              triggerPrompt(
                isAr ? 'إنشاء رابط دفع فوري 450$' : 'Create $450 instant checkout',
                'pay'
              )
            }
            className="shrink-0 px-2.5 py-1 rounded-full text-[11px] spatial-glass-pill border border-white/20 hover:border-cyan-300/60"
          >
            {isAr ? '💳 دفع فوري' : '💳 Instant Checkout'}
          </button>
          <button
            type="button"
            onClick={() =>
              triggerPrompt(
                isAr ? 'حجز جلسة فيديو WebRTC' : 'Book WebRTC video consultation',
                'book'
              )
            }
            className="shrink-0 px-2.5 py-1 rounded-full text-[11px] spatial-glass-pill border border-white/20 hover:border-cyan-300/60"
          >
            {isAr ? '📹 حجز WebRTC' : '📹 WebRTC Booking'}
          </button>
          <button
            type="button"
            onClick={() =>
              triggerPrompt(
                isAr ? 'فحص سجل التدقيق والأمان' : 'Run RLS & audit trail check',
                'audit'
              )
            }
            className="shrink-0 px-2.5 py-1 rounded-full text-[11px] spatial-glass-pill border border-white/20 hover:border-cyan-300/60"
          >
            {isAr ? '🛡️ سجل التدقيق' : '🛡️ Audit Telemetry'}
          </button>
        </div>

        {/* Frosted Translucent Command & Voice Input Bar */}
        <form onSubmit={handleSend} className="relative z-10 mt-1 flex items-center gap-2">
          <button
            type="button"
            onClick={handleVoicePulse}
            aria-label="Voice Command"
            className={`p-2.5 rounded-2xl border transition shrink-0 ${
              listening
                ? 'bg-rose-500/40 border-rose-300 text-white animate-pulse'
                : 'spatial-glass-pill border-white/25 text-cyan-200 hover:border-cyan-300'
            }`}
          >
            <Mic className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isAr ? 'اكتب أمراً للمساعد الذكي...' : 'Ask AI concierge or trigger payment...'
            }
            className="flex-1 rounded-2xl bg-white/10 border border-white/20 px-3.5 py-2.5 text-xs text-white placeholder:text-white/50 focus:outline-none focus:border-cyan-300/70 backdrop-blur-md"
          />

          <button
            type="submit"
            aria-label="Send"
            className="p-2.5 rounded-2xl bg-white text-slate-950 hover:bg-cyan-100 transition shrink-0 font-semibold"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Studio Attribution Footer */}
        <footer className="relative z-10 mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] text-white/55">
          <span>Salam Digital Studio • Next.js 15 + Spatial CSS</span>
          <span className="font-mono text-cyan-300/80">60FPS HUD</span>
        </footer>
      </div>
    </main>
  );
}
