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
  Square,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';

type Lang = 'en' | 'ar';
type SceneKey = 'studio' | 'obsidian' | 'riyadh' | 'arctic';
type GlassStyle = 'crystal' | 'frosted';
type ActiveView = 'chat' | 'webrtc';
type TourZone = 'none' | 'optics' | 'webrtc' | 'checkout' | 'bilingual';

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

// Strictly 1 short sentence per step (< 16 words) so Android Chrome TTS never clips at the end
const VOICE_TOUR_STEPS: Record<
  Lang,
  { zone: TourZone; label: string; script: string; audioPath: string }[]
> = {
  en: [
    {
      zone: 'optics',
      label: '1/4 • Clear & Frosted Glass Controls',
      script: 'Welcome to AetherGlass Copilot by Salam Digital Studio, featuring clear and frosted spatial glass.',
      audioPath: '/audio/tour-en-1.mp3',
    },
    {
      zone: 'webrtc',
      label: '2/4 • Encrypted Live WebRTC Video Room',
      script: 'Tap Live WebRTC Room to launch encrypted real-time video consultations directly in your browser.',
      audioPath: '/audio/tour-en-2.mp3',
    },
    {
      zone: 'checkout',
      label: '3/4 • AI Concierge & 1-Tap Checkout',
      script: 'Inside AI and Checkout, customers generate instant payment cards for Stripe or PayTabs.',
      audioPath: '/audio/tour-en-3.mp3',
    },
    {
      zone: 'bilingual',
      label: '4/4 • Bilingual RTL/LTR & Engineer X-Ray',
      script: 'Tap Arabic to flip the layout right-to-left, or open X-Ray to inspect live webhooks.',
      audioPath: '/audio/tour-en-4.mp3',
    },
  ],
  ar: [
    {
      zone: 'optics',
      label: '١/٤ • الزجاج الشفاف والضبابي',
      script: 'مرحباً بكم في أثير جلاس من سلام ديجيتال ستوديو بواجهة زجاجية شفافة وضبابية.',
      audioPath: '/audio/tour-ar-1.mp3',
    },
    {
      zone: 'webrtc',
      label: '٢/٤ • غرفة الفيديو المباشرة WebRTC',
      script: 'افتح غرفة الفيديو المباشرة لبدء مكالمات استشارية مشفرة داخل المتصفح.',
      audioPath: '/audio/tour-ar-2.mp3',
    },
    {
      zone: 'checkout',
      label: '٣/٤ • المساعد الذكي والدفع الفوري',
      script: 'داخل المحادثة يمكن للعملاء إنشاء بطاقة دفع فورية عبر سترايب أو بيتابس.',
      audioPath: '/audio/tour-ar-3.mp3',
    },
    {
      zone: 'bilingual',
      label: '٤/٤ • التبديل ثنائي اللغة وفحص المهندسين',
      script: 'اضغط على زر اللغة للتبديل بين العربية والإنجليزية أو افتح وضع X-Ray.',
      audioPath: '/audio/tour-ar-4.mp3',
    },
  ],
};

const INITIAL_MESSAGES: Record<Lang, ChatMessage[]> = {
  en: [
    {
      id: 'm1',
      sender: 'ai',
      text: 'AetherGlass Copilot ready. Tap "Voice Tour" above for a highlighted walkthrough, or test instant checkout and live WebRTC video below.',
      timestamp: 'Just now',
    },
  ],
  ar: [
    {
      id: 'm1',
      sender: 'ai',
      text: 'مساعد أثير جلاس الذكي جاهز. اضغط على "جولة صوتية" بالأعلى لجولة مرئية وصوتية، أو جرّب الدفع الفوري وغرفة الفيديو.',
      timestamp: 'الآن',
    },
  ],
};

export default function AetherGlassCopilotPage() {
  const [lang, setLang] = useState<Lang>('en');
  const [scene, setScene] = useState<SceneKey>('studio');
  const [glassStyle, setGlassStyle] = useState<GlassStyle>('crystal');
  const [activeView, setActiveView] = useState<ActiveView>('chat');
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [xrayMode, setXrayMode] = useState<boolean>(false);

  // Guided Tour & Highlight Zone state
  const [tourPlaying, setTourPlaying] = useState<boolean>(false);
  const [tourZone, setTourZone] = useState<TourZone>('none');
  const [tourBanner, setTourBanner] = useState<string | null>(null);
  const [listening, setListening] = useState<boolean>(false);

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES.en);
  const [input, setInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);

  // Live Webhook Event Log for Engineer X-RAY Inspector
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
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const tourRunIdRef = useRef<number>(0);
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const isAr = lang === 'ar';

  function stopAllAudio() {
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (voiceAudioRef.current) {
      voiceAudioRef.current.onended = null;
      voiceAudioRef.current.onerror = null;
      voiceAudioRef.current.pause();
      voiceAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speakSingle(
    text: string,
    targetLang: Lang,
    clipPath?: string,
    onComplete?: () => void
  ) {
    if (!soundOn) {
      onComplete?.();
      return;
    }
    stopAllAudio();

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      onComplete?.();
    };

    const runLightweightTts = () => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        done();
        return;
      }
      speakTimerRef.current = setTimeout(() => {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = targetLang === 'ar' ? 'ar-SA' : 'en-US';
        utter.rate = 0.96;
        utter.pitch = 1.0;
        utter.onend = done;
        utter.onerror = done;
        window.speechSynthesis.speak(utter);
      }, 150);
    };

    if (clipPath && typeof window !== 'undefined') {
      const audio = new Audio(clipPath);
      voiceAudioRef.current = audio;
      audio.onended = done;
      audio.onerror = () => runLightweightTts();
      audio.play().catch(() => runLightweightTts());
    } else {
      runLightweightTts();
    }
  }

  function stopVoiceTour() {
    tourRunIdRef.current += 1;
    setTourPlaying(false);
    setTourZone('none');
    setTourBanner(null);
    stopAllAudio();
  }

  function startVoiceTour() {
    if (tourPlaying) {
      stopVoiceTour();
      return;
    }
    setSoundOn(true);
    const runId = ++tourRunIdRef.current;
    setTourPlaying(true);

    const steps = VOICE_TOUR_STEPS[lang];
    const playStep = (idx: number) => {
      if (tourRunIdRef.current !== runId) return;
      if (idx >= steps.length) {
        setTourPlaying(false);
        setTourZone('none');
        setTourBanner(null);
        return;
      }

      const step = steps[idx];
      setTourZone(step.zone);
      setTourBanner(step.label);

      if (step.zone === 'optics') setGlassStyle('crystal');
      if (step.zone === 'checkout') setActiveView('chat');

      speakSingle(step.script, lang, step.audioPath, () => {
        if (tourRunIdRef.current === runId) {
          speakTimerRef.current = setTimeout(() => playStep(idx + 1), 450);
        }
      });
    };

    playStep(0);
  }

  useEffect(() => {
    return () => {
      stopVoiceTour();
      stopCamera();
    };
  }, []);

  // FPS monitor (runs only when X-RAY mode is open)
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

  // Bind MediaStream reliably after <video> mounts
  useEffect(() => {
    if (camActive && !camOff && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [camActive, camOff, activeView]);

  // WebRTC call timer & camera lifecycle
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

  function switchLanguage(next: Lang) {
    stopVoiceTour();
    setLang(next);
    setMessages(INITIAL_MESSAGES[next]);
    setLastEventJson(`{"event":"i18n.switch","locale":"${next}","dir":"${next === 'ar' ? 'rtl' : 'ltr'}"}`);
    speakSingle(
      next === 'ar' ? 'تم التبديل إلى اللغة العربية.' : 'Switched to English.',
      next
    );
  }

  function triggerPrompt(promptText: string, mode: 'pay' | 'book' | 'audit' | 'custom') {
    stopVoiceTour();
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
        speakSingle(
          isAr ? 'تم إنشاء بطاقة الدفع الفوري.' : 'Instant checkout card generated.',
          lang
        );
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
        speakSingle(
          isAr ? 'غرفة الفيديو المباشرة جاهزة.' : 'Live WebRTC room is ready.',
          lang
        );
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
        speakSingle(
          isAr ? 'تم التحقق من سجل الأمان بنجاح.' : 'Security audit verified.',
          lang
        );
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
        speakSingle(
          isAr ? 'تمت معالجة طلبك بنجاح.' : 'Request processed.',
          lang
        );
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
    speakSingle(
      isAr ? 'تمت تسوية الدفعة بنجاح.' : 'Payment settled via webhook.',
      lang
    );
  }

  function handleVoicePulse() {
    stopVoiceTour();
    setListening(true);
    setTimeout(() => {
      setListening(false);
      triggerPrompt(
        isAr ? 'افتح غرفة فيديو مباشرة للمقابلة' : 'Start a live WebRTC video consultation room',
        'book'
      );
    }, 800);
  }

  const highlightZoneClass = (zone: TourZone) =>
    tourZone === zone
      ? 'ring-2 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.45)] transition-all duration-300'
      : 'transition-all duration-300';

  const activeScene = SCENES[scene];
  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      style={{ background: activeScene.bgStyle }}
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-4 py-6 lg:py-10 transition-colors duration-700 overflow-x-hidden"
    >
      {/* Ambient Background Depth Orbs & Architectural Grid */}
      <div
        className={`pointer-events-none absolute -top-16 -left-12 h-80 w-80 lg:h-[32rem] lg:w-[32rem] rounded-full blur-2xl ${activeScene.orbA}`}
      />
      <div
        className={`pointer-events-none absolute bottom-8 -right-12 h-96 w-96 lg:h-[34rem] lg:w-[34rem] rounded-full blur-2xl ${activeScene.orbB}`}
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

      {/* Active Tour Step Banner */}
      {tourBanner && (
        <div className="relative z-30 w-full max-w-[460px] lg:max-w-3xl mb-3 px-4 py-2 rounded-full bg-amber-400/20 border border-amber-300/70 text-amber-200 text-xs lg:text-sm font-bold flex items-center justify-between">
          <span>{tourBanner}</span>
          <span className="h-2 w-2 rounded-full bg-amber-300 animate-ping" />
        </div>
      )}

      {/* Top Controls Bar: Voice Tour + Crystal/Frosted + X-RAY */}
      <div
        className={`relative z-20 w-full max-w-[460px] lg:max-w-3xl mb-2.5 p-1 rounded-full flex flex-wrap items-center justify-between gap-2 ${highlightZoneClass(
          'optics'
        )}`}
      >
        <button
          type="button"
          onClick={startVoiceTour}
          className={`px-3.5 py-1.5 lg:px-5 lg:py-2 rounded-full text-xs lg:text-sm font-bold border transition flex items-center gap-1.5 ${
            tourPlaying
              ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/30'
              : 'bg-emerald-500 text-slate-950 border-emerald-300 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
          }`}
        >
          {tourPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          {tourPlaying
            ? isAr
              ? 'إيقاف الجولة'
              : 'Stop Tour'
            : isAr
              ? '▶ جولة صوتية'
              : 'Voice Tour'}
        </button>

        <div className="flex items-center gap-1 p-0.5 rounded-full spatial-glass-pill border border-white/25">
          <button
            type="button"
            onClick={() => setGlassStyle('crystal')}
            className={`px-3 py-1 lg:px-4 lg:py-1.5 rounded-full text-xs lg:text-sm font-semibold transition ${
              glassStyle === 'crystal' ? 'bg-white text-slate-950' : 'text-white/80'
            }`}
          >
            {isAr ? 'شفاف' : 'Clear'}
          </button>
          <button
            type="button"
            onClick={() => setGlassStyle('frosted')}
            className={`px-3 py-1 lg:px-4 lg:py-1.5 rounded-full text-xs lg:text-sm font-semibold transition ${
              glassStyle === 'frosted' ? 'bg-white text-slate-950' : 'text-white/80'
            }`}
          >
            {isAr ? 'ضبابي' : 'Frosted'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setXrayMode((v) => !v)}
          className={`px-3 py-1.5 lg:px-4 lg:py-2 rounded-full text-xs lg:text-sm font-mono font-semibold border transition flex items-center gap-1.5 ${
            xrayMode
              ? 'bg-cyan-400/30 border-cyan-300 text-cyan-100'
              : 'spatial-glass-pill border-white/25 text-white/85'
          }`}
        >
          <Cpu className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
          X-RAY
        </button>
      </div>

      {/* 4 Ambient Backdrop Pills (Studio Desk | Prism | Riyadh Dusk | Arctic) */}
      <div
        className={`relative z-20 w-full max-w-[460px] lg:max-w-3xl mb-3.5 flex items-center justify-between gap-1.5 p-1 rounded-full spatial-glass-pill border border-white/20 ${highlightZoneClass(
          'optics'
        )}`}
      >
        {(Object.keys(SCENES) as SceneKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setScene(key)}
            className={`flex-1 py-1.5 lg:py-2 rounded-full text-xs lg:text-sm font-medium transition ${
              scene === key ? 'bg-white/25 text-white font-semibold' : 'text-white/70 hover:text-white'
            }`}
          >
            {isAr ? SCENES[key].labelAr : SCENES[key].labelEn}
          </button>
        ))}
      </div>

      {/* Responsive Spatial Glass Device Chassis (Scales cleanly across Mobile & Desktop) */}
      <div
        ref={chassisRef}
        onMouseMove={(e) => updateGlintFromCoords(e.clientX, e.clientY)}
        onMouseLeave={() => setGlint({ gx: 35, gy: 20 })}
        className={`relative z-10 w-full max-w-[460px] lg:max-w-3xl rounded-[2.2rem] border p-4 sm:p-6 lg:p-8 flex flex-col justify-between transition-colors duration-300 ${
          glassStyle === 'crystal' ? 'crystal-glass-chassis' : 'spatial-glass-chassis'
        } ${xrayMode ? 'border-cyan-300 ring-2 ring-cyan-400/40' : 'border-white/35'}`}
      >
        {/* Dynamic Specular Glass Glint */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[2.2rem] opacity-55"
          style={{
            background: `radial-gradient(circle at ${glint.gx}% ${glint.gy}%, rgba(255,255,255,0.32), transparent 55%)`,
          }}
        />

        {/* Engineer DEV X-RAY Live Telemetry + Signed Webhook Payload Stream */}
        {xrayMode && (
          <div className="relative z-20 mb-4 rounded-2xl bg-slate-950/90 border border-cyan-400/60 p-4 font-mono text-xs lg:text-sm text-cyan-200 space-y-2">
            <div className="flex items-center justify-between text-cyan-300 font-bold">
              <span className="flex items-center gap-1.5">
                <Activity className="w-4 h-4" /> ENGINEER X-RAY TELEMETRY
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">{fps} FPS</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] lg:text-xs text-white/85">
              <div>Glass: {glassStyle === 'crystal' ? 'blur(3px)' : 'blur(22px)'}</div>
              <div>Dir: {isAr ? 'RTL (ar-SA)' : 'LTR (en-US)'}</div>
              <div>Audio: Single-Utterance</div>
              <div>RTC: MediaDevices API</div>
            </div>
            <div className="pt-2 border-t border-cyan-500/30 text-[11px] lg:text-xs text-emerald-300 flex items-start gap-2 break-all">
              <Code2 className="w-4 h-4 shrink-0 mt-0.5 text-cyan-300" />
              <span>{lastEventJson}</span>
            </div>
          </div>
        )}

        {/* HUD Top Header */}
        <header className="relative z-10 flex items-center justify-between gap-3 pb-4 border-b border-white/20">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 lg:h-12 lg:w-12 rounded-2xl spatial-glass-pill border border-white/35 flex items-center justify-center">
              <Sparkles className="w-5 h-5 lg:w-6 lg:h-6 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base lg:text-xl font-bold tracking-tight">
                  {isAr ? 'أثير جلاس AI' : 'AetherGlass Copilot'}
                </h1>
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-xs lg:text-sm text-white/75">
                {isAr ? 'مساعد صوتي وفيديو ومدفوعات' : 'Voice AI, WebRTC & Fintech HUD'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (soundOn) {
                  stopVoiceTour();
                  setSoundOn(false);
                } else {
                  setSoundOn(true);
                  speakSingle(isAr ? 'تم تفعيل الصوت' : 'Voice audio enabled.', lang);
                }
              }}
              aria-label="Toggle Voice Audio"
              className="p-2.5 lg:p-3 rounded-xl spatial-glass-pill border border-white/25 text-white hover:border-cyan-300"
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4 lg:w-5 lg:h-5 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 lg:w-5 lg:h-5 text-rose-300" />
              )}
            </button>

            <button
              type="button"
              onClick={() => switchLanguage(isAr ? 'en' : 'ar')}
              className={`px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl spatial-glass-pill border border-white/30 text-xs lg:text-sm font-semibold flex items-center gap-1.5 hover:border-cyan-300 ${highlightZoneClass(
                'bilingual'
              )}`}
            >
              <Globe className="w-4 h-4 text-cyan-300" />
              {isAr ? 'EN' : 'عربي'}
            </button>
          </div>
        </header>

        {/* Mode Switcher: AI Concierge vs. Live WebRTC Video Room */}
        <div className="relative z-10 grid grid-cols-2 gap-3 my-4">
          <button
            type="button"
            onClick={() => setActiveView('chat')}
            className={`py-2.5 lg:py-3 px-4 rounded-xl text-xs lg:text-sm font-bold border flex items-center justify-center gap-2 ${
              activeView === 'chat'
                ? 'bg-white text-slate-950 border-white shadow-md'
                : 'spatial-glass-pane border-white/25 text-white/85'
            } ${highlightZoneClass('checkout')}`}
          >
            <MessageSquare className="w-4 h-4" />
            {isAr ? 'المساعد الذكي والدفع' : 'AI & Checkout'}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView('webrtc');
              speakSingle(
                isAr ? 'تم فتح غرفة الفيديو المباشرة' : 'Live WebRTC consultation room active.',
                lang
              );
            }}
            className={`py-2.5 lg:py-3 px-4 rounded-xl text-xs lg:text-sm font-bold border flex items-center justify-center gap-2 ${
              activeView === 'webrtc'
                ? 'bg-cyan-400 text-slate-950 border-cyan-200 shadow-md'
                : 'spatial-glass-pane border-white/25 text-white/85'
            } ${highlightZoneClass('webrtc')}`}
          >
            <Video className="w-4 h-4" />
            {isAr ? 'غرفة فيديو WebRTC' : 'Live WebRTC Room'}
          </button>
        </div>

        {/* VIEW 1: LIVE WEBRTC VIDEO CONSULTATION ROOM */}
        {activeView === 'webrtc' ? (
          <div className="relative z-10 space-y-4 my-1">
            <div className="relative h-64 lg:h-96 w-full rounded-2xl overflow-hidden border border-white/30 bg-slate-950/75 flex items-center justify-center">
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
                    <div className="h-16 w-16 lg:h-20 lg:w-20 rounded-full bg-gradient-to-tr from-cyan-400 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/30">
                      <div className="h-full w-full rounded-full bg-slate-950 flex items-center justify-center text-base lg:text-lg font-extrabold text-cyan-200">
                        AR
                      </div>
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-emerald-400 border-2 border-slate-950" />
                  </div>

                  <div className="text-xs lg:text-base font-bold text-white">
                    {isAr ? 'جلسة استشارة مباشرة • صوت HD' : 'Live Specialist Stream • HD Audio'}
                  </div>

                  <div className="flex items-end justify-center gap-1 h-5 my-2.5">
                    <span className="w-1 bg-cyan-300 rounded-full animate-pulse h-2" />
                    <span className="w-1 bg-emerald-300 rounded-full animate-bounce h-4" />
                    <span className="w-1 bg-cyan-300 rounded-full animate-pulse h-3" />
                    <span className="w-1 bg-emerald-300 rounded-full animate-bounce h-4 [animation-delay:150ms]" />
                    <span className="w-1 bg-cyan-300 rounded-full animate-pulse h-2" />
                  </div>

                  {camError && <p className="text-xs text-amber-200/90 max-w-sm mb-2">{camError}</p>}

                  {!camOff && (
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-xs lg:text-sm font-semibold text-cyan-100 flex items-center gap-1.5 transition"
                    >
                      <Camera className="w-4 h-4" />
                      {isAr ? 'تشغيل الكاميرا الأمامية' : 'Enable Front Camera'}
                    </button>
                  )}
                </div>
              )}

              <div className="absolute top-3 inset-x-3 flex items-center justify-between text-xs lg:text-sm">
                <span className="px-3 py-1 rounded-full bg-black/65 border border-white/20 font-mono text-emerald-300 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  LIVE • {formatTimer(callSeconds)}
                </span>
                <span className="px-3 py-1 rounded-full bg-black/65 border border-white/20 font-mono text-white/85">
                  ROOM: SALAM-804
                </span>
              </div>

              <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-black/70 border border-white/25 text-xs">
                <div className="font-bold text-cyan-200">
                  {isAr ? 'المهندس: عبد الرحيم' : 'Lead Eng: Abdel Rahim'}
                </div>
                <div className="text-emerald-300">WebRTC • 18ms RTT</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => setMicMuted((m) => !m)}
                aria-label="Toggle Microphone"
                className={`p-3.5 rounded-2xl border transition ${
                  micMuted ? 'bg-rose-500/40 border-rose-300 text-white' : 'spatial-glass-pill border-white/30 text-white'
                }`}
              >
                {micMuted ? <MicOff className="w-4 h-4 lg:w-5 lg:h-5" /> : <Mic className="w-4 h-4 lg:w-5 lg:h-5" />}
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
                className={`p-3.5 rounded-2xl border transition ${
                  camOff ? 'bg-rose-500/40 border-rose-300 text-white' : 'spatial-glass-pill border-white/30 text-white'
                }`}
              >
                {camOff ? <VideoOff className="w-4 h-4 lg:w-5 lg:h-5" /> : <Video className="w-4 h-4 lg:w-5 lg:h-5" />}
              </button>

              <button
                type="button"
                onClick={() => setActiveView('chat')}
                className="px-5 py-3.5 rounded-2xl bg-rose-500 text-white font-bold text-xs lg:text-sm flex items-center gap-2 shadow-lg"
              >
                <PhoneOff className="w-4 h-4" />
                {isAr ? 'إنهاء المكالمة' : 'End Call'}
              </button>
            </div>
          </div>
        ) : (
          /* VIEW 2: AI CONCIERGE & INSTANT CHECKOUT */
          <div className={`relative z-10 rounded-2xl p-1 ${highlightZoneClass('checkout')}`}>
            <div className="h-64 lg:h-80 overflow-y-auto glass-scroll space-y-3 pr-1 my-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs lg:text-sm leading-relaxed border ${
                      msg.sender === 'user'
                        ? 'bg-cyan-400/30 border-cyan-200/50 text-white'
                        : 'spatial-glass-pane border-white/25 text-white'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.actionCard && (
                      <div className="mt-3 rounded-xl bg-black/45 border border-white/25 p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-white text-xs lg:text-sm">{msg.actionCard.title}</div>
                            <div className="text-[11px] lg:text-xs text-white/75">{msg.actionCard.subtitle}</div>
                          </div>
                          <span className="text-sm lg:text-base font-extrabold text-emerald-300">
                            {msg.actionCard.amount}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={msg.actionCard.paid}
                          onClick={() => handlePayCard(msg.id)}
                          className={`w-full py-2.5 px-3 rounded-lg text-xs lg:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                            msg.actionCard.paid
                              ? 'bg-emerald-500/35 border border-emerald-300 text-emerald-100'
                              : 'bg-white text-slate-950 hover:bg-cyan-100'
                          }`}
                        >
                          {msg.actionCard.paid ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              {isAr ? 'تمت التسوية بنجاح' : 'Settled via Webhook ✓'}
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-4 h-4" />
                              {isAr
                                ? `ادفع الآن (${msg.actionCard.gateway})`
                                : `1-Tap Pay (${msg.actionCard.gateway})`}
                              <ArrowUpRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {msg.videoInvite && (
                      <button
                        type="button"
                        onClick={() => setActiveView('webrtc')}
                        className="mt-3 w-full py-2.5 px-3 rounded-xl bg-cyan-400 text-slate-950 font-bold text-xs lg:text-sm flex items-center justify-center gap-1.5 hover:bg-cyan-300"
                      >
                        <Video className="w-4 h-4" />
                        {isAr ? 'انضم لغرفة الفيديو الآن' : `Join Live Room (${msg.videoInvite.roomCode})`}
                      </button>
                    )}
                  </div>
                  <span className="text-[10px] lg:text-xs text-white/55 mt-1 px-1">{msg.timestamp}</span>
                </div>
              ))}

              {isTyping && (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl spatial-glass-pane border border-white/20 text-xs text-cyan-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-bounce [animation-delay:240ms]" />
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Intent Chips */}
            <div className="flex items-center gap-2 overflow-x-auto py-2.5">
              <button
                type="button"
                onClick={() =>
                  triggerPrompt(
                    isAr ? 'إنشاء رابط دفع فوري 450$' : 'Create $450 instant checkout',
                    'pay'
                  )
                }
                className="shrink-0 px-3.5 py-1.5 rounded-full text-xs lg:text-sm spatial-glass-pill border border-white/25 hover:border-cyan-300"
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
                className="shrink-0 px-3.5 py-1.5 rounded-full text-xs lg:text-sm spatial-glass-pill border border-white/25 hover:border-cyan-300"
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
                className="shrink-0 px-3.5 py-1.5 rounded-full text-xs lg:text-sm spatial-glass-pill border border-white/25 hover:border-cyan-300"
              >
                {isAr ? '🛡️ سجل التدقيق' : '🛡️ RLS Audit'}
              </button>
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSend} className="mt-1.5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleVoicePulse}
                aria-label="Voice Command"
                className={`p-3 rounded-2xl border transition shrink-0 ${
                  listening
                    ? 'bg-rose-500/50 border-rose-300 text-white animate-pulse'
                    : 'spatial-glass-pill border-white/30 text-cyan-200 hover:border-cyan-300'
                }`}
              >
                <Mic className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isAr ? 'اكتب أمراً للمساعد الذكي...' : 'Ask AI concierge or trigger payment...'
                }
                className="flex-1 rounded-2xl bg-black/25 border border-white/25 px-4 py-3 text-xs lg:text-sm text-white placeholder:text-white/60 focus:outline-none focus:border-cyan-300 backdrop-blur-sm"
              />

              <button
                type="submit"
                aria-label="Send"
                className="p-3 rounded-2xl bg-white text-slate-950 hover:bg-cyan-100 transition shrink-0 font-semibold"
              >
                <Send className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
            </form>
          </div>
        )}

        {/* Studio Attribution Footer */}
        <footer className="relative z-10 mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-white/70">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            Salam Digital Studio • Next.js 15
          </span>
          <span className="font-mono text-cyan-200">{xrayMode ? `${fps} FPS` : '60FPS'} • HUD</span>
        </footer>
      </div>
    </main>
  );
}
