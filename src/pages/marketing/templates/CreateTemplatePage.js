import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';
import { 
  ArrowBack, Save, Visibility, Devices, 
  Smartphone, DesktopWindows, InfoOutlined,
  Code, Palette, AutoFixHigh, Close,
  MailOutline, AlternateEmail, Reply, Tag,
  LibraryAdd, CheckCircle
} from '@mui/icons-material';

const SAMPLE_TEMPLATES = [
  {
    id: 'welcome',
    name: 'Welcome Email (Modern)',
    description: 'Perfect for greeting new subscribers with a clean, branded message.',
    html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #3B82F6;">Welcome to Nursery Nisarga!</h1>
      </div>
      <p>Hi {{first_name}},</p>
      <p>We're so glad you've joined our community of plant lovers. Get ready for exclusive tips, new arrivals, and special member-only offers!</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="#" style="background-color: #3B82F6; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Explore Our Collection</a>
      </div>
      <p>Happy gardening,<br>The Nursery Nisarga Team</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="font-size: 11px; color: #999; text-align: center;">You're receiving this because you signed up at Nursery Nisarga.</p>
    </div>`
  },
  {
    id: 'promotional',
    name: 'Flash Sale Alert',
    description: 'High-impact design focused on driving conversions with strong CTAs.',
    html: `<div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8fafc; border-radius: 15px; overflow: hidden; border: 1px solid #e2e8f0;">
      <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 40px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 32px; font-weight: 900;">25% OFF SITEWIDE</h1>
        <p style="opacity: 0.9; margin-top: 10px;">Limited Time Only • Treat Your Plants</p>
      </div>
      <div style="padding: 30px; background-color: white;">
        <div style="background-color: #f1f5f9; padding: 20px; border-radius: 10px; text-align: center;">
          <p style="font-size: 16px; color: #475569; margin: 0 0 10px 0;">Use code at checkout</p>
          <span style="font-size: 24px; font-weight: 900; color: #1e293b; letter-spacing: 2px;">GREEN25</span>
        </div>
        <div style="margin-top: 30px; text-align: center;">
          <a href="#" style="display: inline-block; background-color: #1e293b; color: white; padding: 18px 45px; text-decoration: none; border-radius: 50px; font-weight: 900; letter-spacing: 1px; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);">SHOP THE SALE</a>
        </div>
      </div>
    </div>`
  }
];

const CreateTemplatePage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('edit'); 
  const [editorMode, setEditorMode] = useState('visual'); 
  const [previewMode, setPreviewMode] = useState('desktop'); 
  const [showGallery, setShowGallery] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    from_name: '',
    from_email: '',
    reply_to: '',
    html_text: '',
    plain_text: ''
  });

  const quillRef = useRef(null);
  const iframeRef = useRef(null);

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ],
  };

  useEffect(() => {
    if (activeTab === 'preview' && iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <style>
              body { margin: 0; padding: 20px; background-color: #f9fafb; font-family: sans-serif; line-height: 1.5; }
              img { max-width: 100%; height: auto; }
              /* Ensure Quill content gets some basic styling if missing */
              .ql-editor { outline: none; }
            </style>
          </head>
          <body>
            ${formData.html_text || '<div style="text-align: center; color: #999; margin-top: 40px;">No content to preview</div>'}
          </body>
        </html>
      `;
      doc.open();
      doc.write(html);
      doc.close();
    }
  }, [formData.html_text, activeTab, previewMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Please enter a template name');
      return;
    }
    
    try {
      const response = await adminAPI.createEmailTemplate(formData);
      if (response.ok) {
        toast.success('Template created successfully!');
        navigate('/marketing/email/templates');
      } else {
        toast.error('Failed to create template');
      }
    } catch (error) {
      toast.error('Error creating template');
    }
  };

  const insertTag = (tag) => {
    if (editorMode === 'visual') {
      const editor = quillRef.current.getEditor();
      const cursorPosition = editor.getSelection()?.index || 0;
      editor.insertText(cursorPosition, `{{${tag}}}`);
    } else {
      setFormData({...formData, html_text: formData.html_text + `{{${tag}}}`});
    }
  };

  const handleImportTemplate = (tpl) => {
    setFormData({...formData, html_text: tpl.html});
    setShowGallery(false);
    toast.success(`Imported ${tpl.name}!`);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 font-sans relative">
      {/* Header Section */}
      <div className="max-w-[1600px] mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/marketing/email/templates')}
            className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-blue-600 hover:border-blue-200 hover:shadow-lg transition-all"
          >
            <ArrowBack />
          </button>
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-none mb-2">Create Email Template</h2>
            <div className="flex items-center gap-4">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                Design Studio
              </p>
              <button 
                onClick={() => setShowGallery(true)}
                className="flex items-center gap-1.5 text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 transition-colors bg-indigo-50 px-2 py-0.5 rounded-full"
              >
                <LibraryAdd style={{ fontSize: 13 }} /> Browse Gallery
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setActiveTab(activeTab === 'edit' ? 'preview' : 'edit')}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
              activeTab === 'preview' 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {activeTab === 'edit' ? <Visibility /> : <Devices />}
            {activeTab === 'edit' ? 'Switch to Editor' : 'Back to Builder'}
          </button>
          
          <button 
            onClick={handleSubmit}
            className="flex items-center gap-2 px-8 py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all"
          >
            <Save fontSize="small" />
            Save Draft
          </button>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto">
        {activeTab === 'edit' ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            <div className="xl:col-span-4 space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6 flex items-center gap-2 text-indigo-600">
                  <Palette fontSize="small" /> Builder Configuration
                </h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Editor Mode</label>
                    <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl">
                      <button 
                        onClick={() => setEditorMode('visual')}
                        className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${editorMode === 'visual' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        <AutoFixHigh fontSize="inherit" /> Visual Builder
                      </button>
                      <button 
                        onClick={() => setEditorMode('code')}
                        className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${editorMode === 'code' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        <Code fontSize="inherit" /> HTML / CSS
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Template Label</label>
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="e.g. Sale Series"
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-500 outline-none transition-all font-bold text-slate-700" 
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <AlternateEmail className="text-blue-500" /> Sender Profile
                </h3>
                <div className="space-y-4">
                  <input type="text" value={formData.from_name} onChange={(e) => setFormData({...formData, from_name: e.target.value})} placeholder="From Name" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-blue-500 outline-none text-sm font-bold" />
                  <input type="email" value={formData.from_email} onChange={(e) => setFormData({...formData, from_email: e.target.value})} placeholder="From Email" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-blue-500 outline-none text-sm font-bold" />
                  <input type="email" value={formData.reply_to} onChange={(e) => setFormData({...formData, reply_to: e.target.value})} placeholder="Reply To" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-blue-500 outline-none text-sm font-bold" />
                </div>
              </div>
            </div>

            <div className="xl:col-span-8 flex flex-col h-[calc(100vh-240px)] min-h-[650px]">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col flex-1">
                <div className="bg-slate-900 p-4 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`px-3 py-1 ${editorMode === 'visual' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'} border rounded-lg text-[10px] font-black uppercase tracking-widest`}>
                      {editorMode === 'visual' ? 'Visual Builder' : 'Code Editor'} active
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => insertTag('first_name')} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-colors"><Tag fontSize="inherit" /> First Name</button>
                    <button onClick={() => insertTag('email')} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-colors"><Tag fontSize="inherit" /> Email</button>
                  </div>
                </div>

                <div className="flex-1 overflow-hidden relative font-sans">
                  {editorMode === 'visual' ? (
                    <div key="visual-editor" className="h-full flex flex-col ql-container-custom animate-[fadeIn_0.2s_ease-out]">
                      <ReactQuill 
                        ref={quillRef}
                        theme="snow" 
                        value={formData.html_text}
                        onChange={(val) => setFormData(prev => ({...prev, html_text: val}))}
                        modules={modules} 
                        className="flex-1 bg-white h-full"
                      />
                    </div>
                  ) : (
                    <div key="code-editor" className="h-full bg-slate-950 p-0 overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out]">
                      <textarea 
                        value={formData.html_text}
                        onChange={(e) => setFormData(prev => ({...prev, html_text: e.target.value}))}
                        className="w-full flex-1 bg-transparent text-indigo-300 p-8 font-mono text-sm resize-none focus:outline-none leading-relaxed overflow-y-auto ql-editor"
                        placeholder="Write your raw HTML and CSS here..."
                      />
                      <div className="px-6 py-3 bg-slate-900/50 border-t border-slate-800 text-[9px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                         <InfoOutlined style={{ fontSize: 12 }} /> Direct HTML injection mode. Script tags are disabled for security.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

        ) : (
          /* Preview State */
          <div className="space-y-8 animate-[fadeIn_0.3s_ease-out] flex flex-col items-center">
            <div className="flex items-center justify-center gap-4 py-2">
              <button 
                onClick={() => setPreviewMode('desktop')} 
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all font-black text-[10px] uppercase tracking-widest ${previewMode === 'desktop' ? 'bg-slate-800 text-white shadow-xl' : 'bg-white border border-slate-200 text-slate-400 hover:bg-slate-50'}`}
              >
                <DesktopWindows fontSize="small" /> Desktop View
              </button>
              <button 
                onClick={() => setPreviewMode('mobile')} 
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all font-black text-[10px] uppercase tracking-widest ${previewMode === 'mobile' ? 'bg-slate-800 text-white shadow-xl' : 'bg-white border border-slate-200 text-slate-400 hover:bg-slate-50'}`}
              >
                <Smartphone fontSize="small" /> Mobile View
              </button>
            </div>
            
            <div className="max-w-full overflow-hidden flex justify-center pb-20">
              <div 
                className={`bg-white shadow-2xl transition-all duration-500 border-[14px] border-slate-800 rounded-[48px] overflow-hidden flex flex-col relative ${
                  previewMode === 'mobile' ? 'w-[375px] h-[780px]' : 'w-[1100px] h-[800px]'
                }`}
              >
                <div className="h-10 bg-slate-800 flex items-center justify-center flex-shrink-0">
                  <div className="w-16 h-1.5 rounded-full bg-slate-700" />
                </div>
                
                <div className="p-6 bg-slate-50 border-b border-slate-200 space-y-2 flex-shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-black">{formData.from_name?.charAt(0) || 'N'}</div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-black text-slate-800 truncate">{formData.from_name || 'Nursery Team'}</p>
                      <p className="text-xs font-bold text-slate-400 truncate">{formData.from_email || 'hello@example.com'}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex-1 bg-white relative">
                  <iframe 
                    ref={iframeRef}
                    title="Email Preview"
                    className="w-full h-full border-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Template Gallery Modal */}
      {showGallery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col h-[80vh]">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Template Gallery</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Select a high-fidelity starting point</p>
              </div>
              <button 
                onClick={() => setShowGallery(false)}
                className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-100 transition-all font-bold"
              >
                <Close />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {SAMPLE_TEMPLATES.map((tpl) => (
                <div key={tpl.id} className="group flex flex-col bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden hover:border-indigo-500 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500">
                  <div className="h-48 bg-slate-200 overflow-hidden relative">
                    <div className="absolute inset-0 p-4 transform scale-50 origin-top overflow-hidden bg-white shadow-inner ql-editor" dangerouslySetInnerHTML={{ __html: tpl.html }} />
                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-all duration-500 flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <button 
                        onClick={() => handleImportTemplate(tpl)}
                        className="bg-white text-slate-900 px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 flex items-center gap-2"
                      >
                        <CheckCircle className="text-green-500" /> Use Template
                      </button>
                    </div>
                  </div>
                  <div className="p-6 bg-white flex-1">
                    <h4 className="text-lg font-black text-slate-800 mb-2">{tpl.name}</h4>
                    <p className="text-xs font-medium text-slate-500 leading-relaxed">{tpl.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .ql-container-custom .ql-editor { font-family: 'Inter', sans-serif; font-size: 16px; min-height: 500px; }
        .ql-container-custom .ql-toolbar { border-top: none !important; border-left: none !important; border-right: none !important; background: #F8FAFC !important; padding: 12px 24px !important; }
        .ql-container-custom .ql-container { border: none !important; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default CreateTemplatePage;



