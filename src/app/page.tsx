'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Code2,
  Cpu,
  CreditCard,
  Globe,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';

type Lang = 'en' | 'ar';
type SceneKey = 'studio' | 'obsidian' | 'riyadh' | 'arctic';
type GlassStyle = 'crystal' | 'frosted';
type ActiveView = 'chat' | 'webrtc';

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
  videoInvite?: {
    roomCode: string;
    timeSlot: string;
  };
}

interface TourStep {
  targetId: string;
  title: Record<Lang, string>;
  script: Record<Lang, string>;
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
    labelAr: 'استوديو',
    bgStyle: 'radial-gradient(circle at 25% 20%, #5c3d24 0%, #241a14 52%, #0d0a09 100%)',
    orbA: 'bg-amber-400/45',
    orbB: 'bg-orange-500/35',
  },
  obsidian: {
    labelEn: 'Prism',
    labelAr: 'منشور',
    bgStyle: 'radial-gradient(circle at 75% 15%, #1d4ed8 0%, #0f172a 55%, #050811 100%)',
    orbA: 'bg-cyan-400/45',
    orbB: 'bg-indigo-500/40',
  },
  riyadh: {
    labelEn: 'Riyadh Dusk',
    labelAr: 'الرياض',
    bgStyle: 'radial-gradient(circle at 30% 80%, #701a75 0%, #231136 50%, #0a0612 100%)',
    orbA: 'bg-fuchsia-400/40',
    orbB: 'bg-amber-400/35',
  },
  arctic: {
    labelEn: 'Arctic',
    labelAr: 'قطبي',
    bgStyle: 'radial-gradient(circle at 60% 25%, #0f766e 0%, #0d2b30 55%, #061013 100%)',
    orbA: 'bg-teal-300/40',
    orbB: 'bg-sky-400/35',
  },
};

const TOUR_STEPS: TourStep[] = [
  {
    targetId: 'ag-optics',
    title: {
      en: 'Spatial Clear & Frosted Glass Optics',
      ar: 'الزجاج الشفاف والضبابي',
    },
    script: {
      en: 'Welcome to AetherGlass Copilot by Salam Digital Studio. Use the highlighted controls at the top to switch between Clear transparent glass and Frosted mode.',
      ar: 'مرحباً بكم في أثير جلاس من تطوير سلام ديجيتال ستوديو. استخدم الأزرار المضيئة بالأعلى للتبديل بين الزجاج الشفاف والضبابي.',
    },
  },
  {
    targetId: 'ag-header',
    title: {
      en: 'Instant Bilingual RTL & Audio Controls',
      ar: 'التبديل الفوري بين العربية والإنجليزية',
    },
    script: {
      en: 'Tap Arabic at the top right to flip the entire spatial interface right-to-left, or toggle voice narration anytime.',
      ar: 'اضغط على زر اللغة في الأعلى للتبديل الفوري بين العربية والإنجليزية مع دعم كامل للاتجاه من اليمين إلى اليسار.',
    },
  },
  {
    targetId: 'ag-webrtc',
    title: {
      en: 'Encrypted Live WebRTC Video Room',
      ar: 'غرفة الفيديو المباشرة WebRTC',
    },
    script: {
      en: 'Switch to the highlighted Live WebRTC Room tab to test real-time encrypted video consultations directly in your browser.',
      ar: 'انتقل إلى تبويب غرفة الفيديو المباشرة المضيء لبدء مكالمات استشارية مشفرة بالكامل داخل المتصفح.',
    },
  },
  {
    targetId: 'ag-checkout',
    title: {
      en: 'AI Concierge & 1-Tap Stripe / PayTabs Checkout',
      ar: 'المساعد الذكي والدفع الفوري',
    },
    script: {
      en: 'Inside AI and Checkout, customers can generate an instant payment card and settle invoices via idempotent Stripe or PayTabs webhooks.',
      ar: 'داخل المساعد الذكي والدفع يمكن للعملاء إنشاء بطاقة دفع فورية وإتمام التسوية عبر سترايب أو بيتابس.',
    },
  },
];

const INITIAL_MESSAGES: Record<Lang, ChatMessage[]> = {
  en: [
    {
      id: 'm1',
      sender: 'ai',
      text: 'AetherGlass Copilot ready. Tap "Guided Voice Tour" below to hear a walkthrough, or test instant checkout and live WebRTC video.',
      timestamp: 'Just now',
    },
  ],
  ar: [
    {
      id: 'm1',
      sender: 'ai',
      text: 'مساعد أثير جلاس الذكي جاهز. اضغط على "جولة صوتية تفاعلية" بالأسفل لسماع الشرح، أو جرّب الدفع الفوري وغرفة الفيديو.',
      timestamp: 'الآن',
    },
  ],
};

const SPEECH_LOCALE: Record<Lang, string> = {
  en: 'en-US',
  ar: 'ar-SA',
};

function pickNaturalVoice(voices: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice | null {
  const prefix = lang.toLowerCase();
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matching.length === 0) return null;

  const preferredKeywords = ['natural', 'online', 'neural', 'google', 'premium', 'enhanced', 'siri'];
  for (const kw of preferredKeywords) {
    const found = matching.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return matching[0];
}

// Lightweight 60fps Fireworks Canvas shining through the Clear Transparent Glass
function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      size: number;
    }

    const particles: Particle[] = [];
    const colors = ['#38bdf8', '#fbbf24', '#34d399', '#f472b6', '#a78bfa', '#ffffff'];

    const spawnBurst = (cx: number, cy: number) => {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const count = 36;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.6 + Math.random() * 3.4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
          size: 1.8 + Math.random() * 1.8,
        });
      }
    };

    // Initial celebratory bursts
    spawnBurst(width * 0.25, height * 0.28);
    spawnBurst(width * 0.75, height * 0.24);

    const burstTimer = setInterval(() => {
      const rx = width * (0.15 + Math.random() * 0.7);
      const ry = height * (0.14 + Math.random() * 0.45);
      spawnBurst(rx, ry);
    }, 1500);

    let rafId: number;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.035; // gentle gravity
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.alpha -= 0.014;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      clearInterval(burstTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[1]" />;
}

export default function AetherGlassCopilotPage() {
  const [lang, setLang] = useState<Lang>('en');
  const [scene, setScene] = useState<SceneKey>('studio');
  const [glassStyle, setGlassStyle] = useState<GlassStyle>('crystal');
  const [activeView, setActiveView] = useState<ActiveView>('chat');
  const [xrayMode, setXrayMode] = useState<boolean>(false);

  // Exact Tour State & Refs from upwork-demo-engine
  const [tourActive, setTourActive] = useState<boolean>(false);
  const [tourIndex, setTourIndex] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);
  const tourRunningRef = useRef<boolean>(false);
  const mutedRef = useRef<boolean>(false);

  const [listening, setListening] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES.en);
  const [input, setInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);

  const [lastEventJson, setLastEventJson] = useState<string>(
    '{"event":"system.ready","rls":"enforced","edge_ms":18}'
  );

  // WebRTC Room state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [camActive, setCamActive] = useState<boolean>(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [micMuted, setMicMuted] = useState<boolean>(false);
  const [camOff, setCamOff] = useState<boolean>(false);
  const [callSeconds, setCallSeconds] = useState<number>(0);

  // Smooth specular glint coordinates
  const chassisRef = useRef<HTMLDivElement | null>(null);
  const [glint, setGlint] = useState({ gx: 35, gy: 20 });

  // Live FPS telemetry
  const [fps, setFps] = useState<number>(60);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const isAr = lang === 'ar';
  const activeStep = tourActive ? TOUR_STEPS[tourIndex] : null;

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      stopTour();
      stopCamera();
    };
  }, []);

  function stopTour() {
    tourRunningRef.current = false;
    setTourActive(false);
    setTourIndex(0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function toggleMute() {
    const nextMuted = !muted;
    setMuted(nextMuted);
    mutedRef.current = nextMuted;
    if (nextMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    } else if (!nextMuted && tourActive) {
      playTourStep(tourIndex, lang);
    }
  }

  function speakOnce(text: string, currentLang: Lang) {
    if (mutedRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LOCALE[currentLang];
    utterance.rate = 0.96;
    utterance.pitch = 1.02;
    const voice = pickNaturalVoice(window.speechSynthesis.getVoices(), currentLang);
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }

  function playTourStep(index: number, currentLang: Lang) {
    if (index < 0) index = 0;
    if (index >= TOUR_STEPS.length) {
      stopTour();
      return;
    }

    tourRunningRef.current = true;
    setTourActive(true);
    setTourIndex(index);

    const step = TOUR_STEPS[index];
    if (step.targetId === 'ag-optics') setGlassStyle('crystal');
    if (step.targetId === 'ag-checkout') setActiveView('chat');

    const el = document.getElementById(step.targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (mutedRef.current) return;

      const utterance = new SpeechSynthesisUtterance(step.script[currentLang]);
      utterance.lang = SPEECH_LOCALE[currentLang];
      utterance.rate = 0.96;
      utterance.pitch = 1.02;

      const voice = pickNaturalVoice(window.speechSynthesis.getVoices(), currentLang);
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        if (tourRunningRef.current && !mutedRef.current) {
          setTimeout(() => {
            if (tourRunningRef.current) playTourStep(index + 1, currentLang);
          }, 650);
        }
      };

      utterance.onerror = () => {};
      window.speechSynthesis.speak(utterance);
    }
  }

  useEffect(() => {
    if (!xrayMode) return;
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
  }, [xrayMode]);

  useEffect(() => {
    if (camActive && !camOff && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [camActive, camOff, activeView]);

  useEffect(() => {
    if (activeView !== 'webrtc') {
      stopCamera();
      setCallSeconds(0);
      setCamError(null);
      return;
    }

    startCamera();
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => {
      clearInterval(timer);
      stopCamera();
    };
  }, [activeView]);

  async function startCamera() {
    setCamError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCamError(isAr ? 'الكاميرا غير مدعومة في هذا المتصفح' : 'Camera API unavailable in this browser');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setCamOff(false);
      setCamActive(true);
      setLastEventJson('{"event":"webrtc.track.started","codec":"VP9","rtt_ms":18}');
    } catch {
      setCamActive(false);
      setCamError(
        isAr
          ? 'تم حظر إذن الكاميرا — اضغط "تشغيل الكاميرا الأمامية" للسماح'
          : 'Camera blocked — tap "Enable Front Camera" below to allow access'
      );
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamActive(false);
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  function updateGlintFromCoords(clientX: number, clientY: number) {
    if (!chassisRef.current) return;
    const rect = chassisRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setGlint({
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  }

  function handleLanguageChange(nextLang: Lang) {
    setLang(nextLang);
    setMessages(INITIAL_MESSAGES[nextLang]);
    setLastEventJson(
      `{"event":"i18n.switch","locale":"${nextLang}","dir":"${nextLang === 'ar' ? 'rtl' : 'ltr'}"}`
    );
    if (tourActive) {
      playTourStep(tourIndex, nextLang);
    }
  }

  function triggerPrompt(promptText: string, mode: 'pay' | 'book' | 'audit' | 'custom') {
    stopTour();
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
      let aiMsg: ChatMessage;

      if (mode === 'pay') {
        const replyText = isAr
          ? 'تم إنشاء بطاقة دفع فوري متوافقة مع سترايب و بيتابس. اضغط لإتمام التسوية.'
          : 'Generated an instant checkout card wired for Stripe and PayTabs. Tap the card to test payment.';
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: isAr ? 'الآن' : 'Now',
          actionCard: {
            title: isAr ? 'المرحلة الأولى — تطوير MVP' : 'Sprint Milestone #1 — MVP Build',
            subtitle: isAr ? 'تشفير TLS 1.3 • تسوية فورية' : 'Idempotent Webhook • TLS 1.3',
            amount: '$450.00',
            gateway: 'Stripe / PayTabs',
            paid: false,
          },
        };
        setLastEventJson('{"event":"checkout.session.created","amount":45000,"currency":"USD","status":"pending"}');
        speakOnce(replyText, lang);
      } else if (mode === 'book') {
        const replyText = isAr
          ? 'تم تجهيز غرفة فيديو WebRTC مشفرة. اضغط للانضمام واختبار الكاميرا.'
          : 'Provisioned an encrypted WebRTC video room. Tap Join Live Room below to test your camera.';
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: isAr ? 'الآن' : 'Now',
          videoInvite: {
            roomCode: 'SALAM-RTC-804',
            timeSlot: isAr ? 'مباشر الآن • تشفير طرف إلى طرف' : 'Live Now • End-to-End Encrypted',
          },
        };
        setLastEventJson('{"event":"webrtc.room.provisioned","room":"SALAM-RTC-804","ice":"STUN/TURN"}');
        speakOnce(replyText, lang);
      } else if (mode === 'audit') {
        const replyText = isAr
          ? 'تم التحقق من الأمان: حماية قاعدة البيانات مفعلة وسجل التدقيق جاهز للتصدير.'
          : 'Security audit verified: Row-Level Security enforced and immutable audit trail sealed.';
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: isAr ? 'الآن' : 'Now',
        };
        setLastEventJson('{"event":"audit.verified","id":"AUDIT-904X","rls_policies":"active"}');
        speakOnce(replyText, lang);
      } else {
        const replyText = isAr
          ? 'تمت معالجة طلبك بنجاح عبر المساعد الذكي الجاهز للربط مع مشروعك.'
          : `Processed "${promptText}". In production, this connects directly to your Supabase database and webhooks.`;
        aiMsg = {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: replyText,
          timestamp: isAr ? 'الآن' : 'Now',
        };
        setLastEventJson('{"event":"ai.intent.routed","latency_ms":19,"status":200}');
        speakOnce(replyText, lang);
      }

      setIsTyping(false);
      setMessages((prev) => [...prev, aiMsg]);
    }, 380);
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    const q = input.trim();
    const lower = q.toLowerCase();
    const mode =
      lower.includes('pay') || lower.includes('invoice') || lower.includes('دفع')
        ? 'pay'
        : lower.includes('book') || lower.includes('video') || lower.includes('call') || lower.includes('فيديو')
          ? 'book'
          : 'custom';
    triggerPrompt(q, mode);
  }

  function handlePayCard(id: string) {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id && m.actionCard ? { ...m, actionCard: { ...m.actionCard, paid: true } } : m
      )
    );
    setLastEventJson(
      '{"event":"payment_intent.succeeded","idempotency_key":"evt_99482a","http_status":200}'
    );
    speakOnce(
      isAr ? 'تمت تسوية الدفعة بنجاح.' : 'Payment settled and verified via webhook.',
      lang
    );
  }

  function handleVoicePulse() {
    stopTour();
    setListening(true);
    setTimeout(() => {
      setListening(false);
      triggerPrompt(
        isAr ? 'افتح غرفة فيديو مباشرة للمقابلة' : 'Start a live WebRTC video consultation room',
        'book'
      );
    }, 800);
  }

  const spotlightClass = (id: string) =>
    activeStep?.targetId === id
      ? 'ring-2 ring-inset ring-amber-400 shadow-xl shadow-amber-500/20 rounded-2xl transition-all duration-300'
      : 'transition-all duration-300';

  const activeScene = SCENES[scene];
  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      style={{ background: activeScene.bgStyle }}
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-4 pt-6 pb-52 lg:px-10 lg:pt-10 lg:pb-60 transition-colors duration-700 overflow-x-hidden"
    >
      {/* Celebratory Fireworks Shining Through the Transparent Glass */}
      <FireworksCanvas />

      {/* Ambient Background Depth Orbs & Architectural Grid */}
      <div
        className={`pointer-events-none absolute -top-16 -left-12 h-80 w-80 lg:h-[36rem] lg:w-[36rem] rounded-full blur-2xl ${activeScene.orbA}`}
      />
      <div
        className={`pointer-events-none absolute bottom-8 -right-12 h-96 w-96 lg:h-[38rem] lg:w-[38rem] rounded-full blur-2xl ${activeScene.orbB}`}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />
      <div className="pointer-events-none absolute inset-x-6 top-1/3 h-40 -rotate-12 rounded-full bg-gradient-to-r from-cyan-400/20 via-white/25 to-amber-300/20 blur-xl" />

      {/* Top Glass & Scene Controls (Full-Scale on Desktop Mode) */}
      <div
        id="ag-optics"
        className={`relative z-20 w-full max-w-[460px] lg:max-w-[92vw] xl:max-w-5xl mb-4 p-2.5 lg:p-3.5 space-y-2.5 ${spotlightClass(
          'ag-optics'
        )}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-full spatial-glass-pill border border-white/25">
            <button
              type="button"
              onClick={() => setGlassStyle('crystal')}
              className={`px-4 py-1.5 lg:px-6 lg:py-2.5 rounded-full text-xs lg:text-lg font-semibold transition ${
                glassStyle === 'crystal' ? 'bg-white text-slate-950' : 'text-white/80'
              }`}
            >
              {isAr ? 'شفاف' : 'Clear'}
            </button>
            <button
              type="button"
              onClick={() => setGlassStyle('frosted')}
              className={`px-4 py-1.5 lg:px-6 lg:py-2.5 rounded-full text-xs lg:text-lg font-semibold transition ${
                glassStyle === 'frosted' ? 'bg-white text-slate-950' : 'text-white/80'
              }`}
            >
              {isAr ? 'ضبابي' : 'Frosted'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setXrayMode((v) => !v)}
            className={`px-4 py-1.5 lg:px-6 lg:py-2.5 rounded-full text-xs lg:text-lg font-mono font-semibold border transition flex items-center gap-2 ${
              xrayMode
                ? 'bg-cyan-400/30 border-cyan-300 text-cyan-100'
                : 'spatial-glass-pill border-white/25 text-white/85'
            }`}
          >
            <Cpu className="w-4 h-4 lg:w-5 lg:h-5" />
            X-RAY
          </button>
        </div>

        {/* 4 Ambient Backdrop Pills (Studio Desk | Prism | Riyadh Dusk | Arctic) */}
        <div className="flex items-center justify-between gap-2 p-1 rounded-full spatial-glass-pill border border-white/20">
          {(Object.keys(SCENES) as SceneKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setScene(key)}
              className={`flex-1 py-1.5 lg:py-2.5 rounded-full text-xs lg:text-lg font-medium transition ${
                scene === key ? 'bg-white/25 text-white font-semibold' : 'text-white/70 hover:text-white'
              }`}
            >
              {isAr ? SCENES[key].labelAr : SCENES[key].labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Spatial Glass Device Chassis (Expands cleanly in Chrome Desktop Site & Monitors) */}
      <div
        ref={chassisRef}
        onMouseMove={(e) => updateGlintFromCoords(e.clientX, e.clientY)}
        onMouseLeave={() => setGlint({ gx: 35, gy: 20 })}
        className={`relative z-10 w-full max-w-[460px] lg:max-w-[92vw] xl:max-w-5xl rounded-[2.2rem] lg:rounded-[2.8rem] border p-4 sm:p-6 lg:p-10 flex flex-col justify-between transition-colors duration-300 ${
          glassStyle === 'crystal' ? 'crystal-glass-chassis' : 'spatial-glass-chassis'
        } ${xrayMode ? 'border-cyan-300 ring-2 ring-cyan-400/40' : 'border-white/35'}`}
      >
        {/* Dynamic Specular Glass Glint */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[2.2rem] lg:rounded-[2.8rem] opacity-55"
          style={{
            background: `radial-gradient(circle at ${glint.gx}% ${glint.gy}%, rgba(255,255,255,0.32), transparent 55%)`,
          }}
        />

        {/* Engineer DEV X-RAY Live Telemetry + Signed Webhook Payload Stream */}
        {xrayMode && (
          <div className="relative z-20 mb-5 rounded-2xl bg-slate-950/90 border border-cyan-400/60 p-4 lg:p-5 font-mono text-xs lg:text-base text-cyan-200 space-y-2.5">
            <div className="flex items-center justify-between text-cyan-300 font-bold">
              <span className="flex items-center gap-2">
                <Activity className="w-4 h-4 lg:w-5 lg:h-5" /> ENGINEER X-RAY TELEMETRY
              </span>
              <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">{fps} FPS</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] lg:text-sm text-white/85">
              <div>Glass: {glassStyle === 'crystal' ? 'blur(3px)' : 'blur(22px)'}</div>
              <div>Dir: {isAr ? 'RTL (ar-SA)' : 'LTR (en-US)'}</div>
              <div>Audio: Sync SpeechSynthesis</div>
              <div>FX: 60FPS Fireworks Canvas</div>
            </div>
            <div className="pt-2 border-t border-cyan-500/30 text-[11px] lg:text-sm text-emerald-300 flex items-start gap-2 break-all">
              <Code2 className="w-4 h-4 lg:w-5 lg:h-5 shrink-0 mt-0.5 text-cyan-300" />
              <span>{lastEventJson}</span>
            </div>
          </div>
        )}

        {/* HUD Top Header */}
        <header
          id="ag-header"
          className={`relative z-10 flex items-center justify-between gap-3 p-2.5 lg:p-3.5 pb-4 lg:pb-6 border-b border-white/20 ${spotlightClass(
            'ag-header'
          )}`}
        >
          <div className="flex items-center gap-3.5">
            <div className="h-10 w-10 lg:h-16 lg:w-16 rounded-2xl spatial-glass-pill border border-white/35 flex items-center justify-center">
              <Sparkles className="w-5 h-5 lg:w-8 lg:h-8 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-base lg:text-3xl font-bold tracking-tight">
                  {isAr ? 'أثير جلاس AI' : 'AetherGlass Copilot'}
                </h1>
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-xs lg:text-lg text-white/75 mt-0.5">
                {isAr ? 'مساعد صوتي وفيديو ومدفوعات' : 'Voice AI, WebRTC & Fintech HUD'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleMute}
              aria-label="Toggle Voice Audio"
              className="p-2.5 lg:p-4 rounded-xl spatial-glass-pill border border-white/25 text-white hover:border-cyan-300"
            >
              {!muted ? (
                <Volume2 className="w-4 h-4 lg:w-6 lg:h-6 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 lg:w-6 lg:h-6 text-rose-300" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleLanguageChange(isAr ? 'en' : 'ar')}
              className="px-3.5 py-2 lg:px-5 lg:py-3.5 rounded-xl spatial-glass-pill border border-white/30 text-xs lg:text-lg font-semibold flex items-center gap-2 hover:border-cyan-300"
            >
              <Globe className="w-4 h-4 lg:w-5 lg:h-5 text-cyan-300" />
              {isAr ? 'EN' : 'عربي'}
            </button>
          </div>
        </header>

        {/* Mode Switcher: AI Concierge vs. Live WebRTC Video Room */}
        <div className="relative z-10 grid grid-cols-2 gap-3.5 my-4 lg:my-6">
          <button
            type="button"
            onClick={() => setActiveView('chat')}
            className={`py-2.5 lg:py-4 px-4 rounded-xl lg:rounded-2xl text-xs lg:text-lg font-bold border flex items-center justify-center gap-2.5 transition ${
              activeView === 'chat'
                ? 'bg-white text-slate-950 border-white shadow-md'
                : 'spatial-glass-pane border-white/25 text-white/85'
            }`}
          >
            <MessageSquare className="w-4 h-4 lg:w-5 lg:h-5" />
            {isAr ? 'المساعد الذكي والدفع' : 'AI & Checkout'}
          </button>

          <button
            id="ag-webrtc"
            type="button"
            onClick={() => {
              setActiveView('webrtc');
              speakOnce(
                isAr ? 'تم فتح غرفة الفيديو المباشرة' : 'Live WebRTC consultation room active.',
                lang
              );
            }}
            className={`py-2.5 lg:py-4 px-4 rounded-xl lg:rounded-2xl text-xs lg:text-lg font-bold border flex items-center justify-center gap-2.5 ${
              activeView === 'webrtc'
                ? 'bg-cyan-400 text-slate-950 border-cyan-200 shadow-md'
                : 'spatial-glass-pane border-white/25 text-white/85'
            } ${spotlightClass('ag-webrtc')}`}
          >
            <Video className="w-4 h-4 lg:w-5 lg:h-5" />
            {isAr ? 'غرفة فيديو WebRTC' : 'Live WebRTC Room'}
          </button>
        </div>

        {/* VIEW 1: LIVE WEBRTC VIDEO CONSULTATION ROOM */}
        {activeView === 'webrtc' ? (
          <div className="relative z-10 space-y-4 my-1">
            <div className="relative h-64 lg:h-[460px] w-full rounded-2xl overflow-hidden border border-white/30 bg-slate-950/75 flex items-center justify-center">
              {camActive && !camOff ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover scale-x-[-1]"
                />
              ) : (
                <div className="relative h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900/95 via-cyan-950/60 to-slate-950/95 px-4 text-center">
                  <div className="relative mb-3">
                    <div className="h-16 w-16 lg:h-24 lg:w-24 rounded-full bg-gradient-to-tr from-cyan-400 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/30">
                      <div className="h-full w-full rounded-full bg-slate-950 flex items-center justify-center text-base lg:text-2xl font-extrabold text-cyan-200">
                        AR
                      </div>
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-emerald-400 border-2 border-slate-950" />
                  </div>

                  <div className="text-xs lg:text-xl font-bold text-white">
                    {isAr ? 'جلسة استشارة مباشرة • صوت HD' : 'Live Specialist Stream • HD Audio'}
                  </div>

                  <div className="flex items-end justify-center gap-1.5 h-6 my-3">
                    <span className="w-1.5 bg-cyan-300 rounded-full animate-pulse h-3" />
                    <span className="w-1.5 bg-emerald-300 rounded-full animate-bounce h-6" />
                    <span className="w-1.5 bg-cyan-300 rounded-full animate-pulse h-4" />
                    <span className="w-1.5 bg-emerald-300 rounded-full animate-bounce h-6 [animation-delay:150ms]" />
                    <span className="w-1.5 bg-cyan-300 rounded-full animate-pulse h-3" />
                  </div>

                  {camError && <p className="text-xs lg:text-base text-amber-200/90 max-w-md mb-2.5">{camError}</p>}

                  {!camOff && (
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-4 py-2 lg:px-6 lg:py-3 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-xs lg:text-base font-semibold text-cyan-100 flex items-center gap-2 transition"
                    >
                      <Camera className="w-4 h-4 lg:w-5 lg:h-5" />
                      {isAr ? 'تشغيل الكاميرا الأمامية' : 'Enable Front Camera'}
                    </button>
                  )}
                </div>
              )}

              <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between text-xs lg:text-base">
                <span className="px-3 py-1 rounded-full bg-black/65 border border-white/20 font-mono text-emerald-300 flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                  LIVE • {formatTimer(callSeconds)}
                </span>
                <span className="px-3 py-1 rounded-full bg-black/65 border border-white/20 font-mono text-white/85">
                  ROOM: SALAM-804
                </span>
              </div>

              <div className="absolute bottom-3.5 right-3.5 px-3.5 py-2 rounded-xl bg-black/70 border border-white/25 text-xs lg:text-sm">
                <div className="font-bold text-cyan-200">
                  {isAr ? 'المهندس: عبد الرحيم' : 'Lead Eng: Abdel Rahim'}
                </div>
                <div className="text-emerald-300">WebRTC • 18ms RTT</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setMicMuted((m) => !m)}
                aria-label="Toggle Microphone"
                className={`p-3.5 lg:p-4 rounded-2xl border transition ${
                  micMuted ? 'bg-rose-500/40 border-rose-300 text-white' : 'spatial-glass-pill border-white/30 text-white'
                }`}
              >
                {micMuted ? <MicOff className="w-5 h-5 lg:w-6 lg:h-6" /> : <Mic className="w-5 h-5 lg:w-6 lg:h-6" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!camActive && camOff) {
                    setCamOff(false);
                    startCamera();
                  } else {
                    setCamOff((c) => !c);
                  }
                }}
                aria-label="Toggle Camera"
                className={`p-3.5 lg:p-4 rounded-2xl border transition ${
                  camOff ? 'bg-rose-500/40 border-rose-300 text-white' : 'spatial-glass-pill border-white/30 text-white'
                }`}
              >
                {camOff ? <VideoOff className="w-5 h-5 lg:w-6 lg:h-6" /> : <Video className="w-5 h-5 lg:w-6 lg:h-6" />}
              </button>

              <button
                type="button"
                onClick={() => setActiveView('chat')}
                className="px-5 py-3.5 lg:px-7 lg:py-4 rounded-2xl bg-rose-500 text-white font-bold text-xs lg:text-base flex items-center gap-2 shadow-lg"
              >
                <PhoneOff className="w-4 h-4 lg:w-5 lg:h-5" />
                {isAr ? 'إنهاء المكالمة' : 'End Call'}
              </button>
            </div>
          </div>
        ) : (
          /* VIEW 2: AI CONCIERGE & INSTANT CHECKOUT */
          <div id="ag-checkout" className={`relative z-10 p-2 ${spotlightClass('ag-checkout')}`}>
            <div className="h-64 lg:h-[420px] overflow-y-auto glass-scroll space-y-3.5 pr-1 my-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 lg:px-5 lg:py-4 text-xs lg:text-lg leading-relaxed border ${
                      msg.sender === 'user'
                        ? 'bg-cyan-400/30 border-cyan-200/50 text-white'
                        : 'spatial-glass-pane border-white/25 text-white'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.actionCard && (
                      <div className="mt-3 rounded-xl bg-black/45 border border-white/25 p-3.5 lg:p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-white text-xs lg:text-lg">{msg.actionCard.title}</div>
                            <div className="text-[11px] lg:text-sm text-white/75">{msg.actionCard.subtitle}</div>
                          </div>
                          <span className="text-sm lg:text-xl font-extrabold text-emerald-300">
                            {msg.actionCard.amount}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={msg.actionCard.paid}
                          onClick={() => handlePayCard(msg.id)}
                          className={`w-full py-2.5 lg:py-3 px-4 rounded-lg text-xs lg:text-base font-bold flex items-center justify-center gap-2 transition ${
                            msg.actionCard.paid
                              ? 'bg-emerald-500/35 border border-emerald-300 text-emerald-100'
                              : 'bg-white text-slate-950 hover:bg-cyan-100'
                          }`}
                        >
                          {msg.actionCard.paid ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5" />
                              {isAr ? 'تمت التسوية بنجاح' : 'Settled via Webhook ✓'}
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-4 h-4 lg:w-5 lg:h-5" />
                              {isAr
                                ? `ادفع الآن (${msg.actionCard.gateway})`
                                : `1-Tap Pay (${msg.actionCard.gateway})`}
                              <ArrowUpRight className="w-4 h-4 lg:w-5 lg:h-5" />
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {msg.videoInvite && (
                      <button
                        type="button"
                        onClick={() => setActiveView('webrtc')}
                        className="mt-3 w-full py-2.5 lg:py-3 px-4 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs lg:text-base flex items-center justify-center gap-2 hover:bg-cyan-300"
                      >
                        <Video className="w-4 h-4 lg:w-5 lg:h-5" />
                        {isAr ? 'انضم لغرفة الفيديو الآن' : `Join Live Room (${msg.videoInvite.roomCode})`}
                      </button>
                    )}
                  </div>
                  <span className="text-[10px] lg:text-sm text-white/55 mt-1 px-1">{msg.timestamp}</span>
                </div>
              ))}

              {isTyping && (
                <div className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl spatial-glass-pane border border-white/20 text-xs text-cyan-200">
                  <span className="h-2 w-2 rounded-full bg-cyan-300 animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-cyan-300 animate-bounce [animation-delay:120ms]" />
                  <span className="h-2 w-2 rounded-full bg-cyan-300 animate-bounce [animation-delay:240ms]" />
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Intent Chips */}
            <div className="flex items-center gap-2 overflow-x-auto py-3">
              <button
                type="button"
                onClick={() =>
                  triggerPrompt(
                    isAr ? 'إنشاء رابط دفع فوري 450$' : 'Create $450 instant checkout',
                    'pay'
                  )
                }
                className="shrink-0 px-3.5 py-1.5 lg:px-5 lg:py-2 rounded-full text-xs lg:text-base spatial-glass-pill border border-white/25 hover:border-cyan-300"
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
                className="shrink-0 px-3.5 py-1.5 lg:px-5 lg:py-2 rounded-full text-xs lg:text-base spatial-glass-pill border border-white/25 hover:border-cyan-300"
              >
                {isAr ? '📹 حجز WebRTC' : '📹 WebRTC Video'}
              </button>
              <button
                type="button"
                onClick={() =>
                  triggerPrompt(
                    isAr ? 'فحص سجل التدقيق والأمان' : 'Run RLS & audit trail check',
                    'audit'
                  )
                }
                className="shrink-0 px-3.5 py-1.5 lg:px-5 lg:py-2 rounded-full text-xs lg:text-base spatial-glass-pill border border-white/25 hover:border-cyan-300"
              >
                {isAr ? '🛡️ سجل التدقيق' : '🛡️ RLS Audit'}
              </button>
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSend} className="mt-2 flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleVoicePulse}
                aria-label="Voice Command"
                className={`p-3 lg:p-4 rounded-2xl border transition shrink-0 ${
                  listening
                    ? 'bg-rose-500/50 border-rose-300 text-white animate-pulse'
                    : 'spatial-glass-pill border-white/30 text-cyan-200 hover:border-cyan-300'
                }`}
              >
                <Mic className="w-4 h-4 lg:w-6 lg:h-6" />
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isAr ? 'اكتب أمراً للمساعد الذكي...' : 'Ask AI concierge or trigger payment...'
                }
                className="flex-1 rounded-2xl bg-black/25 border border-white/25 px-4 py-3 lg:py-4 text-xs lg:text-lg text-white placeholder:text-white/60 focus:outline-none focus:border-cyan-300 backdrop-blur-sm"
              />

              <button
                type="submit"
                aria-label="Send"
                className="p-3 lg:p-4 rounded-2xl bg-white text-slate-950 hover:bg-cyan-100 transition shrink-0 font-semibold"
              >
                <Send className="w-4 h-4 lg:w-6 lg:h-6" />
              </button>
            </form>
          </div>
        )}

        {/* Studio Attribution Footer */}
        <footer className="relative z-10 mt-4 pt-3.5 border-t border-white/15 flex items-center justify-between text-xs lg:text-base text-white/70">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 lg:w-5 lg:h-5 text-emerald-300" />
            Salam Digital Studio • Next.js 15
          </span>
          <span className="font-mono text-cyan-200">{xrayMode ? `${fps} FPS` : '60FPS'} • HUD</span>
        </footer>
      </div>

      {/* Bottom Guided Tour Dock */}
      <div className="fixed bottom-4 inset-x-4 z-50 max-w-lg lg:max-w-2xl mx-auto">
        {tourActive && activeStep ? (
          <div className="bg-slate-900/95 backdrop-blur-md border-2 border-amber-400 rounded-2xl p-4 lg:p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-ping" />
                <span className="text-[11px] lg:text-sm font-bold uppercase tracking-wider text-amber-300">
                  {isAr ? 'جولة المنصة' : 'PLATFORM TOUR'} • {tourIndex + 1}{' '}
                  {isAr ? 'من' : 'OF'} {TOUR_STEPS.length}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleMute}
                className="text-xs lg:text-sm px-2.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200 hover:border-amber-400"
              >
                {muted ? (isAr ? 'تشغيل الصوت' : 'Unmute') : isAr ? 'كتم الصوت' : 'Mute'}
              </button>
            </div>
            <div className="text-sm lg:text-lg font-bold text-white mb-1">{activeStep.title[lang]}</div>
            <p className="text-xs lg:text-base text-slate-300 leading-relaxed mb-3">{activeStep.script[lang]}</p>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={tourIndex === 0}
                  onClick={() => playTourStep(tourIndex - 1, lang)}
                  className="px-3 py-1.5 lg:px-4 lg:py-2 rounded-lg bg-slate-800 text-xs lg:text-sm font-semibold text-slate-200 disabled:opacity-40"
                >
                  {isAr ? 'السابق →' : '← Back'}
                </button>
                <button
                  type="button"
                  onClick={() => playTourStep(tourIndex + 1, lang)}
                  className="px-3.5 py-1.5 lg:px-5 lg:py-2 rounded-lg bg-amber-400 text-slate-950 text-xs lg:text-sm font-bold hover:bg-amber-300"
                >
                  {tourIndex === TOUR_STEPS.length - 1
                    ? isAr
                      ? 'إنهاء ✓'
                      : 'Finish ✓'
                    : isAr
                      ? '← التالي'
                      : 'Next →'}
                </button>
              </div>
              <button
                type="button"
                onClick={stopTour}
                className="text-xs lg:text-sm text-slate-400 hover:text-white underline"
              >
                {isAr ? 'إغلاق الجولة' : 'End Tour'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => playTourStep(0, lang)}
              className="px-6 py-3 lg:px-8 lg:py-4 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm lg:text-lg shadow-xl shadow-amber-500/25 transition flex items-center gap-2"
            >
              <Play className="w-4 h-4 lg:w-5 lg:h-5 fill-current" />
              {isAr ? 'جولة صوتية تفاعلية' : 'Guided Voice Tour'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
