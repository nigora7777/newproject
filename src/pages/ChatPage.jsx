import { useEffect, useState } from 'react';
import { getHistory, sendMessage } from '../api/chat';
import { useTokenStore } from '../store/tokenStore';
import MessageList from '../components/chat/MessageList';
import MessageInput from '../components/chat/MessageInput';

export default function ChatPage() {
  const user = useTokenStore((s) => s.user);
  // Достаем сам токен и функцию для его обновления из Zustand
  const token = useTokenStore((s) => s.token);
  const setToken = useTokenStore((s) => s.setToken);

  // Локальный стейт для текста в поле ввода
  const [inputToken, setInputToken] = useState(token);

  const [messages, setMessages] = useState([]);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Загружаем историю каждый раз, когда меняется глобальный токен
  useEffect(() => {
    if (!token) {
      setMessages([]); // Если токена нет, очищаем чат
      return;
    }

    let isMounted = true;
    setIsLoadingHistory(true);

    (async () => {
      try {
        const history = await getHistory();
        if (isMounted) setMessages(history);
      } catch (err) {
        console.error('Не удалось загрузить историю', err);
        if (isMounted) {
          setMessages([
            {
              id: `error-init-${Date.now()}`,
              role: 'system',
              content: 'Ошибка авторизации. Проверьте правильность введенного Bearer токена.',
              timestamp: new Date().toISOString(),
            }
          ]);
        }
      } finally {
        if (isMounted) setIsLoadingHistory(false);
      }
    })();

    return () => { isMounted = false; };
  }, [token]); // Следим за изменением токена

  // Функция сохранения токена из текстового поля в Zustand
  const handleApplyToken = (e) => {
    e.preventDefault();
    const trimmedToken = inputToken.trim();
    setToken(trimmedToken); // Сохраняем в стор, сработает useEffect выше
  };

  // Отправка сообщения с оптимистичным обновлением и этапами обработки
  const handleSend = async ({ content, files }) => {
    if (!token) {
      alert('Сначала введите и примените Bearer токен в шапке приложения!');
      return;
    }

    const tempUserId = `temp-${Date.now()}`;
    const localUrls = files.map(f => URL.createObjectURL(f));

    const optimisticUserMessage = {
      id: tempUserId,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      attachments: files.map((f, i) => ({
        id: `local-${i}`,
        fileName: f.name,
        sizeBytes: f.size,
        downloadUrl: localUrls[i],
      })),
    };
    
    setMessages((prev) => [...prev, optimisticUserMessage]);
    setIsWaiting(true);

    let progressId = null;

    try {
      const { userMessage, assistantMessage } = await sendMessage(
        { content, files },
        (progressMessage) => {
          progressId = progressMessage.id;
          setMessages((prev) => {
            const existing = prev.find((m) => m.id === progressId);
            if (existing) {
              return prev.map((m) => m.id === progressId ? progressMessage : m);
            }
            return [...prev, progressMessage];
          });
        }
      );

      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== tempUserId && m.id !== progressId);
        return [...filtered, userMessage, assistantMessage];
      });

    } catch (err) {
      setMessages((prev) => {
        const cleanHistory = prev.filter((m) => m.id !== tempUserId);
        
        if (progressId) {
          return cleanHistory.map((m) => {
            if (m.id !== progressId) return m;
            return {
              ...m,
              stages: m.stages?.map((s) =>
                s.status === 'running' ? { ...s, status: 'error' } : s
              ) || [],
              errorMessage: 'Не удалось обработать документ',
            };
          });
        }
        
        return [
          ...cleanHistory,
          {
            id: `error-${Date.now()}`,
            role: 'system',
            content: 'Ошибка отправки. Возможно, срок действия Bearer токена истек.',
            timestamp: new Date().toISOString(),
          }
        ];
      });
    } finally {
      setIsWaiting(false);
      localUrls.forEach(url => URL.revokeObjectURL(url));
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Обновленная Шапка с полем ввода токена */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-blue-600">Чат с ИИ (Тест API)</h1>
            <p className="text-xs text-gray-500">
              {user?.displayName || user?.email}
            </p>
          </div>
          
          {/* Форма ввода Bearer токена */}
          <form onSubmit={handleApplyToken} className="flex items-center gap-2 flex-1 max-w-md">
            <input
              type="text"
              placeholder="Вставьте Bearer токен сюда..."
              value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-sm bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              Применить
            </button>
          </form>
        </div>
      </header>

      {/* Лента сообщений */}
      {!token ? (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-center px-4">
          Пожалуйста, введите ваш Bearer токен в поле выше для начала работы.
        </div>
      ) : isLoadingHistory ? (
        <div className="flex-1 flex items-center justify-center text-gray-400">
          Загрузка истории...
        </div>
      ) : (
        <MessageList messages={messages} isWaiting={isWaiting} />
      )}

      {/* Поле ввода сообщений */}
      <MessageInput onSend={handleSend} disabled={isWaiting || !token} />
    </div>
  );
}
