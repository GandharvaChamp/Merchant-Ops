import React, { useState } from 'react';
import { Send, RotateCcw, Bot, User } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { generateSimulatedAssistantReply } from '../../services/assistantService';
import { PageHeader } from '../../components/common/PageHeader';

const SUGGESTED_PROMPTS = [
  'Why did my collections decrease?',
  'Which days have the highest collections?',
  'What is my collection forecast?',
  'How many repeat customers do I have?',
  'Which financial records are missing?',
  'Help me review these CSV classifications.',
  'What assumptions affect my ₹50,000 inventory scenario?',
];

export const AssistantPage: React.FC = () => {
  const transactions = useAppStore((s) => s.transactions);
  const customers = useAppStore((s) => s.customers);
  const expenses = useAppStore((s) => s.expenses);
  const liabilities = useAppStore((s) => s.liabilities);
  const checklist = useAppStore((s) => s.checklist);
  const scenarioInputs = useAppStore((s) => s.scenarioInputs);
  const dateRange = useAppStore((s) => s.dateRange);
  const assistantMessages = useAppStore((s) => s.assistantMessages);
  const addAssistantMessage = useAppStore((s) => s.addAssistantMessage);
  const clearAssistantMessages = useAppStore((s) => s.clearAssistantMessages);

  const [input, setInput] = useState('');

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user' as const,
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    addAssistantMessage(userMsg);

    const reply = generateSimulatedAssistantReply(trimmed, {
      transactions,
      customers,
      expenses,
      liabilities,
      checklist,
      scenarioInputs,
      dateRange,
    });

    addAssistantMessage({
      id: `asst-${Date.now() + 1}`,
      role: 'assistant',
      content: reply.answer,
      timestamp: new Date().toISOString(),
      provenanceNote: reply.provenanceNote,
    });

    setInput('');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="AI Merchant Assistant (Simulated)"
        description="Deterministic local assistant that answers questions using Sharma General Store's live demo state."
        actions={
          <button
            type="button"
            onClick={clearAssistantMessages}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium bg-white border border-[#E5EAF1] rounded-lg text-[#172B4D] hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            New Conversation
          </button>
        }
      />

      <div className="bg-amber-50 border border-amber-200 rounded-[10px] px-4 py-2 text-[12px] text-amber-900">
        <strong>Simulated Assistant:</strong> Responses are generated
        deterministically from your local demo dataset and current date filter—not
        by a live LLM.
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handleSend(prompt)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-[#E5EAF1] rounded-full text-[#002970] hover:border-[#00B9F1] hover:bg-sky-50/50 cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="bg-white border border-[#E5EAF1] rounded-[10px] flex flex-col h-[460px]">
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {assistantMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-[#002970] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-[13px] whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-[#002970] text-white'
                    : 'bg-[#F4F7FA] text-[#172B4D] border border-[#E5EAF1]'
                }`}
              >
                <div>{msg.content}</div>
                {msg.provenanceNote && (
                  <div className="mt-1.5 pt-1.5 border-t border-[#E5EAF1] text-[11px] text-[#64748B]">
                    {msg.provenanceNote}
                  </div>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-[#00B9F1] text-white flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-3 border-t border-[#E5EAF1] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about your demo collections, forecast, or records..."
            className="flex-1 px-3 py-2 text-[13px] border border-[#E5EAF1] rounded-lg focus:outline-none focus:border-[#00B9F1]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium bg-[#002970] text-white rounded-lg hover:bg-blue-950 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
};
