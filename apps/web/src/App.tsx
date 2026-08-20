import { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  User, 
  ShieldCheck, 
  Globe, 
  Sparkles, 
  Activity, 
  GraduationCap, 
  Users, 
  School, 
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Trash2
} from 'lucide-react';
import { AvatarView } from './components/AvatarView';
import type { AvatarState } from './components/AvatarView';
import { speechEngine } from './utils/speech';
import { LANGUAGES, getLocalization } from './utils/localization';
import { 
  TextResponse, 
  AttendanceSummaryCard, 
  SchoolAnalyticsCard, 
  ConfirmationCard, 
  EscalationCard, 
  ErrorCard 
} from './components/ResponseCards';
import { AdminDataModal } from './components/AdminDataModal';
import { Database } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

type Role = 'student' | 'parent' | 'teacher' | 'principal';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  intent?: string;
  response_type?: string;
  actionCard?: {
    type: 'confirmation' | 'escalation' | 'attendance_summary' | 'analytics' | 'error';
    title: string;
    description: string;
    payload: any;
  };
  toolResult?: any;
}

const ROLES: { id: Role; label: string; icon: any; username: string; subtitle: string }[] = [
  { id: 'student', label: 'Student', icon: GraduationCap, username: 'student.demo', subtitle: 'Student Account & Attendance Portal' },
  { id: 'parent', label: 'Parent', icon: Users, username: 'parent.demo', subtitle: 'Parent & Guardian Support Portal' },
  { id: 'teacher', label: 'Teacher', icon: User, username: 'teacher.demo', subtitle: 'Teacher Class Management Portal' },
  { id: 'principal', label: 'Principal', icon: School, username: 'principal.demo', subtitle: 'School Head & Analytics Portal' },
];

const SUGGESTIONS: Record<Role, string[]> = {
  student: [
    "What is my attendance?",
    "How many classes did I miss?",
    "Show my attendance details"
  ],
  parent: [
    "How much attendance does my child have?",
    "Show my child's recent attendance",
    "I need to talk to school management"
  ],
  teacher: [
    "Mark Rahul absent today",
    "Mark Rahul present today",
    "Show attendance for my class"
  ],
  principal: [
    "What is the overall attendance?",
    "Which class has the lowest attendance?",
    "Show school attendance summary"
  ]
};

export function App() {
  const [selectedRole, setSelectedRole] = useState<Role>('student');
  const [selectedLanguage, setSelectedLanguage] = useState('en-IN');
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [backendVersion, setBackendVersion] = useState('');
  
  const [inputMessage, setInputMessage] = useState('');

  // Role-based Chat History Persistence
  const [roleHistories, setRoleHistories] = useState<Record<Role, Message[]>>(() => {
    try {
      const saved = localStorage.getItem('xyz_ai_role_histories_v5');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return { student: [], parent: [], teacher: [], principal: [] };
  });

  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeActivityStep, setActiveActivityStep] = useState<string | null>(null);
  const [pendingConfirmation, setPendingConfirmation] = useState<any>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  
  // Voice & Avatar State
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isAudioOutputEnabled, setIsAudioOutputEnabled] = useState(true);
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const loc = getLocalization(selectedLanguage);

  useEffect(() => {
    checkBackendHealth();
  }, []);

  // Load chat history for the selected role
  useEffect(() => {
    const existing = roleHistories[selectedRole];
    if (existing && existing.length > 0) {
      setMessages(existing);
    } else {
      const initialMsg: Message = {
        id: `msg-init-${selectedRole}`,
        sender: 'assistant',
        text: loc.greetings[selectedRole],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([initialMsg]);
    }
    setPendingConfirmation(null);
  }, [selectedRole, selectedLanguage]);

  // Save active messages to roleHistories whenever messages update
  useEffect(() => {
    if (messages.length > 0) {
      setRoleHistories(prev => {
        const updated = { ...prev, [selectedRole]: messages };
        try {
          localStorage.setItem('xyz_ai_role_histories_v5', JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });
    }
  }, [messages, selectedRole]);

  const handleClearCurrentRoleHistory = () => {
    const initialMsg: Message = {
      id: `msg-init-${selectedRole}-${Date.now()}`,
      sender: 'assistant',
      text: loc.greetings[selectedRole],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const resetList = [initialMsg];
    setMessages(resetList);
    setRoleHistories(prev => {
      const updated = { ...prev, [selectedRole]: resetList };
      try {
        localStorage.setItem('xyz_ai_role_histories_v5', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    setPendingConfirmation(null);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing, activeActivityStep, isRecording]);

  const checkBackendHealth = async () => {
    try {
      setBackendStatus('checking');
      const res = await fetch(`${API_BASE_URL}/health`);
      if (res.ok) {
        const data = await res.json();
        setBackendStatus('connected');
        setBackendVersion(data.version || '1.0.0');
      } else {
        setBackendStatus('disconnected');
      }
    } catch (err) {
      console.error('Backend health check failed:', err);
      setBackendStatus('disconnected');
    }
  };

  // Microphone handler — uses Browser SpeechRecognition as primary STT
  const handleToggleMicrophone = async () => {
    if (isListening || isRecording) {
      // Already listening — cancel
      setIsListening(false);
      setIsRecording(false);
      setActiveActivityStep(null);
      return;
    }

    // Primary path: Browser SpeechRecognition
    if (speechEngine['browserSTT'] && (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) {
      setIsListening(true);
      setActiveActivityStep('Listening... (speak now)');
      try {
        const result = await speechEngine.listenWithBrowser(selectedLanguage);
        setIsListening(false);
        setActiveActivityStep(null);

        if (result.warning && !result.text) {
          setVoiceNotice(result.warning);
          return;
        }

        if (result.text && result.text.trim().length > 0) {
          // Pass fresh transcript directly — never read from stale React state
          const nextTranscript = result.text.trim();
          setInputMessage(nextTranscript);
          await handleSendMessage(nextTranscript);
        }
      } catch (err: any) {
        setIsListening(false);
        setActiveActivityStep(null);
        setVoiceNotice(`Microphone error: ${err.message}`);
      }
      return;
    }

    // Fallback path: MediaRecorder → server
    if (isRecording) {
      setIsRecording(false);
      setActiveActivityStep('Processing audio...');
      try {
        const result = await speechEngine.stopRecordingAndTranscribe(selectedLanguage);
        setActiveActivityStep(null);
        if (result.warning) setVoiceNotice(result.warning);
        if (result.text && result.text.trim().length > 0) {
          const nextTranscript = result.text.trim();
          setInputMessage(nextTranscript);
          await handleSendMessage(nextTranscript);
        }
      } catch (err: any) {
        setActiveActivityStep(null);
        setVoiceNotice(`Recording error: ${err.message}`);
      }
    } else {
      try {
        await speechEngine.startRecording();
        setIsRecording(true);
        setActiveActivityStep('Recording... (click mic to stop)');
      } catch (err: any) {
        setVoiceNotice(`Microphone error: ${err.message}`);
      }
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const messageText = (textToSend || inputMessage).trim();
    if (!messageText || isProcessing) return;

    const currentRoleObj = ROLES.find(r => r.id === selectedRole);
    const userMsgId = `user-${Date.now()}`;
    
    const userMsg: Message = {
      id: userMsgId,
      sender: 'user',
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsProcessing(true);
    setActiveActivityStep("Processing request...");

    try {
      const historyPayload = messages.map(m => ({
        role: m.sender,
        content: m.text
      }));

      const res = await fetch(`${API_BASE_URL}/api/v1/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Demo-User': currentRoleObj?.username || 'student.demo'
        },
        body: JSON.stringify({
          message: messageText,
          language: selectedLanguage,
          conversation_history: historyPayload,
          pending_confirmation: pendingConfirmation
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const data = await res.json();
      setActiveActivityStep(null);

      const assistantMsg: Message = {
        id: `ast-${Date.now()}`,
        sender: 'assistant',
        text: data.response,
        response_type: data.response_type || 'text',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intent: data.intent,
        actionCard: data.action_card,
        toolResult: data.tool_result
      };

      if (data.requires_confirmation && data.action_card?.payload) {
        setPendingConfirmation(data.action_card.payload);
      } else {
        setPendingConfirmation(null);
      }

      setMessages(prev => [...prev, assistantMsg]);

      // Voice Output & Avatar Lip Syncing — async, does NOT block chat display
      if (isAudioOutputEnabled && data.response) {
        setIsGeneratingAudio(true);
        speechEngine.speakText(
          data.response,
          selectedLanguage,
          () => { setIsGeneratingAudio(false); setIsAvatarSpeaking(true); },
          () => {
            setIsAvatarSpeaking(false);
            setAudioVolume(0);
          },
          (warningMsg) => setVoiceNotice(warningMsg),
          (vol) => setAudioVolume(vol)
        ).catch(() => {
          setIsGeneratingAudio(false);
          setIsAvatarSpeaking(false);
        });
      }

    } catch (err: any) {
      console.error('Chat API call error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: `I encountered an issue connecting to the server (${err.message || 'Network error'}). Please ensure backend API is running at ${API_BASE_URL}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsProcessing(false);
      setActiveActivityStep(null);
    }
  };

  const handleConfirmAction = () => {
    handleSendMessage("Yes, please confirm");
  };

  const handleCancelAction = () => {
    setPendingConfirmation(null);
    setMessages(prev => [
      ...prev,
      {
        id: `cancel-${Date.now()}`,
        sender: 'assistant',
        text: "The request has been cancelled.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const activeRoleObj = ROLES.find(r => r.id === selectedRole);

  const getAvatarState = (): AvatarState => {
    if (isAvatarSpeaking) return 'speaking';
    if (isGeneratingAudio) return 'thinking'; // generating audio = still thinking
    if (isProcessing) return 'thinking';
    if (isListening || isRecording) return 'listening';
    if (pendingConfirmation) return 'listening';
    return 'idle';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%', backgroundColor: 'var(--bg-main)' }}>
      <div className="bg-glow" />

      {/* Voice Notice Toast Banner */}
      {voiceNotice && (
        <div style={{ background: '#FEF3C7', borderBottom: '1px solid #F59E0B', color: '#92400E', padding: '0.4rem 1rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={14} color="#D97706" />
            <span>{voiceNotice}</span>
          </div>
          <button onClick={() => setVoiceNotice(null)} style={{ background: 'transparent', border: 'none', color: '#92400E', cursor: 'pointer', fontWeight: 700 }}>✕</button>
        </div>
      )}

      {/* Header */}
      <header className="glass-header" style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #EAB308 0%, #F59E0B 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(234, 179, 8, 0.4)' }}>
            <Bot size={24} color="#FFF" />
          </div>
          <div>
            <h1 className="font-heading gradient-text" style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, lineHeight: 1.2 }}>{loc.assistantTitle}</h1>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Human-Like Multilingual AI School Assistant</span>
          </div>
        </div>

        {/* Controls Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Language Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#FFFFFF', padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
            <Globe size={16} color="var(--accent-secondary)" />
            <select 
              value={selectedLanguage} 
              onChange={(e) => setSelectedLanguage(e.target.value)}
              style={{ background: 'transparent', color: 'var(--text-primary)', border: 'none', outline: 'none', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer' }}
            >
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          {/* Voice Output Speaker Toggle */}
          <button
            onClick={() => {
              setIsAudioOutputEnabled(!isAudioOutputEnabled);
              if (isAudioOutputEnabled) speechEngine.stopSpeaking();
            }}
            title={isAudioOutputEnabled ? "Mute Voice Output" : "Enable Voice Output"}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#FFFFFF', padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', color: isAudioOutputEnabled ? 'var(--accent-secondary)' : 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500, boxShadow: 'var(--shadow-sm)' }}
          >
            {isAudioOutputEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{isAudioOutputEnabled ? 'Voice On' : 'Muted'}</span>
          </button>

          {/* School Database / Intake Management Button */}
          <button
            onClick={() => setIsAdminModalOpen(true)}
            title="School Data Intake & Roster"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#EFF6FF', padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid #BFDBFE', color: '#1E40AF', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, boxShadow: 'var(--shadow-sm)' }}
          >
            <Database size={16} color="#2563EB" />
            <span>School Records</span>
          </button>

          {/* Backend Status Indicator */}
          <button 
            onClick={checkBackendHealth}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#FFFFFF', padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.85rem', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}
          >
            <span style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              backgroundColor: backendStatus === 'connected' ? 'var(--accent-emerald)' : backendStatus === 'checking' ? 'var(--accent-amber)' : 'var(--accent-rose)',
            }} />
            <span style={{ color: 'var(--text-secondary)' }}>
              {backendStatus === 'connected' ? `API v${backendVersion}` : backendStatus === 'checking' ? 'Connecting...' : 'API Offline'}
            </span>
            <RefreshCw size={12} color="var(--text-muted)" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main style={{ flex: 1, display: 'grid', gridTemplateColumns: '270px 1fr 320px', gap: '1rem', padding: '1rem', maxWidth: '1600px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
        
        {/* Left Sidebar - Persona Selector */}
        <aside className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>{loc.demoPersonas}</span>
            <h3 style={{ fontSize: '1rem', marginTop: '0.25rem', color: 'var(--text-primary)' }}>{loc.selectActiveRole}</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {ROLES.map((r) => {
              const Icon = r.icon;
              const isSelected = selectedRole === r.id;
              const roleLabel = r.id === 'student' ? loc.student : r.id === 'parent' ? loc.parent : r.id === 'teacher' ? loc.teacher : loc.principal;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRole(r.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: isSelected ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                    background: isSelected ? 'rgba(254, 240, 138, 0.4)' : '#FFFFFF',
                    color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'left',
                    boxShadow: isSelected ? 'var(--shadow-glow)' : 'none'
                  }}
                >
                  <div style={{ padding: '0.4rem', borderRadius: '8px', background: isSelected ? 'var(--accent-primary)' : 'rgba(241, 245, 249, 1)' }}>
                    <Icon size={18} color={isSelected ? '#FFF' : 'var(--text-secondary)'} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{roleLabel}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{r.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Suggestions for Selected Role */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)' }}>{loc.tryPrompting}</span>
            {(loc.suggestions[selectedRole] || SUGGESTIONS[selectedRole]).map((sugg, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(sugg)}
                disabled={isProcessing}
                style={{
                  padding: '0.5rem 0.75rem',
                  fontSize: '0.78rem',
                  textAlign: 'left',
                  background: '#FFFFFF',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--accent-cyan)',
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                "{sugg}"
              </button>
            ))}
          </div>

          <div style={{ marginTop: 'auto', padding: '0.85rem', background: 'rgba(254, 240, 138, 0.3)', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-amber)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.3rem' }}>
              <ShieldCheck size={16} /> {loc.serverScopeEnforced}
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              Active user: <code style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{activeRoleObj?.username}</code>. Server-side permissions active.
            </p>
          </div>
        </aside>

        {/* Center Panel - Main Chat UI */}
        <section className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Chat Header */}
          <div style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FFFFFF' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Sparkles size={20} color="var(--accent-secondary)" />
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Interactive School Assistant</h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{activeRoleObj?.label} Persona • {activeRoleObj?.subtitle}</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <button
                onClick={handleClearCurrentRoleHistory}
                title="Clear chat history for this persona"
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.35rem',
                  background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#DC2626',
                  padding: '0.3rem 0.65rem', borderRadius: '8px', cursor: 'pointer',
                  fontSize: '0.78rem', fontWeight: 600
                }}
              >
                <Trash2 size={13} /> Clear Chat
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--accent-emerald)', background: 'rgba(16, 185, 129, 0.1)', padding: '0.3rem 0.6rem', borderRadius: '999px', fontWeight: 600 }}>
                <Activity size={12} /> Active Session
              </div>
            </div>
          </div>

          {/* Messages Stream Area */}
          <div style={{ flex: 1, padding: '1.25rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', background: '#F8FAFC' }}>
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', maxWidth: '85%', flexDirection: isUser ? 'row-reverse' : 'row' }}>
                    <div style={{ 
                      width: '34px', 
                      height: '34px', 
                      borderRadius: '10px', 
                      background: isUser ? '#0284C7' : 'var(--accent-primary)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      flexShrink: 0,
                      boxShadow: 'var(--shadow-sm)'
                    }}>
                      {isUser ? <User size={18} color="#FFF" /> : <Bot size={18} color="#FFF" />}
                    </div>

                    <div style={{ 
                      background: isUser ? '#E0F2FE' : '#FFFFFF', 
                      padding: '0.85rem 1.1rem', 
                      borderRadius: '16px', 
                      borderTopLeftRadius: isUser ? '16px' : '0',
                      borderTopRightRadius: isUser ? '0' : '16px',
                      border: isUser ? '1px solid #BAE6FD' : '1px solid var(--border-color)',
                      boxShadow: 'var(--shadow-sm)'
                    }}>
                      <TextResponse text={m.text} />

                      {/* Render Typed Response Cards safely */}
                      {m.response_type === 'attendance_summary' && m.toolResult && (
                        <AttendanceSummaryCard data={m.toolResult} language={selectedLanguage} />
                      )}

                      {m.response_type === 'school_analytics' && m.toolResult && (
                        <SchoolAnalyticsCard data={m.toolResult} language={selectedLanguage} />
                      )}

                      {m.response_type === 'confirmation' && (
                        <ConfirmationCard 
                          description={m.actionCard?.description}
                          onConfirm={handleConfirmAction}
                          onCancel={handleCancelAction}
                          language={selectedLanguage}
                        />
                      )}

                      {m.response_type === 'escalation' && (
                        <EscalationCard data={m.toolResult} description={m.actionCard?.description} language={selectedLanguage} />
                      )}

                      {m.response_type === 'error' && (
                        <ErrorCard description={m.toolResult?.detail} />
                      )}

                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.4rem', textAlign: isUser ? 'right' : 'left' }}>
                        {m.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Microphone Listening Indicator */}
            {(isListening || isRecording) && (
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', background: '#FEF3C7', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid #F59E0B', width: 'fit-content' }}>
                <Mic size={18} className="animate-pulse" color="#D97706" />
                <span style={{ fontSize: '0.85rem', color: '#92400E', fontWeight: 600 }}>
                  {isListening ? "🎙 Listening... speak now (click mic to cancel)" : "🎙 Recording... click mic to stop"}
                </span>
              </div>
            )}

            {/* Tool Activity Indicator */}
            {isProcessing && (
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', background: '#FEF9C3', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid #CA8A04', width: 'fit-content' }}>
                <Loader2 size={16} className="animate-spin" color="#CA8A04" />
                <span style={{ fontSize: '0.82rem', color: '#854D0E', fontWeight: 600 }}>
                  {activeActivityStep || "Processing request..."}
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Student Context Selector Bar */}
          <div style={{ padding: '0.45rem 1rem', background: '#FEFCE8', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem' }}>
            <span style={{ fontWeight: 600, color: '#854D0E', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <User size={14} color="#CA8A04" /> {loc.selectTargetStudent}:
            </span>
            <select
              onChange={(e) => {
                const val = e.target.value;
                if (val) {
                  handleSendMessage(`What is ${val}'s attendance?`);
                }
              }}
              defaultValue=""
              style={{ padding: '0.35rem 0.65rem', borderRadius: '8px', border: '1px solid #FDE047', background: '#FFFFFF', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', outline: 'none', cursor: 'pointer' }}
            >
              <option value="" disabled>-- {loc.selectTargetStudent} --</option>
              <option value="Rahul Sharma">Rahul Sharma (Class 10-A)</option>
              <option value="Ashith">Ashith (Class 10-B)</option>
              <option value="Priya Nair">Priya Nair (Class 10-A)</option>
              <option value="Aarav Patel">Aarav Patel (Class 10-B)</option>
            </select>
          </div>

          {/* Text & Voice Input Bar */}
          <div style={{ padding: '0.85rem 1rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.75rem', alignItems: 'center', background: '#FFFFFF' }}>
            <button 
              onClick={handleToggleMicrophone}
              title={(isListening || isRecording) ? "Cancel voice input" : "Voice Input (Browser STT)"}
              style={{ 
                background: (isListening || isRecording) ? '#EF4444' : '#FEF08A', 
                border: (isListening || isRecording) ? '1px solid #DC2626' : '1px solid #EAB308', 
                color: (isListening || isRecording) ? '#FFFFFF' : '#854D0E', 
                width: '42px', 
                height: '42px', 
                borderRadius: 'var(--radius-md)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                cursor: 'pointer',
                boxShadow: (isListening || isRecording) ? '0 0 12px rgba(239, 68, 68, 0.5)' : 'var(--shadow-sm)',
                transition: 'all 0.2s ease'
              }}
            >
              {(isListening || isRecording) ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <input 
              type="text" 
              placeholder={isListening ? "Listening... speak now" : isRecording ? "Recording audio..." : loc.typeMessagePlaceholder}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={isProcessing || isListening || isRecording}
              style={{ flex: 1, background: '#F8FAFC', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', color: 'var(--text-primary)', outline: 'none', fontSize: '0.9rem' }}
            />

            <button 
              onClick={() => handleSendMessage()}
              disabled={isProcessing || !inputMessage.trim()}
              style={{ 
                background: (isProcessing || !inputMessage.trim()) ? '#E2E8F0' : 'linear-gradient(135deg, #EAB308 0%, #F59E0B 100%)', 
                border: 'none', 
                color: (isProcessing || !inputMessage.trim()) ? '#94A3B8' : '#FFF', 
                width: '42px', 
                height: '42px', 
                borderRadius: 'var(--radius-md)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                cursor: (isProcessing || !inputMessage.trim()) ? 'not-allowed' : 'pointer',
                boxShadow: (isProcessing || !inputMessage.trim()) ? 'none' : '0 4px 12px rgba(234, 179, 8, 0.4)' 
              }}
            >
              <Send size={18} />
            </button>
          </div>
        </section>

        {/* Right Panel - Yellow 3D Avatar Viewport Space */}
        <aside className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Yellow Assistant</span>
            <h3 style={{ fontSize: '1rem', marginTop: '0.25rem', color: 'var(--text-primary)' }}>3D Avatar & Voice Sync</h3>
          </div>

          {/* Yellow VRM Canvas Container */}
          <div style={{ width: '100%', height: '260px', borderRadius: 'var(--radius-md)', background: 'radial-gradient(circle at center, rgba(254, 240, 138, 0.6) 0%, rgba(248, 250, 252, 1) 100%)', border: '1px solid var(--border-color)', position: 'relative', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
            <AvatarView state={getAvatarState()} isSpeaking={isAvatarSpeaking} audioVolume={audioVolume} />
          </div>

          {/* Persona Authorization Card */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)' }}>Active Permissions</span>
            <div style={{ background: '#F8FAFC', padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-emerald)', marginBottom: '0.4rem', fontWeight: 700 }}>
                <CheckCircle2 size={14} /> Server Authenticated
              </div>
              {selectedRole === 'student' && "• Access own attendance (Rahul Sharma)\n• View attendance breakdowns\n• Prohibited from editing attendance"}
              {selectedRole === 'parent' && "• Access linked child records (Rahul)\n• Prohibited from unlinked student lookup\n• Urgent callback requests allowed"}
              {selectedRole === 'teacher' && "• Access Class 10-A student roster\n• Authorized to mark student attendance\n• Prohibited from other classes"}
              {selectedRole === 'principal' && "• Full school attendance analytics\n• Lowest attendance class report\n• Full administrative scope"}
            </div>
          </div>
        </aside>

      </main>
      {/* Admin Data Intake Modal */}
      <AdminDataModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        currentRole={selectedRole}
      />
    </div>
  );
}

export default App;
