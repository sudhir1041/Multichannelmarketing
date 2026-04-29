import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search, Send, AttachFile, MoreVert, Archive, PersonAdd,
  Label, Assignment, Image, Description, EmojiEmotions,
  SmartToy, RadioButtonChecked, Mic, VideoFile,
  DoneAll, Done, Schedule, Close, Check,
  VolumeUp, OpenInNew, Refresh, Download, WifiOff, Wifi
} from '@mui/icons-material';
import api, { API_BASE_URL } from '../../services/api';
import EmojiPicker from 'emoji-picker-react';

/* ─── WebSocket URL ─────────────────────────────────────────────────────────
   Production WebSocket — connects through Nginx/Daphne on internal.nurserynisarga.com
────────────────────────────────────────────────────────────────────────────── */
const getWsUrl = () => {
  const { hostname } = window.location;
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.');
  return isLocal ? `ws://${hostname}:8000/ws/whatsapp/` : 'wss://internal.nurserynisarga.com/ws/whatsapp/';
};


/* ─── helpers ─── */
const getMediaUrl = (path) => {
  if (!path) return '';
  // Force https to avoid mixed-content errors
  if (path.startsWith('http://')) return path.replace('http://', 'https://');
  if (path.startsWith('https://')) return path;
  try {
    const url = new URL(API_BASE_URL);
    return `${url.origin}${path.startsWith('/') ? path : '/' + path}`;
  } catch {
    return path;
  }
};

const fmtTime = (ts) => {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const fmtDate = (ts) => {
  if (!ts) return '';
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
};

/* ─── Status tick icons ─── */
function StatusTick({ status }) {
  if (status === 'read') return <DoneAll style={{ fontSize: 14 }} className="text-blue-400" />;
  if (status === 'delivered') return <DoneAll style={{ fontSize: 14 }} className="text-white/60" />;
  if (status === 'sent') return <Done style={{ fontSize: 14 }} className="text-white/60" />;
  return <Schedule style={{ fontSize: 14 }} className="text-white/40" />;
}

/* ─── Message bubble renderer ─── */
function MessageBubble({ msg }) {
  const isOut = msg.direction === 'outbound';
  const mediaUrl = getMediaUrl(msg.media_file);
  const [lightbox, setLightbox] = useState(null); // 'image' | 'video'

  const bubbleBase = `max-w-[72%] rounded-2xl px-3 py-2 shadow-sm relative text-[13.5px] leading-snug`;
  const bubbleColor = isOut
    ? 'bg-[#dcf8c6] text-gray-900 rounded-tr-sm'
    : 'bg-white text-gray-900 rounded-tl-sm';

  const handleDownload = async (e, url, filename) => {
    e.stopPropagation();
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl; a.download = filename;
      a.click(); URL.revokeObjectURL(blobUrl);
    } catch { window.open(url, '_blank'); }
  };

  const renderContent = () => {
    const type = msg.message_type;

    /* ── Image ── */
    if (type === 'image' && mediaUrl) {
      const filename = msg.media_filename || mediaUrl.split('/').pop() || 'image.jpg';
      return (
        <div>
          <div className="relative" style={{ width: 220 }}>
            <div className="absolute top-2 right-2 z-10">
              <button onClick={e => handleDownload(e, mediaUrl, filename)}
                className="w-7 h-7 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center transition-colors"
                title="Download">
                <Download style={{ fontSize: 14 }} className="text-white" />
              </button>
            </div>
            <img src={mediaUrl} alt="img"
              className="rounded-xl object-cover cursor-pointer"
              style={{ width: 220, height: 220 }}
              onClick={() => setLightbox('image')} />
          </div>
          {msg.content && <p className="mt-1 text-[13px]">{msg.content}</p>}
          {lightbox === 'image' && (
            <div className="fixed inset-0 bg-black/90 z-[9999] flex items-center justify-center"
              onClick={() => setLightbox(null)}>
              <button onClick={() => setLightbox(null)}
                className="absolute top-4 right-4 w-9 h-9 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center">
                <Close style={{ fontSize: 20 }} className="text-white" />
              </button>
              <button onClick={e => handleDownload(e, mediaUrl, filename)}
                className="absolute top-4 right-16 w-9 h-9 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center">
                <Download style={{ fontSize: 18 }} className="text-white" />
              </button>
              <img src={mediaUrl} alt="full"
                className="max-w-[90vw] max-h-[90vh] rounded-xl object-contain"
                onClick={e => e.stopPropagation()} />
            </div>
          )}
        </div>
      );
    }

    /* ── Video ── */
    if (type === 'video' && mediaUrl) {
      const filename = msg.media_filename || mediaUrl.split('/').pop() || 'video.mp4';
      return (
        <div>
          <div className="relative" style={{ width: 220 }}>
            <div className="absolute top-2 right-2 z-10">
              <button onClick={e => handleDownload(e, mediaUrl, filename)}
                className="w-7 h-7 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center transition-colors"
                title="Download">
                <Download style={{ fontSize: 14 }} className="text-white" />
              </button>
            </div>
            <div className="relative cursor-pointer" onClick={() => setLightbox('video')}>
              <video src={mediaUrl}
                className="rounded-xl object-cover pointer-events-none"
                style={{ width: 220, height: 220 }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center">
                  <div className="w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-l-[14px] border-l-white ml-1" />
                </div>
              </div>
            </div>
          </div>
          {msg.content && <p className="mt-1 text-[13px]">{msg.content}</p>}
          {lightbox === 'video' && (
            <div className="fixed inset-0 bg-black/90 z-[9999] flex items-center justify-center"
              onClick={() => setLightbox(null)}>
              <button onClick={() => setLightbox(null)}
                className="absolute top-4 right-4 w-9 h-9 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center">
                <Close style={{ fontSize: 20 }} className="text-white" />
              </button>
              <button onClick={e => handleDownload(e, mediaUrl, filename)}
                className="absolute top-4 right-16 w-9 h-9 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center">
                <Download style={{ fontSize: 18 }} className="text-white" />
              </button>
              <video src={mediaUrl} controls autoPlay
                className="max-w-[90vw] max-h-[90vh] rounded-xl"
                onClick={e => e.stopPropagation()} />
            </div>
          )}
        </div>
      );
    }

    /* ── Audio ── */
    if (type === 'audio') {
      if (mediaUrl) {
        return (
          <div className="flex items-center gap-2 py-1">
            <Mic style={{ fontSize: 20 }} className="text-gray-500 flex-shrink-0" />
            <audio controls className="h-8 max-w-[220px]" style={{ filter: 'invert(0)' }}>
              <source src={mediaUrl} type={msg.media_mime_type || 'audio/ogg'} />
            </audio>
          </div>
        );
      }
      return <span className="flex items-center gap-1 text-gray-500"><Mic style={{ fontSize: 16 }} /> Audio message</span>;
    }

    /* ── Document ── */
    if (type === 'document') {
      const fname = msg.media_filename || msg.content || 'Document';
      const ext = fname.split('.').pop()?.toUpperCase() || 'FILE';
      return (
        <a href={mediaUrl || '#'} target="_blank" rel="noreferrer"
          className="flex items-center gap-3 p-2 bg-black/5 rounded-xl hover:bg-black/10 transition-colors min-w-[200px]">
          <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center text-white text-[10px] font-black flex-shrink-0">
            {ext.slice(0, 4)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{fname}</p>
            <p className="text-[10px] text-gray-500">Tap to download</p>
          </div>
          <Download style={{ fontSize: 18 }} className="text-gray-500 flex-shrink-0" />
        </a>
      );
    }

    /* ── Interactive (button_reply / list_reply) ── */
    if (type === 'interactive') {
      return (
        <div>
          <p>{msg.content || '(interactive reply)'}</p>
          <span className="text-[10px] text-gray-400 italic">Button reply</span>
        </div>
      );
    }

    /* ── Button (quick reply response) ── */
    if (type === 'button') {
      return (
        <div>
          <p>{msg.content}</p>
          <span className="text-[10px] text-gray-400 italic">Quick reply</span>
        </div>
      );
    }

    /* ── Template ── */
    if (type === 'template') {
      return (
        <div className="space-y-1">
          {msg.content && <p>{msg.content}</p>}
          <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded font-medium">
            <Description style={{ fontSize: 11 }} /> Template
          </span>
        </div>
      );
    }

    /* ── Text (default) ── */
    return <p className="whitespace-pre-wrap break-words">{msg.content || <span className="text-gray-400 italic">(empty)</span>}</p>;
  };

  return (
    <div className={`flex ${isOut ? 'justify-end' : 'justify-start'} gap-2`}>
      {!isOut && (
        <div className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 self-end mb-4">
          {/* contact initial - rendered by parent */}
        </div>
      )}
      <div className={`${bubbleBase} ${bubbleColor}`}>
        {renderContent()}
        <div className={`flex items-center justify-end gap-1 mt-0.5 ${isOut ? 'text-gray-500' : 'text-gray-400'}`}>
          <span className="text-[10px]">{fmtTime(msg.timestamp || msg.created_at)}</span>
          {isOut && <StatusTick status={msg.status} />}
        </div>
      </div>
    </div>
  );
}

/* ─── Date separator ─── */
function DateSeparator({ label }) {
  return (
    <div className="flex items-center justify-center my-3">
      <span className="bg-[#e1f2fb] text-gray-600 text-[11px] font-medium px-3 py-1 rounded-full shadow-sm">
        {label}
      </span>
    </div>
  );
}

/* ─── Conversation list item ─── */
function ConvItem({ conv, selected, onClick }) {
  const name = conv.contact?.name || conv.contact?.phone || 'Unknown';
  const initial = (name[0] || '?').toUpperCase();
  const unread = conv.unread_count || 0;
  const ts = conv.last_message_at ? fmtTime(conv.last_message_at) : '';

  // Produce a human-readable last-message preview
  const rawMsg = conv.last_message || '';
  const lastMsg = (() => {
    if (!rawMsg) return '';
    const lower = rawMsg.toLowerCase();
    if (lower === 'image' || lower === 'photo') return '📷 Image';
    if (lower === 'video') return '🎥 Video';
    if (lower === 'audio message' || lower === 'audio') return '🎵 Audio';
    if (lower === 'document' || lower === 'sticker') return '📄 Document';
    return rawMsg;
  })();


  return (
    <div onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-gray-100 hover:bg-gray-50 transition-colors
        ${selected ? 'bg-[#f0fdf4]' : ''}`}>
      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-sm">
        {initial}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-sm text-gray-900 truncate">{name}</span>
          <span className={`text-[10px] flex-shrink-0 ${unread > 0 ? 'text-green-600 font-semibold' : 'text-gray-400'}`}>{ts}</span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p className="text-xs text-gray-500 truncate">{lastMsg || <span className="italic text-gray-300">No messages yet</span>}</p>
          {unread > 0 && (
            <span className="bg-green-500 text-white text-[10px] font-black rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 flex-shrink-0">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </div>
        {(conv.labels || conv.assigned_to) && (
          <div className="flex gap-1 mt-1">
            {conv.labels && <span className="text-[9px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100">{conv.labels}</span>}
            {conv.assigned_to && <span className="text-[9px] bg-gray-50 text-gray-500 px-1.5 py-0.5 rounded border border-gray-200">👤 Assigned</span>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main Inbox ─── */
const Inbox = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  // Modals
  const [showMenu, setShowMenu] = useState(false);
  const [showSaveContact, setShowSaveContact] = useState(false);
  const [showChatLabel, setShowChatLabel] = useState(false);
  const [showAssignAgent, setShowAssignAgent] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showResponseWindow, setShowResponseWindow] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaPreview, setMediaPreview] = useState(null); // { file, type, url, caption }
  const [sendingMedia, setSendingMedia] = useState(false);

  // Template
  const [templates, setTemplates] = useState([]);
  const [selectedTpl, setSelectedTpl] = useState(null);
  const [templateVars, setTemplateVars] = useState({});
  const [sendingTemplate, setSendingTemplate] = useState(false);

  // Bot
  const [botActive, setBotActive] = useState({});

  const [incomingToast, setIncomingToast] = useState(null);
  const prevConvRef = useRef({});
  const prevMsgCount = useRef(0);
  const messagesEndRef = useRef(null);
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  const quickReplies = [
    'Hello! How can we help you today? 😊',
    'Your order has been shipped! 🚀',
    'Thank you for reaching out. We\'ll respond shortly.',
    'Could you please share your order number?',
    'We\'re experiencing high volume — we\'ll reply within 24h.',
  ];

  /* ─── Sounds ─── */
  const playBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [[0, 880], [0.22, 1100]].forEach(([t, f]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.connect(g); g.connect(ctx.destination);
        osc.type = 'sine'; osc.frequency.value = f;
        g.gain.setValueAtTime(0, ctx.currentTime + t);
        g.gain.linearRampToValueAtTime(0.35, ctx.currentTime + t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.18);
        osc.start(ctx.currentTime + t); osc.stop(ctx.currentTime + t + 0.2);
      });
    } catch (_) { }
  };

  /* ─── Browser notification ─── */
  const pushNotif = (title, body) => {
    if (Notification.permission === 'granted')
      new Notification(title, { body, tag: 'wa-msg', renotify: true });
    else if (Notification.permission !== 'denied')
      Notification.requestPermission().then(p => p === 'granted' && pushNotif(title, body));
  };

  /* ─── Notification trigger ─── */
  const notify = (conv, msgText) => {
    const name = conv.contact?.name || conv.contact?.phone || 'WhatsApp';
    playBeep();
    pushNotif(`💬 ${name}`, msgText || conv.last_message || 'New message');
    setIncomingToast({ name, text: msgText || conv.last_message, id: conv.id, initial: (name[0] || '?').toUpperCase() });
    setTimeout(() => setIncomingToast(null), 6000);
  };

  const scrollBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollBottom(); }, [messages, scrollBottom]);

  /* ─── Fetch conversations ─── */
  const fetchConversations = useCallback(async () => {
    try {
      const resp = await api.get('/whatsapp-marketing/conversations/');
      const all = resp.results || [];

      // Detect new inbound
      all.forEach(c => {
        const prev = prevConvRef.current[c.id];
        if (prev !== undefined && c.unread_count > (prev.unread_count || 0) && c.unread_count > 0) {
          notify(c);
        }
      });
      const snap = {};
      all.forEach(c => { snap[c.id] = { unread_count: c.unread_count }; });
      prevConvRef.current = snap;

      // Sync bot_paused state from backend
      setBotActive(prev => {
        const next = { ...prev };
        all.forEach(c => {
          // Only set from backend if not already overridden locally
          if (next[c.id] === undefined) next[c.id] = !c.bot_paused;
        });
        return next;
      });

      let filtered = all;
      if (filter === 'unread') filtered = all.filter(c => c.unread_count > 0);
      if (filter === 'read') filtered = all.filter(c => c.unread_count === 0);
      if (filter === 'notes') filtered = all.filter(c => c.notes?.trim());

      setConversations(filtered);
    } catch (e) { console.error('fetchConversations:', e); }
  }, [filter]);

  /* ─── Fetch messages ─── */
  const fetchMessages = useCallback(async (convId) => {
    if (!convId) return;
    try {
      const resp = await api.get(`/whatsapp-marketing/messages/?conversation=${convId}`);
      const msgs = resp.results || [];
      if (msgs.length > prevMsgCount.current && prevMsgCount.current > 0) playBeep();
      prevMsgCount.current = msgs.length;
      setMessages(msgs);
      // Mark read
      await api.post(`/whatsapp-marketing/conversations/${convId}/mark_read/`).catch(() => { });
    } catch (e) { console.error('fetchMessages:', e); }
  }, []);

  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef(null);
  const wsReconnectRef = useRef(null);
  const wsFailCountRef = useRef(0);

  /* ─── WebSocket real-time connection ─── */
  const connectWS = useCallback(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    if (wsFailCountRef.current >= 3) return; // stop after 3 consecutive failures
    const url = `${getWsUrl()}?token=${token}`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      wsFailCountRef.current = 0;
      setWsConnected(true);
      if (wsReconnectRef.current) { clearTimeout(wsReconnectRef.current); wsReconnectRef.current = null; }
    };

    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'new_message') {
          const msg = data.message;
          setMessages(prev => {
            // Deduplicate by message_id
            if (prev.some(m => m.message_id && m.message_id === msg.message_id)) return prev;
            if (prev.some(m => m.id === msg.id)) return prev.map(m => m.id === msg.id ? msg : m);
            if (msg.direction === 'inbound') playBeep();
            return [...prev, msg];
          });
          // Update conversation last_message
          setConversations(prev => prev.map(c =>
            c.id === msg.conversation ? { ...c, last_message: msg.content || '(ℹ️ media)' } : c
          ));
        } else if (data.type === 'conversation_update') {
          const conv = data.conversation;
          setConversations(prev => {
            const exists = prev.find(c => c.id === conv.id);
            if (exists) return prev.map(c => c.id === conv.id ? { ...c, ...conv } : c);
            return [conv, ...prev];
          });
        } else if (data.type === 'message_update') {
          const msg = data.message_update;
          setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, ...msg } : m));
        }
      } catch (err) { console.error('WS parse error', err); }
    };

    ws.onerror = () => {}; // onclose handles everything

    ws.onclose = (e) => {
      setWsConnected(false);
      if (e.code !== 1000) {
        wsFailCountRef.current += 1;
        if (wsFailCountRef.current < 3) {
          wsReconnectRef.current = setTimeout(connectWS, 4000 * wsFailCountRef.current);
        }
      }
    };
  }, []);

  // Mount: connect WS, keep polling as fallback
  useEffect(() => {
    connectWS();
    return () => {
      if (wsReconnectRef.current) clearTimeout(wsReconnectRef.current);
      wsRef.current?.close(1000, 'unmount');
    };
  }, [connectWS]);

  /* ─── Conversation polling (backup + initial load) ─── */
  useEffect(() => {
    fetchConversations();
    const t = setInterval(fetchConversations, 10000);
    return () => clearInterval(t);
  }, [fetchConversations]);

  useEffect(() => {
    if (!selectedConv) return;
    prevMsgCount.current = 0;
    fetchMessages(selectedConv.id);
    const t = setInterval(() => fetchMessages(selectedConv.id), 5000);
    return () => clearInterval(t);
  }, [selectedConv, fetchMessages]);

  /* ─── Send text ─── */
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConv || sending) return;
    setSending(true);
    const optimistic = {
      id: `tmp_${Date.now()}`,
      direction: 'outbound',
      message_type: 'text',
      content: newMessage,
      status: 'pending',
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);
    setNewMessage('');
    setTimeout(scrollBottom, 50);
    try {
      await api.post('/whatsapp-marketing/messages/', {
        conversation: selectedConv.id,
        message_id: `msg_${Date.now()}`,
        direction: 'outbound',
        message_type: 'text',
        content: optimistic.content,
        status: 'sent',
      });
      await fetchMessages(selectedConv.id);
    } catch (e) {
      alert('Failed to send: ' + (e.message || 'Unknown error'));
      setMessages(prev => prev.filter(m => m.id !== optimistic.id));
    } finally { setSending(false); }
  };

  /* ─── Select file → show preview modal ─── */
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !selectedConv) return;
    const mtype = file.type.startsWith('image/') ? 'image'
      : file.type.startsWith('video/') ? 'video'
      : file.type.startsWith('audio/') ? 'audio' : 'document';
    const url = URL.createObjectURL(file);
    setMediaPreview({ file, type: mtype, url, caption: newMessage.trim() });
    setShowMediaPicker(false);
    e.target.value = null;
  };

  /* ─── Send previewed media ─── */
  const sendMediaPreview = async () => {
    if (!mediaPreview || !selectedConv || sendingMedia) return;
    const { file, type, caption } = mediaPreview;
    const formData = new FormData();
    formData.append('conversation', selectedConv.id);
    formData.append('message_id', `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
    formData.append('direction', 'outbound');
    formData.append('message_type', type);
    formData.append('media_file', file);
    formData.append('media_mime_type', file.type);
    formData.append('media_filename', file.name);
    formData.append('status', 'sent');
    if (caption) formData.append('content', caption);
    setSendingMedia(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/v1/whatsapp-marketing/messages/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }, // NO Content-Type — browser sets multipart boundary automatically
        body: formData,
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const msg = errData.detail || errData.message || Object.values(errData).flat().join(', ') || `Server error (${res.status})`;
        throw new Error(msg);
      }
      setNewMessage('');
      setMediaPreview(null);
      await fetchMessages(selectedConv.id);
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setSendingMedia(false);
    }
  };

  /* ─── Templates ─── */
  const openTemplatePicker = async () => {
    try {
      const res = await api.get('/whatsapp-marketing/templates/');
      setTemplates((res.results || []).filter(t => t.status === 'approved'));
    } catch (e) { console.error(e); }
    setSelectedTpl(null); setTemplateVars({});
    setShowTemplatePicker(true);
  };

  const extractVars = (text) => [...new Set((text?.match(/\{\{\d+\}\}/g) || []))];

  const sendTemplate = async () => {
    if (!selectedTpl || !selectedConv) return;
    setSendingTemplate(true);
    try {
      let body = selectedTpl.body || '';
      Object.entries(templateVars).forEach(([k, v]) => {
        body = body.replace(new RegExp(k.replace(/[{}]/g, '\\$&'), 'g'), v || k);
      });
      await api.post('/whatsapp-marketing/messages/', {
        conversation: selectedConv.id,
        message_id: `tmpl_${Date.now()}`,
        direction: 'outbound',
        message_type: 'template',
        content: body,
        status: 'sent',
      });
      setShowTemplatePicker(false);
      await fetchMessages(selectedConv.id);
    } catch (e) { alert('Failed: ' + e.message); }
    setSendingTemplate(false);
  };

  /* ─── Response window ─── */
  const getWindowStatus = (lastMsgAt) => {
    if (!lastMsgAt) return { label: 'Unknown', cls: 'bg-gray-100 text-gray-500' };
    const hrs = (Date.now() - new Date(lastMsgAt)) / 3600000;
    if (hrs < 24) return { label: `Active · ${Math.max(0, (24 - hrs)).toFixed(0)}h left`, cls: 'bg-green-100 text-green-700' };
    return { label: 'Expired', cls: 'bg-red-100 text-red-700' };
  };

  /* ─── Group messages by date ─── */
  const groupedMessages = (() => {
    const groups = [];
    let lastDate = null;
    messages.forEach(msg => {
      const d = fmtDate(msg.timestamp || msg.created_at);
      if (d !== lastDate) { groups.push({ type: 'date', label: d }); lastDate = d; }
      groups.push({ type: 'msg', msg });
    });
    return groups;
  })();

  const visibleConvs = conversations.filter(c =>
    c.contact?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.contact?.phone?.includes(searchQuery)
  );

  const winStatus = selectedConv ? getWindowStatus(selectedConv.last_message_at) : null;

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">

      {/* ───────────── LEFT: Conversation List ───────────── */}
      <div className={`
        ${selectedConv ? 'hidden md:flex' : 'flex'}
        w-full md:w-[320px] flex-shrink-0 bg-white border-r flex-col shadow-sm
      `}>
        {/* Header */}
        <div className="px-4 py-3 border-b bg-[#075E54] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-base">💬</div>
            <div>
              <span className="font-bold text-white text-sm">WhatsApp Inbox</span>
              <div className="flex items-center gap-1 mt-0.5">
                <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-400 animate-pulse' : 'bg-orange-400'}`} />
                <span className="text-[10px] text-white/60">{wsConnected ? 'Live' : 'Polling'}</span>
              </div>
            </div>
          </div>
          <button onClick={fetchConversations} className="text-white/70 hover:text-white p-1 rounded-full transition-colors" title="Refresh">
            <Refresh style={{ fontSize: 18 }} />
          </button>
        </div>

        {/* Filters */}
        <div className="px-3 pt-3 pb-2 flex gap-1.5 flex-wrap">
          {[['all', 'All'], ['unread', 'Unread'], ['read', 'Read'], ['notes', 'Notes']].map(([f, label]) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all
                ${filter === f ? 'bg-[#128C7E] text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" style={{ fontSize: 17 }} />
            <input type="text" placeholder="Search by name or phone…"
              className="w-full pl-9 pr-3 py-2 bg-gray-100 rounded-full text-sm outline-none focus:ring-2 focus:ring-green-300"
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {visibleConvs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm gap-2">
              <span className="text-4xl">💬</span>
              <p>{loading ? 'Loading…' : 'No conversations'}</p>
            </div>
          ) : (
            visibleConvs.map(conv => (
              <ConvItem key={conv.id} conv={conv}
                selected={selectedConv?.id === conv.id}
                onClick={() => setSelectedConv(conv)} />
            ))
          )}
        </div>
      </div>

      {/* ───────────── RIGHT: Chat Area ───────────── */}
      <div className={`
        ${selectedConv ? 'flex' : 'hidden md:flex'}
        flex-1 flex-col min-w-0 bg-[#efeae2]
      `}
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23c9bea8' fill-opacity='0.08'%3E%3Ccircle cx='20' cy='20' r='1'/%3E%3C/g%3E%3C/svg%3E\")" }}>

        {selectedConv ? (
          <>
            {/* Chat Header */}
            <div className="bg-[#075E54] px-4 py-3 flex items-center justify-between flex-shrink-0 shadow-sm">
              <div className="flex items-center gap-3">
                {/* Back button — mobile only */}
                <button
                  className="md:hidden p-1 text-white/80 hover:text-white mr-1"
                  onClick={() => setSelectedConv(null)}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 5l-7 7 7 7" />
                  </svg>
                </button>
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-base">
                  {(selectedConv.contact?.name || selectedConv.contact?.phone || '?')[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm leading-tight">
                    {selectedConv.contact?.name || selectedConv.contact?.phone}
                  </p>
                  <div className="flex items-center gap-2">
                    {selectedConv.contact?.phone && selectedConv.contact?.name && (
                      <p className="text-white/60 text-[11px]">{selectedConv.contact.phone}</p>
                    )}
                    {winStatus && (
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${winStatus.cls}`}>
                        {winStatus.label}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1" ref={menuRef}>
                <div className="relative">
                  <button onClick={() => setShowMenu(v => !v)}
                    className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                    <MoreVert style={{ fontSize: 20 }} />
                  </button>
                  {showMenu && (
                    <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden text-sm">
                      {[
                        [<PersonAdd style={{ fontSize: 16 }} />, 'Save Contact', () => setShowSaveContact(true)],
                        [<Label style={{ fontSize: 16 }} />, 'Chat Label', () => setShowChatLabel(true)],
                        [<Assignment style={{ fontSize: 16 }} />, 'Assign Agent', () => setShowAssignAgent(true)],
                        [<VolumeUp style={{ fontSize: 16 }} />, 'Response Window', () => setShowResponseWindow(true)],
                        [<Archive style={{ fontSize: 16 }} />, 'Archive Chat', async () => {
                          await api.post(`/whatsapp-marketing/conversations/${selectedConv.id}/archive/`);
                          setSelectedConv(null); fetchConversations();
                        }],
                      ].map(([icon, label, action]) => (
                        <button key={label} onClick={() => { action(); setShowMenu(false); }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-gray-700 transition-colors">
                          <span className="text-gray-400">{icon}</span> {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
              {groupedMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <span className="text-5xl mb-2">💬</span>
                  <p className="text-sm">No messages yet</p>
                </div>
              ) : (
                groupedMessages.map((item, idx) =>
                  item.type === 'date'
                    ? <DateSeparator key={`d-${idx}`} label={item.label} />
                    : <MessageBubble key={item.msg.id || idx} msg={item.msg} />
                )
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="bg-[#f0f2f5] px-3 py-2 flex-shrink-0 relative border-t border-gray-200">

              {/* Emoji Picker */}
              {showEmojiPicker && (
                <div className="absolute bottom-full mb-2 left-2 z-50 shadow-2xl rounded-xl">
                  <EmojiPicker reactionsDefaultOpen={false}
                    onEmojiClick={e => { setNewMessage(p => p + e.emoji); setShowEmojiPicker(false); }} />
                </div>
              )}

              {/* Quick Replies */}
              {showQuickReplies && (
                <div className="absolute bottom-full mb-2 left-14 z-50 bg-white border border-gray-200 shadow-xl rounded-xl w-72 max-h-60 overflow-y-auto">
                  <div className="px-4 py-2.5 border-b text-xs font-bold text-gray-600 bg-gray-50 flex items-center justify-between rounded-t-xl">
                    Quick Replies
                    <button onClick={() => setShowQuickReplies(false)} className="text-gray-400 hover:text-gray-600"><Close style={{ fontSize: 16 }} /></button>
                  </div>
                  {quickReplies.map((qr, i) => (
                    <div key={i} onClick={() => { setNewMessage(qr); setShowQuickReplies(false); inputRef.current?.focus(); }}
                      className="px-4 py-2.5 text-sm text-gray-700 hover:bg-green-50 cursor-pointer border-b border-gray-50 last:border-0 transition-colors">
                      {qr}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-1 md:gap-2">
                {/* Emoji */}
                <button onClick={() => setShowEmojiPicker(v => !v)}
                  className={`p-2 rounded-full transition-all ${showEmojiPicker ? 'text-yellow-500 bg-yellow-50' : 'text-gray-500 hover:text-yellow-500 hover:bg-yellow-50'}`}>
                  <EmojiEmotions style={{ fontSize: 20 }} />
                </button>

                {/* Attach / Media Picker */}
                <div className="relative">
                  <button onClick={() => setShowMediaPicker(v => !v)}
                    className={`p-2 rounded-full transition-all ${showMediaPicker ? 'text-blue-500 bg-blue-50' : 'text-gray-500 hover:text-blue-500 hover:bg-blue-50'}`}>
                    <AttachFile style={{ fontSize: 20 }} />
                  </button>
                  {showMediaPicker && (
                    <div className="absolute bottom-full mb-2 left-0 z-50 bg-white border border-gray-200 shadow-xl rounded-2xl overflow-hidden w-44">
                      <div className="px-4 py-2 border-b text-xs font-bold text-gray-500 bg-gray-50">Select Media</div>
                      <button onClick={() => document.getElementById('wa-image-input').click()}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-green-50 text-sm text-gray-700 transition-colors">
                        <Image style={{ fontSize: 18 }} className="text-green-500" /> Photo
                      </button>
                      <button onClick={() => document.getElementById('wa-video-input').click()}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-sm text-gray-700 transition-colors">
                        <VideoFile style={{ fontSize: 18 }} className="text-blue-500" /> Video
                      </button>
                      <button onClick={() => document.getElementById('wa-doc-input').click()}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-amber-50 text-sm text-gray-700 transition-colors">
                        <Description style={{ fontSize: 18 }} className="text-amber-500" /> Document
                      </button>
                    </div>
                  )}
                </div>

                {/* Quick replies — hidden on mobile */}
                <button onClick={() => setShowQuickReplies(v => !v)}
                  className={`hidden md:block p-2 rounded-full transition-all ${showQuickReplies ? 'text-green-600 bg-green-50' : 'text-gray-500 hover:text-green-500 hover:bg-green-50'}`}>
                  <RadioButtonChecked style={{ fontSize: 20 }} />
                </button>

                {/* Templates — hidden on mobile */}
                <button onClick={openTemplatePicker}
                  className="hidden md:block p-2 text-gray-500 hover:text-amber-500 hover:bg-amber-50 rounded-full transition-all">
                  <Description style={{ fontSize: 20 }} />
                </button>

                {/* Bot toggle */}
                <button
                  onClick={async () => {
                    const isActive = botActive[selectedConv.id];
                    const action = isActive ? 'pause_bot' : 'resume_bot';
                    try {
                      await api.post(`/whatsapp-marketing/conversations/${selectedConv.id}/${action}/`);
                      setBotActive(p => ({ ...p, [selectedConv.id]: !isActive }));
                    } catch (e) { console.error('Bot toggle failed', e); }
                  }}
                  title={botActive[selectedConv.id] ? 'Bot active — click to let agent take over' : 'Agent mode — click to re-enable bot'}
                  className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                    botActive[selectedConv.id]
                      ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                      : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                  }`}>
                  <SmartToy style={{ fontSize: 14 }} />
                  {botActive[selectedConv.id] ? 'Bot ON' : 'Agent'}
                </button>

                {/* Text input */}
                <input ref={inputRef} type="text"
                  placeholder="Type a message…"
                  className="flex-1 px-4 py-2.5 bg-white rounded-full text-sm outline-none shadow-sm border border-gray-200 focus:border-green-300 focus:ring-1 focus:ring-green-200"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} />

                {/* Send */}
                <button onClick={sendMessage} disabled={sending || !newMessage.trim()}
                  className="w-10 h-10 bg-[#128C7E] text-white rounded-full flex items-center justify-center hover:bg-[#075E54] transition-all shadow-sm disabled:opacity-40 flex-shrink-0">
                  {sending ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    : <Send style={{ fontSize: 18 }} />}
                </button>
              </div>
              <input id="wa-image-input" type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
              <input id="wa-video-input" type="file" className="hidden" accept="video/*" onChange={handleFileUpload} />
              <input id="wa-doc-input" type="file" className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.zip" onChange={handleFileUpload} />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500 gap-4">
            <div className="w-20 h-20 rounded-full bg-[#128C7E]/10 flex items-center justify-center">
              <span className="text-4xl">💬</span>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-700">WhatsApp Inbox</p>
              <p className="text-sm text-gray-400 mt-1">Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>

      {/* ───────────── MODALS ───────────── */}

      {/* Template Picker */}
      {showTemplatePicker && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden w-full max-w-3xl max-h-[90vh]">
            {/* Left list */}
            <div className="w-full md:w-72 border-b md:border-b-0 md:border-r flex flex-col flex-shrink-0 max-h-48 md:max-h-full">
              <div className="px-5 py-4 border-b bg-amber-50 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800 text-sm">📋 Send Template</h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">Choose an approved template</p>
                </div>
                <button onClick={() => setShowTemplatePicker(false)} className="text-gray-400 hover:text-gray-600"><Close style={{ fontSize: 18 }} /></button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {templates.length === 0
                  ? <div className="p-6 text-center text-gray-400 text-xs">No approved templates.<br />Create and get approval in the Templates page.</div>
                  : templates.map(t => (
                    <div key={t.id} onClick={() => { setSelectedTpl(t); setTemplateVars({}); }}
                      className={`px-4 py-3 border-b cursor-pointer hover:bg-amber-50 transition-colors ${selectedTpl?.id === t.id ? 'bg-amber-50 border-l-4 border-amber-400' : ''}`}>
                      <p className="font-semibold text-sm text-gray-800 capitalize">{t.name?.replace(/_/g, ' ')}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{t.category} · {t.language}</p>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{t.body}</p>
                    </div>
                  ))
                }
              </div>
            </div>
            {/* Right preview */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="px-5 py-4 border-b bg-gray-50 flex-shrink-0">
                <p className="text-sm font-bold text-gray-700">
                  {selectedTpl ? `Configure: ${selectedTpl.name?.replace(/_/g, ' ')}` : 'Select a template'}
                </p>
              </div>
              {selectedTpl ? (
                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                  {extractVars(selectedTpl.body).length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Fill Variables</p>
                      {extractVars(selectedTpl.body).map(v => (
                        <div key={v} className="mb-3">
                          <label className="text-xs text-gray-500 mb-1 block">Variable <code className="bg-gray-100 px-1 rounded">{v}</code></label>
                          <input value={templateVars[v] || ''} onChange={e => setTemplateVars(p => ({ ...p, [v]: e.target.value }))}
                            placeholder={`Value for ${v}`}
                            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-gray-50" />
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Preview */}
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">📱 Preview</p>
                    <div className="bg-[#e5ddd5] rounded-xl p-3">
                      <div className="bg-white rounded-xl rounded-tl-sm shadow-sm max-w-xs overflow-hidden">
                        {selectedTpl.header_content && (
                          <div className="bg-gray-50 px-3 py-2 border-b">
                            <p className="text-xs font-bold text-gray-700">{selectedTpl.header_content}</p>
                          </div>
                        )}
                        <div className="px-3 py-2">
                          <p className="text-sm text-gray-800 whitespace-pre-wrap">
                            {(() => {
                              let t = selectedTpl.body || '';
                              Object.entries(templateVars).forEach(([k, v]) => { t = t.replace(new RegExp(k.replace(/[{}]/g, '\\$&'), 'g'), v || k); });
                              return t;
                            })()}
                          </p>
                        </div>
                        {selectedTpl.footer && <p className="px-3 pb-2 text-[11px] text-gray-400">{selectedTpl.footer}</p>}
                        <div className="px-3 pb-1.5 text-right"><span className="text-[10px] text-gray-400">Now ✓✓</span></div>
                        {selectedTpl.buttons?.length > 0 && (
                          <div className="border-t divide-y">
                            {selectedTpl.buttons.map((b, i) => (
                              <div key={i} className="px-3 py-2 text-center text-xs text-[#128C7E] font-semibold">
                                {b.type === 'URL' && '🔗 '}{b.type === 'PHONE_NUMBER' && '📞 '}{b.text}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-400">
                  <div className="text-center"><span className="text-5xl block mb-2">📋</span><p className="text-sm">Choose a template</p></div>
                </div>
              )}
              {selectedTpl && (
                <div className="px-5 py-4 border-t bg-gray-50 flex justify-end gap-3 flex-shrink-0">
                  <button onClick={() => setShowTemplatePicker(false)} className="px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
                  <button onClick={sendTemplate} disabled={sendingTemplate}
                    className="px-6 py-2 bg-[#075E54] text-white rounded-lg text-sm font-semibold hover:bg-[#128C7E] disabled:opacity-50 flex items-center gap-2">
                    {sendingTemplate ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Sending…</> : '🚀 Send Template'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Save Contact Modal */}
      {showSaveContact && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-4">Save Contact</h3>
            <input id="sc-name" type="text" placeholder="Name" defaultValue={selectedConv?.contact?.name || ''}
              className="w-full px-4 py-2.5 border rounded-xl mb-3 text-sm outline-none focus:ring-2 focus:ring-green-300" />
            <input id="sc-email" type="email" placeholder="Email" defaultValue={selectedConv?.contact?.email || ''}
              className="w-full px-4 py-2.5 border rounded-xl mb-4 text-sm outline-none focus:ring-2 focus:ring-green-300" />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowSaveContact(false)} className="px-4 py-2 border rounded-xl text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={async () => {
                try {
                  await api.patch(`/whatsapp-marketing/contacts/${selectedConv.contact.id}/`, {
                    name: document.getElementById('sc-name').value,
                    email: document.getElementById('sc-email').value,
                  });
                  setShowSaveContact(false); fetchConversations();
                } catch { alert('Failed to save contact'); }
              }} className="px-4 py-2 bg-green-500 text-white rounded-xl text-sm font-semibold hover:bg-green-600">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Label Modal */}
      {showChatLabel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-4">Add Chat Label</h3>
            <input id="cl-label" type="text" placeholder="e.g. VIP, Pending, Urgent"
              defaultValue={selectedConv?.labels || ''}
              className="w-full px-4 py-2.5 border rounded-xl mb-4 text-sm outline-none focus:ring-2 focus:ring-blue-300" />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowChatLabel(false)} className="px-4 py-2 border rounded-xl text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={async () => {
                try {
                  await api.patch(`/whatsapp-marketing/conversations/${selectedConv.id}/`, { labels: document.getElementById('cl-label').value });
                  setShowChatLabel(false); fetchConversations();
                } catch { alert('Failed to add label'); }
              }} className="px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-semibold hover:bg-blue-600">Apply</button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Agent Modal */}
      {showAssignAgent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-4">Assign Agent</h3>
            <select id="aa-agent" className="w-full px-4 py-2.5 border rounded-xl mb-4 text-sm outline-none focus:ring-2 focus:ring-purple-300">
              <option value="">Select agent…</option>
              <option value={selectedConv?.admin}>Primary Admin</option>
            </select>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowAssignAgent(false)} className="px-4 py-2 border rounded-xl text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={async () => {
                const v = document.getElementById('aa-agent').value;
                if (!v) return;
                try {
                  await api.patch(`/whatsapp-marketing/conversations/${selectedConv.id}/`, { assigned_to: v });
                  setShowAssignAgent(false); fetchConversations();
                } catch { alert('Failed to assign'); }
              }} className="px-4 py-2 bg-purple-500 text-white rounded-xl text-sm font-semibold hover:bg-purple-600">Assign</button>
            </div>
          </div>
        </div>
      )}

      {/* Response Window Modal */}
      {showResponseWindow && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-3">Meta Response Window</h3>
            <p className="text-sm text-gray-600 mb-4 leading-relaxed">
              You have <strong>24 hours</strong> to reply to a user-initiated message for free. After that, you must use an approved template message.
            </p>
            {winStatus && (
              <div className={`px-4 py-3 rounded-xl text-sm font-semibold mb-4 ${winStatus.cls}`}>
                {winStatus.label}
              </div>
            )}
            <a href="https://developers.facebook.com/docs/whatsapp/overview/conversation-categories" target="_blank" rel="noreferrer"
              className="flex items-center gap-1 text-xs text-blue-600 hover:underline mb-4">
              <OpenInNew style={{ fontSize: 12 }} /> Learn about conversation categories
            </a>
            <div className="flex justify-end">
              <button onClick={() => setShowResponseWindow(false)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm hover:bg-gray-200">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Incoming Toast */}
      {incomingToast && (
        <div className="fixed bottom-6 right-6 z-[9999] flex items-start gap-3 bg-white border border-green-200 shadow-2xl rounded-2xl px-4 py-3 w-80"
          style={{ animation: 'slideInRight 0.3s ease-out' }}
          onClick={() => {
            const c = conversations.find(c => c.id === incomingToast.id);
            if (c) setSelectedConv(c);
            setIncomingToast(null);
          }}>
          <div className="w-11 h-11 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {incomingToast.initial}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-0.5">
              <span className="font-bold text-gray-800 text-sm">{incomingToast.name}</span>
              <span className="text-[10px] text-gray-400">now</span>
            </div>
            <p className="text-xs text-gray-600 truncate">{incomingToast.text}</p>
            <span className="text-[10px] text-green-600 font-medium mt-1 block">Tap to open →</span>
          </div>
          <button onClick={e => { e.stopPropagation(); setIncomingToast(null); }}
            className="text-gray-300 hover:text-gray-600 flex-shrink-0 ml-1">
            <Close style={{ fontSize: 16 }} />
          </button>
        </div>
      )}

      {/* Media Preview Modal */}
      {mediaPreview && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b flex items-center justify-between bg-gray-50">
              <h3 className="font-bold text-gray-800 text-sm">
                {mediaPreview.type === 'video' ? '🎥 Send Video' : mediaPreview.type === 'image' ? '🖼️ Send Photo' : '📄 Send Document'}
              </h3>
              <button onClick={() => { setMediaPreview(null); URL.revokeObjectURL(mediaPreview.url); }}
                className="text-gray-400 hover:text-gray-600"><Close style={{ fontSize: 18 }} /></button>
            </div>
            <div className="p-4">
              {mediaPreview.type === 'video' && (
                <video src={mediaPreview.url} controls className="w-full rounded-xl max-h-64 bg-black mb-3" />
              )}
              {mediaPreview.type === 'image' && (
                <img src={mediaPreview.url} alt="preview" className="w-full rounded-xl max-h-64 object-contain bg-gray-100 mb-3" />
              )}
              {mediaPreview.type === 'document' && (
                <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl mb-3">
                  <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center text-white text-[10px] font-black flex-shrink-0">
                    {mediaPreview.file.name.split('.').pop().toUpperCase().slice(0, 4)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{mediaPreview.file.name}</p>
                    <p className="text-xs text-gray-400">{(mediaPreview.file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              )}
              <input
                type="text"
                placeholder="Add a caption…"
                value={mediaPreview.caption}
                onChange={e => setMediaPreview(p => ({ ...p, caption: e.target.value }))}
         
                className="w-full px-4 py-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-300" />
            </div>
            <div className="px-5 py-4 border-t bg-gray-50 flex justify-end gap-3">
              <button onClick={() => { setMediaPreview(null); URL.revokeObjectURL(mediaPreview.url); }}
                className="px-4 py-2 border rounded-xl text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
              <button onClick={sendMediaPreview} disabled={sendingMedia}
                className="px-6 py-2 bg-[#075E54] text-white rounded-xl text-sm font-semibold hover:bg-[#128C7E] flex items-center gap-2 disabled:opacity-50">
                {sendingMedia
                  ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Uploading…</>
                  : <><Send style={{ fontSize: 16 }} /> Send</>}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(110%); opacity: 0; }
          to   { transform: translateX(0);   opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Inbox;
