import React from 'react';
import { SessionData, ToolType } from '../types';
import ScopeSimulator from './ScopeSimulator';
import ColorMatcher from './ColorMatcher';
import MoodBuilder from './MoodBuilder';
import QCChecklist from './QCChecklist';

interface Props {
  data: SessionData;
  tool: ToolType;
}

const SessionContent: React.FC<Props> = ({ data, tool }) => {
  
  const renderTool = () => {
    switch(tool) {
        case ToolType.SCOPE_SIMULATOR: return <ScopeSimulator />;
        case ToolType.COLOR_MATCHER: return <ColorMatcher />;
        case ToolType.MOOD_BUILDER: return <MoodBuilder />;
        case ToolType.QC_CHECKLIST: return <QCChecklist />;
        default: return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-24">
      <header className="mb-10 border-b border-gray-700 pb-6">
        <div className="flex items-center gap-3 mb-2">
            <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                {data.duration}
            </span>
            <span className="text-gray-400 text-sm uppercase tracking-widest">Módulo Técnico</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{data.title}</h1>
        <h2 className="text-xl text-indigo-400 font-light">{data.subtitle}</h2>
      </header>

      {/* Objectives */}
      <section className="mb-12 bg-gray-800/50 p-6 rounded-xl border border-gray-700/50">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-500"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            Objetivos
        </h3>
        <ul className="space-y-2">
            {data.objectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-300">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span>
                    {obj}
                </li>
            ))}
        </ul>
      </section>

      {/* Interactive Tool Section */}
      <section className="mb-16 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4">
            <span className="h-px bg-gray-700 flex-1"></span>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest px-2">Laboratório Prático</span>
            <span className="h-px bg-gray-700 flex-1"></span>
        </div>
        {renderTool()}
      </section>

      {/* Main Content */}
      <div className="grid gap-8 mb-12">
        {data.content.map((section, i) => (
            <div key={i} className="group">
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-indigo-400 transition-colors">
                    {section.sectionTitle}
                </h3>
                <ul className="space-y-2 border-l-2 border-gray-700 pl-4">
                    {section.details.map((detail, j) => (
                        <li key={j} className="text-gray-400 text-sm leading-relaxed">
                            {detail}
                        </li>
                    ))}
                </ul>
            </div>
        ))}
      </div>

      {/* Takeaway */}
      <div className="bg-gradient-to-r from-indigo-900/40 to-purple-900/40 p-8 rounded-xl border border-indigo-500/30 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/20 absolute top-4 left-4"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-1 4v2"/><path d="M21 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-1 4v2"/></svg>
        <p className="text-xl md:text-2xl font-serif italic text-indigo-100 relative z-10">
            {data.takeaway}
        </p>
      </div>
    </div>
  );
};

export default SessionContent;
