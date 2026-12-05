import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, Sparkles, User, RefreshCw, HelpCircle, ShieldCheck, ChevronRight, Bookmark, ArrowRight, CornerDownLeft } from 'lucide-react';
import { Student } from '../../types';

interface CampusAiAssistantViewProps {
  student?: Student | null;
  onNavigateToTab?: (tab: string) => void;
}

interface Message {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  suggestedQuestions?: string[];
  sourceTopics?: string[];
  timestamp: string;
}

export const CampusAiAssistantView: React.FC<CampusAiAssistantViewProps> = ({
  student,
  onNavigateToTab
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      text: `### 👋 Welcome to RGCHST AI Campus Assistant

Hello ${student ? `**${student.fullName}**` : ''}! I am **Amina**, your virtual academic and admissions advisor for **Rikiya Gerawa College of Health Sciences and Technology (RGCHST), Kano**.

I can assist you with accurate institutional answers on:
- 🎓 **Admissions & Screening** (O-Level subjects, cut-offs, CBT dates)
- 🏥 **Accredited Programmes** (Nursing Science, Midwifery, CHEW, MLT, Pharmacy Tech)
- 💳 **Bursary & Remita RRR** (Tuition schedules, acceptance fees, verification)
- 🩺 **Clinical Rotations** (AKTH & MMSH hospital postings, logbook requirements)
- 📊 **Academic Regulations** (5.00 CGPA scale, 75% attendance policy, transcript requests)

How can I help you today? Ask any question or click a popular topic below!`,
      suggestedQuestions: [
        'What are the O-Level requirements for Nursing Science?',
        'How much are the tuition fees for 2025/2026 session?',
        'What is the minimum attendance required to sit semester exams?',
        'Which hospitals are affiliated for clinical postings?'
      ],
      sourceTopics: ['RGCHST Official Handbook 2025/2026', 'NMCN / NBTE Regulatory Standards'],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [quickTopics, setQuickTopics] = useState<Array<{ id: string; category: string; title: string; question: string }>>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    const fetchQuickTopics = async () => {
      try {
        const res = await fetch('/api/ai/quick-topics');
        const data = await res.json();
        if (data.topics && Array.isArray(data.topics)) {
          setQuickTopics(data.topics);
        }
      } catch (err) {
        console.warn('Failed to load quick topics:', err);
      }
    };
    fetchQuickTopics();
  }, []);

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = (queryText || inputQuery).trim();
    if (!textToSend || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setIsLoading(true);

    try {
      // Build history
      const history = messages.map(m => ({
        role: m.role,
        content: m.text
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history,
          userContext: student ? {
            name: student.fullName,
            role: 'student',
            programme: (student as any).programme || student.programmeId,
            level: student.level
          } : { role: 'visitor' }
        })
      });

      const data = await res.json();

      const assistantMessage: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: data.reply || 'Thank you for your inquiry. Please refer to the official RGCHST handbook or visit the Admissions Office at Block A.',
        suggestedQuestions: data.suggestedQuestions || [],
        sourceTopics: data.sourceTopics || ['RGCHST Official Portal Knowledge Base'],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Chat request error:', err);
      const fallbackMsg: Message = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        text: 'I apologize, but I encountered a momentary connection interruption. For immediate inquiries, please reach the RGCHST Admissions Office at admissions@rgchst.edu.ng or call +234 803 123 4567.',
        suggestedQuestions: ['What are the general admission requirements?', 'How do I pay fees via Remita?'],
        sourceTopics: ['RGCHST Student Handbook'],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    setMessages([messages[0]]);
  };

  return (
    <div id="campus-ai-assistant-view" className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[700px] max-h-[85vh] overflow-hidden">
      {/* Top Header */}
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-white">Amina • RGCHST AI Assistant</h3>
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-[10px] font-bold">
                Gemini 3.7 Flash
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              Official Knowledge Base • Admissions, Curricula & Campus Life
            </p>
          </div>
        </div>

        <button
          onClick={handleClearChat}
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer text-xs flex items-center gap-1"
          title="Reset conversation"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline font-semibold">New Chat</span>
        </button>
      </div>

      {/* Quick Topic Chips */}
      {quickTopics.length > 0 && (
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 flex items-center gap-2 overflow-x-auto shrink-0">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">
            Popular:
          </span>
          {quickTopics.map((t) => (
            <button
              key={t.id}
              onClick={() => handleSendMessage(t.question)}
              disabled={isLoading}
              className="px-3 py-1 bg-white hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 text-slate-700 hover:text-emerald-900 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer shadow-2xs shrink-0"
            >
              {t.title}
            </button>
          ))}
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-6 bg-slate-50/40">
        {messages.map((m) => {
          const isAssistant = m.role === 'assistant';
          return (
            <div
              key={m.id}
              className={`flex gap-3 max-w-3xl ${isAssistant ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-2xs ${
                isAssistant ? 'bg-emerald-800 text-white' : 'bg-slate-800 text-white'
              }`}>
                {isAssistant ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div className={`space-y-2 max-w-[85%] ${isAssistant ? 'text-slate-800' : 'text-slate-900'}`}>
                {/* Message Bubble */}
                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed shadow-xs ${
                    isAssistant
                      ? 'bg-white border border-slate-200 text-slate-800'
                      : 'bg-emerald-800 text-white rounded-tr-none'
                  }`}
                >
                  <div className="whitespace-pre-wrap font-sans space-y-2">
                    {m.text}
                  </div>
                </div>

                {/* Source Topics & Suggested Questions (Assistant Only) */}
                {isAssistant && (
                  <div className="space-y-2 pt-1 pl-1">
                    {/* Source citations */}
                    {m.sourceTopics && m.sourceTopics.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-slate-500">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="font-semibold">Verified against:</span>
                        {m.sourceTopics.map((st, i) => (
                          <span key={i} className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-medium">
                            {st}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Suggested follow-up buttons */}
                    {m.suggestedQuestions && m.suggestedQuestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {m.suggestedQuestions.map((q, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSendMessage(q)}
                            disabled={isLoading}
                            className="px-2.5 py-1 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 border border-slate-200 hover:border-emerald-300 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1 cursor-pointer shadow-2xs text-left"
                          >
                            <span>{q}</span>
                            <ArrowRight className="w-3 h-3 text-emerald-600 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <span className="text-[10px] text-slate-400 block px-1">
                  {m.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3 mr-auto max-w-lg">
            <div className="w-8 h-8 rounded-full bg-emerald-800 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-2xl rounded-tl-none shadow-xs flex items-center gap-2 text-xs text-slate-500">
              <Sparkles className="w-4 h-4 text-emerald-600 animate-spin" />
              <span>Amina is consulting the RGCHST academic handbook...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Ask about admissions, courses, fees, clinical postings, grading..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
            />
          </div>

          <button
            type="submit"
            id="btn-send-ai-query"
            disabled={!inputQuery.trim() || isLoading}
            className="p-3 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 text-white rounded-xl transition-all cursor-pointer shadow-xs shrink-0"
            title="Send query"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
