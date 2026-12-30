import React, { useState } from 'react';
import type { ChatMessage } from '../../types/public';

export const ChatbotWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false); // État de chargement IA
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'bot',
      text: 'Bonjour ! Je suis l\'assistant IA de Student HUB. Comment puis-je vous aider ?',
      timestamp: 'À l\'instant',
    },
  ]);

  const handleSend = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true); //Activation de l'animation de réflexion

    try {
      // Appel vers votre Backend NestJS (port 3000 avec les bons paramètres)
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/ai/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: userText, context_docs: [] }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la communication avec le serveur');
      }

      const data = await response.json();

      // Récupération de la réponse renvoyée par le microservice IA
      const botReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: data.response || data.answer || data.text || "Réponse vide",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botReply]);
    } catch (error) {
      console.error(error);
      const errorReply: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: "Désolé, une erreur est survenue lors de la communication avec l'assistant.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorReply]);
    } finally {
      setIsLoading(false); // 3. Désactive l'animation dans tous les cas (succès ou erreur)
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="px-5 py-3.5 bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-full shadow-lg flex items-center gap-2 text-sm transition-all transform hover:scale-105"
        >
          <span className="text-lg">🤖</span> Assistant IA
        </button>
      ) : (
        <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-blue-100 flex flex-col overflow-hidden h-[450px]">
          <div className="bg-[#0f386b] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🤖</span>
              <div>
                <h4 className="font-bold text-sm">Assistant Student HUB</h4>
                <p className="text-[10px] text-blue-200">En ligne</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/70 hover:text-white font-bold text-lg px-2"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-2xl text-xs font-medium ${
                    msg.sender === 'user'
                      ? 'bg-[#2563eb] text-white rounded-br-none'
                      : 'bg-white text-gray-800 border border-blue-100 shadow-sm rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[9px] text-gray-400 mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {/* 4. Affichage dynamique de l'animation de vagues quand l'IA réfléchit */}
            {isLoading && (
              <div className="flex flex-col items-start">
                <div className="bg-white text-gray-500 border border-blue-100 shadow-sm p-3 rounded-2xl rounded-bl-none flex items-center space-x-1.5 w-fit">
                  <span className="text-xs mr-1"></span>
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></span>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question..."
              disabled={isLoading} // Désactive l'input pendant que l'IA cherche
              className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoading} // Désactive le bouton pendant le chargement
              className="px-3 py-2 bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors disabled:opacity-50"
            >
              Envoyer
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
