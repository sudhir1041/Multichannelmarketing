import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI, API_BASE_URL } from '../../services/api';
import { Send, AttachFile, Search, MoreVert, Add, EmojiEmotions } from '@mui/icons-material';
import { toast } from 'react-toastify';

const ChatPage = () => {
   const { user } = useAuth();
   const [conversations, setConversations] = useState([]);
   const [availableUsers, setAvailableUsers] = useState([]);
   const [selectedChat, setSelectedChat] = useState(null);
   const [messages, setMessages] = useState([]);
   const [newMessage, setNewMessage] = useState('');
   const [searchQuery, setSearchQuery] = useState('');
   const [showNewChat, setShowNewChat] = useState(false);
   const [loading, setLoading] = useState(false);

   // New Media / Emoji support
   const [attachment, setAttachment] = useState(null);
   const [showEmoji, setShowEmoji] = useState(false);
   const fileInputRef = useRef(null);
   const prevMessagesLengthRef = useRef(-1);

   const emojis = ['😀', '😂', '🥰', '😎', '😭', '👍', '🙏', '🔥', '🎉', '❤️'];

   useEffect(() => {
      loadConversations();
      loadAvailableUsers();

      // Auto-refresh every 5 seconds
      const interval = setInterval(() => {
         loadConversations();
         if (selectedChat) {
            loadMessages(selectedChat.id);
         }
      }, 5000);

      return () => clearInterval(interval);
   }, []);

   useEffect(() => {
      if (selectedChat) {
         loadMessages(selectedChat.id);
         markAsRead(selectedChat.id);
      }
   }, [selectedChat]);

   const loadConversations = async () => {
      try {
         const response = await adminAPI.getConversations();
         if (response.ok) {
            const data = await response.json();
            setConversations(data.results || data || []);
         }
      } catch (error) {
         console.error('Error loading conversations:', error);
      }
   };

   const loadAvailableUsers = async () => {
      try {
         const response = await adminAPI.getAvailableUsers();
         if (response.ok) {
            const data = await response.json();
            setAvailableUsers(data || []);
         }
      } catch (error) {
         console.error('Error loading users:', error);
      }
   };

   const loadMessages = async (conversationId) => {
      try {
         const response = await adminAPI.getMessages(conversationId);
         if (response.ok) {
            const data = await response.json();
            const msgs = data.results || data || [];
            setMessages(msgs);

            if (msgs.length > prevMessagesLengthRef.current && prevMessagesLengthRef.current !== -1) {
               const lastMsg = msgs[msgs.length - 1];
               if (lastMsg && lastMsg.sender.id !== user.id) {
                  const audioUrl = API_BASE_URL.replace(/\/api\/?$/, '') + '/media/audio/notifications.wav';
                  const audio = new window.Audio(audioUrl);
                  audio.volume = 1.0;
                  audio.play().catch(e => console.error("Could not play audio:", e));
               }
            }
            prevMessagesLengthRef.current = msgs.length;
         }
      } catch (error) {
         console.error('Error loading messages:', error);
      }
   };

   const markAsRead = async (conversationId) => {
      try {
         await adminAPI.markMessagesRead(conversationId);
         loadConversations();
      } catch (error) {
         console.error('Error marking as read:', error);
      }
   };

   const handleStartNewChat = async (userId) => {
      setLoading(true);
      try {
         const response = await adminAPI.getOrCreateConversation(userId);
         if (response.ok) {
            const data = await response.json();
            setSelectedChat(data);
            setShowNewChat(false);
            loadConversations();
         }
      } catch (error) {
         toast.error('Failed to start conversation');
      } finally {
         setLoading(false);
      }
   };

   const handleSendMessage = async () => {
      if ((!newMessage.trim() && !attachment) || !selectedChat) return;

      try {
         const response = await adminAPI.sendMessage(selectedChat.id, newMessage, attachment);
         if (response.ok) {
            setNewMessage('');
            setAttachment(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
            setShowEmoji(false);
            loadMessages(selectedChat.id);
            loadConversations();
         } else {
            toast.error('Failed to send message');
         }
      } catch (error) {
         toast.error('Error sending message');
      }
   };

   const handleKeyPress = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
         e.preventDefault();
         handleSendMessage();
      }
   };

   const filteredConversations = conversations.filter(conv =>
      conv.other_user?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.other_user?.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.other_user?.email?.toLowerCase().includes(searchQuery.toLowerCase())
   );

   const getUserInitials = (userData) => {
      if (!userData) return 'U';
      if (userData.first_name) {
         return userData.first_name.charAt(0) + (userData.last_name?.charAt(0) || '');
      }
      return userData.email?.charAt(0) || 'U';
   };

   const getUserName = (userData) => {
      if (!userData) return 'Unknown';
      if (userData.first_name) {
         return `${userData.first_name} ${userData.last_name || ''}`.trim();
      }
      return userData.email;
   };

   const getRoleLabel = () => {
      if (user?.role === 'super_admin') return 'Admins';
      if (user?.role === 'admin') return 'Employees';
      return 'Team Members';
   };

   return (
      <div className="p-6 h-full">
         <div className="bg-white rounded-lg shadow-sm border h-[calc(100vh-120px)] flex">
            {/* Conversations List */}
            <div className="w-80 border-r flex flex-col">
               <div className="p-4 border-b">
                  <div className="flex items-center justify-between mb-3">
                     <h2 className="text-xl font-bold">Messages</h2>
                     <button
                        onClick={() => setShowNewChat(!showNewChat)}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                        title="New Chat"
                     >
                        <Add className="text-blue-600" />
                     </button>
                  </div>
                  <div className="relative">
                     <Search className="absolute left-3 top-2.5 text-gray-400" />
                     <input
                        type="text"
                        placeholder="Search conversations..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                     />
                  </div>
               </div>

               {/* New Chat Panel */}
               {showNewChat && (
                  <div className="p-4 border-b bg-blue-50">
                     <h3 className="font-semibold mb-2">Start New Chat with {getRoleLabel()}</h3>
                     <div className="space-y-2 max-h-48 overflow-y-auto">
                        {availableUsers.map((u) => (
                           <button
                              key={u.id}
                              onClick={() => handleStartNewChat(u.id)}
                              disabled={loading}
                              className="w-full flex items-center p-2 hover:bg-white rounded-lg transition-colors text-left"
                           >
                              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold mr-2">
                                 {getUserInitials(u)}
                              </div>
                              <div className="flex-1 min-w-0">
                                 <p className="font-medium text-sm truncate">{getUserName(u)}</p>
                                 <p className="text-xs text-gray-500 capitalize">{u.role}</p>
                              </div>
                           </button>
                        ))}
                        {availableUsers.length === 0 && (
                           <p className="text-sm text-gray-500 text-center py-4">No users available</p>
                        )}
                     </div>
                  </div>
               )}

               <div className="flex-1 overflow-y-auto">
                  {filteredConversations.map((conv) => (
                     <div
                        key={conv.id}
                        onClick={() => setSelectedChat(conv)}
                        className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${selectedChat?.id === conv.id ? 'bg-blue-50' : ''
                           }`}
                     >
                        <div className="flex items-start">
                           <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                              {getUserInitials(conv.other_user)}
                           </div>
                           <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                 <h3 className="font-semibold text-gray-900 truncate">
                                    {getUserName(conv.other_user)}
                                 </h3>
                                 {conv.unread_count > 0 && (
                                    <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
                                       {conv.unread_count}
                                    </span>
                                 )}
                              </div>
                              <p className="text-sm text-gray-600 truncate">{conv.last_message || 'No messages yet'}</p>
                              {conv.last_message_at && (
                                 <p className="text-xs text-gray-400 mt-1">
                                    {new Date(conv.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                 </p>
                              )}
                           </div>
                        </div>
                     </div>
                  ))}
                  {filteredConversations.length === 0 && (
                     <div className="p-8 text-center text-gray-500">
                        <p>No conversations yet</p>
                        <p className="text-sm mt-2">Click + to start a new chat</p>
                     </div>
                  )}
               </div>
            </div>

            {/* Chat Area */}
            {selectedChat ? (
               <div className="flex-1 flex flex-col">
                  {/* Chat Header */}
                  <div className="p-4 border-b flex items-center justify-between">
                     <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                           {getUserInitials(selectedChat.other_user)}
                        </div>
                        <div>
                           <h3 className="font-semibold text-gray-900">{getUserName(selectedChat.other_user)}</h3>
                           <p className="text-xs text-green-600 flex items-center">
                              <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                              Online
                           </p>
                        </div>
                     </div>
                     <button className="p-2 hover:bg-gray-100 rounded-lg">
                        <MoreVert className="text-gray-600" />
                     </button>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                     {messages.map((msg) => {
                        const isMine = msg.sender.id === user.id;
                        return (
                           <div
                              key={msg.id}
                              className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                           >
                              <div
                                 className={`max-w-md px-4 py-2 rounded-lg ${isMine
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-900'
                                    }`}
                              >
                                 {!isMine && (
                                    <p className="text-xs font-semibold mb-1 opacity-75">
                                       {getUserName(msg.sender)}
                                    </p>
                                 )}
                                 {msg.attachment && (
                                    <div className="mb-2">
                                       {msg.attachment.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                                          <img src={msg.attachment} alt="attachment" className="max-w-full h-auto rounded-lg" style={{ maxHeight: 200 }} />
                                       ) : (
                                          <a href={msg.attachment} target="_blank" rel="noopener noreferrer" className="underline font-bold break-all flex items-center gap-1">
                                             📎 View Attachment
                                          </a>
                                       )}
                                    </div>
                                 )}
                                 <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                 <p className={`text-xs mt-1 ${isMine ? 'text-blue-100' : 'text-gray-500'}`}>
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                 </p>
                              </div>
                           </div>
                        );
                     })}
                     {messages.length === 0 && (
                        <div className="text-center text-gray-500 py-8">
                           <p>No messages yet</p>
                           <p className="text-sm mt-2">Start the conversation!</p>
                        </div>
                     )}
                  </div>

                  {/* Attachment Preview */}
                  {attachment && (
                     <div className="px-4 py-2 border-t flex justify-between items-center text-sm text-gray-700 bg-gray-50">
                        <span className="truncate flex-1 font-medium">📎 {attachment.name}</span>
                        <button onClick={() => { setAttachment(null); if (fileInputRef.current) fileInputRef.current.value = ""; }} className="text-red-500 font-bold ml-4 hover:underline">Remove</button>
                     </div>
                  )}

                  {/* Emoji Selector */}
                  {showEmoji && (
                     <div className="p-2 border-t bg-white flex gap-1 overflow-x-auto shadow-inner">
                        {emojis.map(e => (
                           <button key={e} onClick={() => setNewMessage(prev => prev + e)} className="text-2xl hover:bg-gray-100 p-2 rounded transition-colors flex-shrink-0">
                              {e}
                           </button>
                        ))}
                     </div>
                  )}

                  {/* Message Input */}
                  <div className="p-4 border-t">
                     <div className="flex items-end space-x-2">
                        <input
                           type="file"
                           id="chatFile"
                           className="hidden"
                           ref={fileInputRef}
                           onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                 setAttachment(e.target.files[0]);
                              }
                           }}
                        />
                        <label htmlFor="chatFile" className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer flex-shrink-0 transition-colors">
                           <AttachFile className="text-gray-600" />
                        </label>
                        <button onClick={() => setShowEmoji(!showEmoji)} className={`p-2 rounded-lg flex-shrink-0 transition-colors ${showEmoji ? 'bg-gray-200' : 'hover:bg-gray-100'}`}>
                           <EmojiEmotions className="text-gray-600" />
                        </button>
                        <textarea
                           value={newMessage}
                           onChange={(e) => setNewMessage(e.target.value)}
                           onKeyPress={handleKeyPress}
                           placeholder="Type a message..."
                           rows={1}
                           className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none min-h-[40px] max-h-[120px]"
                        />
                        <button
                           onClick={handleSendMessage}
                           disabled={!newMessage.trim() && !attachment}
                           className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 transition-colors"
                        >
                           <Send />
                        </button>
                     </div>
                  </div>
               </div>
            ) : (
               <div className="flex-1 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                     <div className="text-6xl mb-4">💬</div>
                     <h3 className="text-xl font-semibold mb-2">Select a conversation</h3>
                     <p className="text-sm">Choose a conversation from the list to start chatting</p>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
};

export default ChatPage;
