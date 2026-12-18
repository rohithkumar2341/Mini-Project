import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { chatbotService } from '../services/chatbotService';
import { getApiErrorMessage } from '../config/apiConfig';
import {
  AlertTriangle,
  Bot,
  Info,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';

function renderFormattedLines(text) {
  const lines = String(text || '').split('\n');
  return lines.map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <p key={i} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={idx} className="font-bold text-white">{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code key={idx} className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 text-xs font-mono">
                {part.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

export const AIAssistant = () => {
  const { user } = useContext(AuthContext);

  const [messages, setMessages] = useState([]);
  const [starter, setStarter] = useState(null);
  const [input, setInput] = useState('');
  const [loadingInit, setLoadingInit] = useState(true);
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoadingInit(true);
    setError('');

    const requests = [chatbotService.getStarter()];
    if (user) {
      requests.push(chatbotService.getHistory(50));
    }

    Promise.allSettled(requests)
      .then(([starterRes, historyRes]) => {
        if (!active) return;

        let starterData = null;
        if (starterRes.status === 'fulfilled') {
          starterData = starterRes.value;
          setStarter(starterData);
        } else {
          setError(getApiErrorMessage(starterRes.reason, 'Could not connect to KINETIQ Guide Chatbot.'));
        }

        if (user && historyRes?.status === 'fulfilled' && historyRes.value.length > 0) {
          setMessages(historyRes.value);
        } else if (starterData?.welcome) {
          setMessages([
            {
              id: 'welcome-msg',
              role: 'assistant',
              message: starterData.welcome,
              source: 'guide',
              suggestions: starterData.suggestions || [],
              createdAt: new Date().toISOString(),
            },
          ]);
        }
      })
      .finally(() => {
        if (active) setLoadingInit(false);
      });

    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  const sendText = async (rawText) => {
    const clean = String(rawText || '').trim();
    if (!clean || sending) return;
    if (clean.length > 1000) {
      setError('Message must be 1000 characters or fewer.');
      return;
    }

    setError('');
    const tempId = `temp-${Date.now()}`;
    const optimisticUserMsg = {
      id: tempId,
      role: 'user',
      message: clean,
      source: 'user',
      suggestions: [],
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await chatbotService.sendMessage(clean);
      setMessages((prev) => {
        const replaced = prev.map((m) =>
          m.id === tempId && res.userMessage ? res.userMessage : m
        );
        const replyMsg = res.assistantMessage || {
          id: `reply-${Date.now()}`,
          role: 'assistant',
          message: res.reply,
          source: res.source || 'guide',
          suggestions: res.suggestions || [],
          createdAt: new Date().toISOString(),
        };
        return [...replaced, replyMsg];
      });
      if (res.contextSummary) {
        setStarter((prev) => (prev ? { ...prev, contextSummary: res.contextSummary } : prev));
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setInput(clean);
      setError(getApiErrorMessage(err, 'Failed to get response from chatbot.'));
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendText(input);
  };

  const handleClear = async () => {
    if (!user || clearing) return;
    setClearing(true);
    setError('');
    try {
      await chatbotService.clearHistory();
      setMessages(
        starter?.welcome
          ? [
              {
                id: 'welcome-reset',
                role: 'assistant',
                message: starter.welcome,
                source: 'guide',
                suggestions: starter.suggestions || [],
                createdAt: new Date().toISOString(),
              },
            ]
          : []
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not clear chat history.'));
    } finally {
      setClearing(false);
    }
  };

  const quickPrompts =
    messages[messages.length - 1]?.suggestions?.length > 0
      ? messages[messages.length - 1].suggestions
      : starter?.suggestions || [
          'What should I do first?',
          'Check my BMI & daily calories',
          'Recommend a CORE or LEGS workout',
          'Nutrition & hydration tips',
        ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
            <Bot size={14} /> KINETIQ Fitness Guide
          </span>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-white mt-1">
            KINETIQ Guide Assistant
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Ask for workout recommendations, onboarding workflow steps, sports drills, or your BMI and calorie estimates.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-400/30 flex items-center gap-1.5">
            <Sparkles size={13} />
            {starter?.aiEnabled ? 'Gemini AI + Guide Active' : 'Built-in KINETIQ Guide'}
          </span>
          {user ? (
            <button
              type="button"
              disabled={clearing}
              onClick={handleClear}
              className="px-3 py-1.5 rounded-xl border border-white/15 bg-[#111829] hover:bg-rose-500/20 hover:text-rose-200 hover:border-rose-400/30 text-xs font-bold text-slate-200 flex items-center gap-1"
            >
              <Trash2 size={13} /> {clearing ? 'Clearing...' : 'Clear Chat'}
            </button>
          ) : (
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-white text-xs font-bold"
            >
              Sign In to Save History
            </Link>
          )}
        </div>
      </div>

      {starter?.contextSummary && (
        <div className="bg-emerald-500/15 border border-emerald-400/30 rounded-2xl p-3.5 text-xs text-emerald-200 flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="font-bold text-white">Personalized Context Active:</span>
          <span>Account: {starter.contextSummary.name}</span>
          <span>
            BMI: {starter.contextSummary.bmi ?? 'Not set'}{' '}
            {starter.contextSummary.bmiCategory ? `(${starter.contextSummary.bmiCategory})` : ''}
          </span>
          <span>Daily Calories: {starter.contextSummary.dailyCalories ?? 'Not set'}</span>
          <span>Sessions: {starter.contextSummary.totalSessions ?? 0}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm flex items-start gap-2.5">
          <AlertTriangle size={17} className="shrink-0 mt-0.5 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-[#111829]/95 border border-white/10 rounded-2xl shadow-2xl flex flex-col h-[540px]">
        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {loadingInit ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">
              Connecting to guide chatbot...
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div
                    className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isUser
                        ? 'bg-gradient-to-br from-orange-500 to-rose-500 text-white'
                        : 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/30'
                    }`}
                  >
                    {isUser ? <User size={15} /> : <Bot size={16} />}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm space-y-1.5 ${
                      isUser
                        ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-tr-sm'
                        : 'bg-[#0b1120] border border-white/10 text-slate-200 rounded-tl-sm'
                    }`}
                  >
                    {isUser ? (
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                    ) : (
                      renderFormattedLines(msg.message)
                    )}
                    {!isUser && msg.source && (
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 pt-1">
                        Source: {msg.source === 'gemini' ? 'Gemini AI Guide' : 'KINETIQ Built-in Guide'}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-400 pl-11">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              Guide is typing...
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggestions & Input */}
        <div className="border-t border-white/10 p-3.5 sm:p-4 bg-[#0b1120] rounded-b-2xl space-y-3">
          {quickPrompts.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={sending}
                  onClick={() => sendText(chip)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#111829] border border-white/15 hover:border-cyan-400/50 hover:bg-cyan-500/15 text-slate-200 transition"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              maxLength={1000}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about BMI, workouts, sports roles, or how to use KINETIQ..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-white/15 bg-[#111829] focus:border-cyan-400 outline-none text-sm text-white placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:brightness-110 disabled:opacity-50 text-white text-sm font-bold flex items-center gap-1.5"
            >
              <Send size={15} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>

      {!user && (
        <div className="bg-[#111829]/80 border border-white/10 rounded-2xl p-3.5 flex items-start gap-2 text-xs text-slate-400">
          <Info size={15} className="shrink-0 mt-0.5 text-cyan-400" />
          <span>
            Guest mode active — chat freely now, or sign in to save your conversation history.
          </span>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
