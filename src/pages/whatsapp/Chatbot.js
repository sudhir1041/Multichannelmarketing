import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  SmartToy, Add, Edit, Delete, PlayArrow, Pause, Close,
  CheckCircle, ArrowForward, QuestionAnswer, Api,
  FlashOn, Code, ChatBubble, Tune, Bolt, ContentCopy,
  Refresh, KeyboardArrowDown, KeyboardArrowRight,
  AccountTree, ToggleOn, ToggleOff, MoreVert,
  MessageOutlined, TouchApp, CallMade, Webhook,
  Security, Hub, TrendingUp, HelpOutline, Rocket, DoneAll
} from '@mui/icons-material';
import api from '../../services/api';

/* ── Node Type Config ── */
const NODE_TYPES = {
  trigger: { label: 'Trigger', icon: '⚡', color: 'blue', bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-700', shadow: 'shadow-blue-100' },
  message: { label: 'Message', icon: '💬', color: 'green', bg: 'bg-green-50', border: 'border-green-400', text: 'text-green-700', badge: 'bg-green-100 text-green-700', shadow: 'shadow-green-100' },
  question: { label: 'Question', icon: '❓', color: 'amber', bg: 'bg-amber-50', border: 'border-amber-400', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-700', shadow: 'shadow-amber-100' },
  condition: { label: 'Condition', icon: '🔀', color: 'purple', bg: 'bg-purple-50', border: 'border-purple-400', text: 'text-purple-700', badge: 'bg-purple-100 text-purple-700', shadow: 'shadow-purple-100' },
  action: { label: 'Action', icon: '🎯', color: 'red', bg: 'bg-red-50', border: 'border-red-400', text: 'text-red-700', badge: 'bg-red-100 text-red-700', shadow: 'shadow-red-100' },
  api_query: { label: 'API Query', icon: '🔌', color: 'orange', bg: 'bg-orange-50', border: 'border-orange-400', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-700', shadow: 'shadow-orange-100' },
};

const nodeConf = (type) => NODE_TYPES[type] || NODE_TYPES.message;

/* ─── Node Card ─── */
const FlowNode = ({ flow, flows, onEdit, onDelete, isRoot }) => {
  const c = nodeConf(flow.node_type);
  const nextFlow = flows.find(f => f.id === flow.next_flow);
  return (
    <div className={`relative border-2 ${c.border} ${c.bg} rounded-[2rem] p-6 min-w-[280px] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group overflow-hidden`}>
      <div className={`absolute top-0 right-0 w-24 h-24 ${c.bg} opacity-20 -mr-8 -mt-8 rounded-full`}></div>
      {isRoot && (
        <span className="absolute top-4 right-4 bg-emerald-500 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg shadow-emerald-100">START NODE</span>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4 relative z-10">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl ${c.bg} border-2 ${c.border} flex items-center justify-center text-xl shadow-inner`}>
            {c.icon}
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">{c.label}</p>
            <h3 className="text-sm font-black text-gray-900 leading-tight">{flow.name}</h3>
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(flow)} className="p-2 text-blue-500 hover:bg-white rounded-xl shadow-sm transition-all"><Edit style={{ fontSize: 16 }} /></button>
          <button onClick={() => onDelete(flow.id)} className="p-2 text-red-500 hover:bg-white rounded-xl shadow-sm transition-all"><Delete style={{ fontSize: 16 }} /></button>
        </div>
      </div>

      {/* Content Preview */}
      <div className="space-y-3 relative z-10">
        {flow.trigger_keywords && (
          <div className="text-[10px] bg-white/60 backdrop-blur-sm rounded-xl px-4 py-2 border border-blue-100/50 font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
            <Bolt style={{ fontSize: 14 }} /> {flow.trigger_keywords.split(',').slice(0, 3).join(', ')}{flow.trigger_keywords.split(',').length > 3 ? '...' : ''}
          </div>
        )}
        {flow.message_content && (
          <div className="text-[11px] bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 text-gray-600 font-medium italic border border-gray-100 line-clamp-3">
            "{flow.message_content}"
          </div>
        )}
        {flow.api_endpoint && (
          <div className="text-[10px] bg-orange-900/5 backdrop-blur-sm rounded-xl px-4 py-2 border border-orange-200/50 font-black text-orange-700 uppercase tracking-widest truncate flex items-center gap-2">
            <Api style={{ fontSize: 14 }} /> {flow.api_method} Link Establish
          </div>
        )}
      </div>

      {/* Connection Indicator */}
      <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4 relative z-10">
        <span className="text-[9px] font-black text-gray-300 uppercase tracking-[0.2em]">Next Sequence:</span>
        {nextFlow ? (
          <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-gray-100 shadow-sm">
            <p className="text-[10px] font-black text-gray-700 uppercase tracking-widest">{nextFlow.name}</p>
            <ArrowForward style={{ fontSize: 12 }} className="text-gray-300" />
          </div>
        ) : (
          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest italic opacity-50">END OF LINE</span>
        )}
      </div>
    </div>
  );
};

/* ─── Chat Simulator ─── */
const ChatSimulator = ({ chatbot, flows }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [currentFlow, setCurrentFlow] = useState(null);
  const [waitingForAnswer, setWaitingForAnswer] = useState(false);
  const scrollRef = useRef();

  useEffect(() => { reset(); }, [chatbot]);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages]);

  const reset = () => {
    setMessages([]); setCurrentFlow(null); setWaitingForAnswer(false);
    if (chatbot?.welcome_message) {
      setMessages([{ from: 'bot', text: chatbot.welcome_message, time: new Date() }]);
    }
  };

  const getBotResponse = (userText) => {
    const lower = userText.trim().toLowerCase();
    if (waitingForAnswer && currentFlow?.node_type === 'question' && currentFlow.next_flow) {
      const next = flows.find(f => f.id === currentFlow.next_flow);
      setCurrentFlow(next || null); setWaitingForAnswer(false);
      if (next) return { text: next.message_content || `Processing Neural Data...`, isQuestion: next.node_type === 'question' };
    }
    const triggerNode = flows.find(f => {
      if (f.node_type !== 'trigger') return false;
      const keywords = (f.trigger_keywords || '').split(',').map(k => k.trim().toLowerCase()).filter(Boolean);
      return keywords.length === 0 || keywords.some(kw => lower.includes(kw));
    });
    if (triggerNode) {
      const startFlow = triggerNode.next_flow ? flows.find(f => f.id === triggerNode.next_flow) : null;
      setCurrentFlow(startFlow || triggerNode);
      if (startFlow) {
        setWaitingForAnswer(startFlow.node_type === 'question');
        return { text: startFlow.message_content || startFlow.name, isQuestion: startFlow.node_type === 'question' };
      }
      return { text: triggerNode.message_content || 'Logic Established.', isQuestion: false };
    }
    return { text: chatbot?.fallback_message || "Interface Fallback Error: Logic not found.", isQuestion: false };
  };

  const send = () => {
    if (!input.trim()) return;
    const userMsg = { from: 'user', text: input.trim(), time: new Date() };
    const response = getBotResponse(input);
    setInput(''); setMessages(m => [...m, userMsg]);
    setTimeout(() => {
      setMessages(m => [...m, { from: 'bot', text: response.text, time: new Date() }]);
      if (response.isQuestion) setWaitingForAnswer(true);
    }, 800);
  };

  return (
    <div className="flex flex-col h-full bg-[#EFEAE2] rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-gray-900 relative">
      {/* Dynamic Status Bar */}
      <div className="bg-gray-900 px-8 py-3 flex items-center justify-between">
        <div className="flex gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
        </div>
        <p className="text-[9px] font-black text-white/40 tracking-[0.3em]">NEURAL SIMULATOR v2.0</p>
      </div>

      <div className="bg-[#075e54] px-6 py-5 flex items-center gap-4 shadow-lg flex-shrink-0">
        <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-white text-xl shadow-inner border border-white/10">🤖</div>
        <div>
          <p className="text-white text-sm font-black tracking-tight">{chatbot?.name || 'Automated Protocol'}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
            <p className="text-white/60 text-[9px] font-black uppercase tracking-widest">Nodes Synchronized</p>
          </div>
        </div>
        <button onClick={reset} className="ml-auto p-3 text-white/40 hover:text-white transition-all bg-white/5 hover:bg-white/10 rounded-2xl"><Refresh style={{ fontSize: 18 }} /></button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'} animate-slideIn`}>
            <div className={`max-w-[85%] px-5 py-4 rounded-[1.5rem] shadow-sm transform transition-all hover:scale-[1.02] ${m.from === 'user' ? 'bg-[#dcf8c6] text-gray-800 rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none'}`}>
              <p className="text-[13px] font-medium leading-relaxed whitespace-pre-wrap">{m.text}</p>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 text-right mt-2 flex items-center justify-end gap-1.5">
                {m.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {m.from === 'bot' && <DoneAll style={{ fontSize: 12, color: '#34b7f1' }} />}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-5 flex items-center gap-4 border-t border-gray-200">
        <div className="flex-1 bg-gray-50 rounded-2xl px-5 py-4 flex items-center gap-3 shadow-inner">
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Test neural trigger keywords..." className="flex-1 bg-transparent text-[11px] font-black uppercase tracking-widest outline-none text-gray-800" />
        </div>
        <button onClick={send} disabled={!input.trim()}
          className="w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-100 hover:bg-emerald-700 active:scale-95 transition-all disabled:opacity-30">
          <CallMade style={{ fontSize: 20 }} />
        </button>
      </div>

      <div className="absolute top-1/2 left-0 w-1 h-32 bg-gray-900 border-r-2 border-white/10 rounded-r-full -translate-y-1/2"></div>
      <div className="absolute top-48 left-0 w-1 h-16 bg-gray-900 border-r-2 border-white/10 rounded-r-full"></div>
    </div>
  );
};

/* ─── Main Chatbot Page ─── */
export default function ChatbotPage() {
  const [chatbots, setChatbots] = useState([]);
  const [flows, setFlows] = useState([]);
  const [selectedBot, setSelectedBot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('flow');
  const [showBotModal, setShowBotModal] = useState(false);
  const [showNodeModal, setShowNodeModal] = useState(false);
  const [editingBot, setEditingBot] = useState(null);
  const [editingNode, setEditingNode] = useState(null);
  const [toast, setToast] = useState(null);

  const [botForm, setBotForm] = useState({ name: '', description: '', welcome_message: '', fallback_message: "Fallback Sequence Initiated: Node not found.", is_active: true });

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const fetchBots = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get('/whatsapp-marketing/chatbots/');
      const bots = r.results || (Array.isArray(r) ? r : []); setChatbots(bots);
      if (!selectedBot && bots.length > 0) setSelectedBot(bots[0]);
    } catch { } setLoading(false);
  }, [selectedBot]);

  const fetchFlows = useCallback(async (botId) => {
    if (!botId) return;
    try {
      const r = await api.get(`/whatsapp-marketing/chatbot-flows/?chatbot=${botId}`);
      setFlows(r.results || (Array.isArray(r) ? r : []));
    } catch { }
  }, []);

  useEffect(() => { fetchBots(); }, []);
  useEffect(() => { if (selectedBot) fetchFlows(selectedBot.id); }, [selectedBot]);

  const saveBot = async () => {
    setLoading(true);
    try {
      if (editingBot) await api.put(`/whatsapp-marketing/chatbots/${editingBot.id}/`, botForm);
      else await api.post('/whatsapp-marketing/chatbots/', botForm);
      setShowBotModal(false); fetchBots(); notify('Protocol Updated.');
    } catch { notify('Core Save Failure.'); }
    setLoading(false);
  };

  const deleteBot = async (id) => {
    if (!window.confirm('Wipe Protocol and all child nodes?')) return;
    await api.delete(`/whatsapp-marketing/chatbots/${id}/`);
    if (selectedBot?.id === id) setSelectedBot(null);
    fetchBots(); notify('Protocol Wiped.');
  };

  const toggleBot = async (bot) => {
    await api.post(`/whatsapp-marketing/chatbots/${bot.id}/toggle/`);
    fetchBots(); notify(bot.is_active ? 'Protocol Halted.' : 'Protocol Live.');
  };

  const deleteNode = async (id) => {
    if (!window.confirm('Sever node connection?')) return;
    await api.delete(`/whatsapp-marketing/chatbot-flows/${id}/`);
    fetchFlows(selectedBot.id); notify('Node Severed.');
  };

  return (
    <div className="p-8 sm:p-12 min-h-[calc(100vh-64px)] bg-[#FDFDFF] font-sans relative overflow-hidden flex flex-col">
      <div className="fixed top-0 left-0 w-full h-80 bg-gradient-to-b from-blue-50/20 to-transparent pointer-events-none"></div>

      {toast && (
        <div className="fixed top-10 right-10 z-[200] px-8 py-4 bg-gray-900 border-l-4 border-emerald-500 text-white text-[10px] font-black uppercase tracking-widest shadow-2xl animate-slideIn">
          {toast}
        </div>
      )}

      {/* Superior Header */}
      <div className="flex flex-wrap items-center justify-between gap-8 mb-12 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-xl shadow-emerald-100">
            <SmartToy className="text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight leading-none">Automation Engine</h1>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-2 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> Neural Keyword Recognition Active
            </p>
          </div>
        </div>

        <div className="flex bg-white shadow-xl shadow-gray-100/50 p-2 rounded-[2rem] border border-gray-100 min-w-[400px]">
          <button onClick={() => { setEditingBot(null); setBotForm({ name: '', description: '', welcome_message: '', fallback_message: "Fallback Sequence Initiated.", is_active: true }); setShowBotModal(true); }}
            className="flex-1 py-4 bg-gray-900 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest shadow-xl shadow-gray-200 hover:scale-[1.02] transition-all flex items-center justify-center gap-2">
            <Add fontSize="small" /> New Protocol
          </button>
          <button onClick={() => setSelectedBot(null)} className="flex-1 py-4 text-gray-500 hover:text-gray-900 text-[10px] font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2">
            <Hub fontSize="small" /> View All Network
          </button>
        </div>
      </div>

      <div className="flex flex-1 gap-12 relative z-10 items-start">

        {/* ── LEFT: PROTOCOL DIRECTORY ── */}
        <div className="w-full lg:w-96 flex-shrink-0 bg-white rounded-[3rem] border border-gray-100 shadow-sm p-8 space-y-6">
          <div className="flex items-center justify-between px-4 pb-2">
            <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Protocol Directory</h3>
            <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-3 py-1 rounded-full">{chatbots.length} ACTIVE</span>
          </div>

          <div className="space-y-2 max-h-[60vh] overflow-y-auto custom-scrollbar px-2">
            {chatbots.map(bot => (
              <div key={bot.id} onClick={() => setSelectedBot(bot)}
                className={`w-full p-6 rounded-[2rem] cursor-pointer transition-all border group relative
                     ${selectedBot?.id === bot.id ? 'bg-gray-900 border-gray-900 text-white shadow-2xl shadow-gray-200' : 'bg-gray-50 border-transparent hover:bg-white hover:border-gray-100 hover:shadow-xl'}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg
                         ${selectedBot?.id === bot.id ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-100 text-gray-400'}`}>
                    <Rocket fontSize="small" />
                  </div>
                  <div className="flex gap-2 opacity-10 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => { e.stopPropagation(); setEditingBot(bot); setBotForm(bot); setShowBotModal(true); }} className="p-2 hover:text-emerald-500 transition-colors"><Edit style={{ fontSize: 16 }} /></button>
                    <button onClick={(e) => { e.stopPropagation(); deleteBot(bot.id); }} className="p-2 hover:text-red-500 transition-colors"><Delete style={{ fontSize: 16 }} /></button>
                  </div>
                </div>
                <h4 className="text-sm font-black tracking-tight mb-1">{bot.name}</h4>
                <p className={`text-[10px] font-black uppercase tracking-widest opacity-60 ${selectedBot?.id === bot.id ? 'text-white' : 'text-gray-400'}`}>
                  {bot.is_active ? '● LIVE OPERATIONAL' : '○ HALTED'}
                </p>
                {selectedBot?.id === bot.id && (
                  <div className="absolute right-6 bottom-6 animate-pulse text-emerald-400"><FlashOn fontSize="medium" /></div>
                )}
              </div>
            ))}
            {chatbots.length === 0 && (
              <div className="py-20 text-center opacity-30">
                <SmartToy style={{ fontSize: 60 }} />
                <p className="text-[10px] font-black uppercase tracking-widest mt-4">Buffer Empty</p>
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT: NEURAL LOGIC BUILDER ── */}
        <div className="flex-1 flex flex-col gap-8 min-w-0">
          {!selectedBot ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-[4rem] border-4 border-dashed border-gray-100 p-20 text-center animate-fadeIn">
              <div className="w-32 h-32 bg-gray-50 rounded-[3rem] flex items-center justify-center text-gray-200 mb-10"><AccountTree style={{ fontSize: 80 }} /></div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-4">Neural Node Playground</h2>
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] max-w-sm mx-auto leading-relaxed">
                Inject a protocol sequence from the directory to begin reconfiguring the neural logic gate network.
              </p>
            </div>
          ) : (
            <div className="animate-fadeIn flex flex-col h-full">
              {/* Local Header */}
              <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm p-8 mb-8 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${selectedBot.is_active ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`}></div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">{selectedBot.name}</h2>
                  </div>
                  <div className="flex bg-gray-100 p-1 rounded-[1.25rem]">
                    <button onClick={() => setActiveTab('flow')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'flow' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400 hover:text-gray-700'}`}>Flow Map</button>
                    <button onClick={() => setActiveTab('test')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'test' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400 hover:text-gray-700'}`}>Simulator</button>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => toggleBot(selectedBot)} className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedBot.is_active ? 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white'}`}>
                    {selectedBot.is_active ? 'Halt Engine' : 'Ignite Engine'}
                  </button>
                  {activeTab === 'flow' && (
                    <button onClick={() => { setEditingNode(null); setShowNodeModal(true); }} className="px-8 py-3 bg-gray-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-gray-200 hover:scale-105 transition-all flex items-center gap-2">
                      <Add fontSize="small" /> Inject Node
                    </button>
                  )}
                </div>
              </div>

              {/* Operational Viewport */}
              <div className="flex-1 bg-gray-50/50 rounded-[4rem] border border-gray-100 p-10 overflow-auto custom-scrollbar">
                {activeTab === 'test' ? (
                  <div className="max-w-xl mx-auto h-[750px] animate-slideIn">
                    <ChatSimulator chatbot={selectedBot} flows={flows} />
                  </div>
                ) : (
                  <div className="space-y-12">
                    {/* Global Config Card */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                      <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 text-blue-50 group-hover:scale-110 transition-transform"><ChatBubble style={{ fontSize: 100 }} /></div>
                        <h3 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-4">Initial Greeting Phase</h3>
                        <p className="text-xl font-black text-gray-800 leading-relaxed italic relative z-10">"{selectedBot.welcome_message || '—not established—'}"</p>
                      </div>
                      <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 text-red-50 group-hover:scale-110 transition-transform"><HelpOutline style={{ fontSize: 100 }} /></div>
                        <h3 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-4">Neural Fallback Response</h3>
                        <p className="text-xl font-black text-gray-800 leading-relaxed italic relative z-10">"{selectedBot.fallback_message}"</p>
                      </div>
                    </div>

                    {/* Node Matrix */}
                    {flows.length === 0 ? (
                      <div className="bg-white rounded-[3.5rem] border-2 border-dashed border-gray-200 py-32 text-center">
                        <Bolt className="text-gray-100 mb-6" style={{ fontSize: 100 }} />
                        <h3 className="text-2xl font-black text-gray-900 tracking-tight">Zero Logic Gates Found</h3>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2 max-w-xs mx-auto">Initialize the first neural node to begin keyword pattern recognition.</p>
                        <button onClick={() => setShowNodeModal(true)} className="mt-10 px-10 py-4 bg-emerald-600 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-100">Establish First Node</button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8">
                        {flows.map(flow => (
                          <FlowNode key={flow.id} flow={flow} flows={flows} isRoot={flow.node_type === 'trigger'}
                            onEdit={f => { setEditingNode(f); setShowNodeModal(true); }}
                            onDelete={deleteNode} />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── MODALS ── */}

      {showBotModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-xl" onClick={() => setShowBotModal(false)}></div>
          <div className="relative bg-white rounded-[4rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-slideUp">
            <div className="px-12 py-10 bg-gray-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black tracking-tight leading-none mb-2">{editingBot ? 'Reconfigure Protocol' : 'Initial Protocol Ingest'}</h3>
                <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Automation Configuration Suite</p>
              </div>
              <button onClick={() => setShowBotModal(false)} className="p-3 text-white/40 hover:text-white transition-colors"><Close /></button>
            </div>
            <div className="p-12 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block ml-1">Protocol Authority Name *</label>
                <input value={botForm.name} onChange={e => setBotForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. CUSTOMER_CARE_A1" className="w-full bg-gray-50 border-none rounded-3xl px-8 py-5 text-sm font-black text-gray-800 outline-none focus:ring-4 focus:ring-emerald-500/5 shadow-inner" />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block ml-1">Welcome Sequence (Auto-Fire)</label>
                <textarea value={botForm.welcome_message} onChange={e => setBotForm(f => ({ ...f, welcome_message: e.target.value }))}
                  rows={3} placeholder="Neural output on first contact..." className="w-full bg-gray-50 border-none rounded-3xl px-8 py-5 text-sm font-black text-gray-800 outline-none focus:ring-4 focus:ring-emerald-500/5 shadow-inner resize-none" />
              </div>
              <div className="flex items-center justify-between bg-emerald-50/50 p-8 rounded-[2.5rem] border border-emerald-100">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner"><Bolt /></div>
                  <div>
                    <p className="text-sm font-black text-gray-800">Protocol Status</p>
                    <p className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest mt-1">Live Interface Engagement</p>
                  </div>
                </div>
                <button type="button" onClick={() => setBotForm(f => ({ ...f, is_active: !f.is_active }))}
                  className={`relative inline-flex h-8 w-16 items-center rounded-full transition-all ${botForm.is_active ? 'bg-emerald-500 shadow-lg shadow-emerald-100' : 'bg-gray-300'}`}>
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xl transition-all ${botForm.is_active ? 'translate-x-9' : 'translate-x-2'}`} />
                </button>
              </div>
            </div>
            <div className="p-10 bg-gray-50 border-t border-gray-100 flex gap-6">
              <button onClick={() => setShowBotModal(false)} className="flex-1 py-5 bg-white border border-gray-100 rounded-[2rem] text-[10px] font-black uppercase tracking-widest text-gray-500 hover:bg-gray-100 transition-all">Abort</button>
              <button onClick={saveBot} className="flex-1 py-5 bg-emerald-600 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all">Commit Sequence</button>
            </div>
          </div>
        </div>
      )}

      {showNodeModal && selectedBot && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-xl" onClick={() => setShowNodeModal(false)}></div>
          <div className="relative bg-white rounded-[4rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-slideUp">
            <div className="px-12 py-10 bg-indigo-600 text-white flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black tracking-tight leading-none mb-2">{editingNode ? 'Reconfigure Neural Gate' : 'Inject Logic Node'}</h3>
                <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">{selectedBot.name} Architecture</p>
              </div>
              <button onClick={() => setShowNodeModal(false)} className="p-3 text-white/40 hover:text-white transition-colors"><Close /></button>
            </div>
            <div className="p-12 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar">
              <NodeForm
                flows={flows}
                flow={editingNode}
                chatbotId={selectedBot.id}
                onSave={() => { setShowNodeModal(false); fetchFlows(selectedBot.id); setEditingNode(null); notify(editingNode ? 'Node Updated' : 'Node Injected'); }}
                onCancel={() => { setShowNodeModal(false); setEditingNode(null); }}
              />
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-slideIn { animation: slideIn .4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-slideUp { animation: slideUp .6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fadeIn { animation: fadeIn .8s ease-out; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #FDFDFF; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CBD5E1; }
      `}</style>
    </div>
  );
}

/* ── Flow Node Form ── */
const NodeForm = ({ flows, flow, chatbotId, onSave, onCancel }) => {
  const [form, setForm] = useState({
    name: flow?.name || '',
    node_type: flow?.node_type || 'trigger',
    trigger_keywords: flow?.trigger_keywords || '',
    message_content: flow?.message_content || '',
    api_endpoint: flow?.api_endpoint || '',
    api_method: flow?.api_method || 'GET',
    next_flow: flow?.next_flow || '',
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form, chatbot: chatbotId, next_flow: form.next_flow || null,
        position_x: flow?.position_x ?? Math.floor(Math.random() * 500),
        position_y: flow?.position_y ?? Math.floor(Math.random() * 400)
      };
      if (flow?.id) await api.put(`/whatsapp-marketing/chatbot-flows/${flow.id}/`, payload);
      else await api.post('/whatsapp-marketing/chatbot-flows/', payload);
      onSave();
    } catch { }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-10 pb-8">
      <div>
        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block ml-1">Logic Node Type Classification</label>
        <div className="grid grid-cols-3 gap-3">
          {Object.entries(NODE_TYPES).map(([type, conf]) => (
            <button key={type} type="button" onClick={() => set('node_type', type)}
              className={`p-5 rounded-[1.75rem] border-2 text-left transition-all relative overflow-hidden group
                ${form.node_type === type ? `${conf.bg} border-${conf.color}-400 shadow-xl shadow-${conf.color}-100` : 'border-gray-50 bg-gray-50/50 hover:bg-white hover:border-gray-100'}`}>
              <div className="absolute top-0 right-0 p-2 text-2xl opacity-10 group-hover:scale-110 transition-transform">{conf.icon}</div>
              <span className="text-xl relative z-10">{conf.icon}</span>
              <p className={`text-[10px] font-black uppercase tracking-widest mt-3 relative z-10 ${form.node_type === type ? conf.text : 'text-gray-400'}`}>{conf.label}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block ml-1">Nodal Designation *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)}
              placeholder="e.g. GREETING_ALPHA" className="w-full bg-gray-50 border-none rounded-[1.5rem] px-8 py-5 text-sm font-black text-gray-800 outline-none focus:ring-4 focus:ring-indigo-500/5 shadow-inner" required />
          </div>

          {form.node_type === 'trigger' && (
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block ml-1">Pattern Recognition Bits</label>
              <input value={form.trigger_keywords} onChange={e => set('trigger_keywords', e.target.value)}
                placeholder="hi, hello, start (csv)" className="w-full bg-gray-50 border-none rounded-[1.5rem] px-8 py-5 text-sm font-black text-gray-800 outline-none focus:ring-4 focus:ring-blue-500/5 shadow-inner" />
              <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mt-4 ml-2">Empty string = Global Catch-all Protocol</p>
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block ml-1">Sequential Connection</label>
            <div className="relative">
              <select value={form.next_flow} onChange={e => set('next_flow', e.target.value)}
                className="w-full bg-gray-50 border-none rounded-[1.5rem] px-8 py-5 text-sm font-black text-gray-800 outline-none focus:ring-4 focus:ring-purple-500/5 shadow-inner appearance-none cursor-pointer">
                <option value="">— END SEQUENCE —</option>
                {flows.filter(f => f.id !== flow?.id).map(f => (
                  <option key={f.id} value={f.id}>{f.name} ({f.node_type})</option>
                ))}
              </select>
              <KeyboardArrowDown className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" />
            </div>
          </div>

          {form.node_type === 'api_query' && (
            <div className="p-8 bg-orange-50/50 rounded-[2.5rem] border border-orange-100 space-y-4">
              <p className="text-[10px] font-black text-orange-700 uppercase tracking-widest">Interface Proxy Protocol</p>
              <div className="flex gap-2">
                <select value={form.api_method} onChange={e => set('api_method', e.target.value)} className="bg-white border rounded-xl px-2 py-2 text-[10px] font-black">
                  {['GET', 'POST', 'PUT'].map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <input value={form.api_endpoint} onChange={e => set('api_endpoint', e.target.value)} placeholder="https://endpoint-node..." className="flex-1 bg-white border border-orange-100 rounded-xl px-4 py-2 text-[10px] font-black" />
              </div>
            </div>
          )}
        </div>
      </div>

      {['message', 'question', 'api_query'].includes(form.node_type) && (
        <div>
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block ml-1">Neural Output Template</label>
          <textarea value={form.message_content} onChange={e => set('message_content', e.target.value)}
            rows={5} placeholder="Type the message to be transmitted via this node..." className="w-full bg-gray-50 border-none rounded-[2rem] px-8 py-6 text-sm font-black text-gray-800 outline-none focus:ring-4 focus:ring-emerald-500/5 shadow-inner resize-none" />
          {form.node_type === 'question' && (
            <div className="mt-4 px-6 py-3 bg-amber-50 text-amber-700 rounded-2xl flex items-center gap-3">
              <Tune style={{ fontSize: 16 }} />
              <p className="text-[10px] font-black uppercase tracking-widest">Logic will pause for client input before advancing sequence.</p>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-6 pt-4">
        <button type="button" onClick={onCancel} className="flex-1 py-5 bg-white border border-gray-100 rounded-[2rem] text-[10px] font-black uppercase tracking-widest text-gray-500 hover:bg-gray-100 transition-all">Abort Inject</button>
        <button type="button" onClick={handleSave} disabled={saving || !form.name} className="flex-1 py-5 bg-indigo-600 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:opacity-50">
          {saving ? 'INJECTING...' : flow?.id ? 'RECONFIGURE GATE' : 'IGNITE NODE'}
        </button>
      </div>
    </div>
  );
};
