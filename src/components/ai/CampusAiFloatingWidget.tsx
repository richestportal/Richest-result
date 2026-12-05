import React, { useState, useEffect, useRef } from 'react';
import Markdown from 'react-markdown';
import {
  Bot,
  Send,
  X,
  Minimize2,
  Maximize2,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Volume2,
  VolumeX,
  ArrowRight,
  ExternalLink,
  GraduationCap,
  BookOpen,
  CreditCard,
  Building2,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedQuestions?: string[];
  sourceTopics?: string[];
}

interface CampusAiFloatingWidgetProps {
  onNavigate?: (view: string) => void;
  defaultOpen?: boolean;
}

export const CampusAiFloatingWidget: React.FC<CampusAiFloatingWidgetProps> = ({
  onNavigate,
  defaultOpen = false
}) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSpeakingId, setActiveSpeakingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'floating-welcome',
      role: 'assistant',
      content: `Hello! I am **Amina**, your **RGCHST Kano AI Campus Guide**.

Ask me anything about:
- 🎓 **2025/2026 Admissions & O-Level Requirements**
- 🏥 **Accredited Health Science Programmes** (Nursing, Midwifery, CHEW, MLT, Pharmacy Tech)
- 💳 **Tuition Fees & Remita RRR Payments**
- 🩺 **Clinical Ward Postings at AKTH & MMSH**
- 🏫 **Hostels & Campus Facilities**`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedQuestions: [
        'What are the O-Level requirements for Nursing?',
        'How much are the tuition fees?',
        'How do I apply for admission?'
      ]
    }
  ]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const handleSendMessage = async (queryText: string) => {
    const textToSend = queryText.trim();
    if (!textToSend || isLoading) return;

    const userMessageId = `user-${Date.now()}`;
    const newUserMsg: Message = {
      id: userMessageId,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const historyPayload = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          userContext: user ? {
            role: user.role,
            name: user.fullName,
            programme: 'Nursing & Health Sciences',
            level: 100
          } : undefined
        })
      });

      const data = await res.json();

      if (data.success) {
        const assistantMsg: Message = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestedQuestions: data.suggestedQuestions || [],
          sourceTopics: data.sourceTopics || ['RGCHST Official Information Portal']
        };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        throw new Error(data.error || 'Server processing error');
      }
    } catch (err: any) {
      console.error(err);
      const errorMsg: Message = {
        id: `ai-err-${Date.now()}`,
        role: 'assistant',
        content: `### 🎓 RGCHST Quick Facts:
- **Admissions Office:** admissions@rgchst.edu.ng | +234 803 123 4567
- **General Requirements:** 5 O-Level Credits in WAEC/NECO/NABTEB (English, Mathematics, Biology, Chemistry, Physics).
- **Online Application:** ₦10,500 via Remita RRR.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedQuestions: ['What are the requirements for Nursing?', 'How much are the tuition fees?']
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (id: string, text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking && activeSpeakingId === id) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setActiveSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[#*`_\[\]()]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.onend = () => {
      setIsSpeaking(false);
      setActiveSpeakingId(null);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setActiveSpeakingId(null);
    };

    setIsSpeaking(true);
    setActiveSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleResetChat = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: `Chat session refreshed. What would you like to know about RGCHST Kano admissions, programmes, or fees?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedQuestions: [
          'What are the O-Level requirements for Nursing?',
          'How much are the tuition fees?',
          'How do I apply for admission?'
        ]
      }
    ]);
  };

  return (
    <>
      {/* Floating Trigger Button (Positioned cleanly on bottom left/right without blocking emergency FAB) */}
      <div className="fixed bottom-6 left-6 z-40 flex items-center gap-2">
        <button
          id="ai-campus-assistant-fab"
          onClick={() => setIsOpen(!isOpen)}
          className="group relative flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-gradient-to-r from-emerald-700 via-teal-700 to-slate-900 text-white font-extrabold text-xs shadow-2xl shadow-emerald-600/40 hover:shadow-emerald-600/70 hover:scale-105 transition-all duration-300 border-2 border-emerald-400/40 cursor-pointer"
          title="Ask RGCHST AI Campus Guide"
        >
          <span className="relative flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-300"></span>
          </span>

          <Bot className="w-5 h-5 text-emerald-300 group-hover:rotate-12 transition-transform" />
          <span className="tracking-wide uppercase text-[11px] font-black">Ask Campus AI</span>
          <span className="hidden sm:inline-block text-[10px] bg-emerald-950/80 px-2 py-0.5 rounded-full text-emerald-200 border border-emerald-500/40">
            Admissions & Info
          </span>
        </button>
      </div>

      {/* Expandable Chat Drawer Window */}
      {isOpen && (
        <div
          className={`fixed z-50 transition-all duration-300 shadow-2xl overflow-hidden flex flex-col bg-slate-950 border border-emerald-800/60 rounded-3xl ${
            isExpanded
              ? 'inset-4 sm:inset-10'
              : 'bottom-20 left-4 sm:left-6 w-[92vw] sm:w-[440px] h-[580px] max-h-[85vh]'
          }`}
        >
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-slate-950 via-emerald-950 to-slate-950 p-4 border-b border-emerald-800/40 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-md ring-2 ring-emerald-400/30">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-black text-white leading-tight">
                    RGCHST Campus AI (Amina)
                  </h3>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <p className="text-[10px] text-emerald-300 font-medium">
                  Admissions, Programmes & Campus Advisor
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleResetChat}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Restart chat"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors hidden sm:block"
                title={isExpanded ? 'Collapse' : 'Expand full size'}
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={() => {
                  setIsOpen(false);
                  if (window.speechSynthesis) window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="grow overflow-y-auto p-4 space-y-4 text-xs">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-lg bg-emerald-800 flex items-center justify-center text-white shrink-0 mt-1">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div className={`max-w-[85%] space-y-1.5 ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`p-3.5 rounded-2xl leading-relaxed shadow-sm ${
                        isUser
                          ? 'bg-emerald-700 text-white rounded-tr-none font-medium'
                          : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      ) : (
                        <div className="markdown-body space-y-2 prose prose-invert prose-emerald prose-xs max-w-none text-slate-200">
                          <Markdown>{msg.content}</Markdown>
                        </div>
                      )}
                    </div>

                    {!isUser && (
                      <div className="flex items-center justify-between text-[10px] text-slate-500 px-1">
                        <span>{msg.timestamp}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="hover:text-slate-300 flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>

                          {'speechSynthesis' in window && (
                            <button
                              onClick={() => handleSpeak(msg.id, msg.content)}
                              className={`hover:text-emerald-400 flex items-center gap-1 cursor-pointer ${
                                isSpeaking && activeSpeakingId === msg.id ? 'text-emerald-400 font-bold' : ''
                              }`}
                            >
                              <Volume2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Suggested Chips */}
                    {!isUser && msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                      <div className="pt-1 flex flex-wrap gap-1">
                        {msg.suggestedQuestions.map((q, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSendMessage(q)}
                            disabled={isLoading}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-emerald-950 text-slate-300 hover:text-white border border-slate-800 hover:border-emerald-700/50 text-[10px] font-medium transition-all text-left flex items-center gap-1 cursor-pointer"
                          >
                            <span>{q}</span>
                            <ArrowRight className="w-2.5 h-2.5 text-slate-500" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-2 justify-start items-center text-xs text-emerald-400 bg-slate-900 border border-slate-800 p-3 rounded-2xl rounded-tl-none w-fit">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Amina is typing...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions Bar */}
          {onNavigate && (
            <div className="px-3 py-2 bg-slate-950 border-t border-slate-900 flex items-center gap-1.5 overflow-x-auto text-[10px] shrink-0">
              <span className="text-slate-500 shrink-0">Direct:</span>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onNavigate('admission_wizard');
                }}
                className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/40 hover:bg-emerald-900 font-bold shrink-0"
              >
                Apply for Admission
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onNavigate('programmes');
                }}
                className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800 shrink-0"
              >
                View Programmes
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onNavigate('ai_assistant');
                }}
                className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800 shrink-0 flex items-center gap-1"
              >
                <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                <span>Full AI View</span>
              </button>
            </div>
          )}

          {/* Input Box */}
          <div className="p-3 bg-slate-900/90 border-t border-slate-800 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputQuery);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder="Ask about admissions, courses, fees..."
                disabled={isLoading}
                className="grow pl-3 pr-2 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={!inputQuery.trim() || isLoading}
                className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white shadow-md shrink-0 cursor-pointer"
                title="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
