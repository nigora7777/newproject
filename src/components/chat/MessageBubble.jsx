import AttachmentChip from './AttachmentChip';
import ProgressBubble from './ProgressBubble';

export default function MessageBubble({ message }) {
  //  Пока идет генерация, и роль равна 'progress', рендеринг только блок этапов
  if (message.role === 'progress') {
    return (
      <ProgressBubble
        stages={message.stages}
        errorMessage={message.errorMessage}
      />
    );
  }

  const isUser = message.role === 'user';

  const time = new Date(message.timestamp).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm ${
          isUser
            ? 'bg-[#a0a0a0] text-white rounded-br-md'
            : 'bg-white text-gray-900 rounded-bl-md border border-gray-200'
        }`}
      >
        {/* Если это ответ ассистента - там же и выполненные/невыполненные этапы + сам ответ */}
        {!isUser && message.stages?.length > 0 && (
          <div className="mb-3 pb-2 border-b border-gray-100">
            <ProgressBubble
              stages={message.stages}
              errorMessage={message.errorMessage}
            />
          </div>
        )}

        {message.content && (
          <div className="whitespace-pre-wrap break-words">
            {message.content}
          </div>
        )}

        {message.attachments?.length > 0 && (
          <div className="mt-2 flex flex-col gap-2">
            {message.attachments.map((att) => (
              <AttachmentChip key={att.id} attachment={att} />
            ))}
          </div>
        )}

        <div
          className={`text-[11px] mt-1 ${
            isUser ? 'text-[#a0a0a0]' : 'text-gray-400'
          } text-right`}
        >
          {time}
        </div>
      </div>
    </div>
  );
}
