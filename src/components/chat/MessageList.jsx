import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';

export default function MessageList({ messages, isWaiting }) {
  // Реф на пустой div в конце ленты — к нему скроллим
  const bottomRef = useRef(null);

  // Автоскролл вниз при появлении новых сообщений или индикатора "печатает"
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isWaiting]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 bg-gray-50">
      {/* Пустое состояние */}
        {messages.length === 0 && !isWaiting && (
        <div className="h-full flex items-center justify-center">
          <div className="text-center text-gray-400">
            <ChatBubbleLeftRightIcon className="w-16 h-16 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">Напишите первое сообщение</p>
          </div>
        </div>
      )}
      

      {/* Список сообщений */}
      <div className="space-y-3 max-w-3xl mx-auto">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}

        {/* Индикатор "ИИ печатает" */}
        {isWaiting && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md
                            px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce
                                 [animation-delay:-0.3s]" />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce
                                 [animation-delay:-0.15s]" />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
              </div>
            </div>
          </div>
        )}

        {/* Якорь для автоскролла */}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}