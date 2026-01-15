
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message } from './types';
import { geminiService } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import AndroidCodeSnippet from './components/AndroidCodeSnippet';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDevGuide, setShowDevGuide] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const modelMessageId = (Date.now() + 1).toString();
    const initialModelMessage: Message = {
      id: modelMessageId,
      role: 'model',
      content: '',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, initialModelMessage]);

    try {
      const history = messages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
      }));

      let fullContent = '';
      const stream = geminiService.streamChat(history, input);

      for await (const chunk of stream) {
        if (chunk) {
          fullContent += chunk;
          setMessages(prev => 
            prev.map(msg => 
              msg.id === modelMessageId ? { ...msg, content: fullContent } : msg
            )
          );
        }
      }
    } catch (error) {
      console.error('Error in chat:', error);
      setMessages(prev => 
        prev.map(msg => 
          msg.id === modelMessageId ? { ...msg, content: "Waduh, ada masalah koneksi. Coba lagi ya!" } : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#F3F4F9] text-[#1C1B1F] overflow-hidden select-none">
      
      {/* Drawer Sidebar (Android Style) */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-2xl transition-transform duration-300 ease-out transform ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } md:relative md:translate-x-0 md:shadow-none md:bg-transparent md:border-r md:border-slate-200`}>
        <div className="flex flex-col h-full bg-white p-6">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-xl font-bold text-indigo-900 tracking-tight">Android Library</h2>
            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-2">
              <i className="fas fa-times"></i>
            </button>
          </div>
          
          <div className="flex-1 space-y-2">
            <button 
              onClick={() => { setMessages([]); setIsSidebarOpen(false); }}
              className="w-full flex items-center gap-4 px-5 py-4 bg-indigo-600 text-white rounded-[28px] font-medium shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all ripple"
            >
              <i className="fas fa-plus"></i>
              Mulai Chat Baru
            </button>

            <div className="pt-8">
              <p className="px-5 text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Development</p>
              <button 
                onClick={() => { setShowDevGuide(!showDevGuide); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-4 px-5 py-3 rounded-2xl transition-all ${
                  showDevGuide ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <i className="fas fa-code"></i>
                <span>Android Setup Guide</span>
              </button>
            </div>
          </div>

          <div className="mt-auto p-4 bg-slate-50 rounded-3xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Build Info</p>
            <p className="text-xs text-slate-600">v1.2.0-stable (Material 3)</p>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Android Top App Bar */}
        <header className="h-16 flex items-center px-4 bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 md:border-none">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-3 text-slate-600 hover:bg-slate-100 rounded-full md:hidden"
          >
            <i className="fas fa-bars"></i>
          </button>
          <div className="ml-2 flex-1">
            <h1 className="text-lg font-bold text-slate-900 leading-none">Gemini Android Dev</h1>
            <span className="text-[10px] text-green-600 font-bold uppercase tracking-wider">Online</span>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-3 text-slate-500 hover:bg-slate-100 rounded-full">
              <i className="fas fa-search"></i>
            </button>
            <button className="p-3 text-slate-500 hover:bg-slate-100 rounded-full">
              <i className="fas fa-ellipsis-v"></i>
            </button>
          </div>
        </header>

        {/* Chat Canvas */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-12 py-6">
          <div className="max-w-3xl mx-auto">
            
            {showDevGuide && (
              <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="bg-white p-6 rounded-[32px] border border-indigo-100 shadow-sm mb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                      <i className="fab fa-android text-xl"></i>
                    </div>
                    <h3 className="font-bold text-slate-800">Panduan Integrasi Android</h3>
                  </div>
                  <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                    Salin library ini ke dalam file <code>build.gradle</code> Anda dan gunakan kode di bawah untuk mulai menggunakan Gemini API di Android Studio.
                  </p>
                  <AndroidCodeSnippet />
                </div>
              </div>
            )}

            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-20">
                <div className="w-24 h-24 bg-white rounded-[40px] shadow-xl shadow-indigo-100/50 flex items-center justify-center mb-10 border border-slate-100">
                  <i className="fab fa-android text-4xl text-indigo-600"></i>
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">Halo! Ingin buat Chat App di Android?</h2>
                <p className="text-slate-500 max-w-sm leading-relaxed mb-10">
                  Tanyakan apa saja seputar library Android, integrasi API, atau desain UI Material 3.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button onClick={() => { setInput("Buatkan saya UI chat XML Android"); handleSend(); }} className="px-5 py-3 bg-white border border-slate-200 rounded-full text-sm font-medium hover:bg-slate-50 transition-all">XML UI Chat</button>
                  <button onClick={() => { setInput("Cara pakai Gemini SDK di Kotlin"); handleSend(); }} className="px-5 py-3 bg-white border border-slate-200 rounded-full text-sm font-medium hover:bg-slate-50 transition-all">Kotlin SDK</button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] px-5 py-4 rounded-[28px] shadow-sm text-sm leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                    }`}>
                      {msg.content}
                      {!msg.content && msg.role === 'model' && (
                        <div className="flex gap-1 py-1">
                          <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></span>
                          <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-75"></span>
                          <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-150"></span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Input Bar (Android Material Style) */}
        <div className="px-4 py-4 md:px-12 bg-transparent">
          <div className="max-w-3xl mx-auto">
            <form 
              onSubmit={handleSend}
              className="flex items-center gap-2"
            >
              <div className="flex-1 bg-white rounded-[28px] border border-slate-200 shadow-sm px-4 flex items-center min-h-[56px] transition-all focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-400">
                <button type="button" className="p-2 text-slate-400 hover:text-indigo-600">
                  <i className="far fa-grin"></i>
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ketik pesan..."
                  className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 px-2"
                />
                <button type="button" className="p-2 text-slate-400 hover:text-indigo-600">
                  <i className="fas fa-paperclip"></i>
                </button>
                <button type="button" className="p-2 text-slate-400 hover:text-indigo-600">
                  <i className="fas fa-camera"></i>
                </button>
              </div>
              
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className={`w-[56px] h-[56px] rounded-full flex items-center justify-center transition-all ripple shadow-lg ${
                  !input.trim() || isLoading 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700 active:scale-95'
                }`}
              >
                {isLoading ? (
                  <i className="fas fa-circle-notch animate-spin"></i>
                ) : (
                  <i className="fas fa-paper-plane"></i>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Android Bottom Navigation (Mobile Only) */}
        <nav className="md:hidden flex items-center justify-around h-16 bg-white border-t border-slate-100">
          <button className="flex flex-col items-center gap-1 text-indigo-600">
            <i className="fas fa-comment"></i>
            <span className="text-[10px] font-medium">Chat</span>
          </button>
          <button 
            onClick={() => setShowDevGuide(!showDevGuide)}
            className={`flex flex-col items-center gap-1 ${showDevGuide ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <i className="fas fa-code-branch"></i>
            <span className="text-[10px] font-medium">Build</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-slate-400">
            <i className="fas fa-users"></i>
            <span className="text-[10px] font-medium">Teams</span>
          </button>
        </nav>

      </main>

      {/* Mobile Drawer Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 md:hidden animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
