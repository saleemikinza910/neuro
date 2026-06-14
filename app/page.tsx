"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Brain, Sparkles, Target, Zap, Clock, User2, MessageSquare, Play, Pause, 
  RotateCcw, BookOpen, Layers, Users, BarChart3, ChevronRight, HelpCircle, 
  CheckCircle2, Plus, Trash2, Heart, Award, ShieldAlert, Volume2, VolumeX,
  Compass, Eye, ArrowRight, Settings, Smile, BookMarked, Layers3, Activity, School,
  Search, Bell, Mic, Flame, ShieldCheck, Moon, Sun, LayoutGrid, Check, CheckSquare,
  AlertCircle, Grid, HelpCircle as HelpIcon, Sparkle, Loader2, Volume, Trophy, Star
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { gsap } from "gsap";

// Types
interface Task {
  id: string;
  title: string;
  done: boolean;
  estimatedMinutes: number;
  timeSpent?: number;
  priority?: "Urgent" | "Important" | "Easy" | "Long-term";
  subtasks?: Array<{ id: string; title: string; done: boolean }>;
}

interface Doc {
  id: string;
  name: string;
  content: string;
  summary?: string;
  flashcards?: Array<{ question: string; answer: string }>;
}

function getPinkNoiseBuffer(ctx: AudioContext, bufferSize: number): AudioBuffer {
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    // Pink noise filter coefficient math
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    output[i] *= 0.11; // normal balance
    b6 = white * 0.115926;
  }
  return noiseBuffer;
}

export default function Home() {
  const [hasStarted, setHasStarted] = useState(false);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  // Onboarding profile decisions
  const [profile, setProfile] = useState<"ADHD" | "Autism" | "Dyslexia" | "Anxiety" | "General">("ADHD");
  const [style, setStyle] = useState<"Visual" | "Auditory" | "Reading" | "Practical">("Visual");
  const [goals, setGoals] = useState<string[]>(["Focus Improvement"]);
  const [themeColor, setThemeColor] = useState<"emerald" | "blue" | "purple" | "sand">("emerald");
  const [dyslexiaFont, setDyslexiaFont] = useState(false);

  // Interactive core dashboard state
  const [activeTab, setActiveTab] = useState<"dashboard" | "coach" | "planner" | "forest" | "rooms" | "analytics">("dashboard");
  const [adhdRuler, setAdhdRuler] = useState(false);
  const [rulerY, setRulerY] = useState(250);
  const [rulerHeight, setRulerHeight] = useState(80);

  // Tasks Lists
  const [tasks, setTasks] = useState<Task[]>([
    { 
      id: "1", 
      title: "Complete reading chapter 4 on cell biology", 
      done: false, 
      estimatedMinutes: 20, 
      priority: "Important",
      subtasks: [
        { id: "1-1", title: "Open cell diagram", done: true },
        { id: "1-2", title: "Highlight ribosomes definitions", done: false },
        { id: "1-3", title: "Write summary paragraph", done: false }
      ]
    },
    { 
      id: "2", 
      title: "Sketch rough layout for user experience capstone", 
      done: true, 
      estimatedMinutes: 40, 
      priority: "Urgent",
      subtasks: [
        { id: "2-1", title: "Brainstorm core components list", done: true },
        { id: "2-2", title: "Draw paper layout structures", done: true }
      ]
    },
    { 
      id: "3", 
      title: "Practice 10 positive speech confidence mantras", 
      done: false, 
      estimatedMinutes: 15, 
      priority: "Easy",
      subtasks: [
        { id: "3-1", title: "Read affirmations sheet", done: false }
      ]
    }
  ]);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  // --- ADDITIONAL PREMIUM STATE DECLARED HERE ---
  // 1) AI Smart Session Planner State
  const [energyLevel, setEnergyLevel] = useState<number>(3);
  const [plannedSession, setPlannedSession] = useState<{
    blockTitle: string;
    totalMinutes: number;
    breakDuration: number;
    sections: Array<{ title: string; minutes: number; instructions: string }>;
    pacingMantra: string;
  } | null>(null);
  const [loadingPlanner, setLoadingPlanner] = useState<boolean>(false);

  // 2) Distraction Blocker Mode State
  const [distractionBlocker, setDistractionBlocker] = useState<boolean>(false);

  // 3) Accessibility Profile & Theme Configs
  const [fontScale, setFontScale] = useState<"sm" | "md" | "lg">("md");
  const [visualMotion, setVisualMotion] = useState<boolean>(true);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);

  // 4) Reward & Badges Redeems
  const [isStreakFrozen, setIsStreakFrozen] = useState<boolean>(false);
  const [ownedAvatars, setOwnedAvatars] = useState<string[]>(["🌱 Seedling", "🍄 Mushroom"]);
  const [currentAvatar, setCurrentAvatar] = useState<string>("🌱 Seedling");
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(["Focus Novice"]);
  const [purchasedSoundPacks, setPurchasedSoundPacks] = useState<string[]>(["Calm Rain", "Ocean Crashing", "10Hz Alpha Beats", "Pink Focus Noise"]);

  // 5) AI Quiz Generator State
  const [quizText, setQuizText] = useState<string>("");
  const [loadingQuiz, setLoadingQuiz] = useState<boolean>(false);
  const [currentQuiz, setCurrentQuiz] = useState<Array<{
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }> | null>(null);
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<number, number>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState<boolean>(false);

  // 6) Reading Assistant State
  const [readingText, setReadingText] = useState<string>("");
  const [loadingReading, setLoadingReading] = useState<boolean>(false);
  const [readingFormatted, setReadingFormatted] = useState<{
    summarizedText: string;
    boldKeywords: string[];
    cheatsheetGlossary: Array<{ term: string; simpleDefinition: string }>;
  } | null>(null);
  const [readingWordSpacing, setReadingWordSpacing] = useState<"normal" | "wide" | "extra">("normal");

  // 7) Voice Typing simulation State
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);

  // 8) Search system State
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>("");

  // 9) Guided Walkthrough Step State
  const [walkthroughStep, setWalkthroughStep] = useState<number | null>(null);

  // 10) Smart Calendar / Reminder Engine
  const [smartReminder, setSmartReminder] = useState<string>("Next study slot planned based on your executive peak capacity: today, 3:30 PM.");

  // 11) Notifications System
  const [notifications, setNotifications] = useState<Array<{ id: string; text: string; time: string; read: boolean }>>([
    { id: "n1", text: "Welcome to NeuroNest AI! Complete your first task and earn 15 XP.", time: "Just now", read: false },
    { id: "n2", text: "Daily focus streak protected with learning safety guard.", time: "1 hour ago", read: true }
  ]);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState<boolean>(false);

  // 12) Learning Galaxy completed stars coordinates
  const [galaxyStars, setGalaxyStars] = useState<Array<{ id: string; name: string; x: number; y: number; complexity: string }>>([
    { id: "s1", name: "ADHD Focus Space Onboarded", x: 25, y: 30, complexity: "Core" },
    { id: "s2", name: "First Checklist Goal Completed", x: 50, y: 65, complexity: "Medium" }
  ]);

  // 13) Active task priority selection
  const [taskPriorityFilter, setTaskPriorityFilter] = useState<"All" | "Urgent" | "Important" | "Easy" | "Long-term">("All");
  const [newTaskPriority, setNewTaskPriority] = useState<"Urgent" | "Important" | "Easy" | "Long-term">("Important");

  // 14) Account Matchmaking Body-Doubling simulation State
  const [matchmakingProgress, setMatchmakingProgress] = useState<"idle" | "searching" | "matched">("idle");
  const [matchedPartner, setMatchedPartner] = useState<{ name: string; avatar: string; task: string } | null>(null);

  // Sensory Safe Mode state
  const [sensorySafeMode, setSensorySafeMode] = useState<boolean>(false);

  // Gamification & XP
  const [xp, setXp] = useState(120);
  const [level, setLevel] = useState(1);
  const [dailyStreak, setDailyStreak] = useState(3);
  const [treesPlanted, setTreesPlanted] = useState<Array<{ id: string; x: number; y: number; type: string }>>([
    { id: "t1", x: 40, y: 60, type: "sprout" },
    { id: "t2", x: 75, y: 40, type: "tree" }
  ]);
  const [xpCelebration, setXpCelebration] = useState<{ show: boolean; amount: number; message: string }>({ show: false, amount: 0, message: "" });

  const gainXP = (amount: number, message: string) => {
    setXpCelebration({ show: true, amount, message });
    announceForScreenReader(`XP Gained: +${amount} experience points for ${message}.`);
    setXp((prev) => {
      const nextXp = prev + amount;
      const target = level * 100;
      if (nextXp >= target) {
        setLevel((l) => l + 1);
        triggerDialogue("Wow! I evolved! Thank you for staying focused! Keep going!");
        return nextXp - target;
      }
      return nextXp;
    });
    setTimeout(() => {
      setXpCelebration({ show: false, amount: 0, message: "" });
    }, 3000);
  };

  // Companion
  const [companionName, setCompanionName] = useState("Neury");
  const [companionDialogue, setCompanionDialogue] = useState("Hello! I am ready to study together. Choose your daily goals, and let's go!");
  const [accessibilityAnnouncement, setAccessibilityAnnouncement] = useState("");

  const announceForScreenReader = (msg: string) => {
    setAccessibilityAnnouncement(msg);
    setTimeout(() => {
      setAccessibilityAnnouncement((curr) => (curr === msg ? "" : curr));
    }, 4000);
  };
  
  const triggerDialogue = (txt: string) => {
    setCompanionDialogue(txt);
    announceForScreenReader(`Companion says: ${txt}`);
  };

  // Focus Pomodoro Timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [maxTime, setMaxTime] = useState(25 * 60);
  const [focusRec, setFocusRec] = useState("Based on ADHD indicators, a 20-min study segment with 4-min breaks fits best.");

  // Ambient sound synthesis state
  const [activeAudio, setActiveAudio] = useState<"none" | "rain" | "waves" | "binaural" | "pink">("none");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundNodesRef = useRef<{ [key: string]: any }>({});

  const startAmbientSynth = (type: "rain" | "waves" | "binaural" | "pink") => {
    try {
      stopAmbientSynth();
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      if (type === "binaural") {
        // Left Oscillator
        const osc1 = ctx.createOscillator();
        osc1.frequency.value = 200; // 200Hz
        const panner1 = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (panner1) panner1.pan.value = -1;

        // Right Oscillator
        const osc2 = ctx.createOscillator();
        osc2.frequency.value = 210; // 210Hz (10Hz binaural differential)
        const panner2 = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (panner2) panner2.pan.value = 1;

        const gainNode = ctx.createGain();
        gainNode.gain.value = 0.08;

        if (panner1 && panner2) {
          osc1.connect(panner1).connect(gainNode);
          osc2.connect(panner2).connect(gainNode);
        } else {
          osc1.connect(gainNode);
          osc2.connect(gainNode);
        }
        gainNode.connect(ctx.destination);
        osc1.start();
        osc2.start();

        soundNodesRef.current = { osc1, osc2, gainNode };
      } else if (type === "pink" || type === "rain" || type === "waves") {
        // Pink or white noise synth generator
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = getPinkNoiseBuffer(ctx, bufferSize);

        const noiseNode = ctx.createBufferSource();
        noiseNode.buffer = noiseBuffer;
        noiseNode.loop = true;

        const gainNode = ctx.createGain();
        
        if (type === "waves") {
          // Add low frequency sweep (LFO) to simulate sea shores crashing
          const lfo = ctx.createOscillator();
          lfo.frequency.value = 0.08; // 12 seconds per wave crash
          const lfoGain = ctx.createGain();
          lfoGain.gain.value = 0.04;
          
          gainNode.gain.value = 0.05;
          lfo.connect(lfoGain).connect(gainNode.gain);
          lfo.start();
          soundNodesRef.current = { noiseNode, gainNode, lfo, lfoGain };
        } else if (type === "rain") {
          // Add random filters to simulate split splatters
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 900;
          noiseNode.connect(filter).connect(gainNode);
          gainNode.gain.value = 0.12;
          soundNodesRef.current = { noiseNode, filter, gainNode };
        } else {
          gainNode.gain.value = 0.07;
          soundNodesRef.current = { noiseNode, gainNode };
        }

        if (type !== "rain") {
          noiseNode.connect(gainNode);
        }
        gainNode.connect(ctx.destination);
        noiseNode.start();
      }
      setActiveAudio(type);
      triggerDialogue(`Now playing ambient ${type} sounds. This is synthesised locally to avoid sensory distortion.`);
    } catch (e) {
      console.error("Local audio context synth error: ", e);
    }
  };

  const stopAmbientSynth = () => {
    try {
      const nodes = soundNodesRef.current;
      if (nodes) {
        if (nodes.osc1) nodes.osc1.stop();
        if (nodes.osc2) nodes.osc2.stop();
        if (nodes.noiseNode) nodes.noiseNode.stop();
        if (nodes.lfo) nodes.lfo.stop();
      }
      soundNodesRef.current = {};
      setActiveAudio("none");
    } catch (e) {
      console.warn("Stopping synth error: ", e);
    }
  };

  // Focus timer ticking
  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setTimerRunning(false);
            gainXP(50, "Completed focus countdown block!");
            // plant a tree in the forest!
            setTreesPlanted((p) => [
              ...p,
              {
                id: Math.random().toString(),
                x: Math.floor(Math.random() * 80) + 10,
                y: Math.floor(Math.random() * 60) + 20,
                type: level > 3 ? "bloomed" : "tree"
              }
            ]);
            triggerDialogue("Splendid! You completed your segment and planted a seedling in your Focus Forest!");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerRunning, timeLeft]);

  // AI Study assistant state
  const [explainPrompt, setExplainPrompt] = useState("");
  const [explainResult, setExplainResult] = useState("");
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [deckCount, setDeckCount] = useState(0);
  const [flashcardDeck, setFlashcardDeck] = useState<Array<{ id: string; front: string; back: string }>>([
    { id: "fc1", front: "Mitochondria", back: "The energy generator of the cell. Often referred to as the powerhouse of the cell." },
    { id: "fc2", front: "Executive Functioning", back: "Cognitive skills such as plan details, focus attention, recall reminders, self control, and manage multiple tasks." }
  ]);
  const [activeCardPos, setActiveCardPos] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // AI Task breakdown state
  const [plannerInput, setPlannerInput] = useState("");
  const [decomposedSteps, setDecomposedSteps] = useState<Array<{ id: string; title: string; description: string; estimatedMinutes: number }>>([]);
  const [loadingDecompose, setLoadingDecompose] = useState(false);

  // Real-time double study room
  const [studyRooms, setStudyRooms] = useState([
    { id: "room1", name: "Silent Concentration Space", type: "Silent", members: ["Kaito Async", "Chloe Dyslexia", "Noah ADHD"], usersCount: 3, sharedTime: "14:20" },
    { id: "room2", name: "Flow Zone (Low Sensory Music)", type: "Quiet Audio", members: ["Aria ASD", "Marcus"], usersCount: 2, sharedTime: "25:00" },
    { id: "room3", name: "Task-Splitting Group Accountability", type: "Practical Interaction", members: ["Sora", "Luna ADHD", "Ben Anxiety"], usersCount: 3, sharedTime: "50:00" }
  ]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  // AI Burnout report state
  const [moodHist, setMoodHist] = useState<string[]>(["Good", "Focused"]);
  const [moodInput, setMoodInput] = useState("Focused");
  const [burnoutReport, setBurnoutReport] = useState<{ risk: string; supportMessage: string; recommendations: string[] } | null>({
    risk: "Low",
    supportMessage: "You are making steady, sustainable progress. Your companion is cheering for you!",
    recommendations: ["Take a 3-minute warm hydration break.", "Look 20 feet away for 20 seconds to reset sensory load."]
  });
  const [loadingBurnout, setLoadingBurnout] = useState(false);

  // Brain visualization custom GSAP 3D Interactive Synaptic pathways
  const [activePathwayMode, setActivePathwayMode] = useState<string>("Cognitive Baseline");
  const [pathwayLogs, setPathwayLogs] = useState<string[]>([
    "💡 System initialized. Neuro-grid pathways connected successfully.",
    "🌐 Synaptic channels set to optimal high-fidelity mode.",
    "🧬 Adaptive cognitive profile monitoring is active."
  ]);

  const p1Ref = useRef<SVGPathElement | null>(null);
  const p2Ref = useRef<SVGPathElement | null>(null);
  const p3Ref = useRef<SVGPathElement | null>(null);
  const p4Ref = useRef<SVGPathElement | null>(null);
  const p5Ref = useRef<SVGPathElement | null>(null);

  const n1Ref = useRef<SVGGElement | null>(null);
  const n2Ref = useRef<SVGGElement | null>(null);
  const n3Ref = useRef<SVGGElement | null>(null);
  const n4Ref = useRef<SVGGElement | null>(null);

  // Trigger high-end GSAP timeline interaction
  const triggerGSAPPathway = (mode: "Dopamine" | "Alpha" | "Theta") => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    if (mode === "Dopamine") {
      setActivePathwayMode("Dopamine Hyperdrive");
      setPathwayLogs((prev) => [
        `⚡ [${timestamp}] ACTION: Dopamine rush triggered. Accelerating synaptic fire rate!`,
        ...prev.slice(0, 3)
      ]);
      
      // Flash animation & fast travel
      const tl = gsap.timeline();
      tl.to([p1Ref.current, p2Ref.current, p3Ref.current, p4Ref.current, p5Ref.current], {
        strokeWidth: 4,
        opacity: 1,
        duration: 0.2,
        yoyo: true,
        repeat: 3,
        stagger: 0.05
      })
      .to([n1Ref.current, n2Ref.current, n3Ref.current, n4Ref.current], {
        scale: 1.25,
        duration: 0.3,
        yoyo: true,
        repeat: 1,
        stagger: 0.05,
        ease: "back.out(1.7)"
      }, "-=0.2")
      .to([p1Ref.current, p2Ref.current, p3Ref.current, p4Ref.current, p5Ref.current], {
        strokeWidth: 2,
        opacity: 0.75,
        duration: 0.3
      });

    } else if (mode === "Alpha") {
      setActivePathwayMode("Alpha Wave Resonator");
      setPathwayLogs((prev) => [
        `🧠 [${timestamp}] RESONANCE: Synchronous alpha pulse wave deployed. Filtering focus field.`,
        ...prev.slice(0, 3)
      ]);

      const tl = gsap.timeline();
      tl.to([n1Ref.current, n3Ref.current], {
        scale: 1.35,
        duration: 0.5,
        yoyo: true,
        repeat: 1,
        ease: "power2.inOut"
      })
      .to([n2Ref.current, n4Ref.current], {
        scale: 1.35,
        duration: 0.5,
        yoyo: true,
        repeat: 1,
        ease: "power2.inOut"
      }, "-=0.4");

    } else if (mode === "Theta") {
      setActivePathwayMode("Theta Deep Rest");
      setPathwayLogs((prev) => [
        `🌊 [${timestamp}] DEEP CALM: Slow-wave Theta calibration sequence. Relieving executive fatigue.`,
        ...prev.slice(0, 3)
      ]);

      const tl = gsap.timeline();
      tl.to([p1Ref.current, p2Ref.current, p3Ref.current, p4Ref.current, p5Ref.current], {
        opacity: 0.3,
        duration: 0.8,
        ease: "power1.inOut"
      })
      .to([n1Ref.current, n2Ref.current, n3Ref.current, n4Ref.current], {
        opacity: 0.6,
        duration: 0.8,
        ease: "power1.inOut"
      }, "-=0.8")
      .to([p1Ref.current, p2Ref.current, p3Ref.current, p4Ref.current, p5Ref.current], {
        opacity: 0.75,
        duration: 2.0,
        ease: "sine.inOut"
      })
      .to([n1Ref.current, n2Ref.current, n3Ref.current, n4Ref.current], {
        opacity: 1,
        duration: 2.0,
        ease: "sine.inOut"
      }, "-=2.0");
    }
  };

  useEffect(() => {
    // We animate strokeDashoffset of the elements using standard properties
    const paths = [p1Ref.current, p2Ref.current, p3Ref.current, p4Ref.current, p5Ref.current];
    const killList: any[] = [];
    
    paths.forEach((path, index) => {
      if (path) {
        const anim = gsap.to(path, {
          strokeDashoffset: -200,
          duration: 3 + index,
          repeat: -1,
          ease: "none"
        });
        killList.push(anim);
      }
    });

    // Sinusoidal floating 3D effect of node groups
    const nodes = [n1Ref.current, n2Ref.current, n3Ref.current, n4Ref.current];
    nodes.forEach((node, idx) => {
      if (node) {
        const anim = gsap.to(node, {
          y: "random(-10, 10)",
          x: "random(-8, 8)",
          duration: 4 + idx * 1.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });
        killList.push(anim);
      }
    });

    return () => {
      killList.forEach(anim => anim.kill());
    };
  }, []);

  // Adjust theme dynamically based on onboarding choices
  const getThemeAccentClass = () => {
    if (themeColor === "blue") return "text-[#89A8C9] border-[#89A8C9] bg-[#89A8C9]";
    if (themeColor === "purple") return "text-[#B7A6D9] border-[#B7A6D9] bg-[#B7A6D9]";
    if (themeColor === "sand") return "text-amber-200 border-amber-200 bg-amber-200";
    return "text-[#7C9885] border-[#7C9885] bg-[#7C9885]"; // Emerald
  };

  const getThemeHighlightHover = () => {
    if (themeColor === "blue") return "hover:bg-[#89A8C9]/10 hover:text-[#89A8C9]";
    if (themeColor === "purple") return "hover:bg-[#B7A6D9]/10 hover:text-[#B7A6D9]";
    if (themeColor === "sand") return "hover:bg-amber-200/10 hover:text-amber-200";
    return "hover:bg-[#7C9885]/10 hover:text-[#7C9885]";
  };

  const ringColorHex = () => {
    if (themeColor === "blue") return "#89A8C9";
    if (themeColor === "purple") return "#B7A6D9";
    if (themeColor === "sand") return "#FCD34D";
    return "#7C9885";
  };

  // Call Gemini API server endpoints
  const handleAIEducator = async () => {
    if (!explainPrompt.trim()) return;
    setLoadingExplain(true);
    setExplainResult("");
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "explain",
          payload: {
            text: explainPrompt,
            preference: { profile, style }
          }
        })
      });
      const data = await response.json();
      if (data.result) {
        setExplainResult(data.result);
        gainXP(20, "Initiated cognitive explanation study!");
        triggerDialogue(`I love learning about ${explainPrompt}! I synthesized this structured breakdown specifically for your learning profile!`);
      } else {
        setExplainResult("Could not process request: " + (data.error || "Please wait or configure API Key."));
      }
    } catch (err: any) {
      setExplainResult("Error contacting AI Educator: " + err.message);
    } finally {
      setLoadingExplain(false);
    }
  };

  const handleDecomposeAction = async () => {
    if (!plannerInput.trim()) return;
    setLoadingDecompose(true);
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "breakdown",
          payload: { taskTitle: plannerInput }
        })
      });
      const data = await response.json();
      if (data.result) {
        setDecomposedSteps(data.result);
        gainXP(25, "Decomposed advanced task schema!");
        triggerDialogue("These steps look incredibly achievable! Click plus (+) to add any of them to your master checklist!");
      } else {
        triggerDialogue("I struggled breaking that task down. Ensure your Gemini key is configured.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDecompose(false);
    }
  };

  const requestBurnoutRiskReport = async () => {
    setLoadingBurnout(true);
    try {
      const completedCount = tasks.filter(t => t.done).length;
      const missedCount = tasks.filter(t => !t.done).length;
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "burnout",
          payload: {
            moodLogs: moodHist,
            completedCount,
            missedCount,
            focusMinutes: Math.floor((maxTime - timeLeft) / 60) + (level * 10)
          }
        })
      });
      const data = await response.json();
      if (data.result) {
        setBurnoutReport(data.result);
        triggerDialogue(`I carefully compiled your Burnout Report. Your current risk is ${data.result.risk}. Feel free to try our recommendations.`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingBurnout(false);
    }
  };

  // 1) AI Smart Session Planner action
  const handleSmartSessionPlan = async () => {
    setLoadingPlanner(true);
    setPlannedSession(null);
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "session-planner",
          payload: {
            mood: moodInput,
            energy: energyLevel,
            preference: { profile }
          }
        })
      });
      const data = await response.json();
      if (data.result) {
        setPlannedSession(data.result);
        setMaxTime(data.result.totalMinutes * 60);
        setTimeLeft(data.result.totalMinutes * 60);
        gainXP(30, "Generated personalized AI Smart Session Plan!");
        triggerDialogue(`I made the perfect layout for you: "${data.result.blockTitle}". Ready to lock in the focus timers!`);
        addNotification(`AI Session Planned: "${data.result.blockTitle}" is loaded!`);
      } else {
        triggerDialogue("Could not generate session plan. Check your secrets.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPlanner(false);
    }
  };

  // 2) AI Quiz Generator action
  const handleGenerateQuiz = async () => {
    if (!quizText.trim()) return;
    setLoadingQuiz(true);
    setCurrentQuiz(null);
    setSelectedQuizAnswers({});
    setSubmittedQuiz(false);
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "quiz",
          payload: { text: quizText }
        })
      });
      const data = await response.json();
      if (data.result && data.result.questions) {
        setCurrentQuiz(data.result.questions);
        gainXP(25, "Generated instant learning checkup quiz!");
        triggerDialogue(`I formed ${data.result.questions.length} questions from your notes. Test your knowledge!`);
        addNotification(`Interactive checkup quiz ready! Test your learning.`);
      } else {
        triggerDialogue("Failed to generate quiz. Try simplifying the text.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingQuiz(false);
    }
  };

  // 3) AI Reading Assistant action
  const handleReadingAssistant = async () => {
    if (!readingText.trim()) return;
    setLoadingReading(true);
    setReadingFormatted(null);
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reading-assistant",
          payload: { text: readingText }
        })
      });
      const data = await response.json();
      if (data.result) {
        setReadingFormatted(data.result);
        gainXP(25, "Simplified learning text into eye-safe visual layouts!");
        triggerDialogue("Complex textbook passage simplified. Change letter spacing or read in comfort.");
        addNotification(`Passage digested! Eye-safe reading layout available.`);
      } else {
        triggerDialogue("Could not translate the passage details.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingReading(false);
    }
  };

  // 4) Add notification helper
  const addNotification = (text: string) => {
    const newNotif = {
      id: Math.random().toString(),
      text,
      time: "Just now",
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    announceForScreenReader(`Alert: ${text}`);
  };

  // 5) Simulation for Voice Commands
  const handleVoiceInputSim = () => {
    if (isRecordingVoice) return;
    setIsRecordingVoice(true);
    triggerDialogue("Listening to study instruction... speak clearly.");
    setTimeout(() => {
      setIsRecordingVoice(false);
      const voiceInputs = [
        "Revise organic chemistry equations",
        "Set timer for 15 minutes of quiet spacing",
        "Study structural software engineering layout",
        "Check burnout metrics index"
      ];
      const selectedInput = voiceInputs[Math.floor(Math.random() * voiceInputs.length)];
      setNewTaskTitle(selectedInput);
      triggerDialogue(`Captured audio command: "${selectedInput}". Added automatically to checkpoints list!`);
      addNotification(`Voice prompt parsed: "${selectedInput}"`);
      gainXP(10, "Used inclusive voice keyboard entry!");
    }, 2500);
  };

  // 6) Simulation for Study Buddy matching
  const handleMatchmakingSim = () => {
    if (matchmakingProgress === "searching") return;
    setMatchmakingProgress("searching");
    setMatchedPartner(null);
    triggerDialogue("Syncing with active accountability server lobbys...");
    setTimeout(() => {
      const peers = [
        { name: "Kaito ASD", avatar: "🦊", task: "Working on physics diagrams" },
        { name: "Olivia Dyslexia", avatar: "🦄", task: "Outlining deep biological terms" },
        { name: "Siddharth ADHD", avatar: "🦁", task: "Reviewing code structures" }
      ];
      const match = peers[Math.floor(Math.random() * peers.length)];
      setMatchedPartner(match);
      setMatchmakingProgress("matched");
      triggerDialogue(`Matched with study buddy! Connected silently to work with ${match.name}.`);
      addNotification(`Buddy Match: You are paired up with ${match.name}!`);
      gainXP(15, "Formed silent peer accountability pair!");
    }, 3000);
  };

  // 7) Guided Interactive walk-through
  const triggerGuidedWalkthrough = () => {
    setWalkthroughStep(1);
    triggerDialogue("Welcome to NeuroNest AI! Let's walk through your bespoke productivity cabin step-by-step.");
  };

  // ADHD Mouse Reading Ruler tracking
  const handleMouseMoveRuler = (e: React.MouseEvent) => {
    if (!adhdRuler) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relativeY = e.clientY - rect.top;
    setRulerY(relativeY);
  };

  return (
    <div id="neuro-app-container" className={`min-h-screen ${dyslexiaFont ? "dyslexia-font" : ""} text-[#F8FAFC]`}>
      
      {/* Floating Sparkles XP Celebration overlay */}
      <AnimatePresence>
        {xpCelebration.show && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.8 }}
            className="fixed top-10 right-10 z-50 bg-[#1B2435] border-2 border-emerald-400 p-4 rounded-xl shadow-2xl flex items-center gap-3 backdrop-blur-md"
          >
            <div className="bg-emerald-500/20 p-2 rounded-lg text-emerald-300">
              <Award className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <div className="font-bold text-slate-100 font-display">+{xpCelebration.amount} XP</div>
              <div className="text-xs text-slate-300">{xpCelebration.message}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADHD Mode overlay reading ruler shield */}
      {adhdRuler && isOnboarded && (
        <div 
          className="fixed inset-0 pointer-events-none z-50 transition-all duration-75"
          style={{
            background: `linear-gradient(
              to bottom,
              rgba(11, 16, 30, 0.8) 0px,
              rgba(11, 16, 30, 0.8) ${rulerY - rulerHeight / 2}px,
              rgba(255, 255, 255, 0.02) ${rulerY - rulerHeight / 2}px,
              rgba(255, 255, 255, 0.02) ${rulerY + rulerHeight / 2}px,
              rgba(11, 16, 30, 0.8) ${rulerY + rulerHeight / 2}px,
              rgba(11, 16, 30, 0.8) 100%
            )`
          }}
        />
      )}

      {/* Hero Section / Landing Portal */}
      {!hasStarted && (
        <div id="landing-hub" className="relative overflow-hidden bg-[#0B1020] min-h-screen flex flex-col justify-between">
          {/* Subtle grid backdrop */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-30" />
          
          {/* Main Top Header */}
          <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between">
            <div className="flex items-center gap-3 font-display text-2xl font-bold text-slate-100">
              <div className="bg-[#7C9885] p-2 rounded-xl text-[#0B1020] shadow-md shadow-[#7C9885]/20">
                <Brain className="w-6 h-6" />
              </div>
              NeuroNest <span className="text-[#89A8C9]">AI</span>
            </div>
            
            <div className="flex items-center gap-6">
              <span className="hidden md:inline text-sm text-slate-400">Cognitive Accessibility Platform</span>
              <button 
                id="cta-quick-start"
                onClick={() => setHasStarted(true)}
                className="bg-[#7C9885]/10 hover:bg-[#7C9885]/20 text-[#7C9885] border border-[#7C9885]/30 px-5 py-2 rounded-xl text-sm font-semibold transition"
              >
                Access App
              </button>
            </div>
          </header>

          {/* Core Intro with 3D entry animation & transition */}
          <motion.main 
            initial={visualMotion ? { opacity: 0, rotateX: 12, y: 40, scale: 0.98 } : { opacity: 0 }}
            animate={visualMotion ? { opacity: 1, rotateX: 0, y: 0, scale: 1 } : { opacity: 1 }}
            transition={{ type: "spring", stiffness: 90, damping: 16 }}
            style={visualMotion ? { perspective: 1200, transformStyle: "preserve-3d" } : {}}
            className="relative z-10 max-w-7xl mx-auto w-full px-6 py-12 flex-1 flex flex-col items-center justify-center text-center"
          >
            
            {/* Tagline */}
            <div className="inline-flex items-center gap-2 bg-[#7C9885]/10 text-[#7C9885] font-semibold px-4.5 py-1.5 rounded-full text-xs mb-8 border border-emerald-500/20 shadow-inner">
              <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
              NeuroNest AI Adaptive Workspace
            </div>

            <h1 className="text-4xl md:text-7xl font-bold font-display tracking-tight text-white max-w-4xl leading-tight">
              Where Every <span className="text-emerald-300 underline decoration-wavy decoration-[#89A8C9]/60 underline-offset-8">Brain</span> Can Thrive.
            </h1>

            <p className="mt-6 text-slate-300 max-w-2xl text-lg md:text-xl leading-relaxed">
              An intelligent, adaptive space crafted specifically for neurodiverse learners, featuring cognitive profiling, custom sensory layouts, real-time silent classrooms, and micro-achievement gamification.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
              <button
                id="btn-onboarding-launch"
                onClick={() => setHasStarted(true)}
                className="bg-[#7C9885] hover:bg-[#7C9885]/90 text-[#0B1020] hover:scale-102 font-bold px-8 py-4 rounded-xl text-lg transition shadow-xl shadow-[#7C9885]/20 flex items-center gap-2.5"
              >
                Launch Ecosystem <ArrowRight className="w-5 h-5" />
              </button>
              
              <a 
                href="#features-anchored"
                className="text-sm font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 border-b border-transparent hover:border-slate-300 py-1 transition"
              >
                Explore Features ↓
              </a>
            </div>

            {/* Sophisticated 3D Interactive GSAP Neural Pathways Dashboard */}
            <div className="mt-12 w-full max-w-5xl bg-slate-900/40 rounded-3xl border border-slate-800 p-6 shadow-2xl relative">
              
              {/* Decorative Glow Background */}
              <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full filter blur-[100px] pointer-events-none" />
              <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full filter blur-[100px] pointer-events-none" />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
                
                {/* 3D SVG Neural Canvas Area */}
                <div className="lg:col-span-8 bg-slate-950/85 rounded-2xl border border-slate-850 p-4 relative overflow-hidden flex flex-col justify-between h-[420px]">
                  
                  {/* Grid Lines Overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none" />

                  {/* Header hud */}
                  <div className="flex items-center justify-between pointer-events-none z-10 font-sans">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="font-mono text-[10px] text-emerald-400 uppercase tracking-widest font-bold">SYNAPSE TELEMETRY GRID</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">FREQ RANGE: 8Hz - 45Hz</span>
                  </div>

                  {/* Primary 3D Perspective SVG Vector Network */}
                  <div 
                    style={{ perspective: "1000px" }}
                    className="flex-1 flex items-center justify-center relative w-full h-full"
                  >
                    <motion.svg 
                      viewBox="0 0 700 360"
                      className="w-full h-full select-none"
                      style={{ transformStyle: "preserve-3d", transform: "rotateX(22deg) rotateY(-10deg)" }}
                      whileHover={{ transform: "rotateX(14deg) rotateY(-5deg) scale(1.02)" }}
                      transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    >
                      {/* Definitions for gorgeous gradients and filters */}
                      <defs>
                        <linearGradient id="neonGlowPath" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#7C9885" stopOpacity="0.8" />
                          <stop offset="50%" stopColor="#6366F1" stopOpacity="1" />
                          <stop offset="100%" stopColor="#89A8C9" stopOpacity="0.8" />
                        </linearGradient>
                        <filter id="synthPathGlow" x="-50%" y="-50%" width="200%" height="200%">
                          <feGaussianBlur stdDeviation="6" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      {/* Connection Pathways */}
                      {/* Path 1: Prefrontal to Parietal */}
                      <path 
                        ref={p1Ref}
                        d="M 160 80 C 270 50, 390 50, 500 80" 
                        fill="none" 
                        stroke="url(#neonGlowPath)" 
                        strokeWidth="2" 
                        strokeDasharray="25, 75" 
                        strokeDashoffset="0"
                        filter="url(#synthPathGlow)"
                      />
                      {/* Path 2: Parietal to Occipital */}
                      <path 
                        ref={p2Ref}
                        d="M 500 80 C 560 130, 570 230, 540 280" 
                        fill="none" 
                        stroke="url(#neonGlowPath)" 
                        strokeWidth="2" 
                        strokeDasharray="30, 70" 
                        strokeDashoffset="0"
                        filter="url(#synthPathGlow)"
                      />
                      {/* Path 3: Occipital to Temporal */}
                      <path 
                        ref={p3Ref}
                        d="M 540 280 C 430 310, 310 315, 200 285" 
                        fill="none" 
                        stroke="url(#neonGlowPath)" 
                        strokeWidth="2" 
                        strokeDasharray="25, 75" 
                        strokeDashoffset="0"
                        filter="url(#synthPathGlow)"
                      />
                      {/* Path 4: Temporal to Prefrontal */}
                      <path 
                        ref={p4Ref}
                        d="M 200 285 C 150 235, 140 135, 160 80" 
                        fill="none" 
                        stroke="url(#neonGlowPath)" 
                        strokeWidth="2" 
                        strokeDasharray="30, 70" 
                        strokeDashoffset="0"
                        filter="url(#synthPathGlow)"
                      />
                      {/* Path 5: Prefrontal to Occipital Cross-core */}
                      <path 
                        ref={p5Ref}
                        d="M 160 80 C 300 200, 400 220, 540 280" 
                        fill="none" 
                        stroke="url(#neonGlowPath)" 
                        strokeWidth="2" 
                        strokeDasharray="20, 80" 
                        strokeDashoffset="0"
                        filter="url(#synthPathGlow)"
                      />

                      {/* Static underlying lines for pathway wireframe definition */}
                      <path d="M 160 80 C 270 50, 390 50, 500 80" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      <path d="M 500 80 C 560 130, 570 230, 540 280" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      <path d="M 540 280 C 430 310, 310 315, 200 285" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      <path d="M 200 285 C 150 235, 140 135, 160 80" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      <path d="M 160 80 C 300 200, 400 220, 540 280" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

                      {/* Interactive floating node groups */}
                      {/* Node 1: Prefrontal -> Executive Splicer */}
                      <g ref={n1Ref} style={{ transformOrigin: "160px 80px" }} className="cursor-pointer group">
                        <circle cx="160" cy="80" r="14" className="fill-slate-900 stroke-[#7C9885] stroke-2 shadow-[0_0_12px_rgba(124,152,133,0.3)]" />
                        <circle cx="160" cy="80" r="6" className="fill-[#7C9885] animate-ping" style={{ animationDuration: '3s' }} />
                        <text x="160" y="112" className="text-[10px] font-mono fill-slate-300 font-bold text-center tracking-wide group-hover:fill-emerald-300" textAnchor="middle">
                          Prefrontal Splicer
                        </text>
                      </g>

                      {/* Node 2: Parietal -> Sensory Filter */}
                      <g ref={n2Ref} style={{ transformOrigin: "500px 80px" }} className="cursor-pointer group">
                        <circle cx="500" cy="80" r="14" className="fill-slate-900 stroke-[#6366F1] stroke-2 shadow-[0_0_12px_rgba(99,102,241,0.3)]" />
                        <circle cx="500" cy="80" r="6" className="fill-[#6366F1] animate-ping" style={{ animationDuration: '4s' }} />
                        <text x="500" y="112" className="text-[10px] font-mono fill-slate-300 font-bold tracking-wide group-hover:fill-indigo-300" textAnchor="middle">
                          Parietal Filter
                        </text>
                      </g>

                      {/* Node 3: Occipital -> Visual Guard */}
                      <g ref={n3Ref} style={{ transformOrigin: "540px 280px" }} className="cursor-pointer group">
                        <circle cx="540" cy="280" r="14" className="fill-slate-900 stroke-[#89A8C9] stroke-2 shadow-[0_0_12px_rgba(137,168,201,0.3)]" />
                        <circle cx="540" cy="280" r="6" className="fill-[#89A8C9] animate-ping" style={{ animationDuration: '5s' }} />
                        <text x="540" y="312" className="text-[10px] font-mono fill-slate-300 font-bold tracking-wide group-hover:fill-blue-300" textAnchor="middle">
                          Visual Guard
                        </text>
                      </g>

                      {/* Node 4: Temporal -> Auditory Channel */}
                      <g ref={n4Ref} style={{ transformOrigin: "200px 285px" }} className="cursor-pointer group">
                        <circle cx="200" cy="285" r="14" className="fill-slate-900 stroke-[#FCD34D] stroke-2 shadow-[0_0_12px_rgba(252,211,77,0.3)]" />
                        <circle cx="200" cy="285" r="6" className="fill-[#FCD34D] animate-ping" style={{ animationDuration: '6s' }} />
                        <text x="200" y="317" className="text-[10px] font-mono fill-slate-300 font-bold tracking-wide group-hover:fill-amber-300" textAnchor="middle">
                          Auditory Channel
                        </text>
                      </g>
                    </motion.svg>
                  </div>

                  {/* Footing detail */}
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 border-t border-slate-900/60 pt-2 pointer-events-none z-10">
                    <span>ACTIVE DRIVER: GSAP bezier model</span>
                    <span>COGNITIVE ACCESSIBILITY LAYER ACTIVE</span>
                  </div>

                </div>

                {/* SaaS Interactivity Controller & Telemetry logs */}
                <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                  
                  {/* Title and Active State Card */}
                  <div className="bg-slate-950/60 border border-slate-850 p-4.5 rounded-2xl">
                    <div className="flex items-center justify-between mb-2 font-sans">
                      <span className="text-[10px] font-mono text-slate-400">ACTIVE CONTROLLER STATE</span>
                      <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-md uppercase animate-pulse font-bold">LIVE</span>
                    </div>
                    <h3 className="text-lg font-bold font-display text-white tracking-tight">{activePathwayMode}</h3>
                    <p className="text-slate-400 text-xs mt-1 leading-normal font-sans">
                      Press high-end calibration switches below to trigger targeted GSAP timeline impulses and adjust connection speed.
                    </p>
                  </div>

                  {/* Control triggers */}
                  <div className="space-y-2 font-sans">
                    <button
                      onClick={() => triggerGSAPPathway("Dopamine")}
                      className="w-full bg-[#7C9885]/10 hover:bg-[#7C9885] border border-[#7C9885]/30 hover:border-transparent text-slate-100 hover:text-slate-950 px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-between group cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-emerald-400 group-hover:text-slate-950 group-hover:scale-110 transition shrink-0" />
                        Executive Dopamine Fire
                      </span>
                      <span className="font-mono text-[9px] bg-slate-950/40 group-hover:bg-slate-100/20 px-2 py-0.5 rounded text-emerald-300 group-hover:text-slate-950">FAST</span>
                    </button>

                    <button
                      onClick={() => triggerGSAPPathway("Alpha")}
                      className="w-full bg-indigo-500/10 hover:bg-indigo-500 border border-indigo-500/30 hover:border-transparent text-slate-100 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-between group cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Compass className="w-4 h-4 text-indigo-400 group-hover:text-white group-hover:scale-110 transition shrink-0" />
                        Deploy Alpha Waves
                      </span>
                      <span className="font-mono text-[9px] bg-slate-950/40 group-hover:bg-white/20 px-2 py-0.5 rounded text-indigo-300 group-hover:text-white font-bold">10Hz</span>
                    </button>

                    <button
                      onClick={() => triggerGSAPPathway("Theta")}
                      className="w-full bg-amber-500/10 hover:bg-amber-500 border border-amber-500/30 hover:border-transparent text-slate-100 hover:text-slate-950 px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-between group cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-300 group-hover:text-slate-950 group-hover:scale-110 transition shrink-0" />
                        Theta Deep Rest Restore
                      </span>
                      <span className="font-mono text-[9px] bg-slate-950/40 group-hover:bg-slate-950/20 px-2 py-0.5 rounded text-amber-200 group-hover:text-slate-950">SLOW</span>
                    </button>
                  </div>

                  {/* High end telemetry console logs terminal */}
                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl h-40 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono tracking-wider border-b border-slate-900 pb-1.5 mb-2">
                        <span>LIVE DIAGNOSTIC BUS</span>
                        <span>BUF_SIZE: 4L</span>
                      </div>
                      
                      <div className="space-y-1.5 overflow-hidden">
                        {pathwayLogs.map((log, index) => (
                          <div key={index} className="text-[10px] font-mono text-emerald-400/90 leading-relaxed truncate">
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="text-[9px] font-mono text-slate-600 text-right mt-1">
                      IO STATUS: SYNC_CONNECTED
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </motion.main>

          {/* Features Detail Section */}
          <section id="features-anchored" className="relative z-10 bg-slate-950/80 py-16 border-t border-slate-900 px-6">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-center font-display text-2xl md:text-4xl font-bold text-white mb-12">
                Say Goodbye to Rigid Layouts. Meet Absolute Accessibility.
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8" style={visualMotion ? { perspective: 1200 } : {}}>
                <motion.div 
                  initial={visualMotion ? { opacity: 0, scale: 0.9, rotateY: -15, y: 30 } : { opacity: 0 }}
                  whileInView={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  whileHover={visualMotion ? { rotateY: 12, rotateX: -6, translateZ: 15, scale: 1.04 } : {}}
                  transition={{ type: "spring", stiffness: 180, damping: 15 }}
                  style={visualMotion ? { transformStyle: "preserve-3d" } : {}}
                  className="bg-[#1B2435] p-6 rounded-2xl border border-slate-850 hover:border-[#7C9885]/40 hover:shadow-2xl hover:shadow-[#7C9885]/5 transition duration-300 cursor-pointer"
                >
                  <div className="bg-emerald-500/15 p-3 rounded-xl text-emerald-300 w-fit mb-4" style={visualMotion ? { transform: "translateZ(30px)" } : {}}>
                    <Zap className="w-6 h-6 animate-pulse" />
                  </div>
                  <h3 className="text-lg font-bold font-display text-white" style={visualMotion ? { transform: "translateZ(25px)" } : {}}>ADHD Executive Focus</h3>
                  <p className="mt-2 text-sm text-slate-400" style={visualMotion ? { transform: "translateZ(15px)" } : {}}>
                    Slices intimidating tasks into single, bite-sized steps using Gemini AI context analysis. Built-in interactive overlays avoid margin distractions.
                  </p>
                </motion.div>

                <motion.div 
                  initial={visualMotion ? { opacity: 0, scale: 0.9, rotateY: 0, y: 30 } : { opacity: 0 }}
                  whileInView={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  whileHover={visualMotion ? { rotateY: -12, rotateX: -6, translateZ: 15, scale: 1.04 } : {}}
                  transition={{ type: "spring", stiffness: 180, damping: 15, delay: 0.1 }}
                  style={visualMotion ? { transformStyle: "preserve-3d" } : {}}
                  className="bg-[#1B2435] p-6 rounded-2xl border border-slate-850 hover:border-[#89A8C9]/40 hover:shadow-2xl hover:shadow-[#89A8C9]/5 transition duration-300 cursor-pointer"
                >
                  <div className="bg-purple-500/15 p-3 rounded-xl text-purple-300 w-fit mb-4" style={visualMotion ? { transform: "translateZ(30px)" } : {}}>
                    <Activity className="w-6 h-6 animate-pulse" style={{ animationDuration: '3s' }} />
                  </div>
                  <h3 className="text-lg font-bold font-display text-white" style={visualMotion ? { transform: "translateZ(25px)" } : {}}>ASD Predictable Spaces</h3>
                  <p className="mt-2 text-sm text-slate-400" style={visualMotion ? { transform: "translateZ(15px)" } : {}}>
                    Quiet grid view with slow transitions and minimal ambient noise. Built with pastel, soothing color spectrums to avoid overload.
                  </p>
                </motion.div>

                <motion.div 
                  initial={visualMotion ? { opacity: 0, scale: 0.9, rotateY: 15, y: 30 } : { opacity: 0 }}
                  whileInView={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  whileHover={visualMotion ? { rotateY: 12, rotateX: 6, translateZ: 15, scale: 1.04 } : {}}
                  transition={{ type: "spring", stiffness: 180, damping: 15, delay: 0.2 }}
                  style={visualMotion ? { transformStyle: "preserve-3d" } : {}}
                  className="bg-[#1B2435] p-6 rounded-2xl border border-slate-850 hover:border-indigo-500/40 hover:shadow-2xl hover:shadow-indigo-500/5 transition duration-300 cursor-pointer"
                >
                  <div className="bg-blue-500/15 p-3 rounded-xl text-blue-300 w-fit mb-4" style={visualMotion ? { transform: "translateZ(30px)" } : {}}>
                    <BookMarked className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold font-display text-white" style={visualMotion ? { transform: "translateZ(25px)" } : {}}>Dyslexia Heavy Spacing</h3>
                  <p className="mt-2 text-sm text-slate-400" style={visualMotion ? { transform: "translateZ(15px)" } : {}}>
                    One-click heavy-bottomed, spaced fonts engineered to eliminate reverse characters, paired with adjustable overlay color filters.
                  </p>
                </motion.div>
              </div>

              {/* Extra micro-analytics or info */}
              <div className="mt-12 bg-[#1B2435]/50 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h4 className="font-semibold text-slate-200">How does the local Audio Synth work?</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-xl">
                    Instead of loading heavy, low-quality audio files that cause jitter or stream disconnects, NeuroNest AI creates rain, ocean crests, and pink frequency variations dynamically directly on your device via HTML5 raw oscillators.
                  </p>
                </div>
                <div className="flex gap-4">
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">No Audio Delay</span>
                  <span className="text-xs font-mono text-purple-400 bg-purple-500/10 px-3 py-1.5 rounded-lg border border-purple-500/20">Binaural Frequencies</span>
                </div>
              </div>

            </div>
          </section>

          {/* Sticky footer */}
          <footer className="relative z-10 border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500 px-6">
            <p>© 2026 NeuroNest AI Adaptive Learning Labs. Structured using Next.js 15 App Router & Gemini 3.5 Generative Architecture.</p>
          </footer>
        </div>
      )}

      {/* Onboarding Wizard Dialogue */}
      {hasStarted && !isOnboarded && (
        <div id="onboarding-portal" className="min-h-screen bg-[#0B1020] flex items-center justify-center p-4 relative">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_40%,#1e293b_0%,transparent_100%)] opacity-30" />
          
          <div className="relative z-10 bg-[#1B2435] border border-slate-800 rounded-3xl p-6 md:p-8 max-w-xl w-full shadow-2xl">
            {/* Header progress info */}
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs text-slate-400 font-mono tracking-widest">STEP {currentStep} OF 4</span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <div 
                    key={step} 
                    className={`w-8 h-1.5 rounded-full transition-all duration-300 ${
                      step <= currentStep ? "bg-emerald-400" : "bg-slate-700"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Step 1: Cognitive Profile */}
            {currentStep === 1 && (
              <div>
                <h3 className="text-2xl font-bold font-display text-white mb-2">Select your Cognitive Profile</h3>
                <p className="text-sm text-slate-400 mb-6">This configures UI spacing, animations, and the AI study coach style.</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { key: "ADHD", title: "ADHD Focus Space", desc: "For executive pacing and high highlight tracking" },
                    { key: "Autism", title: "Autistic Safe Zone", desc: "Sensory friendly colors, grids, and slow transitions" },
                    { key: "Dyslexia", title: "Dyslexic Shield", desc: "Specially weighted letter overlays and open line heights" },
                    { key: "Anxiety", title: "Quiet Mind Mode", desc: "Includes stress logs and a breathing pacer wheel" },
                    { key: "General", title: "General Learner", desc: "Polished workspace with dynamic goal widgets" }
                  ].map((p) => (
                    <button
                      key={p.key}
                      onClick={() => setProfile(p.key as any)}
                      className={`text-left p-4 rounded-xl border transition-all ${
                        profile === p.key 
                          ? "bg-slate-800 border-emerald-400 shadow-md shadow-emerald-500/10" 
                          : "bg-slate-900 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="font-bold text-sm text-slate-100 flex items-center gap-2">
                        {p.key === "ADHD" && <Zap className="w-4 h-4 text-amber-300" />}
                        {p.key === "Autism" && <Brain className="w-4 h-4 text-blue-300" />}
                        {p.key === "Dyslexia" && <BookOpen className="w-4 h-4 text-orange-300" />}
                        {p.key === "Anxiety" && <Heart className="w-4 h-4 text-rose-300" />}
                        {p.key === "General" && <Target className="w-4 h-4 text-emerald-300" />}
                        {p.title}
                      </div>
                      <div className="text-xs text-slate-400 mt-1">{p.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Learning style */}
            {currentStep === 2 && (
              <div>
                <h3 className="text-2xl font-bold font-display text-white mb-2">How do you learn best?</h3>
                <p className="text-sm text-slate-400 mb-6">We will adapt summaries and study prompts based on this style.</p>
                
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: "Visual", label: "Visual Maps", desc: "Charts and starry layouts" },
                    { key: "Audio", label: "Auditory / Oral", desc: "Audio coach and ambient sound boards" },
                    { key: "Reading", label: "Reading & Writing", desc: "Quiet text breakdowns" },
                    { key: "Practical", label: "Practical Practice", desc: "Interactive quizzes and tiny steps" }
                  ].map((s) => (
                    <button
                      key={s.key}
                      onClick={() => setStyle(s.key as any)}
                      className={`text-left p-4 rounded-xl border transition-all ${
                        style === s.key 
                          ? "bg-slate-800 border-emerald-400 shadow-md shadow-emerald-500/10" 
                          : "bg-slate-900 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="font-bold text-sm text-slate-100">{s.label}</div>
                      <div className="text-xs text-slate-400 mt-1">{s.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Core goals */}
            {currentStep === 3 && (
              <div>
                <h3 className="text-2xl font-bold font-display text-white mb-2">What are your critical goals?</h3>
                <p className="text-sm text-slate-400 mb-6">Select all that apply to help calibrate your focus dashboard score.</p>
                
                <div className="space-y-2.5">
                  {[
                    "Focus Improvement & Less Distractions",
                    "Overcoming Executive Dysfunction & Task paralysis",
                    "Reducing Exam Fear & Anxiety",
                    "Sensory Peace Under Extreme Homework Load",
                    "Visual Progression and Fun Rewards"
                  ].map((g) => {
                    const active = goals.includes(g);
                    return (
                      <button
                        key={g}
                        onClick={() => {
                          setGoals((prev) => 
                            active ? prev.filter(item => item !== g) : [...prev, g]
                          );
                        }}
                        className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                          active 
                            ? "bg-slate-800 border-emerald-400 shadow-md shadow-emerald-500/10" 
                            : "bg-slate-900 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <span className="text-sm text-slate-200">{g}</span>
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                          active ? "bg-emerald-400 border-emerald-400" : "border-slate-700"
                        }`}>
                          {active && <CheckCircle2 className="w-4 h-4 text-slate-950" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 4: UI setup customizations */}
            {currentStep === 4 && (
              <div>
                <h3 className="text-2xl font-bold font-display text-white mb-2">Personalize Workspace Aesthetics</h3>
                <p className="text-sm text-slate-400 mb-6">Set up comfortable UI filters that put your eyes and mind at ease.</p>
                
                <div className="space-y-5">
                  {/* Theme Select */}
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-widest text-slate-400 block mb-2.5">Preferred Workspace Hue</label>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { key: "emerald", label: "Emerald Zen", color: "bg-emerald-400" },
                        { key: "blue", label: "Aqua Calm", color: "bg-blue-400" },
                        { key: "purple", label: "Lavender Dream", color: "bg-purple-400" },
                        { key: "sand", label: "Warm Sand", color: "bg-amber-300" }
                      ].map((th) => (
                        <button
                          key={th.key}
                          onClick={() => setThemeColor(th.key as any)}
                          className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1.5 transition ${
                            themeColor === th.key ? "border-emerald-400 bg-slate-800" : "border-slate-800 bg-slate-900"
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-full ${th.color}`} />
                          <span className="text-[10px] text-slate-300 font-semibold">{th.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dyslexia Toggle */}
                  <div className="flex items-center justify-between p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-sm font-semibold text-slate-200 block">Dyslexia Spacing Aid</span>
                      <span className="text-xs text-slate-400">Increase space and text-shadowing weighting</span>
                    </div>
                    <button
                      onClick={() => setDyslexiaFont(!dyslexiaFont)}
                      className={`w-11 h-6 rounded-full transition-colors ${
                        dyslexiaFont ? "bg-emerald-400" : "bg-slate-700"
                      } relative p-0.5`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-[#1B2435] transition-all absolute top-0.5 ${
                        dyslexiaFont ? "left-5.5" : "left-0.5"
                      }`} />
                    </button>
                  </div>

                  {/* ADHD Ruler Toggle */}
                  <div className="flex items-center justify-between p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-sm font-semibold text-slate-200 block">ADHD Reading Ruler Overlay</span>
                      <span className="text-xs text-slate-400">Horizontal tracking shield to prevent skip-reading</span>
                    </div>
                    <button
                      onClick={() => {
                        setAdhdRuler(!adhdRuler);
                      }}
                      className={`w-11 h-6 rounded-full transition-colors ${
                        adhdRuler ? "bg-emerald-400" : "bg-slate-700"
                      } relative p-0.5`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-[#1B2435] transition-all absolute top-0.5 ${
                        adhdRuler ? "left-5.5" : "left-0.5"
                      }`} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Controls */}
            <div className="flex items-center justify-between mt-8 border-t border-slate-800 py-4">
              <button
                disabled={currentStep === 1}
                onClick={() => setCurrentStep((s) => s - 1)}
                className="text-xs text-slate-400 disabled:opacity-30 font-semibold uppercase hover:text-white"
              >
                Back
              </button>

              {currentStep < 4 ? (
                <button
                  onClick={() => setCurrentStep((s) => s + 1)}
                  className="bg-slate-800 border border-slate-700 hover:border-slate-500 hover:text-white transition px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-1 text-slate-300"
                >
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  id="onboarding-complete-btn"
                  onClick={() => {
                    setIsOnboarded(true);
                    triggerDialogue(`Onboarding complete! Nice work. I am ${companionName}, and I am excited to help you conquer ${goals[0] || "tasks"} today.`);
                  }}
                  className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm transition"
                >
                  Synchronize Cabin
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Main App Workspace Dashboard */}
      {hasStarted && isOnboarded && (
        <div id="full-dashboard-system" className="min-h-screen bg-[#0B1020] flex flex-col md:flex-row relative">
          {/* Visually hidden screen reader live regions support */}
          <div 
            className="sr-only" 
            role="status" 
            aria-live="polite" 
            aria-atomic="true"
          >
            {accessibilityAnnouncement}
          </div>

          {/* Distraction Blocker Overlay */}
          {distractionBlocker && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 bg-[#070A13] z-50 overflow-y-auto p-4 md:p-8 flex flex-col items-center justify-between"
            >
              {/* Header */}
              <div className="w-full max-w-4xl flex items-center justify-between">
                <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 animate-pulse animate-duration-1000" />
                  Distraction Blocker Shield Active
                </span>
                <button
                  onClick={() => {
                    setDistractionBlocker(false);
                    triggerDialogue("Released focus shield! Returning back to normal workspace view.");
                  }}
                  className="bg-rose-500/10 text-rose-300 border border-rose-500/20 px-4 py-2 rounded-xl text-xs hover:bg-rose-500/20 transition font-semibold"
                >
                  Release Focus Lock
                </button>
              </div>

              {/* Main Core Pacer */}
              <div className="w-full max-w-xl text-center space-y-8 my-auto py-8">
                <div className="space-y-2">
                  <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest">Active Focus Session Timer</h3>
                  <div className="text-6xl md:text-8xl font-mono font-bold tracking-tight text-white select-none">
                    {Math.floor(timeLeft / 60).toString().padStart(2, "0")}:{(timeLeft % 60).toString().padStart(2, "0")}
                  </div>
                  
                  {/* Progress Line */}
                  <div className="max-w-xs mx-auto h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div className="bg-emerald-400 h-full transition-all duration-1000" style={{ width: `${(timeLeft / maxTime) * 100}%` }} />
                  </div>
                </div>

                {/* Control switches */}
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      setTimerRunning(!timerRunning);
                      triggerDialogue(timerRunning ? "Timer paused. Take a shallow breath." : "Resuming focus flow loop.");
                    }}
                    className="bg-[#7C9885] hover:bg-emerald-300 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition"
                  >
                    {timerRunning ? "PAUSE ACTION" : "RESUME STATE"}
                  </button>

                  <button
                    onClick={() => {
                      setTimerRunning(false);
                      setTimeLeft(maxTime);
                      triggerDialogue("Focus interval reset to baseline duration.");
                    }}
                    className="bg-slate-900 border border-slate-800 text-slate-300 px-5 py-2.5 rounded-xl text-xs font-semibold hover:border-slate-700 transition"
                  >
                    RESET
                  </button>
                </div>

                {/* Ambient Music controls in Zen */}
                <div className="bg-[#1B2435]/60 border border-slate-850 p-4 rounded-2xl">
                  <h4 className="text-[10px] font-mono text-slate-400 mb-2 uppercase tracking-wide">ambient sensory background synth</h4>
                  <div className="flex flex-wrap justify-center gap-2">
                    {[
                      { key: "rain", label: "Rain", sound: "rain" },
                      { key: "waves", label: "Waves", sound: "waves" },
                      { key: "binaural", label: "Alpha beats", sound: "binaural" },
                      { key: "pink", label: "Noise", sound: "pink" }
                    ].map((snd) => {
                      const active = activeAudio === snd.sound;
                      return (
                        <button
                          key={snd.key}
                          onClick={() => {
                            if (active) stopAmbientSynth();
                            else startAmbientSynth(snd.sound as any);
                          }}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                            active 
                              ? "bg-emerald-400/10 text-emerald-300 border-emerald-500/40" 
                              : "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {snd.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Interactive Breathe Pacer in Zen */}
                <div className="flex flex-col items-center justify-center relative">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/35 animate-calm-breathe absolute flex items-center justify-center opacity-60" />
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-16 block z-10">breathe pacer guide</span>
                </div>
              </div>

              {/* Bottom active tasks */}
              <div className="w-full max-w-xl bg-slate-950/60 border border-slate-900 p-4 rounded-2xl">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2 text-center">Active Study checklist</span>
                {tasks.length > 0 ? (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {tasks.slice(0, 3).map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-2.5 bg-[#1B2435]/40 border border-slate-850 rounded-xl">
                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() => {
                              setTasks(tasks.map(t => t.id === task.id ? { ...t, done: !t.done } : t));
                              if (!task.done) gainXP(15, `Completed focus milestone: ${task.title}`);
                            }}
                            className={`w-4 h-4 rounded border flex items-center justify-center transition ${
                              task.done ? "bg-emerald-400 border-emerald-400" : "border-slate-600"
                            }`}
                          >
                            {task.done && <CheckCircle2 className="w-3 h-3 text-slate-950" />}
                          </button>
                          <span className={`text-xs text-slate-200 ${task.done ? "line-through text-slate-500" : ""}`}>{task.title}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">{task.estimatedMinutes}m</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 text-center py-2">No study tasks pending currently.</p>
                )}
              </div>
            </motion.div>
          )}
          
          {/* Dashboard Left Sidebar */}
          <aside className="w-full md:w-64 bg-[#111827] border-b md:border-b-0 md:border-r border-[#1B2435] flex flex-col justify-between shrink-0">
            
            {/* Top section: Brand */}
            <div>
              <div className="p-6 flex items-center justify-between border-b border-[#1B2435]/60">
                <div className="flex items-center gap-2.5 font-display text-lg font-bold text-white">
                  <div className="bg-[#7C9885]/10 p-1.5 rounded-lg text-[#7C9885]">
                    <Brain className="w-5 h-5" />
                  </div>
                  NeuroNest AI
                </div>
                <span className="text-[10px] font-mono bg-[#1B2435] text-[#89A8C9] border border-[#1B2435] px-2 py-0.5 rounded">v1.2</span>
              </div>

              {/* User companion avatar interactive module */}
              <div className="p-4 m-3 bg-[#1B2435] border border-[#1B2435] rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-[#7C9885]/30 flex items-center justify-center text-2xl relative animate-soft-float">
                    {level === 1 && "🌱"}
                    {level === 2 && "🍄"}
                    {level === 3 && "🦊"}
                    {level === 4 && "🐦"}
                    {level >= 5 && "🐉"}
                    
                    {/* Badge */}
                    <span 
                      className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 border border-white font-mono text-[9px] font-bold px-1 rounded-full"
                      aria-label={`Companion Level ${level}`}
                    >
                      Lvl {level}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <input 
                      type="text" 
                      value={companionName} 
                      onChange={(e) => setCompanionName(e.target.value)}
                      className="text-xs font-bold text-slate-200 bg-transparent border-b border-transparent hover:border-slate-600 focus:border-[#7C9885] outline-none w-full pb-0.5"
                      title="Click to rename companion"
                      aria-label="Companion Name"
                    />
                    <div 
                      className="w-full bg-[#111827] h-1 rounded-full mt-1.5 overflow-hidden"
                      role="progressbar"
                      aria-valuenow={xp}
                      aria-valuemin={0}
                      aria-valuemax={level * 100}
                      aria-live="polite"
                      aria-label={`Companion XP progress: ${xp} out of ${level * 100} experience points required to level up`}
                    >
                      <div className="bg-[#7C9885] h-full transition-all" style={{ width: `${(xp / (level * 100)) * 100}%` }} />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                      <span aria-label={`${xp} XP out of ${level * 100}`}>{xp}/{level * 100} XP</span>
                      <span aria-label={`Daily streak count: ${dailyStreak} days`}>Streak: {dailyStreak}d 🔥</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 bg-slate-900/60 p-2.5 rounded-xl border border-[#1B2435]">
                  <div className="text-[10px] text-slate-400 font-semibold mb-0.5">SUPPORTIVE SPEECH:</div>
                  <p className="text-xs text-slate-300 italic">&ldquo;{companionDialogue}&rdquo;</p>
                </div>
              </div>

              {/* Navigation lists */}
              <nav className="px-3 space-y-1">
                {[
                  { id: "dashboard", label: "Workspace Cabin", icon: Layers3 },
                  { id: "coach", label: "AI Study Coach", icon: BookOpen },
                  { id: "planner", label: "Task Decomposer", icon: Sparkles },
                  { id: "forest", label: "Focus Forest", icon: Compass },
                  { id: "rooms", label: "Study Rooms (Doubling)", icon: Users },
                  { id: "analytics", label: "Analytics Center", icon: BarChart3 }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id as any)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                        activeTab === item.id 
                          ? "bg-[#7C9885]/15 text-[#7C9885] border border-[#7C9885]/30" 
                          : "text-slate-400 hover:text-slate-200 hover:bg-[#1B2435]/40"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom section: Settings toggles */}
            <div className="p-4 border-t border-[#1B2435] space-y-2">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest pl-2 mb-1">Accessibility Rail</div>

              {/* Toggle ADHD overlays */}
              <button
                onClick={() => setAdhdRuler(!adhdRuler)}
                className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between transition ${
                  adhdRuler ? "bg-amber-300/10 text-amber-300 border border-amber-300/20" : "text-slate-400 hover:bg-slate-800/50"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" />
                  ADHD reading ruler
                </div>
                <span className="font-mono text-[9px] uppercase">{adhdRuler ? "ON" : "OFF"}</span>
              </button>

              {/* Toggle Dyslexic Spacing */}
              <button
                onClick={() => setDyslexiaFont(!dyslexiaFont)}
                className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between transition ${
                  dyslexiaFont ? "bg-indigo-300/10 text-indigo-300 border border-indigo-300/20" : "text-slate-400 hover:bg-slate-800/50"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  Dyslexia Fonts
                </span>
                <span className="font-mono text-[9px] uppercase">{dyslexiaFont ? "ON" : "OFF"}</span>
              </button>
            </div>

          </aside>

          {/* Main Workspace content */}
          <main 
            id="workspace-main-panel" 
            className="flex-1 flex flex-col min-w-0"
            onMouseMove={handleMouseMoveRuler}
          >
            {/* Top Workspace Bar */}
            <header className="h-16 border-b border-[#1B2435] px-6 flex items-center justify-between bg-[#0B1020] relative z-40">
              <div className="flex items-center gap-4 flex-1">
                <h2 className="text-base font-bold font-display text-white hidden md:flex items-center gap-2">
                  <span>Space:</span>
                  <span onClick={() => {
                    const profilesList: Array<"ADHD" | "Autism" | "Dyslexia" | "Anxiety" | "General"> = ["ADHD", "Autism", "Dyslexia", "Anxiety", "General"];
                    const nextP = profilesList[(profilesList.indexOf(profile) + 1) % profilesList.length];
                    setProfile(nextP);
                    triggerDialogue(`Swapped cognitive profile space to ${nextP}!`);
                  }} className="bg-[#1B2435] text-[#7C9885] text-xs px-2.5 py-1 rounded-full border border-[#1B2435] cursor-pointer hover:border-emerald-500/40 select-none">
                    {profile} Mode
                  </span>
                </h2>

                {/* 14) Smart Search Bar */}
                <div className="relative max-w-xs w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search tasks, guides, coach..."
                    value={globalSearchQuery}
                    onChange={(e) => setGlobalSearchQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/25 transition"
                  />
                  {globalSearchQuery && (
                    <button onClick={() => setGlobalSearchQuery("")} className="absolute right-2.5 top-1.5 text-[10px] text-slate-500 hover:text-slate-300">
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Status, Notification, Distraction, Walkthrough */}
              <div className="flex items-center gap-3">
                {/* Guided walkthrough launch button */}
                <button
                  onClick={triggerGuidedWalkthrough}
                  className="hidden sm:flex items-center gap-1 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:text-white px-3 py-1.5 rounded-xl text-xs text-slate-400 font-semibold transition"
                  title="Start Interactive Tutorial Tour"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Guide Tour
                </button>

                {/* Sensory Safe Mode Switch */}
                <button
                  onClick={() => {
                    const nextMode = !sensorySafeMode;
                    setSensorySafeMode(nextMode);
                    if (nextMode) {
                      setVisualMotion(false);
                      triggerDialogue("Sensory Safe Mode engaged. Muted background animations, reduced visual contrast, and high stability fonts in place.");
                      addNotification("Sensory Safe limits applied.");
                    } else {
                      setVisualMotion(true);
                      triggerDialogue("Reverted layout bounds to standard interactive configurations.");
                    }
                  }}
                  className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    sensorySafeMode ? "bg-amber-400/10 border-amber-400/30 text-amber-300" : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  {sensorySafeMode ? "Sensory Safe: ON" : "Sensory Safe"}
                </button>

                {/* Distraction Blocker Toggle */}
                <button
                  onClick={() => {
                    setDistractionBlocker(!distractionBlocker);
                    if (!distractionBlocker) {
                      triggerDialogue("Focus Lock engaged. Extraneous dashboard elements faded out. Concentrate purely on your timer and current micro goal.");
                      addNotification("Zen Focus Lock enabled.");
                    } else {
                      triggerDialogue("Focus Lock released. Full cabin widgets restored.");
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    distractionBlocker ? "bg-red-500/15 border-red-500/40 text-red-300 animate-pulse" : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                  title="Hide distracting components during task sessions"
                >
                  <Flame className="w-3.5 h-3.5" />
                  {distractionBlocker ? "Focus Locked" : "Focus Lock"}
                </button>

                {/* Smart Notifications Bell dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                    className="relative bg-slate-900 border border-slate-800 hover:border-slate-700 p-2 rounded-xl text-slate-300 transition"
                    aria-label="Toggle notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {notifications.filter(n => !n.read).length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-400 w-2.5 h-2.5 rounded-full animate-bounce" />
                    )}
                  </button>

                  <AnimatePresence>
                    {showNotificationsDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2.5 w-80 bg-[#162031] border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 text-xs"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                          <span className="font-bold text-slate-200">Workspace Alerts</span>
                          <button
                            onClick={() => {
                              setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                              addNotification("All notifications marked as read!");
                            }}
                            className="text-[#7C9885] hover:underline hover:text-emerald-300"
                          >
                            Mark all read
                          </button>
                        </div>
                        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                          {notifications.length === 0 ? (
                            <p className="text-slate-500 text-center py-4">No active reminders.</p>
                          ) : (
                            notifications.map(n => (
                              <div key={n.id} className={`p-2 rounded-lg border transition ${
                                n.read ? "bg-slate-900/40 border-transparent" : "bg-[#1E293B] border-slate-700/60"
                              }`}>
                                <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                                  <span>System</span>
                                  <span>{n.time}</span>
                                </div>
                                <p className="text-slate-200 leading-tight">{n.text}</p>
                              </div>
                            ))
                          )}
                        </div>
                        <div className="mt-3 text-center border-t border-slate-800 pt-2 text-[10px] text-slate-400">
                          Streak freeze shield: {isStreakFrozen ? "ACTIVE ✅" : "INACTIVE ❌"}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#89A8C9] bg-[#1B2435] px-3.5 py-1.5 rounded-xl border border-[#89A8C9]/20">
                  <div className="w-2 h-2 rounded-full bg-[#7C9885] animate-pulse"></div>
                  <span className="font-mono">XP {xp}</span>
                </div>
              </div>
            </header>

            {/* Core Tab panels */}
            <div id="content-container" className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
              
              {/* Profile alerts */}
              <div className="bg-slate-900/40 p-4 border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-center gap-4 justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-[#7C9885]" />
                    Cooperating Learning Preference
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Your portal has configured sensory layout buffers for <span className="text-emerald-300 font-semibold">{style}</span> learning.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      triggerDialogue("You can modify these preferences any time! Toggle the dyslexia helper in your sidebar to ease reading.");
                    }}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl transition font-semibold"
                  >
                    What is this?
                  </button>
                </div>
              </div>

              {/* SECTION: Tab 1 (Dashboard Cabin) */}
              {activeTab === "dashboard" && (
                <div className="space-y-6">
                  {/* Grid Widgets */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* Pomodoro Timer widget */}
                    <div 
                      className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6 flex flex-col justify-between"
                      role="region" 
                      aria-label="Focus Pacer Pomodoro Timer"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-bold text-base font-display text-white flex items-center gap-2">
                            <Clock className="w-5 h-5 text-emerald-400" />
                            Focus Pacer
                          </h3>
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider bg-slate-900 px-2.5 py-1 rounded-full">
                            POMODORO
                          </span>
                        </div>
                        
                        <div 
                          className="text-center py-6"
                          role="timer"
                          aria-live="polite"
                          aria-atomic="true"
                          aria-label={`Focus countdown remaining: ${Math.floor(timeLeft / 60)} minutes and ${timeLeft % 60} seconds`}
                        >
                          <div className="text-4xl md:text-5xl font-mono font-bold tracking-tight text-white">
                            {Math.floor(timeLeft / 60).toString().padStart(2, "0")}:
                            {(timeLeft % 60).toString().padStart(2, "0")}
                          </div>
                          <span className="text-[10px] text-slate-400 mt-1 block">RECOMMENDED REMAINING BLOCK</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {/* Control buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              const nextRunning = !timerRunning;
                              setTimerRunning(nextRunning);
                              announceForScreenReader(nextRunning ? "Focus timer started." : "Focus timer paused.");
                            }}
                            className="flex-1 bg-[#7C9885] hover:bg-[#7C9885]/90 text-[#0B1020] font-bold py-2 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5"
                            aria-label={timerRunning ? "Pause focus timer" : "Start focus timer"}
                          >
                            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            {timerRunning ? "Pause" : "Start Focus"}
                          </button>
                          
                          <button
                            onClick={() => {
                              setTimerRunning(false);
                              setTimeLeft(maxTime);
                              announceForScreenReader(`Focus timer reset to ${Math.floor(maxTime / 60)} minutes.`);
                            }}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-xl transition"
                            title="Reset Timer"
                            aria-label="Reset focus timer"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Adjust time options */}
                        <div className="grid grid-cols-3 gap-1">
                          {[
                            { value: 15, label: "15m" },
                            { value: 25, label: "25m" },
                            { value: 50, label: "50m" }
                          ].map((opt) => (
                            <button
                              key={opt.value}
                              onClick={() => {
                                setTimerRunning(false);
                                setTimeLeft(opt.value * 60);
                                setMaxTime(opt.value * 60);
                                triggerDialogue(`Focus cycle calibrated for ${opt.value} minutes.`);
                              }}
                              className={`py-1 rounded-lg text-[10px] font-semibold border ${
                                maxTime === opt.value * 60 
                                  ? "bg-[#7C9885]/10 text-emerald-300 border-emerald-500/30" 
                                  : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Ambient Sound synth panel */}
                    <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-bold text-base font-display text-white flex items-center gap-2">
                            <Volume2 className="w-5 h-5 text-[#89A8C9]" />
                            Binaural Waves & Rain
                          </h3>
                        </div>
                        <p className="text-xs text-slate-400 mb-4 leading-normal">
                          Synthetic waves designed to stimulate alpha cerebral channels and ease visual anxiety.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { key: "rain", label: "Calm Rain", sound: "rain" },
                          { key: "waves", label: "Ocean Crashing", sound: "waves" },
                          { key: "binaural", label: "10Hz Alpha Beats", sound: "binaural" },
                          { key: "pink", label: "Pink Focus Noise", sound: "pink" }
                        ].map((snd) => {
                          const active = activeAudio === snd.sound;
                          return (
                            <button
                              key={snd.key}
                              onClick={() => {
                                if (active) {
                                  stopAmbientSynth();
                                } else {
                                  startAmbientSynth(snd.sound as any);
                                }
                              }}
                              className={`p-2.5 rounded-xl border text-left transition ${
                                active 
                                  ? "bg-[#89A8C9]/10 text-[#89A8C9] border-[#89A8C9]/40" 
                                  : "bg-slate-900 border-slate-800 hover:border-slate-750 text-slate-300"
                              }`}
                            >
                              <div className="font-bold text-[10px] block">{snd.label}</div>
                              <span className="text-[9px] text-slate-400 font-mono mt-0.5 block">
                                {active ? "STOP (PLAYING)" : "START SYNTH"}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {activeAudio !== "none" && (
                        <button
                          onClick={stopAmbientSynth}
                          className="mt-3 w-full bg-slate-900 hover:bg-slate-850 text-xs py-1.5 rounded-lg text-rose-300 border border-slate-800 font-semibold"
                        >
                          Mute Sound Engine
                        </button>
                      )}
                    </div>

                    {/* ADHD/Anxiety special overlay helper widget */}
                    <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-bold text-base font-display text-white flex items-center gap-2">
                            <Heart className="w-5 h-5 text-rose-300" />
                            Breathing Calm Pacer
                          </h3>
                        </div>
                        <p className="text-xs text-slate-300">
                          Follow the breathing ring below to pace your respiration when feeling panic.
                        </p>
                      </div>

                      {/* Animated breath ring */}
                      <div className="flex items-center justify-center py-4 relative">
                        <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/40 animate-calm-breathe absolute flex items-center justify-center" />
                        <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-700 z-10 flex items-center justify-center text-[8px] text-emerald-300">
                          CO2
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">Pacer Interval:</span>
                          <span className="text-slate-200">6 Seconds</span>
                        </div>
                        <button
                          onClick={() => triggerDialogue("This simple respiration technique helps slow pulse rates during math and coding stress.")}
                          className="w-full text-center text-[10px] text-[#7C9885] underline uppercase font-semibold"
                        >
                          Show Breathing Science
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* Tasks and Companion Cabin row */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Master Task List */}
                    <div className="col-span-1 lg:col-span-2 bg-[#1B2435] border border-slate-800 rounded-3xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-base font-display text-white flex items-center gap-2">
                          <Layers className="w-5 h-5 text-emerald-400" />
                          Interactive Task Checklist
                        </h3>
                        <span className="text-xs text-slate-400 font-semibold">{tasks.filter(t => t.done).length} completed</span>
                      </div>

                      {/* Add task bar */}
                      <div className="flex gap-2 mb-4">
                        <input
                          type="text"
                          placeholder="Type an intimidating project task..."
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && newTaskTitle.trim()) {
                              setTasks([...tasks, { id: Math.random().toString(), title: newTaskTitle, done: false, estimatedMinutes: 25 }]);
                              setNewTaskTitle("");
                              gainXP(5, "Added learning milestone!");
                            }
                          }}
                          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 outline-none focus:border-emerald-400"
                        />
                        <button
                          onClick={() => {
                            if (newTaskTitle.trim()) {
                              setTasks([...tasks, { id: Math.random().toString(), title: newTaskTitle, done: false, estimatedMinutes: 25 }]);
                              setNewTaskTitle("");
                              gainXP(5, "Added learning milestone!");
                            }
                          }}
                          className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 p-2 rounded-xl transition"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Task checklist */}
                      <div className="space-y-2">
                        {tasks.map((task) => (
                          <div 
                            key={task.id} 
                            className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition ${
                              task.done ? "bg-slate-900/60 border-slate-850" : "bg-slate-900 border-slate-800 hover:border-slate-750"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => {
                                  setTasks(tasks.map(t => t.id === task.id ? { ...t, done: !t.done } : t));
                                  if (!task.done) {
                                    gainXP(15, `Completed: ${task.title}`);
                                  }
                                }}
                                className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                                  task.done ? "bg-emerald-400 border-emerald-400" : "border-slate-600"
                                }`}
                              >
                                {task.done && <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" />}
                              </button>
                              
                              <span className={`text-xs text-slate-200 leading-normal ${task.done ? "line-through text-slate-500" : ""}`}>
                                {task.title}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[10px] font-mono text-slate-500 px-2 py-0.5 rounded-full bg-slate-850">
                                {task.estimatedMinutes}m
                              </span>
                              <button
                                onClick={() => setTasks(tasks.filter(t => t.id !== task.id))}
                                className="text-slate-500 hover:text-rose-400 p-1 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Suggest Breakdown */}
                      <div className="mt-4 bg-[#7C9885]/5 border border-[#7C9885]/10 p-3 rounded-xl flex items-center justify-between">
                        <span className="text-xs text-[#7C9885]">Intimidated by massive milestone lines?</span>
                        <button
                          onClick={() => {
                            setActiveTab("planner");
                            triggerDialogue("Let's break down any overwhelming title step-by-step using live brain intelligence.");
                          }}
                          className="text-xs font-mono font-bold bg-[#7C9885]/10 text-emerald-300 border border-emerald-500/20 px-3 py-1.5 rounded-lg hover:bg-emerald-500/10 transition"
                        >
                          Shatter Overwhelm ↓
                        </button>
                      </div>

                    </div>

                    {/* Burnout Detection & Active Metrics Widget */}
                    <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-bold text-base font-display text-white flex items-center gap-1.5">
                            <ShieldAlert className="w-5 h-5 text-rose-300" />
                            AI Burnout Guard
                          </h3>
                          <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full ${
                            burnoutReport?.risk === "Low" ? "bg-emerald-500/10 text-emerald-300" : "bg-amber-500/10 text-amber-300"
                          }`}>
                            Risk: {burnoutReport?.risk || "Unknown"}
                          </span>
                        </div>

                        <p className="text-xs text-slate-400 leading-normal mb-4">
                          Our algorithms track task overloading, streaks, and emotional checks to secure your calm mental pace.
                        </p>

                        <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/80 mb-4 text-xs">
                          <div className="text-[10px] text-slate-400 font-semibold mb-1">MEMENTOR INSTRUCTION:</div>
                          <p className="text-slate-300 leading-relaxed italic">&ldquo;{burnoutReport?.supportMessage}&rdquo;</p>
                        </div>

                        <div className="space-y-1.5">
                          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Daily Safety To-Do:</div>
                          {burnoutReport?.recommendations.map((rec, i) => (
                            <div key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                              <span className="text-[#7C9885] mt-0.5">•</span>
                              <span>{rec}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-800/60 flex gap-2">
                        <select 
                          value={moodInput}
                          onChange={(e) => setMoodInput(e.target.value)}
                          className="bg-slate-900 border border-slate-800 text-xs px-2.5 py-1.5 rounded-xl text-slate-200 outline-none flex-1 focus:border-rose-400"
                        >
                          <option value="Overwhelmed">Overwhelmed 😔</option>
                          <option value="Focused">Focused 🧠</option>
                          <option value="Tired">Tired/Sleepy 😴</option>
                          <option value="Motivated">Energetic/Motivated ⚡</option>
                        </select>
                        
                        <button
                          onClick={async () => {
                            setMoodHist([...moodHist, moodInput]);
                            gainXP(5, "Updated mood index logs!");
                            await requestBurnoutRiskReport();
                          }}
                          disabled={loadingBurnout}
                          className="bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 text-xs px-3.5 py-1.5 rounded-xl transition font-semibold"
                        >
                          {loadingBurnout ? "Reading..." : "Lock Mood"}
                        </button>
                      </div>

                    </div>

                  </div>
                </div>
              )}

              {/* SECTION: Tab 2 (AI Study Coach & Note helper) */}
              {activeTab === "coach" && (
                <div className="space-y-6">
                  <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6">
                    <h3 className="text-xl font-bold font-display text-white mb-1.5">AI Adaptive Study Coach</h3>
                    <p className="text-xs text-slate-400 mb-6">
                      Summarize complicated textbook materials, generate trivia quizzes, or draft concepts converted to visual flashcard piles below.
                    </p>

                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-semibold text-slate-400 block mb-2">What concept or theory would you like to digest?</label>
                        <textarea
                          placeholder="e.g. explain Newton's second law of motion easily, or summarize 'The Mitochondria is the powerhouse of the cell' in Dyslexia-safe bullet points..."
                          value={explainPrompt}
                          onChange={(e) => setExplainPrompt(e.target.value)}
                          className="w-full h-24 bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-emerald-400"
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={handleAIEducator}
                          disabled={loadingExplain}
                          className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition disabled:opacity-50"
                        >
                          {loadingExplain ? "Consulting Mind Repository..." : "Explain Concept"}
                        </button>
                        
                        <button
                          onClick={() => {
                            if (!explainPrompt.trim()) return;
                            setLoadingExplain(true);
                            setExplainPrompt(prev => prev + " and design a multiple choice flashcard quiz!");
                          }}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-4 py-2 rounded-xl text-xs font-semibold"
                        >
                          Generate Quiz Block
                        </button>
                      </div>
                    </div>

                    {explainResult && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6 bg-slate-900/80 border border-slate-800 p-6 rounded-2xl"
                      >
                        <h4 className="font-mono text-[10px] text-emerald-400 tracking-widest uppercase mb-3">AI Coach Output Result</h4>
                        <div className="space-y-3 text-xs text-slate-200 leading-relaxed max-w-full overflow-x-auto whitespace-pre-wrap">
                          {explainResult}
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-slate-800 flex gap-2">
                          <button
                            onClick={() => {
                              setFlashcardDeck([
                                ...flashcardDeck,
                                {
                                  id: Math.random().toString(),
                                  front: explainPrompt,
                                  back: explainResult.substring(0, 160) + "..."
                                }
                              ]);
                              gainXP(10, "Added concept to memory deck!");
                              triggerDialogue("Flashcard created! You can toggle and flip it below.");
                            }}
                            className="bg-[#7C9885]/10 text-emerald-300 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-[10px] uppercase font-mono font-bold hover:bg-emerald-400/20 transition"
                          >
                            Craft Flashcard Deck Point
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Active Flashcard Viewer Pile */}
                  <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-base font-display text-white">Active Flashcards Pile</h3>
                        <span className="text-xs text-slate-400">Flip card to test retention.</span>
                      </div>
                      <span className="text-xs text-slate-400 font-mono">card {activeCardPos + 1} of {flashcardDeck.length}</span>
                    </div>

                    <div className="flex flex-col items-center justify-center py-6">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${activeCardPos}-${isCardFlipped}`}
                          initial={{ opacity: 0, rotateY: 90 }}
                          animate={{ opacity: 1, rotateY: 0 }}
                          exit={{ opacity: 0, rotateY: -90 }}
                          transition={{ duration: 0.3 }}
                          onClick={() => setIsCardFlipped(!isCardFlipped)}
                          className="w-full max-w-md h-48 bg-slate-900 border border-slate-800 hover:border-slate-755 rounded-2xl p-6 flex flex-col justify-between cursor-pointer relative shadow-2xl overflow-y-auto"
                        >
                          <div className="absolute top-3 right-3 text-[10px] font-mono text-slate-500 uppercase">
                            {isCardFlipped ? "CLICK TO REFLIP [BACK]" : "CLICK TO REFLIP [FRONT]"}
                          </div>

                          <div className="my-auto text-center">
                            {!isCardFlipped ? (
                              <h4 className="text-base font-bold text-slate-100">{flashcardDeck[activeCardPos]?.front}</h4>
                            ) : (
                              <p className="text-xs text-slate-300 leading-relaxed">{flashcardDeck[activeCardPos]?.back}</p>
                            )}
                          </div>

                          <span className="text-[10px] text-center text-slate-500 italic block mt-2">
                            {isCardFlipped ? "Aesthetic explanation retrieved by assistant." : "What is the key essence of this?"}
                          </span>
                        </motion.div>
                      </AnimatePresence>

                      <div className="flex items-center gap-3 mt-6">
                        <button
                          disabled={activeCardPos === 0}
                          onClick={() => {
                            setActiveCardPos((p) => p - 1);
                            setIsCardFlipped(false);
                          }}
                          className="bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold font-mono"
                        >
                          ← PREV
                        </button>

                        <button
                          disabled={activeCardPos >= flashcardDeck.length - 1}
                          onClick={() => {
                            setActiveCardPos((p) => p + 1);
                            setIsCardFlipped(false);
                          }}
                          className="bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 px-4 py-2 rounded-xl text-xs font-semibold font-mono"
                        >
                          NEXT →
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* AI MCQ Quiz Generator */}
                  <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="bg-amber-500/15 p-2 rounded-xl text-amber-300">
                        <Trophy className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold font-display text-white">Interactive AI Quiz Generator</h3>
                        <p className="text-xs text-slate-400">
                          Paste study notes, textbook details, or summaries to generate dynamic interactive Multiple-Choice Questions (MCQs).
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 mt-6 pt-4 border-t border-slate-800/60">
                      <div>
                        <label className="text-xs text-slate-300 block mb-1.5">Paste notes content:</label>
                        <textarea
                          placeholder="Paste a paragraph, vocabulary terms, or lecture summaries here..."
                          value={quizText}
                          onChange={(e) => setQuizText(e.target.value)}
                          className="w-full h-24 bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-amber-400"
                        />
                      </div>

                      <button
                        onClick={handleGenerateQuiz}
                        disabled={loadingQuiz || !quizText.trim()}
                        className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs transition disabled:opacity-50"
                      >
                        {loadingQuiz ? "Analyzing & generating MCQs..." : "Generate MCQs & Interactive Quiz"}
                      </button>

                      {currentQuiz && (
                        <div className="space-y-4 mt-6 bg-slate-900/65 p-4 rounded-2xl border border-slate-800">
                          <h4 className="text-xs uppercase font-mono text-amber-400 tracking-wider">Dynamic Assessment Quiz</h4>
                          
                          {currentQuiz.map((q, qIdx) => (
                            <div key={qIdx} className="space-y-2 border-b border-slate-800/60 pb-3 last:border-b-0">
                              <p className="text-xs font-semibold text-slate-200">{qIdx + 1}. {q.question}</p>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {q.options.map((opt, oIdx) => {
                                  const isSelected = selectedQuizAnswers[qIdx] === oIdx;
                                  const isCorrect = q.answerIndex === oIdx;
                                  
                                  return (
                                    <button
                                      key={oIdx}
                                      disabled={submittedQuiz}
                                      onClick={() => setSelectedQuizAnswers({ ...selectedQuizAnswers, [qIdx]: oIdx })}
                                      className={`text-left p-2 rounded-lg text-xs transition ${
                                        submittedQuiz
                                          ? isCorrect
                                            ? "bg-emerald-500/15 border-emerald-500 text-emerald-300 font-semibold"
                                            : isSelected
                                              ? "bg-rose-500/15 border-rose-500 text-rose-300"
                                              : "bg-[#1B2435] border-transparent text-slate-400"
                                          : isSelected
                                            ? "bg-[#89A8C9]/20 border-blue-400 text-white"
                                            : "bg-[#1B2435] border-transparent text-[#CBD5E1] hover:bg-[#1B2435]/80"
                                      } border`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>

                              {submittedQuiz && (
                                <p className="text-[10px] text-slate-400 mt-1 pl-1 leading-snug">
                                  💡 <span className="italic">{q.explanation}</span>
                                </p>
                              )}
                            </div>
                          ))}

                          {!submittedQuiz ? (
                            <button
                              onClick={() => {
                                setSubmittedQuiz(true);
                                let correctsCount = 0;
                                currentQuiz.forEach((q, idx) => {
                                  if (selectedQuizAnswers[idx] === q.answerIndex) correctsCount++;
                                });
                                gainXP(correctsCount * 10, `Completed cognitive quiz! Got ${correctsCount}/3 correct!`);
                                triggerDialogue(`Sensory check finished! You got ${correctsCount}/3 questions correct. Ready to load more memory blocks!`);
                              }}
                              className="w-full bg-emerald-500 text-slate-950 font-bold py-2 rounded-xl text-xs hover:bg-emerald-400 transition"
                            >
                              Submit Answers & Verify Checkpoint
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setCurrentQuiz(null);
                                setQuizText("");
                                setSubmittedQuiz(false);
                                setSelectedQuizAnswers({});
                              }}
                              className="w-full bg-slate-800 text-slate-300 py-2 rounded-xl text-xs hover:bg-slate-755 transition"
                            >
                              Restart Quiz & Reset Passage
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* AI Dyslexic Reading Assistant */}
                  <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="bg-indigo-500/15 p-2 rounded-xl text-indigo-300">
                        <BookOpen className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold font-display text-white">Sensory Reading Assistant</h3>
                        <p className="text-xs text-slate-400">
                          Paste complex high-density textbook materials to simplify paragraphs, extract crucial concepts, and configure optimal word spacing.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 mt-6 pt-4 border-t border-slate-800/60">
                      <div>
                        <label className="text-xs text-slate-300 block mb-1.5 font-sans">Passage / Academic Paragraph:</label>
                        <textarea
                          placeholder="Paste confusing textbook text..."
                          value={readingText}
                          onChange={(e) => setReadingText(e.target.value)}
                          className="w-full h-24 bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-indigo-400"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1">
                          <span className="text-[11px] text-slate-400 mr-2 font-mono">Spacing:</span>
                          {[
                            { key: "normal", label: "Normal Spacing" },
                            { key: "wide", label: "Wide letters" },
                            { key: "extra", label: "Extra heavy margins" }
                          ].map((sp) => (
                            <button
                              key={sp.key}
                              onClick={() => setReadingWordSpacing(sp.key as any)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] uppercase font-bold transition ${
                                readingWordSpacing === sp.key
                                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-transparent"
                              }`}
                            >
                              {sp.label}
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={handleReadingAssistant}
                          disabled={loadingReading || !readingText.trim()}
                          className="bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs transition disabled:opacity-50"
                        >
                          {loadingReading ? "Parsing complex paragraphs..." : "Simplify Textbook Layout"}
                        </button>
                      </div>

                      {readingFormatted && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 bg-slate-900/65 p-5 rounded-2xl border border-slate-800">
                          {/* Left simplified text block */}
                          <div className="md:col-span-2 space-y-2">
                            <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest block">simplified paragraph view</span>
                            
                            <div className={`p-4 bg-slate-950 rounded-xl leading-relaxed border border-slate-800/40 ${
                              readingWordSpacing === "wide" ? "tracking-widest word-spacing-wide text-[13px] font-sans" :
                              readingWordSpacing === "extra" ? "tracking-widest word-spacing-extra text-[14px] leading-extraloose font-sans" :
                              "text-xs"
                            }`}>
                              {readingFormatted.summarizedText}
                            </div>
                          </div>

                          {/* Right keywords & dictionary stats */}
                          <div className="space-y-4">
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">Core Recall Keywords</span>
                              <div className="flex flex-wrap gap-1.5">
                                {readingFormatted.boldKeywords.map((kw, i) => (
                                  <span key={i} className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-md text-[11px] font-semibold">
                                    🔑 {kw}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">Translational Glossary</span>
                              <div className="space-y-1.5">
                                {readingFormatted.cheatsheetGlossary.map((g, i) => (
                                  <div key={i} className="text-[11px] leading-snug p-2 bg-[#1B2435]/40 border border-slate-800 rounded-lg">
                                    <strong className="text-slate-200 block">{g.term}:</strong>
                                    <span className="text-slate-400 block mt-0.5">{g.simpleDefinition}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              )}

              {/* SECTION: Tab 3 (AI Task Decomposer) */}
              {activeTab === "planner" && (
                <div className="space-y-6">
                  <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="bg-emerald-500/15 p-2 rounded-xl text-emerald-400">
                        <Sparkles className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold font-display text-white">Advanced Task Decomposer</h3>
                        <p className="text-xs text-slate-400">
                          Intimidated by a huge academic task? Let Gemini AI break it down into micro-pieces that are easy to start.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 mt-6">
                      <div>
                        <label className="text-xs font-semibold text-slate-400 block mb-2">Type the project you want to tackle:</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g., Code my entire software engineering capstone website..."
                            value={plannerInput}
                            onChange={(e) => setPlannerInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") handleDecomposeAction(); }}
                            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 outline-none focus:border-emerald-400"
                          />
                          
                          <button
                            onClick={handleDecomposeAction}
                            disabled={loadingDecompose}
                            className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition disabled:opacity-60"
                          >
                            {loadingDecompose ? "Slicing..." : "Shatter & Decompose"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {decomposedSteps.length > 0 && (
                      <div className="mt-8 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Decomposed microtask pathways</span>
                          <span className="text-xs text-[#7C9885] font-semibold">{decomposedSteps.length} individual items</span>
                        </div>

                        <div className="space-y-3">
                          {decomposedSteps.map((step) => (
                            <div 
                              key={step.id} 
                              className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                            >
                              <div className="space-y-1">
                                <h4 className="font-bold text-sm text-slate-100">{step.title}</h4>
                                <p className="text-xs text-slate-400 leading-normal">{step.description}</p>
                              </div>

                              <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                                <span className="text-[11px] font-mono text-emerald-300 bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-full">
                                  {step.estimatedMinutes} mins
                                </span>
                                
                                <button
                                  onClick={() => {
                                    setTasks([
                                      ...tasks,
                                      {
                                        id: Math.random().toString(),
                                        title: step.title,
                                        done: false,
                                        estimatedMinutes: step.estimatedMinutes
                                      }
                                    ]);
                                    gainXP(5, `Imported: ${step.title}`);
                                    triggerDialogue("Great choice! Imported to checklist cabin. Ready to block focus.");
                                  }}
                                  className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-emerald-500/20 transition flex items-center gap-1"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  Checklist
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>

                  {/* AI Smart Session Planner Widget */}
                  <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="bg-purple-500/15 p-2 rounded-xl text-purple-300">
                        <Zap className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold font-display text-white">AI Smart Session Planner</h3>
                        <p className="text-xs text-slate-400">
                          AI will design an ideal focus block of exactly 3 custom-themed checkpoints adjusted to your local brain energy.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-4 border-t border-slate-800/60">
                      {/* Left selector */}
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs text-slate-300 block mb-1">State your current level of Energy (1 to 5):</label>
                          <div className="flex items-center gap-4">
                            <input
                              type="range"
                              min="1"
                              max="5"
                              value={energyLevel}
                              onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
                              className="w-full accent-emerald-400 focus:outline-none"
                            />
                            <span className="font-mono text-emerald-300 text-sm font-semibold">{energyLevel}/5</span>
                          </div>
                        </div>

                        <div>
                          <label className="text-xs text-slate-300 block mb-1">Select Current Mood state:</label>
                          <select 
                            value={moodInput}
                            onChange={(e) => setMoodInput(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 text-xs px-3 py-2 rounded-xl text-slate-200 outline-none"
                          >
                            <option value="Overwhelmed">Overwhelmed/Stressed 😔</option>
                            <option value="Focused">Highly Focused 🧠</option>
                            <option value="Tired">Tired/Sleepy 😴</option>
                            <option value="Motivated">Energetic/Motivated ⚡</option>
                          </select>
                        </div>

                        <button
                          onClick={handleSmartSessionPlan}
                          disabled={loadingPlanner}
                          className="w-full bg-[#7C9885] hover:bg-emerald-400 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs transition disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {loadingPlanner ? "Architecting..." : "Design Custom Session Plan"}
                        </button>
                      </div>

                      {/* Right output */}
                      <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-2xl">
                        {plannedSession ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] uppercase font-mono text-emerald-400">LIVE ACTION CHEATSHEET</span>
                              <span className="text-[11px] font-mono text-purple-300">{plannedSession.totalMinutes}m Focus / {plannedSession.breakDuration}m Break</span>
                            </div>
                            <h4 className="text-sm font-bold text-white tracking-tight">{plannedSession.blockTitle}</h4>
                            
                            <div className="space-y-2 mt-2">
                              {plannedSession.sections.map((sect, i) => (
                                <div key={i} className="p-2.5 bg-[#1B2435]/65 border border-slate-800 rounded-xl">
                                  <div className="flex justify-between text-[11px] font-semibold text-slate-200">
                                    <span>Checkpoint {i+1}: {sect.title}</span>
                                    <span className="text-slate-400">{sect.minutes} mins</span>
                                  </div>
                                  <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">{sect.instructions}</p>
                                </div>
                              ))}
                            </div>

                            <p className="text-[11px] italic text-[#7C9885] mt-1 text-center">&ldquo;{plannedSession.pacingMantra}&rdquo;</p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full text-center p-4 text-slate-500">
                            <Sparkles className="w-8 h-8 opacity-30 mb-2" />
                            <p className="text-xs leading-normal">Your personalized daily focus outlines will manifest here.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* SECTION: Tab 4 (Focus Forest) */}
              {activeTab === "forest" && (
                <div className="space-y-6">
                  <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6">
                    <h3 className="text-xl font-bold font-display text-white mb-1.5">Interactive Focus Forest</h3>
                    <p className="text-xs text-slate-400 mb-6 font-sans">
                      Your completed Pomodoro blocks grow physical seedlings into beautiful trees here. Grow your serene forest with consistent study.
                    </p>

                    {/* Forest Grid Container */}
                    <div className="aspect-video w-full max-w-3xl bg-slate-950/60 rounded-2xl border border-slate-850 p-4 relative overflow-hidden shadow-inner flex items-center justify-center">
                      {/* Quiet grass fields background patterns */}
                      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-emerald-900/10 border-t border-emerald-900/20" />
                      
                      {treesPlanted.map((tree) => (
                        <div 
                          key={tree.id}
                          className="absolute text-center transition-all duration-1000 animate-soft-float"
                          style={{ left: `${tree.x}%`, top: `${tree.y}%` }}
                        >
                          <div className="text-3xl filter drop-shadow">
                            {tree.type === "sprout" && "🌱"}
                            {tree.type === "tree" && "🌲"}
                            {tree.type === "bloomed" && "🌸"}
                          </div>
                          <span className="text-[9px] font-mono text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded-full border border-slate-800 block mt-1">
                            {tree.type === "sprout" ? "Seedling" : "Grown Tree"}
                          </span>
                        </div>
                      ))}

                      {treesPlanted.length === 0 && (
                        <div className="text-center p-6 text-slate-500">
                          <Compass className="w-10 h-10 mx-auto mb-2 opacity-30" />
                          <p className="text-sm">No seedlings here yet. Start a focus Pomodoro session to plant your first tree!</p>
                        </div>
                      )}

                      {/* Foreground coordinates indicator */}
                      <div className="absolute bottom-3 left-3 bg-[#111827]/90 border border-slate-800 px-2.5 py-1 rounded-lg text-[9px] font-mono text-slate-400 uppercase">
                        Current Forest: {treesPlanted.length} Active Trees
                      </div>
                    </div>

                    {/* Store Marketplace to purchase colors / items with XP */}
                    <div className="mt-8">
                      <h4 className="text-sm font-bold font-display text-white mb-3 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-300" />
                        Reward Marketplace
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[
                          { item: "Cherry Blossom Seed", cost: 150, desc: "Grow beautiful pink cherry blossoms next session" },
                          { item: "Forest Rain Ambient Filter", cost: 200, desc: "Unlock natural synthesized rain tracks" },
                          { item: "Lavender Workspace Theme Color", cost: 100, desc: "Changes cabin lights to lavender dream" }
                        ].map((mkt, idx) => (
                          <div key={idx} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between">
                            <div>
                              <span className="text-xs font-bold text-slate-200 block">{mkt.item}</span>
                              <p className="text-[10px] text-slate-400 mt-1">{mkt.desc}</p>
                            </div>
                            <button
                              onClick={() => {
                                if (xp >= mkt.cost) {
                                  setXp((p) => p - mkt.cost);
                                  if (mkt.item.includes("Lavender")) {
                                    setThemeColor("purple");
                                  } else if (mkt.item.includes("Cherry")) {
                                    setTreesPlanted([...treesPlanted, { id: Math.random().toString(), x: 50, y: 35, type: "bloomed" }]);
                                  }
                                  triggerDialogue(`Purchase successful! You successfully unlocked ${mkt.item}!`);
                                } else {
                                  triggerDialogue("You need more XP to claim this. Earn it by checking off tasks or finishing timers.");
                                }
                              }}
                              className="mt-3 bg-slate-800 border border-slate-700 hover:border-slate-500 text-[10px] py-1 text-slate-300 rounded-lg hover:text-white transition font-mono"
                            >
                              CLAIM ({mkt.cost} XP)
                            </button>
                          </div>
                        ))}

                        {/* Extra recruiter reward shop list */}
                        {[
                          { item: "Forest Fox Companion Avatar", cost: 300, desc: "Swap your companion style into a supportive wise Forest Fox 🦊" },
                          { item: "Streak Shield Guard", cost: 250, desc: "Pre-emptively locks in streak immunity against offline burnout 🛡️" },
                          { item: "Galaxy Explorer Badging", cost: 150, desc: "Unlocks an elite holographic astronaut helmet badge next to level" }
                        ].map((extras, extIdx) => (
                          <div key={extIdx} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between">
                            <div>
                              <span className="text-xs font-bold text-slate-200 block">{extras.item}</span>
                              <p className="text-[10px] text-slate-400 mt-1">{extras.desc}</p>
                            </div>
                            <button
                              onClick={() => {
                                if (xp >= extras.cost) {
                                  setXp((p) => p - extras.cost);
                                  if (extras.item.includes("Fox")) {
                                    setCurrentAvatar("🦊");
                                    triggerDialogue("Foxy chosen! He will now accompany you on all mental focus sessions!");
                                  } else if (extras.item.includes("Shield")) {
                                    setDailyStreak(prev => prev + 1);
                                    triggerDialogue("Streak secured and boosted! Stay persistent!");
                                  } else {
                                    triggerDialogue("Astronaut explorer helmet unlocked! Recruiter rank updated!");
                                  }
                                } else {
                                  triggerDialogue("More XP required. Check off your pending checklist notes first!");
                                }
                              }}
                              className="mt-3 bg-slate-800 border border-slate-700 hover:border-slate-500 text-[10px] py-1 text-slate-300 rounded-lg hover:text-white transition font-mono"
                            >
                              BUY ({extras.cost} XP)
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Interactive Learning Galaxy Map */}
                    <div className="mt-10 pt-8 border-t border-slate-800/60">
                      <h4 className="text-sm font-bold font-display text-white mb-1.5 flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-emerald-400 animate-spin" />
                        Interactive Learning Galaxy
                      </h4>
                      <p className="text-xs text-slate-400 mb-4">
                        Your checkmarks map out a physical stellar galaxy below! Complete checklist assignments to ignite deep space constellations.
                      </p>

                      <div className="bg-slate-950 rounded-2xl border border-slate-850 p-4 relative h-48 overflow-hidden flex items-center justify-center">
                        {/* Constellation background drawing logic */}
                        <div className="absolute inset-0 opacity-10 blur-[1px]">
                          <svg className="w-full h-full">
                            <line x1="15%" y1="20%" x2="45%" y2="50%" stroke="white" strokeWidth="1" />
                            <line x1="45%" y1="50%" x2="75%" y2="30%" stroke="white" strokeWidth="1" />
                            <line x1="75%" y1="30%" x2="85%" y2="70%" stroke="white" strokeWidth="1" />
                          </svg>
                        </div>

                        {/* Interactive stars */}
                        {[
                          { name: "Initiation Splicer", percent: 0, x: "15%", y: "20%", active: true, label: "Lvl 1" },
                          { name: "Cognitive Alignment", percent: 40, x: "45%", y: "50%", active: tasks.filter(t => t.done).length >= 1, label: "Lvl 2" },
                          { name: "Hyperspace Deep Focus", percent: 80, x: "75%", y: "30%", active: tasks.filter(t => t.done).length >= 3, label: "Lvl 3" },
                        ].map((star, sIdx) => (
                          <div 
                            key={sIdx} 
                            style={{ left: star.x, top: star.y }}
                            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer"
                            onClick={() => triggerDialogue(`This constellation node representing "${star.name}" burns bright through your daily checklist ticks!`)}
                          >
                            <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
                              star.active 
                                ? "bg-amber-400/20 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.5)] scale-110 animate-pulse" 
                                : "bg-slate-900 border-slate-800"
                            }`}>
                              <span className="text-xs">{star.active ? "⭐" : "⚫"}</span>
                            </div>
                            <span className="text-[9px] font-mono font-semibold text-slate-400 mt-1.5 whitespace-nowrap bg-slate-900 px-2 py-0.5 rounded-md border border-slate-850">
                              {star.name} ({star.active ? "ACTIVE" : "LOCKED"})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* SECTION: Tab 5 (Study Rooms) */}
              {activeTab === "rooms" && (
                <div className="space-y-6">
                  <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6">
                    <h3 className="text-xl font-bold font-display text-white mb-1.5">Body-Doubling Study Rooms</h3>
                    <p className="text-xs text-slate-400 mb-6 font-sans">
                      &ldquo;Body Doubling&rdquo; is an anchored focus trick where you work alongside other people silently to retain focus. Choose a cabin below to join.
                    </p>

                    {activeRoomId ? (
                      <div className="space-y-6">
                        {/* Connected Room Dashboard */}
                        <div className="bg-slate-900/60 p-6 border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div>
                            <span className="text-[10px] uppercase font-mono text-emerald-400 tracking-wider">CONNECTED TO SECURE STUDY STREAM</span>
                            <h4 className="text-lg font-bold text-white mt-1">
                              {studyRooms.find(r => r.id === activeRoomId)?.name}
                            </h4>
                          </div>
                          
                          <button
                            onClick={() => {
                              setActiveRoomId(null);
                              triggerDialogue("Exited the study lobby catalog. Returning back to focus desk cabin.");
                            }}
                            className="bg-rose-500/10 text-rose-300 border border-rose-500/20 px-4 py-2 rounded-xl text-xs hover:bg-rose-500/20 transition font-semibold"
                          >
                            Exit Room
                          </button>
                        </div>

                        {/* Co-student avatars simulation */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {[
                            { name: "Sora Flow ASD", status: "Focusing chapter 2", avatar: "👨‍💻", signalStrength: "stable" },
                            { name: "Sophia Dyslexia", status: "Reading bullet outlines", avatar: "👩‍🏫", signalStrength: "stable" },
                            { name: "My Sandbox Companion", status: "Cheering for you", avatar: "🦖", signalStrength: "local" }
                          ].map((stu, i) => (
                            <div key={i} className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-3">
                              <span className="text-3xl">{stu.avatar}</span>
                              <div>
                                <span className="text-xs font-bold text-slate-200 block">{stu.name}</span>
                                <span className="text-[10px] text-emerald-400 animate-pulse block mt-0.5">• Active Stream: {stu.status}</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Interactive chat simulation */}
                        <div className="bg-slate-900/40 p-4 border border-slate-800 rounded-2xl">
                          <label className="text-[10px] text-slate-400 font-mono block mb-2.5">QUIET SESSION FEEDBACK</label>
                          <div className="space-y-2 max-h-40 overflow-y-auto mb-4">
                            <div className="text-xs text-slate-300">
                              <strong className="text-emerald-300 font-bold">Marcus ADHD:</strong> &ldquo;Just completed 2 microtasks! Feeling great using the pacer.&rdquo;
                            </div>
                            <div className="text-xs text-slate-300">
                              <strong className="text-purple-300 font-semibold">Sophia ASD:</strong> &ldquo;Entering silence mode. Good luck everyone!&rdquo;
                            </div>
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {studyRooms.map((room) => (
                          <div key={room.id} className="bg-slate-900 border border-slate-800/80 hover:border-slate-700/80 p-5 rounded-2xl flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-[9px] font-mono bg-slate-800 text-[#89A8C9] border border-slate-700 px-2 py-0.5 rounded">
                                  {room.type}
                                </span>
                                <span className="text-[10px] text-slate-400 font-semibold">{room.usersCount} online</span>
                              </div>
                              <h4 className="font-bold text-sm text-slate-200 leading-snug">{room.name}</h4>
                              <p className="text-[11px] text-slate-400 mt-2">Active Users: {room.members.join(", ")}</p>
                            </div>
                            
                            <button
                              onClick={() => {
                                setActiveRoomId(room.id);
                                gainXP(10, `Joined silent doubling workspace: ${room.name}`);
                                triggerDialogue(`You joined ${room.name}. Let's work quietly together.`);
                              }}
                              className="mt-4 bg-slate-800 border border-slate-700 hover:border-slate-500 text-xs py-2 text-slate-300 rounded-xl hover:text-white transition font-semibold"
                            >
                              Join Cabin Doubling
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Virtual Body-Doubling Accountability Matchmaker */}
                    {!activeRoomId && (
                      <div className="mt-10 pt-8 border-t border-slate-800/60">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="bg-emerald-500/10 p-2 rounded-xl text-emerald-300">
                            <Users className="w-5 h-5 animate-pulse" />
                          </div>
                          <div>
                            <h4 className="text-base font-bold font-display text-white">Virtual Body-Doubling Partner Matchmaker</h4>
                            <p className="text-xs text-slate-400">
                              Don&apos;t want to study completely alone? AI will search our global active cabins to partner you with a complementary focus-buddy now.
                            </p>
                          </div>
                        </div>

                        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-mono text-emerald-400 tracking-wider">SECURE DIRECT ACCOUNTABILITY PROTOCOL</span>
                            <h5 className="text-sm font-bold text-white">
                              {matchedPartner ? `Matched Partner Active: ${matchedPartner.name} 👥` : "No active single partners matched currently."}
                            </h5>
                            <p className="text-xs text-slate-400">
                              {matchedPartner 
                                ? `Focus Companion Goal: "${matchedPartner.task}" • Ready to partner up and keep each other accountable.`
                                : "Click below to trigger a live synchronization run of active students matching your onboarding cognitive style."}
                            </p>
                          </div>

                          <div className="shrink-0 flex items-center gap-3">
                            {matchedPartner && (
                              <button
                                onClick={() => {
                                  gainXP(15, "Synchronized focus accountability feedback!");
                                  triggerDialogue(`Matched companion "${matchedPartner.name}" says: let's stay concentrated together! Let's crush our tasks!`);
                                }}
                                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-4.5 py-2 rounded-xl text-xs transition"
                              >
                                Ping Partner
                              </button>
                            )}

                            <button
                              onClick={handleMatchmakingSim}
                              disabled={matchmakingProgress === "searching"}
                              className="bg-slate-800 hover:bg-slate-755 border border-slate-700 hover:border-slate-500 text-slate-200 text-xs px-4.5 py-2 rounded-xl transition font-semibold"
                            >
                              {matchmakingProgress === "searching" ? "Searching cabins..." : matchedPartner ? "Rematch Companion" : "Match Focus Peer"}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              )}

              {/* SECTION: Tab 6 (Analytics dashboard) */}
              {activeTab === "analytics" && (
                <div className="space-y-6">
                  <div className="bg-[#1B2435] border border-slate-800 rounded-3xl p-6">
                    <h3 className="text-xl font-bold font-display text-white mb-1.5">Interactive Analytics Hub</h3>
                    <p className="text-xs text-slate-400 mb-6">
                      Track your daily focus intervals, completed achievements, and mood swings. This provides a multi-variable dashboard of executive capacity.
                    </p>

                    {/* SVG Analytics Graph representation to guarantee React 19 compatibility without package errors */}
                    <div className="space-y-6">
                      <div className="bg-slate-950 p-6 rounded-2xl border border-slate-850">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-sm font-semibold text-slate-200">Focus Hours Tracker Output</h4>
                            <span className="text-[10px] text-slate-400">Monday - Friday baseline focus minutes</span>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" />
                            <span className="text-xs text-slate-400">Completes</span>
                          </div>
                        </div>

                        {/* Responsive quiet custom chart */}
                        <div className="h-44 w-full flex items-end justify-between gap-2.5 pt-4">
                          {[
                            { day: "Mon", minutes: 30, color: "bg-emerald-400/80" },
                            { day: "Tue", minutes: 55, color: "bg-[#7C9885]" },
                            { day: "Wed", minutes: 12, color: "bg-emerald-400/40" },
                            { day: "Thu", minutes: 40, color: "bg-[#89A8C9]" },
                            { day: "Fri", minutes: 75, color: "bg-emerald-400" }
                          ].map((pt, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-2">
                              <div className="w-full bg-slate-900 rounded-lg relative h-32 flex items-end overflow-hidden border border-slate-800">
                                <motion.div 
                                  initial={{ height: 0 }}
                                  animate={{ height: `${pt.minutes}%` }}
                                  className={`w-full ${pt.color} rounded-t transition-all`}
                                />
                                <span className="absolute top-1 left-1.5 font-mono text-[9px] text-slate-400 font-bold">
                                  {pt.minutes}m
                                </span>
                              </div>
                              <span className="text-xs font-semibold text-slate-400 font-mono uppercase">{pt.day}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Cumulative stats layout row */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center">
                          <span className="text-xs text-slate-400 block mb-1">MEMBER LEVEL</span>
                          <span className="text-xl md:text-2xl font-bold font-display text-white">Lvl {level}</span>
                        </div>
                        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center">
                          <span className="text-xs text-slate-400 block mb-1">XP EARNED</span>
                          <span className="text-xl md:text-2xl font-bold font-display text-white">{xp} / {level * 100}</span>
                        </div>
                        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center">
                          <span className="text-xs text-slate-400 block mb-1">COMPLETED TASKS</span>
                          <span className="text-xl md:text-2xl font-bold font-display text-[#7C9885]">{tasks.filter(t => t.done).length} Tasks</span>
                        </div>
                      </div>

                      {/* GitHub-style Focus Heatmap Grid */}
                      <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850">
                        <span className="text-[10px] font-mono text-purple-300 uppercase tracking-widest block mb-3">Daily Consistency Heatmap</span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {Array.from({ length: 28 }).map((_, i) => {
                            // Seed color states
                            const density = i % 4 === 0 ? "bg-emerald-950" : i % 7 === 2 ? "bg-emerald-800/80" : i % 5 === 2 ? "bg-[#7C9885]" : "bg-emerald-400";
                            return (
                              <div 
                                key={i}
                                className={`w-6 h-6 rounded-md hover:scale-110 transition ${density} cursor-pointer relative group`}
                                onClick={() => triggerDialogue(`Consistency confirmed for study slot ${i + 1}. You logged high focused retention!`)}
                              >
                                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-slate-950 border border-slate-850 text-[9px] text-slate-200 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap z-30">
                                  Day {i+1}: {i % 4 === 0 ? "Offline Rest" : "Concentrated Focus"}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2.5 font-mono">
                          <span>Burnout Warning Limit</span>
                          <span className="text-emerald-400">High consistency streak active (Streak: {dailyStreak} days)</span>
                        </div>
                      </div>

                      {/* AI Cognitive Twin Profile */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl">
                          <div className="flex items-center gap-2 mb-3">
                            <Activity className="w-5 h-5 text-indigo-400" />
                            <h4 className="text-sm font-bold text-white">AI Cognitive Twin Profile</h4>
                          </div>
                          
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Based on your adaptive cognitive profile, our system predicts your baseline metrics:
                          </p>

                          <div className="space-y-2 mt-4">
                            <div className="flex justify-between text-xs p-1.5 bg-slate-950/40 rounded border border-slate-850">
                              <span className="text-slate-400">Hyper-focus Potential:</span>
                              <span className="text-emerald-300 font-mono font-semibold">92% Capacity</span>
                            </div>
                            <div className="flex justify-between text-xs p-1.5 bg-slate-950/40 rounded border border-slate-850">
                              <span className="text-slate-400">Fatigue Timeline Threshold:</span>
                              <span className="text-purple-300 font-mono font-semibold">35-40 Minutes Max</span>
                            </div>
                            <div className="flex justify-between text-xs p-1.5 bg-slate-950/40 rounded border border-slate-850">
                              <span className="text-slate-400">Optimal Auditory Channel:</span>
                              <span className="text-blue-300 font-mono font-semibold">10Hz Binaural Beats</span>
                            </div>
                          </div>
                        </div>

                        {/* Weekly Diagnostic Recommendation Report */}
                        <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-3">
                              <ShieldAlert className="w-5 h-5 text-rose-300" />
                              <h4 className="text-sm font-bold text-white">Focus Optimizations Summary</h4>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed mb-4">
                              Weekly report comparison demonstrates high resilience! Your average stress-free focus session increased by <strong>18%</strong> since onboarding.
                            </p>
                          </div>

                          <button
                            onClick={async () => {
                              gainXP(10, "Optimized weekly diagnostic forecast!");
                              triggerDialogue("Perfect diagnostic tuning! Focus guidelines adjusted for late-night hyperactive periods.");
                            }}
                            className="w-full bg-[#89A8C9]/10 text-emerald-300 border border-emerald-500/20 py-2 rounded-xl text-xs font-semibold hover:bg-emerald-500/10 transition text-center"
                          >
                            Recalibrate Attention Parameters
                          </button>
                        </div>
                      </div>

                    </div>

                  </div>
                </div>
              )}

            </div>
          </main>

        </div>
      )}

    </div>
  );
}
