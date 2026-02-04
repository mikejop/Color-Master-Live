import React, { useState } from 'react';
import { SESSIONS } from './constants';
import SessionContent from './components/SessionContent';
import AIChat from './components/AIChat';

// Configuration for locked sessions
const LOCKED_SESSIONS: Record<string, string> = {
  's2': 'Dia 11',
  's3': 'Dia 25',
  's4': 'Dia 04',
};

const App: React.FC = () => {
  const [activeSessionId, setActiveSessionId] = useState(SESSIONS[0].id);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const activeSession = SESSIONS.find(s => s.id === activeSessionId) || SESSIONS[0];

  return (
    <div className="flex h-screen overflow-hidden bg-gray-950 text-gray-100 font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-20 md:w-64 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col relative z-20">
        <div className="h-16 flex items-center justify-center md:justify-start md:px-6 border-b border-gray-800">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0">
                <span className="font-bold text-white text-xs">CM</span>
            </div>
            <span className="hidden md:block ml-3 font-bold text-lg tracking-tight">Color Master Live</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 space-y-2 px-2 md:px-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
            {SESSIONS.map((session) => {
                const lockedDate = LOCKED_SESSIONS[session.id];
                const isLocked = !!lockedDate;

                return (
                    <div key={session.id} className="relative group w-full">
                        <button
                            disabled={isLocked}
                            onClick={() => !isLocked && setActiveSessionId(session.id)}
                            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all text-left relative ${
                                activeSessionId === session.id 
                                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' 
                                    : isLocked
                                        ? 'text-gray-600 cursor-not-allowed opacity-60 hover:bg-transparent'
                                        : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                            }`}
                        >
                            <div className={`w-8 h-8 rounded flex items-center justify-center shrink-0 border relative ${
                                activeSessionId === session.id 
                                    ? 'border-indigo-500/50 bg-indigo-500/20' 
                                    : isLocked 
                                        ? 'border-gray-800 bg-gray-800/50' 
                                        : 'border-gray-700 bg-gray-800'
                            }`}>
                                <span className="text-xs font-mono">{session.id.replace('s', '#')}</span>
                                {isLocked && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 rounded backdrop-blur-[1px]">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                    </div>
                                )}
                            </div>
                            <div className="hidden md:block overflow-hidden">
                                <p className={`text-sm font-medium truncate ${
                                    activeSessionId === session.id 
                                        ? 'text-white' 
                                        : isLocked 
                                            ? 'text-gray-600'
                                            : 'text-gray-400 group-hover:text-gray-200'
                                }`}>
                                    {session.title.split(':')[1]}
                                </p>
                                <p className="text-[10px] text-gray-500 truncate">{session.subtitle}</p>
                            </div>
                        </button>

                        {/* Tooltip for Locked Items */}
                        {isLocked && (
                            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 z-[60] invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 transform translate-x-2 group-hover:translate-x-0">
                                <div className="bg-gray-800 border border-gray-700 text-white text-xs px-3 py-2 rounded shadow-xl whitespace-nowrap flex items-center gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-400"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                    <span>Liberado dia <span className="font-bold text-indigo-400">{lockedDate}</span></span>
                                    {/* Arrow */}
                                    <div className="absolute top-1/2 right-full -translate-y-1/2 border-8 border-transparent border-r-gray-800"></div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </nav>

        <div className="p-4 border-t border-gray-800">
            <div className="text-xs text-gray-600 text-center md:text-left">
                <span className="hidden md:inline">Portal do Aluno v1.0</span>
            </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative bg-[#0d1117] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-[#0d1117] to-[#0d1117]">
        <div className="p-6 md:p-12">
            <SessionContent data={activeSession} tool={activeSession.tool} />
        </div>
      </main>

      {/* Floating AI Chat Toggle */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isChatOpen && (
            <button 
                onClick={() => setIsChatOpen(true)}
                className="w-14 h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </button>
        )}
        
        {isChatOpen && (
            <div className="w-80 md:w-96 shadow-2xl rounded-xl animate-fade-in-up">
                <div className="flex justify-end mb-2">
                    <button onClick={() => setIsChatOpen(false)} className="bg-gray-800 text-gray-400 p-1 rounded-full hover:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                </div>
                <AIChat />
            </div>
        )}
      </div>

    </div>
  );
};

export default App;