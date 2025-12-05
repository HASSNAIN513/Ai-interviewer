import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithCustomToken
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  Mic,
  MicOff,
  Settings,
  User,
  LogOut,
  ChevronRight,
  Upload,
  Save,
  Play,
  ArrowLeft,
  Loader2,
  Cpu,
  BarChart3,
  Volume2,
  Award,
  Lock,
  Crown,
  CreditCard,
  Check,
  Sparkles,
  Zap
} from 'lucide-react';

// --- REAL WORLD CONFIGURATION ---

// 1. Your Google Gemini API Key
const apiKey = "AIzaSyAA7PknCbmZdiE3KNWftfa_jjUurdB0ubc";

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

// 2. Your Firebase Config
// Get it here: Firebase Console -> Project Settings -> General -> "Your Apps" -> Config
const firebaseConfig = {
  apiKey: "AIzaSyAdqexxaH9PvYxE3vrZ7mR0NmoAnNHl7gs",
  authDomain: "ai-interviewer-de38b.firebaseapp.com",
  projectId: "ai-interviewer-de38b",
  storageBucket: "ai-interviewer-de38b.firebasestorage.app",
  messagingSenderId: "389039379154",
  appId: "1:389039379154:web:6c8e77780dd5aff717930b",
  measurementId: "G-JDLZX2V8FW"
};

// Initialize
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "production-v1";

// --- COMPONENTS ---

// 1. Auth Component
const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] relative overflow-hidden font-sans">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] animate-pulse delay-1000"></div>
      </div>

      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/10 relative z-10 animate-in fade-in zoom-in duration-500">
        <div className="flex justify-center mb-8">
          <div className="bg-gradient-to-tr from-blue-600 to-purple-600 p-4 rounded-2xl shadow-lg shadow-blue-500/30">
            <Cpu size={40} className="text-white" />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-center mb-2 text-white">
          {isLogin ? 'Welcome Back' : 'Get Started'}
        </h2>
        <p className="text-slate-400 text-center mb-8 text-sm">
          {isLogin ? 'Access your AI interview coach' : 'Begin your journey to mastery'}
        </p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-xl mb-6 text-sm flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="group">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-500"
              placeholder="Email address"
            />
          </div>
          <div className="group">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all placeholder:text-slate-500"
              placeholder="Password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-4 rounded-xl transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transform active:scale-[0.98]"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            {isLogin ? "New here? Create an account" : "Already have an account? Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
};

// 2. Settings Component
const UserSettings = ({ user, onBack }) => {
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [voices, setVoices] = useState([]);

  const [formData, setFormData] = useState({
    targetRole: 'Software Engineer',
    interviewMode: 'Standard',
    experienceLevel: 'Mid-Level',
    resumeText: '',
    candidateName: 'Candidate',
    selectedVoiceURI: '',
    speechStyle: 'Professional'
  });

  // Load voices logic - tries to load immediately and on change
  useEffect(() => {
    const loadVoices = () => {
      const avail = window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('en'));
      setVoices(avail);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  useEffect(() => {
    if (!user) return;
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'preferences');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setFormData(prev => ({ ...prev, ...docSnap.data() }));
        }
      } catch (e) {
        console.error("Error fetching settings", e);
      }
    };
    fetchSettings();
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'preferences');
      await setDoc(docRef, formData);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      console.error("Error saving settings", e);
    } finally {
      setLoading(false);
    }
  };

  const testVoice = () => {
    if (!formData.selectedVoiceURI) return;
    const voice = voices.find(v => v.voiceURI === formData.selectedVoiceURI);

    // Fallback if voice not found yet
    if (!voice && !formData.selectedVoiceURI) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance("Hello! This is how I will sound during your interview.");

    if (voice) utterance.voice = voice;

    // Apply style for testing
    if (formData.speechStyle === 'Authoritative') { utterance.pitch = 0.8; utterance.rate = 0.9; }
    else if (formData.speechStyle === 'Friendly') { utterance.pitch = 1.2; utterance.rate = 1.05; }
    else if (formData.speechStyle === 'Energetic') { utterance.pitch = 1.1; utterance.rate = 1.1; } // Added Energetic
    else { utterance.pitch = 1.0; utterance.rate = 1.0; } // Professional

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-screen bg-gray-900 backdrop-blur-md border border-white/5 mx-auto p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500 font-sans">
      <button onClick={onBack} className="group flex items-center text-slate-400 hover:text-white mb-8 transition-colors">
        <div className="bg-white/5 p-2 rounded-lg mr-3 group-hover:bg-white/10 transition">
          <ArrowLeft size={20} />
        </div>
        <span className="font-medium">Back to Dashboard</span>
      </button>

      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Configuration</h1>
          <p className="text-slate-400">Tailor the AI interviewer to your needs.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Column 1: Profile & Voice */}
        <div className="space-y-6">

          {/* Profile Card */}
          <div className="bg-slate-800/50 backdrop-blur-md border border-white/5 p-6 rounded-2xl">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <User size={18} className="text-blue-400" /> Professional Profile
            </h2>
            <div className="space-y-4">
              <div className="group">
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1 uppercase tracking-wider">Candidate Name</label>
                <input
                  type="text"
                  value={formData.candidateName}
                  onChange={(e) => setFormData({ ...formData, candidateName: e.target.value })}
                  className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-white focus:border-blue-500 outline-none transition-all"
                  placeholder="e.g. John Doe"
                />
              </div>
              <div className="group">
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1 uppercase tracking-wider">Target Job Role</label>
                <input
                  type="text"
                  value={formData.targetRole}
                  onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                  className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-white focus:border-blue-500 outline-none transition-all"
                  placeholder="e.g. Senior Product Designer"
                />
              </div>
              <div className="group">
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1 uppercase tracking-wider">Experience Level</label>
                <select
                  value={formData.experienceLevel}
                  onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                  className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-white focus:border-blue-500 outline-none transition-all"
                >
                  <option>Intern / Student</option>
                  <option>Entry Level</option>
                  <option>Mid-Level</option>
                  <option>Senior</option>
                  <option>Executive</option>
                </select>
              </div>
            </div>
          </div>

          {/* Voice Settings Card */}
          <div className="bg-slate-800/50 backdrop-blur-md border border-white/5 p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>

            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2 relative z-10">
              <Volume2 size={18} className="text-purple-400" /> AI Voice & Tone
            </h2>

            <div className="space-y-4 relative z-10">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1 uppercase tracking-wider">Interviewer Voice</label>
                <div className="flex gap-2">
                  <select
                    value={formData.selectedVoiceURI}
                    onChange={(e) => setFormData({ ...formData, selectedVoiceURI: e.target.value })}
                    className="flex-1 bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-white focus:border-purple-500 outline-none transition-all text-sm"
                  >
                    <option value="">Default System Voice</option>
                    {voices.map(v => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={testVoice}
                    className="bg-slate-700 hover:bg-slate-600 text-white p-3 rounded-xl transition-colors"
                    title="Test Voice"
                  >
                    <Play size={18} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1 uppercase tracking-wider">Speaking Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Professional', 'Authoritative', 'Friendly', 'Energetic'].map(style => (
                    <button
                      key={style}
                      onClick={() => setFormData({ ...formData, speechStyle: style })}
                      className={`p-2 rounded-lg text-sm border transition-all ${formData.speechStyle === style
                          ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-500/20'
                          : 'bg-slate-900/40 border-slate-700/50 text-slate-400 hover:bg-slate-800'
                        }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Mode & Resume */}
        <div className="space-y-6">
          <div className="bg-slate-800/50 backdrop-blur-md border border-white/5 p-6 rounded-2xl h-full flex flex-col">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <Settings size={18} className="text-green-400" /> Interview Dynamics
            </h2>

            <div className="mb-8">
              <label className="block text-xs font-medium text-slate-400 mb-3 ml-1 uppercase tracking-wider">Select Mode</label>
              <div className="grid gap-3">
                {[
                  { id: 'Standard', desc: 'Balanced technical & behavioral mix.', icon: '⚖️' },
                  { id: 'Strict Panel', desc: 'High pressure, deep follow-ups.', icon: '👔' },
                  { id: 'Casual', desc: 'Low pressure, conversational.', icon: '☕' }
                ].map(m => (
                  <div
                    key={m.id}
                    onClick={() => setFormData({ ...formData, interviewMode: m.id })}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center gap-4 ${formData.interviewMode === m.id
                        ? 'bg-green-500/10 border-green-500/50 ring-1 ring-green-500/50'
                        : 'bg-slate-900/40 border-slate-700/50 hover:border-slate-600'
                      }`}
                  >
                    <div className="text-2xl">{m.icon}</div>
                    <div>
                      <div className={`font-semibold ${formData.interviewMode === m.id ? 'text-green-400' : 'text-white'}`}>{m.id}</div>
                      <div className="text-xs text-slate-400">{m.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Upload size={18} className="text-blue-400" /> Context & Resume
              </h2>
              <textarea
                value={formData.resumeText}
                onChange={(e) => setFormData({ ...formData, resumeText: e.target.value })}
                className="flex-1 w-full bg-slate-900/60 border border-slate-700/50 rounded-xl p-4 text-slate-300 text-sm focus:border-blue-500 outline-none resize-none font-mono leading-relaxed placeholder:text-slate-600"
                placeholder="Paste your resume or bio here..."
                style={{ minHeight: '200px' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleSave}
          disabled={loading}
          className={`flex items-center gap-2 px-8 py-4 rounded-xl font-bold shadow-lg transition-all transform active:scale-95 ${saved
              ? 'bg-green-600 text-white shadow-green-500/20'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/25'
            }`}
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : (saved ? 'Changes Saved' : 'Save Configuration')}
          {!loading && !saved && <Save size={20} />}
        </button>
      </div>
    </div>
  );
};

// 3. Analysis Result Component (Unchanged)
const AnalysisReport = ({ transcript, settings, onExit }) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const generateAnalysis = async () => {
      const prompt = `
        Analyze this interview transcript for a ${settings.targetRole} position.
        Mode: ${settings.interviewMode}.
        
        Transcript:
        ${JSON.stringify(transcript)}

        Output EXACT VALID JSON only:
        {
          "scores": {
            "knowledge": number (0-100),
            "confidence": number (0-100),
            "communication": number (0-100)
          },
          "summary": "Short paragraph summary",
          "strengths": ["point 1", "point 2", "point 3"],
          "improvements": ["point 1", "point 2", "point 3"],
          "hiring_verdict": "Yes/No/Maybe"
        }
      `;

      try {
        const response = await fetch(GEMINI_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        });
        const data = await response.json();
        const jsonStr = data.candidates?.[0]?.content?.parts?.[0]?.text;
        setAnalysis(JSON.parse(jsonStr));
      } catch (e) {
        console.error("Analysis failed", e);
      } finally {
        setLoading(false);
      }
    };

    generateAnalysis();
  }, [transcript]);

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-[#0f172a] text-white">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
          <Loader2 size={64} className="animate-spin text-blue-500 mb-6 relative z-10" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Generating Report</h2>
        <p className="text-slate-400">Consulting with AI panel...</p>
      </div>
    );
  }

  if (!analysis) return <div className="p-10 text-white">Analysis Failed. Please try again.</div>;

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 p-6 md:p-12 overflow-y-auto">
      <div className="max-w-5xl mx-auto animate-in fade-in duration-700">
        <button onClick={onExit} className="mb-8 flex items-center text-slate-400 hover:text-white transition">
          <ArrowLeft className="mr-2" size={20} /> Back to Dashboard
        </button>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-white">Interview Report</h1>
            <p className="text-slate-400">Analysis for <span className="text-blue-400 font-semibold">{settings.targetRole}</span></p>
          </div>
          <div className="bg-slate-800/50 backdrop-blur border border-white/10 px-6 py-3 rounded-2xl">
            <span className="text-sm text-slate-400 block">Verdict</span>
            <span className={`text-xl font-bold ${analysis.hiring_verdict === 'Yes' ? 'text-green-400' : 'text-orange-400'}`}>
              {analysis.hiring_verdict}
            </span>
          </div>
        </div>

        {/* Scores */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <ScoreCard title="Knowledge" score={analysis.scores.knowledge} icon={<Cpu size={24} />} color="blue" />
          <ScoreCard title="Confidence" score={analysis.scores.confidence} icon={<User size={24} />} color="green" />
          <ScoreCard title="Communication" score={analysis.scores.communication} icon={<Volume2 size={24} />} color="purple" />
        </div>

        {/* Summary */}
        <div className="bg-slate-800/40 backdrop-blur-sm p-8 rounded-3xl border border-white/5 mb-8 shadow-xl">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-white">
            <Sparkles className="text-yellow-500" size={20} /> Executive Summary
          </h3>
          <p className="text-slate-300 leading-relaxed text-lg">{analysis.summary}</p>
        </div>

        {/* Lists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-green-500/5 border border-green-500/20 p-8 rounded-3xl">
            <h3 className="text-lg font-bold text-green-400 mb-6 flex items-center gap-2">
              <span className="bg-green-500/20 p-1.5 rounded-lg"><Check size={16} /></span> Key Strengths
            </h3>
            <ul className="space-y-4">
              {analysis.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-200">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2.5 shrink-0 opacity-80"></div>
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-orange-500/5 border border-orange-500/20 p-8 rounded-3xl">
            <h3 className="text-lg font-bold text-orange-400 mb-6 flex items-center gap-2">
              <span className="bg-orange-500/20 p-1.5 rounded-lg"><Zap size={16} /></span> Areas to Improve
            </h3>
            <ul className="space-y-4">
              {analysis.improvements.map((s, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-200">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2.5 shrink-0 opacity-80"></div>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

const ScoreCard = ({ title, score, icon, color }) => (
  <div className="bg-slate-800/40 backdrop-blur-md p-6 rounded-3xl border border-white/5 flex flex-col items-center justify-center relative overflow-hidden group hover:bg-slate-800/60 transition-colors">
    <div className={`absolute top-0 w-full h-1 bg-${color}-500/50`}></div>
    <div className={`mb-4 p-4 rounded-2xl bg-${color}-500/10 text-${color}-400 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <span className="text-5xl font-bold text-white mb-2 tracking-tight">{score}</span>
    <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">{title}</span>
  </div>
);

// 4. Voice Interview Interface
const VoiceSession = ({ user, onFinish }) => {
  const [messages, setMessages] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [settings, setSettings] = useState(null);
  const [transcript, setTranscript] = useState([]);
  const recognitionRef = useRef(null);
  const [voiceObj, setVoiceObj] = useState(null);

  // Initialize
  useEffect(() => {
    const init = async () => {
      // Fetch Settings
      const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'preferences');
      const docSnap = await getDoc(docRef);
      const userSettings = docSnap.exists() ? docSnap.data() : {
        targetRole: 'General', interviewMode: 'Standard', candidateName: 'Candidate', resumeText: '', selectedVoiceURI: '', speechStyle: 'Professional'
      };
      setSettings(userSettings);

      // Setup Voice based on settings
      const voices = window.speechSynthesis.getVoices();
      const selected = voices.find(v => v.voiceURI === userSettings.selectedVoiceURI) || voices.find(v => v.lang.startsWith('en')) || null;
      setVoiceObj(selected);

      // System Prompt
      const systemPrompt = `
        You are conducting a spoken interview.
        Role: Interviewer (Voice Mode).
        Context: Interviewing ${userSettings.candidateName} for a ${userSettings.targetRole} role.
        Mode: ${userSettings.interviewMode}.
        Resume Info: ${userSettings.resumeText.substring(0, 500)}.
        
        Rules:
        1. Keep questions concise (max 2-3 sentences) for better speech flow.
        2. Be professional but natural.
        3. Do not use markdown (no asterisks).
        4. Start with a greeting.
      `;

      // Get Greeting
      try {
        const response = await fetch(GEMINI_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: systemPrompt + "\n\nStart the interview now." }] }]
          })
        });
        const data = await response.json();
        const greeting = data.candidates?.[0]?.content?.parts?.[0]?.text || "Hello. Ready to begin?";

        setMessages([{ role: 'system', content: systemPrompt }, { role: 'model', content: greeting }]);
        setTranscript([{ speaker: 'AI', text: greeting }]);

        // Speak greeting
        setTimeout(() => speakInternal(greeting, selected, userSettings.speechStyle), 800);
      } catch (e) {
        console.error(e);
      }
    };

    if (user) init();
  }, [user]);

  const speakInternal = (text, voice, style) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;

    // Style Logic
    if (style === 'Authoritative') {
      utterance.pitch = 0.85;
      utterance.rate = 0.95;
    } else if (style === 'Friendly') {
      utterance.pitch = 1.1;
      utterance.rate = 1.05;
    } else if (style === 'Energetic') {
      utterance.pitch = 1.1;
      utterance.rate = 1.15;
    } else {
      utterance.pitch = 1.0;
      utterance.rate = 1.0;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Recognition Setup
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window)) return;
    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognitionRef.current = recognition;
  }, []);

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const [currentUserText, setCurrentUserText] = useState('');

  useEffect(() => {
    if (!recognitionRef.current) return;
    recognitionRef.current.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) setCurrentUserText(prev => prev + " " + finalTranscript);
    };
  }, []);

  const handleSendAnswer = async () => {
    if (!currentUserText.trim()) return;
    recognitionRef.current.stop();
    setIsListening(false);

    const userText = currentUserText.trim();
    setCurrentUserText('');

    const newTranscript = [...transcript, { speaker: 'User', text: userText }];
    setTranscript(newTranscript);

    // Prompt Gemini
    try {
      const history = messages.map(m => ({
        role: m.role === 'system' ? 'user' : m.role,
        parts: [{ text: m.content }]
      }));
      history.push({ role: 'user', parts: [{ text: userText }] });

      const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: history })
      });

      const data = await response.json();
      const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "I see. Let's move on.";

      setMessages([...messages, { role: 'user', content: userText }, { role: 'model', content: aiResponse }]);
      setTranscript([...newTranscript, { speaker: 'AI', text: aiResponse }]);

      speakInternal(aiResponse, voiceObj, settings.speechStyle);

    } catch (e) {
      console.error(e);
      setIsSpeaking(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0f172a] overflow-hidden relative font-sans">

      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[100px] transition-all duration-1000 ${isSpeaking ? 'scale-110 bg-blue-500/20' : 'scale-100'}`}></div>
      </div>

      {/* Top Bar */}
      <div className="relative z-10 flex justify-between items-center p-8">
        <div>
          <h2 className="text-white font-bold text-xl tracking-tight">{settings?.targetRole} Interview</h2>
          <div className="flex items-center gap-2 text-sm font-medium mt-1">
            <span className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-blue-400 shadow-[0_0_10px_#60a5fa]' : (isListening ? 'bg-red-500 shadow-[0_0_10px_#ef4444]' : 'bg-slate-600')}`}></span>
            <span className={isSpeaking ? 'text-blue-200' : (isListening ? 'text-red-300' : 'text-slate-500')}>
              {isSpeaking ? 'Interviewer Speaking' : (isListening ? 'Listening to you...' : 'Ready')}
            </span>
          </div>
        </div>
        <button
          onClick={() => onFinish(transcript, settings)}
          className="bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-300 px-6 py-2.5 rounded-full text-sm font-medium border border-white/10 transition-all backdrop-blur-md"
        >
          End Session
        </button>
      </div>

      {/* Avatar / Visualizer */}
      <div className="flex-1 relative z-10 flex flex-col items-center justify-center p-8 text-center">

        {/* Dynamic Avatar */}
        <div className="relative mb-12">
          {/* Pulsing Rings */}
          {isSpeaking && (
            <>
              <div className="absolute inset-0 rounded-full border border-blue-500/30 animate-[ping_2s_linear_infinite]"></div>
              <div className="absolute inset-0 rounded-full border border-blue-400/20 animate-[ping_2s_linear_infinite_0.5s]"></div>
              <div className="absolute inset-[-20px] rounded-full border border-blue-500/10 animate-[pulse_2s_ease-in-out_infinite]"></div>
            </>
          )}

          <div className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 bg-gradient-to-br ${isSpeaking ? 'from-blue-600 to-indigo-700 shadow-[0_0_60px_rgba(59,130,246,0.4)]' : 'from-slate-800 to-slate-900 border border-slate-700'}`}>
            <Cpu size={80} className={`text-white transition-opacity duration-300 ${isSpeaking ? 'opacity-100' : 'opacity-40'}`} />
          </div>
        </div>

        {/* Live Text */}
        <div className="max-w-3xl min-h-[100px] flex items-center justify-center">
          {isSpeaking ? (
            <div className="flex items-center gap-1 h-8">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-1.5 bg-blue-400/50 rounded-full animate-[bounce_1s_infinite]" style={{ animationDelay: `${i * 0.1}s`, height: '20px' }}></div>
              ))}
            </div>
          ) : (
            <div className="w-full">
              <p className="text-slate-500 mb-3 text-xs uppercase tracking-widest font-semibold">Your Answer</p>
              <div className="text-3xl text-white font-light leading-relaxed tracking-tight">
                {currentUserText || <span className="text-slate-700">Tap microphone to answer...</span>}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Control Bar */}
      <div className="relative z-10 bg-white/5 backdrop-blur-xl border-t border-white/10 p-10 flex flex-col items-center pb-12">
        <div className="flex items-center gap-8">
          <button
            onClick={toggleMic}
            className={`p-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-2xl ${isListening
                ? 'bg-gradient-to-tr from-red-500 to-red-600 text-white shadow-red-500/30 ring-4 ring-red-500/20'
                : 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white hover:shadow-blue-500/40'
              }`}
          >
            {isListening ? <MicOff size={36} /> : <Mic size={36} />}
          </button>

          {currentUserText.length > 0 && !isListening && (
            <button
              onClick={handleSendAnswer}
              className="bg-green-600 hover:bg-green-500 text-white px-10 py-5 rounded-full font-bold text-lg shadow-xl shadow-green-500/20 animate-in fade-in slide-in-from-bottom-4 flex items-center gap-2"
            >
              Submit <Check size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// 5. Subscription Modal (Redesigned)
const SubscriptionModal = ({ onClose, onUpgrade }) => {
  const [processing, setProcessing] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      onUpgrade();
      setProcessing(false);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-[#0f172a] max-w-md w-full rounded-3xl border border-yellow-500/30 overflow-hidden relative shadow-2xl shadow-yellow-500/10">

        <div className="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 p-8 text-center border-b border-yellow-500/10">
          <div className="bg-gradient-to-br from-yellow-400 to-amber-600 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-yellow-500/20 rotate-3">
            <Crown size={40} className="text-white fill-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-1">Upgrade to Pro</h2>
          <p className="text-yellow-200/60 text-sm">Unlock your full potential</p>
        </div>

        <div className="p-8">
          <div className="text-center mb-8">
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-4xl font-bold text-white">₨ 1,000</span>
              <span className="text-slate-400">/ 3mo</span>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            {['Unlimited AI Mock Interviews', 'Advanced Performance Analytics', 'Premium Voice Models & Tones'].map((f, i) => (
              <div key={i} className="flex items-center gap-4 text-slate-300">
                <div className="bg-green-500/20 p-1.5 rounded-full"><Check size={14} className="text-green-500" /></div>
                <span className="text-sm font-medium">{f}</span>
              </div>
            ))}
          </div>

          <button
            onClick={handlePay}
            disabled={processing}
            className="w-full bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-yellow-500/20 flex items-center justify-center gap-2"
          >
            {processing ? (
              <>Processing <Loader2 className="animate-spin" size={20} /></>
            ) : (
              <>Upgrade Now <CreditCard size={20} /></>
            )}
          </button>

          <button onClick={onClose} className="w-full mt-4 text-slate-500 text-sm hover:text-white transition-colors">
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};

// 6. Dashboard (Redesigned)
const Dashboard = ({ user, onViewChange, stats, onStartClick }) => {
  const isPremium = stats?.isPremium || false;
  const count = stats?.interviewCount || 0;
  const freeLimit = 3;
  const remaining = Math.max(0, freeLimit - count);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 p-6 md:p-12 font-sans relative">
      {/* Subtle Background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto relative z-10 animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-6">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3 text-white tracking-tight">
              Hello, Candidate
              {isPremium && <span className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white text-xs px-3 py-1 rounded-full shadow-lg shadow-yellow-500/20 flex items-center gap-1 font-bold tracking-wider"><Crown size={12} /> PRO</span>}
            </h1>
            <p className="text-slate-400">Your AI interview coach is ready.</p>
          </div>
          <button onClick={() => auth.signOut()} className="group flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-all text-slate-400 hover:text-white">
            <span className="text-sm font-medium">Sign Out</span>
            <LogOut size={16} />
          </button>
        </div>

        {/* Free Plan Progress Bar */}
        {!isPremium && (
          <div className="bg-slate-800/40 backdrop-blur-md border border-white/5 rounded-3xl p-6 mb-12 relative overflow-hidden">
            <div className="flex justify-between items-center mb-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400"><Sparkles size={20} /></div>
                <div>
                  <h3 className="font-semibold text-white">Free Plan Trial</h3>
                  <p className="text-xs text-slate-400">Upgrade for unlimited access</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-white">{remaining}</span>
                <span className="text-slate-500 text-sm"> / {freeLimit} left</span>
              </div>
            </div>
            {/* Bar */}
            <div className="w-full bg-slate-700/50 h-3 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${(remaining / freeLimit) * 100}%` }}></div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Main Action Card */}
          <div
            onClick={onStartClick}
            className="group relative bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2rem] p-10 shadow-2xl shadow-blue-900/40 hover:scale-[1.02] transition-all duration-300 cursor-pointer overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:opacity-20 transition-opacity duration-500 scale-150">
              <Mic size={200} />
            </div>

            <div className="relative z-10">
              <div className="bg-white/10 backdrop-blur-md w-14 h-14 rounded-2xl flex items-center justify-center mb-8 border border-white/20 shadow-lg">
                <Play size={28} className="text-white fill-current ml-1" />
              </div>
              <h2 className="text-4xl font-bold text-white mb-4">Start Interview</h2>
              <p className="text-blue-100/80 mb-10 text-lg leading-relaxed max-w-md">
                Launch a realistic voice simulation tailored to your target job role.
              </p>

              <div className="inline-flex items-center gap-3 bg-white text-blue-700 px-8 py-4 rounded-xl font-bold shadow-xl group-hover:shadow-2xl transition-all">
                {(!isPremium && remaining === 0) ? <><Lock size={20} /> Unlock Access</> : <><Play size={20} className="fill-current" /> Begin Session</>}
              </div>
            </div>
          </div>

          {/* Config Card */}
          <div
            onClick={() => onViewChange('settings')}
            className="group bg-slate-800/40 backdrop-blur-md border border-white/5 rounded-[2rem] p-10 hover:bg-slate-800/60 transition-all duration-300 cursor-pointer hover:border-white/10"
          >
            <div className="flex justify-between items-start mb-8">
              <div className="bg-slate-700/50 w-14 h-14 rounded-2xl flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform duration-300">
                <Settings size={28} />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Configuration</h2>
            <p className="text-slate-400 mb-10 text-lg leading-relaxed">
              Customize your interviewer's voice, speaking style, difficulty, and job context.
            </p>
            <div className="flex items-center text-blue-400 font-bold group-hover:translate-x-2 transition-transform">
              Open Settings <ChevronRight size={20} className="ml-2" />
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { label: 'Role Context', val: 'Customizable', icon: User, color: 'text-purple-400', bg: 'bg-purple-500/10' },
            { label: 'Input Method', val: 'Voice First', icon: Mic, color: 'text-green-400', bg: 'bg-green-500/10' },
            { label: 'Feedback', val: 'Deep Analytics', icon: BarChart3, color: 'text-orange-400', bg: 'bg-orange-500/10' },
          ].map((item, i) => (
            <div key={i} className="bg-slate-800/30 border border-white/5 p-6 rounded-2xl flex items-center gap-5">
              <div className={`${item.bg} p-3 rounded-xl ${item.color}`}>
                <item.icon size={22} />
              </div>
              <div>
                <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">{item.label}</div>
                <div className="text-white font-semibold text-lg">{item.val}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 7. Main App
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('dashboard');
  const [transcript, setTranscript] = useState([]);
  const [lastSettings, setLastSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userStats, setUserStats] = useState({ interviewCount: 0, isPremium: false });
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    // Simple listener for auth changes
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (!u) setView('dashboard');
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const statsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'stats', 'main');
    const unsub = onSnapshot(statsRef, (docSnap) => {
      if (docSnap.exists()) {
        setUserStats(docSnap.data());
      } else {
        setDoc(statsRef, { interviewCount: 0, isPremium: false }, { merge: true });
        setUserStats({ interviewCount: 0, isPremium: false });
      }
    });
    return () => unsub();
  }, [user]);

  const handleStartInterviewCheck = () => {
    const isPremium = userStats.isPremium === true;
    const count = userStats.interviewCount || 0;
    if (!isPremium && count >= 3) {
      setShowPaywall(true);
    } else {
      setView('interview');
    }
  };

  const handleFinishInterview = async (finalTranscript, settings) => {
    setTranscript(finalTranscript);
    setLastSettings(settings);
    setView('analysis');
    if (user) {
      const statsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'stats', 'main');
      const currentCount = userStats.interviewCount || 0;
      await setDoc(statsRef, { interviewCount: currentCount + 1 }, { merge: true });
    }
  };

  const handleUpgradeSuccess = async () => {
    if (user) {
      const statsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'stats', 'main');
      await setDoc(statsRef, { isPremium: true }, { merge: true });
      setShowPaywall(false);
    }
  };

  if (loading) return <div className="h-screen bg-[#0f172a] flex items-center justify-center"><Loader2 className="animate-spin text-blue-500" size={40} /></div>;
  if (!user) return <Auth />;

  return (
    <>
      {showPaywall && (
        <SubscriptionModal
          onClose={() => setShowPaywall(false)}
          onUpgrade={handleUpgradeSuccess}
        />
      )}

      {(() => {
        switch (view) {
          case 'settings': return <UserSettings user={user} onBack={() => setView('dashboard')} />;
          case 'interview': return <VoiceSession user={user} onFinish={handleFinishInterview} />;
          case 'analysis': return <AnalysisReport transcript={transcript} settings={lastSettings} onExit={() => setView('dashboard')} />;
          default: return (
            <Dashboard
              user={user}
              onViewChange={setView}
              stats={userStats}
              onStartClick={handleStartInterviewCheck}
            />
          );
        }
      })()}
    </>
  );
}
