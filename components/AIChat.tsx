import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { CURRICULUM_CONTEXT } from '../constants';
import { ChatMessage } from '../types';

const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Olá! Sou seu assistente de Color Grading. Posso ajudar com conceitos do Malacara, Aaron Fine ou dúvidas sobre o cronograma.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const model = 'gemini-2.5-flash-latest'; 
      
      const systemInstruction = `
        Você é um mentor especialista em Color Grading para o curso "Color Master Live".
        Seu conhecimento baseia-se estritamente no seguinte cronograma e bibliografia:
        
        ${CURRICULUM_CONTEXT}
        
        Regras:
        1. Responda de forma técnica mas acessível.
        2. Cite Malacara para questões de física/ótica.
        3. Cite Aaron Fine para questões de arte/história/cultura.
        4. Seja conciso.
      `;

      const response = await ai.models.generateContent({
        model: model,
        contents: [
            { role: 'user', parts: [{ text: `System Context: ${systemInstruction}` }] }, // Injeção de contexto como primeira msg
            ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
            { role: 'user', parts: [{ text: userMsg }] }
        ]
      });

      const text = response.text || "Desculpe, não consegui processar sua pergunta.";
      setMessages(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: 'Erro ao conectar com o assistente. Verifique sua chave API.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] bg-gray-900 rounded-xl border border-gray-700 overflow-hidden shadow-2xl">
      <div className="bg-gray-800 p-4 border-b border-gray-700 flex items-center justify-between">
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <h3 className="font-bold text-white">Colorist AI Assistant</h3>
         </div>
         <span className="text-xs text-gray-500 px-2 py-1 bg-black rounded">Gemini 2.5</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900/50">
        {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-lg text-sm leading-relaxed ${
                    msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-br-none' 
                        : 'bg-gray-700 text-gray-200 rounded-bl-none'
                }`}>
                    {msg.text}
                </div>
            </div>
        ))}
        {loading && (
            <div className="flex justify-start">
                 <div className="bg-gray-700 text-gray-400 p-3 rounded-lg rounded-bl-none text-xs italic animate-pulse">
                    Digitando...
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-gray-800 border-t border-gray-700">
        <div className="flex gap-2">
            <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Pergunte sobre Kelvin, Scopes ou Teoria da Cor..."
                className="flex-1 bg-gray-900 border border-gray-600 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button 
                onClick={handleSend}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-600 text-white p-2 rounded-lg transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
