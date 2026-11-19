import React, { useState } from 'react';
import { MessageCircle, Send, ShieldCheck } from 'lucide-react';
import { ChatMessage, Patient, UserProfile } from '../types/clinical';

interface ChatPanelProps {
  patient: Patient;
  currentUser: UserProfile;
  messages: ChatMessage[];
  onSendMessage: (body: string) => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ patient, currentUser, messages, onSendMessage }) => {
  const [draft, setDraft] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    onSendMessage(body);
    setDraft('');
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      <div className="px-5 py-4 border-b border-slate-800 bg-gradient-to-r from-cyan-950/70 to-slate-900 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-cyan-900/80 border border-cyan-700 flex items-center justify-center text-cyan-300 shrink-0">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-white truncate">Care chat with {patient.name}</h2>
            <p className="text-[11px] text-slate-400 truncate">{patient.mrn} · {patient.primaryPhysician}</p>
          </div>
        </div>
        <span className="hidden sm:flex items-center gap-1.5 text-[10px] text-emerald-300 whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5" /> Secure clinical channel
        </span>
      </div>

      <div className="min-h-[18rem] max-h-[28rem] overflow-y-auto p-4 space-y-3 bg-slate-950/40">
        {messages.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500">
            <MessageCircle className="w-8 h-8 text-cyan-700 mb-2" />
            <p className="text-sm text-slate-300">No messages yet</p>
            <p className="text-xs mt-1">Start the conversation with a care update or question.</p>
          </div>
        ) : messages.map((message) => {
          const isMine = message.senderId === currentUser.id;
          return (
            <div key={message.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${isMine ? 'bg-cyan-700 text-white rounded-br-md' : 'bg-slate-800 text-slate-200 rounded-bl-md'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[10px] font-bold ${isMine ? 'text-cyan-100' : 'text-cyan-300'}`}>{message.senderName}</span>
                  <span className={`text-[10px] ${isMine ? 'text-cyan-200' : 'text-slate-500'}`}>{message.senderRole === 'PATIENT' ? 'Patient' : 'Care team'}</span>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.body}</p>
                <time className={`block text-[10px] mt-1.5 ${isMine ? 'text-cyan-200' : 'text-slate-500'}`} dateTime={message.createdAt}>
                  {new Date(message.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </time>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-800 flex gap-2">
        <label className="sr-only" htmlFor="chat-message">Write a message</label>
        <input
          id="chat-message"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Write a message to the care team..."
          className="flex-1 min-w-0 rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
        />
        <button type="submit" disabled={!draft.trim()} className="rounded-xl bg-cyan-600 px-3.5 py-2.5 text-white disabled:opacity-40 hover:bg-cyan-500 transition-colors" title="Send message" aria-label="Send message">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </section>
  );
};
