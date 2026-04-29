import React, { useState, useEffect, useCallback, useRef } from 'react';
import ReactFlow, {
  MiniMap, Controls, Background, Panel,
  useNodesState, useEdgesState, addEdge,
  MarkerType, getBezierPath,
  BaseEdge, EdgeLabelRenderer,
  Handle, Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import {
  Add, Edit, Delete, Close, SmartToy, AccountTree,
  FlashOn, MessageOutlined, QuestionAnswer, CallSplit,
  Adjust, Api, CheckCircle, Save, Refresh,
  ArrowBack, ChevronRight, KeyboardArrowDown,
} from '@mui/icons-material';
import api from '../../services/api';

/* ══════════════════════════════════════════════════════
   NODE TYPE CONFIG
══════════════════════════════════════════════════════ */
const NODE_CONF = {
  trigger:   { label: 'Trigger',   emoji: '⚡', grad: 'from-blue-500 to-blue-600',    border: '#3B82F6', bg: '#EFF6FF', text: '#1D4ED8'   },
  message:   { label: 'Message',   emoji: '💬', grad: 'from-green-500 to-emerald-600', border: '#10B981', bg: '#ECFDF5', text: '#065F46'   },
  question:  { label: 'Question',  emoji: '❓', grad: 'from-amber-500 to-yellow-500',  border: '#F59E0B', bg: '#FFFBEB', text: '#92400E'   },
  condition: { label: 'Condition', emoji: '🔀', grad: 'from-purple-500 to-violet-600', border: '#A855F7', bg: '#FAF5FF', text: '#6B21A8'   },
  action:    { label: 'Action',    emoji: '🎯', grad: 'from-rose-500 to-red-600',      border: '#EF4444', bg: '#FFF1F2', text: '#9F1239'   },
  api_query: { label: 'API Query', emoji: '🔌', grad: 'from-orange-500 to-amber-600',  border: '#F97316', bg: '#FFF7ED', text: '#9A3412'   },
};
const nc = (t) => NODE_CONF[t] || NODE_CONF.message;

/* ══════════════════════════════════════════════════════
   CUSTOM NODE RENDERER
══════════════════════════════════════════════════════ */
const FlowNodeComponent = ({ data, selected }) => {
  const { flow, onEdit, onDelete } = data;
  const c = nc(flow.node_type);
  return (
    <div
      style={{
        border: `2px solid ${selected ? '#16a34a' : c.border}`,
        background: c.bg,
        borderRadius: 14,
        minWidth: 210,
        maxWidth: 240,
        boxShadow: selected
          ? '0 0 0 3px rgba(22,163,74,0.3), 0 4px 12px rgba(0,0,0,0.12)'
          : '0 2px 8px rgba(0,0,0,0.08)',
        transition: 'box-shadow 0.2s, border-color 0.2s',
        fontFamily: 'Inter, system-ui, sans-serif',
        position: 'relative'
      }}
    >
      {/* ReactFlow handles */}
      <Handle type="target" position={Position.Left} style={{ left: -6, top: '50%', background: c.border, border: '2px solid white', width: 12, height: 12, borderRadius: '50%' }} />
      <Handle type="source" position={Position.Right} style={{ right: -6, top: '50%', background: c.border, border: '2px solid white', width: 12, height: 12, borderRadius: '50%' }} />

      {/* Header strip */}
      <div
        style={{ background: `linear-gradient(135deg, ${c.border}, ${c.border}cc)`, borderRadius: '12px 12px 0 0', padding: '8px 12px' }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-1.5">
          <span style={{ fontSize: 14 }}>{c.emoji}</span>
          <span style={{ fontSize: 10, fontWeight: 800, color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{c.label}</span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(flow); }}
            style={{ background: 'rgba(255,255,255,0.25)', border: 'none', borderRadius: 6, padding: '2px 5px', cursor: 'pointer', color: 'white' }}
          >
            <Edit style={{ fontSize: 11 }} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(flow.id); }}
            style={{ background: 'rgba(255,255,255,0.25)', border: 'none', borderRadius: 6, padding: '2px 5px', cursor: 'pointer', color: 'white' }}
          >
            <Delete style={{ fontSize: 11 }} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '10px 12px' }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0, lineHeight: 1.3 }}>{flow.name}</p>

        {flow.trigger_keywords && (
          <div style={{ marginTop: 6, background: 'rgba(0,0,0,0.05)', borderRadius: 6, padding: '4px 8px' }}>
            <p style={{ fontSize: 10, color: '#6B7280', margin: 0, fontFamily: 'monospace' }}>
              🔑 {flow.trigger_keywords.length > 45 ? flow.trigger_keywords.slice(0, 45) + '…' : flow.trigger_keywords}
            </p>
          </div>
        )}

        {flow.message_content && (
          <div style={{ marginTop: 6, background: 'rgba(0,0,0,0.05)', borderRadius: 6, padding: '4px 8px' }}>
            <p style={{ fontSize: 10, color: '#374151', margin: 0, fontStyle: 'italic', lineHeight: 1.4 }}>
              "{flow.message_content.length > 60 ? flow.message_content.slice(0, 60) + '…' : flow.message_content}"
            </p>
          </div>
        )}

        {flow.api_endpoint && (
          <div style={{ marginTop: 6, background: 'rgba(249,115,22,0.08)', borderRadius: 6, padding: '4px 8px' }}>
            <p style={{ fontSize: 9, color: '#9A3412', margin: 0, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {flow.api_method} {flow.api_endpoint}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const nodeTypes = { flowNode: FlowNodeComponent };

/* ══════════════════════════════════════════════════════
   CUSTOM EDGE with DELETE button
══════════════════════════════════════════════════════ */
const DeletableEdge = ({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, markerEnd, style }) => {
  const [edgePath, labelX, labelY] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });
  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <div
          style={{ position: 'absolute', transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`, pointerEvents: 'all' }}
          className="nodrag nopan"
        >
          <button
            onClick={() => data?.onDelete(id)}
            style={{ background: '#EF4444', color: 'white', border: 'none', borderRadius: '50%', width: 18, height: 18, fontSize: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }}
          >✕</button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
};

const edgeTypes = { deletable: DeletableEdge };

/* ══════════════════════════════════════════════════════
   NODE FORM (slide-in panel)
══════════════════════════════════════════════════════ */
const NodePanel = ({ flow, flows, chatbotId, onSave, onCancel }) => {
  const [form, setForm] = useState({
    name:             flow?.name             || '',
    node_type:        flow?.node_type        || 'trigger',
    trigger_keywords: flow?.trigger_keywords || '',
    message_content:  flow?.message_content  || '',
    api_endpoint:     flow?.api_endpoint     || '',
    api_method:       flow?.api_method       || 'GET',
    next_flow:        flow?.next_flow        || '',
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const c = nc(form.node_type);

  const save = async () => {
    if (!form.name) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        chatbot: chatbotId,
        next_flow: form.next_flow || null,
        api_endpoint: form.api_endpoint?.trim() || '',
        position_x: Math.round(flow?.position_x ?? (100 + Math.random() * 400)),
        position_y: Math.round(flow?.position_y ?? (100 + Math.random() * 300)),
        api_headers: form.api_headers || flow?.api_headers || {},
        api_body: form.api_body || flow?.api_body || {},
        response_mapping: form.response_mapping || flow?.response_mapping || {},
        conditions: form.conditions || flow?.conditions || {},
      };
      
      console.log('Saving flow node:', payload);

      if (flow?.id) await api.put(`/whatsapp-marketing/chatbot-flows/${flow.id}/`, payload);
      else           await api.post('/whatsapp-marketing/chatbot-flows/', payload);
      onSave();
    } catch(e) { 
      console.error('Flow save error:', e);
      alert('Failed to save: ' + (e.message || 'Unknown error. Check console for details.')); 
    }
    finally { setSaving(false); }
  };

  return (
    <div style={{ width: 320, background: 'white', borderLeft: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Panel Header */}
      <div style={{ background: `linear-gradient(135deg, ${c.border}, ${c.border}cc)`, padding: '16px 20px', flexShrink: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <p style={{ color: 'white', fontWeight: 800, fontSize: 15, margin: 0 }}>
              {c.emoji} {flow?.id ? 'Edit Node' : 'Add Node'}
            </p>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, margin: '2px 0 0' }}>{c.label} type</p>
          </div>
          <button onClick={onCancel} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 8, padding: '4px', cursor: 'pointer', color: 'white' }}>
            <Close style={{ fontSize: 18 }} />
          </button>
        </div>
      </div>

      {/* Form Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Node Type Grid */}
        <div>
          <label style={{ fontSize: 10, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 8 }}>Node Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
            {Object.entries(NODE_CONF).map(([type, conf]) => (
              <button key={type} type="button" onClick={() => set('node_type', type)}
                style={{
                  border: `2px solid ${form.node_type === type ? conf.border : '#E5E7EB'}`,
                  background: form.node_type === type ? conf.bg : 'white',
                  borderRadius: 10, padding: '8px 4px', cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                  transition: 'all 0.15s',
                }}>
                <span style={{ fontSize: 16 }}>{conf.emoji}</span>
                <span style={{ fontSize: 9, fontWeight: 700, color: form.node_type === type ? conf.text : '#6B7280' }}>{conf.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div>
          <label style={{ fontSize: 10, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Node Name *</label>
          <input value={form.name} onChange={e => set('name', e.target.value)}
            placeholder="e.g., Welcome, Ask Name, Send Offer…"
            style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #E5E7EB', borderRadius: 10, fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
            onFocus={e => e.target.style.borderColor = c.border}
            onBlur={e => e.target.style.borderColor = '#E5E7EB'}
          />
        </div>

        {/* Trigger Keywords */}
        {form.node_type === 'trigger' && (
          <div>
            <label style={{ fontSize: 10, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Trigger Keywords</label>
            <input value={form.trigger_keywords} onChange={e => set('trigger_keywords', e.target.value)}
              placeholder="hi, hello, start, help (comma-separated)"
              style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #E5E7EB', borderRadius: 10, fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'monospace' }} />
            <p style={{ fontSize: 10, color: '#9CA3AF', margin: '4px 0 0' }}>Leave empty to match any message (catch-all)</p>
            {form.trigger_keywords && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                {form.trigger_keywords.split(',').filter(k => k.trim()).map((kw, i) => (
                  <span key={i} style={{ background: '#DBEAFE', color: '#1D4ED8', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999 }}>{kw.trim()}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Message Content */}
        {['message', 'question', 'action', 'api_query', 'condition'].includes(form.node_type) && (
          <div>
            <label style={{ fontSize: 10, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>
              {form.node_type === 'question' ? 'Question to Ask' : form.node_type === 'api_query' ? 'Response Template' : 'Message'}
            </label>
            <textarea
              value={form.message_content} onChange={e => set('message_content', e.target.value)}
              rows={4}
              placeholder={
                form.node_type === 'question'  ? "What is your name? Please type your reply."  :
                form.node_type === 'api_query' ? "Your order {{order_id}} is {{status}}"        :
                form.node_type === 'condition' ? "Condition description or message if matched"  :
                "Type the message to send to the user…"
              }
              style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #E5E7EB', borderRadius: 10, fontSize: 13, outline: 'none', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.5 }}
            />
            {form.node_type === 'question' && (
              <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 8, padding: '6px 10px', marginTop: 6 }}>
                <p style={{ fontSize: 10, color: '#92400E', margin: 0 }}>💡 Bot waits for user reply, then advances to Next Node</p>
              </div>
            )}
          </div>
        )}

        {/* API Config */}
        {form.node_type === 'api_query' && (
          <div style={{ background: '#FFF7ED', border: '1.5px solid #FED7AA', borderRadius: 12, padding: 12 }}>
            <p style={{ fontSize: 10, fontWeight: 800, color: '#9A3412', margin: '0 0 10px', textTransform: 'uppercase' }}>🔌 API Endpoint</p>
            <div style={{ display: 'flex', gap: 6 }}>
              <select value={form.api_method} onChange={e => set('api_method', e.target.value)}
                style={{ width: 70, padding: '8px 4px', border: '1.5px solid #E5E7EB', borderRadius: 8, fontSize: 12, outline: 'none', background: 'white' }}>
                {['GET','POST','PUT','PATCH'].map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <input value={form.api_endpoint} onChange={e => set('api_endpoint', e.target.value)}
                placeholder="https://api.example.com/check/{{user_input}}"
                style={{ flex: 1, padding: '8px 10px', border: '1.5px solid #E5E7EB', borderRadius: 8, fontSize: 11, outline: 'none', fontFamily: 'monospace' }} />
            </div>
            <p style={{ fontSize: 9, color: '#C2410C', margin: '6px 0 0' }}>
              Use <code style={{ background: '#FEE2E2', padding: '1px 4px', borderRadius: 4 }}>{'{{user_input}}'}</code> to pass user's message to API
            </p>
          </div>
        )}

        {/* Next Flow */}
        <div>
          <label style={{ fontSize: 10, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Next Node <span style={{ fontWeight: 400, color: '#9CA3AF' }}>(optional)</span></label>
          <select value={form.next_flow} onChange={e => set('next_flow', e.target.value)}
            style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #E5E7EB', borderRadius: 10, fontSize: 13, outline: 'none', background: 'white', boxSizing: 'border-box' }}>
            <option value="">— End conversation —</option>
            {(flows || []).filter(f => f.id !== flow?.id).map(f => (
              <option key={f.id} value={f.id}>{nc(f.node_type).emoji} {f.name} ({f.node_type})</option>
            ))}
          </select>
          <p style={{ fontSize: 10, color: '#9CA3AF', margin: '4px 0 0' }}>Or drag-connect nodes on the canvas</p>
        </div>
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #F3F4F6', padding: '14px 20px', display: 'flex', gap: 10, flexShrink: 0, background: '#FAFAFA' }}>
        <button onClick={onCancel}
          style={{ flex: 1, padding: '10px', border: '1.5px solid #E5E7EB', borderRadius: 10, background: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer', color: '#6B7280' }}>
          Cancel
        </button>
        <button onClick={save} disabled={saving || !form.name}
          style={{ flex: 1, padding: '10px', border: 'none', borderRadius: 10, background: saving || !form.name ? '#9CA3AF' : c.border, color: 'white', fontSize: 13, fontWeight: 700, cursor: saving || !form.name ? 'not-allowed' : 'pointer', boxShadow: saving ? 'none' : `0 3px 10px ${c.border}66` }}>
          {saving ? '⏳ Saving…' : flow?.id ? '✅ Update' : '➕ Add Node'}
        </button>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════
   MAIN CHATBOT FLOW PAGE
   Fixed: Height/Width for React Flow + Payload Sanitization
══════════════════════════════════════════════════════ */
export default function ChatbotFlowPage() {
  const [chatbots, setChatbots]         = useState([]);
  const [selectedBot, setSelectedBot]   = useState(null);
  const [flows, setFlows]               = useState([]);
  const [loadingBots, setLoadingBots]   = useState(true);
  const [loadingFlow, setLoadingFlow]   = useState(false);
  const [saved, setSaved]               = useState(false);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Panel state
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingNode, setEditingNode] = useState(null);   // null = new node

  /* ── Fetch chatbots ── */
  const fetchBots = useCallback(async () => {
    setLoadingBots(true);
    try {
      const r = await api.get('/whatsapp-marketing/chatbots/');
      const bots = r.results || (Array.isArray(r) ? r : []);
      setChatbots(bots);
      if (bots.length > 0 && !selectedBot) setSelectedBot(bots[0]);
    } catch(e) { console.error(e); }
    finally { setLoadingBots(false); }
  }, [selectedBot]);

  useEffect(() => { fetchBots(); }, []);

  /* ── Fetch flows for selected bot ── */
  const fetchFlows = useCallback(async (botId) => {
    if (!botId) return;
    setLoadingFlow(true);
    try {
      const r = await api.get(`/whatsapp-marketing/chatbot-flows/?chatbot=${botId}`);
      const list = r.results || (Array.isArray(r) ? r : []);
      setFlows(list);
      buildGraph(list);
    } catch(e) { console.error(e); }
    finally { setLoadingFlow(false); }
  }, []);

  useEffect(() => {
    if (selectedBot) fetchFlows(selectedBot.id);
    else { setFlows([]); setNodes([]); setEdges([]); }
  }, [selectedBot]);

  /* ── Build ReactFlow graph ── */
  const buildGraph = (list) => {
    // Auto-layout if no positions saved
    const triggers      = list.filter(f => f.node_type === 'trigger');
    const others        = list.filter(f => f.node_type !== 'trigger');

    const positioned = list.map(f => {
      let x = f.position_x, y = f.position_y;
      if (!x && !y) {
        if (f.node_type === 'trigger') {
          x = 60;
          y = 80 + triggers.indexOf(f) * 180;
        } else {
          x = 400 + Math.floor(others.indexOf(f) / 3) * 260;
          y = 80 + (others.indexOf(f) % 3) * 180;
        }
      }
      return { ...f, position_x: x, position_y: y };
    });

    const newNodes = positioned.map(f => ({
      id: String(f.id),
      type: 'flowNode',
      position: { x: f.position_x, y: f.position_y },
      data: {
        flow: f,
        onEdit: (fl) => { setEditingNode(fl); setPanelOpen(true); },
        onDelete: handleDeleteNode,
      },
    }));

    const newEdges = positioned
      .filter(f => f.next_flow)
      .map(f => ({
        id: `e${f.id}-${f.next_flow}`,
        source: String(f.id),
        target: String(f.next_flow),
        type: 'deletable',
        animated: true,
        style: { stroke: nc(f.node_type).border, strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: nc(f.node_type).border },
        data: { onDelete: handleDeleteEdge },
      }));

    setNodes(newNodes);
    setEdges(newEdges);
  };

  /* ── Node drag stop → save position ── */
  const onNodeDragStop = useCallback((event, node) => {
    api.patch(`/whatsapp-marketing/chatbot-flows/${node.id}/`, {
      position_x: Math.round(node.position.x),
      position_y: Math.round(node.position.y),
    }).catch(() => {});
  }, []);

  /* ── Connect two nodes ── */
  const onConnect = useCallback((params) => {
    const src = flows.find(f => String(f.id) === params.source);
    if (src) {
      api.patch(`/whatsapp-marketing/chatbot-flows/${src.id}/`, {
        next_flow: parseInt(params.target),
      }).then(() => fetchFlows(selectedBot?.id)).catch(console.error);
    }
    setEdges(eds => addEdge({
      ...params,
      type: 'deletable',
      animated: true,
      style: { stroke: src ? nc(src.node_type).border : '#6B7280', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed },
      data: { onDelete: handleDeleteEdge },
    }, eds));
  }, [flows, selectedBot, setEdges]);

  /* ── Delete edge → clear next_flow ── */
  const handleDeleteEdge = useCallback(async (edgeId) => {
    const parts = edgeId.replace(/^e/, '').split('-');
    const sourceNodeId = parts[0];
    try {
      await api.patch(`/whatsapp-marketing/chatbot-flows/${sourceNodeId}/`, { next_flow: null });
      setEdges(eds => eds.filter(e => e.id !== edgeId));
      fetchFlows(selectedBot?.id);
    } catch(e) { console.error(e); }
  }, [selectedBot, setEdges]);

  /* ── Delete node ── */
  const handleDeleteNode = useCallback(async (flowId) => {
    if (!window.confirm('Delete this flow node?')) return;
    try {
      await api.delete(`/whatsapp-marketing/chatbot-flows/${flowId}/`);
      fetchFlows(selectedBot?.id);
    } catch(e) { console.error(e); }
  }, [selectedBot]);

  /* ── Save (re-fetch + flash) ── */
  const handleSaved = async () => {
    setPanelOpen(false);
    setEditingNode(null);
    await fetchFlows(selectedBot?.id);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  /* ─── Minimap node color ─── */
  const minimapColor = (node) => {
    const f = node.data?.flow;
    return f ? nc(f.node_type).border : '#9CA3AF';
  };

  /* ══════════════════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════════════════ */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', background: '#F9FAFB', borderRadius: 24, overflow: 'hidden', border: '1px solid #E5E7EB', boxShadow: '0 10px 30px rgba(0,0,0,0.04)' }}>

      {/* ── Top Bar ── */}
      <div style={{ background: 'white', borderBottom: '1px solid #E5E7EB', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
        <div style={{ width: 44, height: 44, background: '#F0FDF4', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AccountTree style={{ color: '#16a34a', fontSize: 24 }} />
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: 0, fontSize: 20, fontBlack: 900, color: '#111827', letterSpacing: '-0.02em' }}>Chatbot Flow Studio</h1>
          <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Design Intuitive Conversation Journeys</p>
        </div>

        {/* Bot Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#F8FAFC', padding: '6px 12px', borderRadius: 16, border: '1px solid #E2E8F0' }}>
          <SmartToy style={{ color: '#64748B', fontSize: 20 }} />
          <select
            value={selectedBot?.id || ''}
            onChange={e => {
              const bot = chatbots.find(b => String(b.id) === e.target.value);
              setSelectedBot(bot || null);
            }}
            style={{ padding: '6px 4px', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700, outline: 'none', background: 'transparent', cursor: 'pointer', minWidth: 160, color: '#1E293B' }}
          >
            <option value="">— Choose Identity —</option>
            {chatbots.map(b => (
              <option key={b.id} value={b.id}>
                {b.is_active ? '🟢' : '⚪'} {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Add Node */}
        <button
          onClick={() => { setEditingNode(null); setPanelOpen(true); }}
          disabled={!selectedBot}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: selectedBot ? '#16a34a' : '#CBD5E1', color: 'white', border: 'none', borderRadius: 16, fontWeight: 800, fontSize: 13, cursor: selectedBot ? 'pointer' : 'not-allowed', boxShadow: selectedBot ? '0 8px 20px rgba(22,163,74,0.25)' : 'none', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
          className="hover:scale-[1.02] active:scale-95"
        >
          <Add style={{ fontSize: 18 }} /> Initial Node
        </button>

        {/* Refresh */}
        <button onClick={() => fetchFlows(selectedBot?.id)} disabled={!selectedBot}
          title="Refresh Studio"
          style={{ width: 44, height: 44, background: 'white', border: '1px solid #E2E8F0', borderRadius: 14, cursor: 'pointer', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
          className="hover:bg-slate-50 hover:text-slate-900"
        >
          <Refresh style={{ fontSize: 20 }} />
        </button>

        {/* Save indicator */}
        {saved && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#16a34a', fontWeight: 800, fontSize: 12, background: '#F0FDF4', padding: '10px 16px', borderRadius: 12, border: '1px solid #DCFCE7' }}>
            <CheckCircle style={{ fontSize: 18 }} /> Core Synced
          </div>
        )}
      </div>

      {/* ── Canvas + Panel ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>

        {/* Canvas */}
        <div style={{ flex: 1, position: 'relative', width: '100%', height: '100%' }}>
          {!selectedBot ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 16, background: 'white' }}>
              <div style={{ width: 120, height: 120, background: '#F8FAFC', borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #F1F5F9' }}>
                <AccountTree style={{ fontSize: 54, color: '#CBD5E1' }} />
              </div>
              <div style={{ textAlign: 'center', maxWidth: 300 }}>
                <h3 style={{ margin: 0, fontSize: 24, fontBlack: 900, color: '#1E293B', letterSpacing: '-0.03em' }}>Select identity</h3>
                <p style={{ margin: '8px 0 12px', fontSize: 14, color: '#64748B', lineHeight: 1.5 }}>Choose a chatbot from the registry above to begin mapping its cognitive flow.</p>
              </div>
            </div>
          ) : loadingFlow ? (
            <div style={{ display: 'flex', flexDir: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 20, background: 'white / 40', backdropBlur: '4px' }}>
              <div style={{ width: 44, height: 44, border: '4px solid #F1F5F9', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite' }} />
              <p style={{ fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Neural Link Syncing...</p>
            </div>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeDragStop={onNodeDragStop}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              fitView
              fitViewOptions={{ padding: 0.2 }}
              minZoom={0.2}
              maxZoom={2}
              deleteKeyCode="Delete"
              style={{ background: '#FBFDFF' }}
            >
              <Controls style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.05)', borderRadius: 16, overflow: 'hidden', border: '1px solid #E2E8F0' }} />
              <MiniMap
                nodeColor={minimapColor}
                nodeStrokeWidth={3}
                maskColor="rgba(241, 245, 249, 0.6)"
                style={{ border: '1px solid #E2E8F0', borderRadius: 20, boxShadow: '0 10px 25px rgba(0,0,0,0.05)', bottom: 20, right: 20 }}
              />
              <Background variant="dots" gap={24} size={1.5} color="#E2E8F0" />

              {/* Empty state overlay */}
              {nodes.length === 0 && (
                <Panel position="top-center">
                  <div style={{ background: 'white', border: '1.5px solid #F1F5F9', borderRadius: 32, padding: '40px 48px', textAlign: 'center', marginTop: 120, boxShadow: '0 20px 50px rgba(0,0,0,0.05)', maxWidth: 400 }}>
                    <div style={{ fontSize: 48, margin: '0 0 20px' }}>🌈</div>
                    <h3 style={{ margin: '0 0 10px', fontSize: 20, fontBlack: 900, color: '#1E293B' }}>Canvas is Empty</h3>
                    <p style={{ margin: '0 0 32px', fontSize: 14, color: '#64748B', lineHeight: 1.6 }}>
                      Start by adding a <strong>Trigger</strong> node. This acts as the entry point for of all customer interactions.
                    </p>
                    <button onClick={() => { setEditingNode(null); setPanelOpen(true); }}
                      style={{ padding: '14px 32px', background: '#16a34a', color: 'white', border: 'none', borderRadius: 16, fontWeight: 800, fontSize: 14, cursor: 'pointer', boxShadow: '0 10px 20px rgba(22,163,74,0.3)', transition: 'all 0.2s' }}
                      className="hover:scale-105 active:scale-95"
                    >
                      Initialize Strategy
                    </button>
                  </div>
                </Panel>
              )}

              {/* Legend */}
              {nodes.length > 0 && (
                <Panel position="bottom-left">
                  <div style={{ background: 'white/80', backdropFilter: 'blur(10px)', border: '1px solid #E2E8F0', borderRadius: 20, padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: 8, maxWidth: 440, boxShadow: '0 8px 24px rgba(0,0,0,0.04)', marginLeft: 10 }}>
                    {Object.entries(NODE_CONF).map(([type, conf]) => (
                      <span key={type} style={{ background: conf.bg, color: conf.text, fontSize: 10, fontWeight: 800, padding: '4px 10px', borderRadius: 10, border: `1px solid ${conf.border}22`, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                        {conf.emoji} {conf.label}
                      </span>
                    ))}
                  </div>
                </Panel>
              )}

              {/* Stats Panel */}
              {nodes.length > 0 && (
                <Panel position="top-right" style={{ marginRight: 10 }}>
                  <div style={{ background: 'white/90', backdropFilter: 'blur(10px)', border: '1px solid #E2E8F0', borderRadius: 20, padding: '12px 20px', display: 'flex', gap: 24, boxShadow: '0 8px 24px rgba(0,0,0,0.04)' }}>
                    <div style={{ textAlign: 'left' }}>
                      <p style={{ margin: 0, fontSize: 11, color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Complexity</p>
                      <p style={{ margin: '2px 0 0', fontSize: 18, fontBlack: 900, color: '#1E293B' }}>{nodes.length} <span style={{ fontSize: 10, color: '#CBD5E1' }}>Nodes</span></p>
                    </div>
                    <div style={{ width: 1, background: '#F1F5F9' }} />
                    <div style={{ textAlign: 'left' }}>
                      <p style={{ margin: 0, fontSize: 11, color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Connectivity</p>
                      <p style={{ margin: '2px 0 0', fontSize: 18, fontBlack: 900, color: '#1E293B' }}>{edges.length} <span style={{ fontSize: 10, color: '#CBD5E1' }}>Links</span></p>
                    </div>
                  </div>
                </Panel>
              )}
            </ReactFlow>
          )}
        </div>

        {/* ── Side Panel ── */}
        {panelOpen && selectedBot && (
          <NodePanel
            flow={editingNode}
            flows={flows}
            chatbotId={selectedBot.id}
            onSave={handleSaved}
            onCancel={() => { setPanelOpen(false); setEditingNode(null); }}
          />
        )}
      </div>

      {/* Spin keyframe */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .react-flow__handle { position: absolute !important; pointer-events: all !important; min-width: 12px; min-height: 12px; }
        .react-flow__handle-left { left: -6px !important; top: 50% !important; transform: translateY(-50%) !important; }
        .react-flow__handle-right { right: -6px !important; top: 50% !important; transform: translateY(-50%) !important; }
        .react-flow__edge-path { transition: stroke-width 0.2s; }
        .react-flow__edge:hover .react-flow__edge-path { stroke-width: 4; }
      `}</style>
    </div>
  );
}
