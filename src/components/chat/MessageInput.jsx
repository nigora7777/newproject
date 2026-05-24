import { useRef, useState } from 'react';
import AttachmentChip from './AttachmentChip';
import { PaperClipIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';

// Лимиты на файлы
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 МБ
const ALLOWED_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
];

export default function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selected = Array.from(e.target.files);

    // Валидация каждого файла
    const valid = [];
    for (const file of selected) {
      if (file.size > MAX_FILE_SIZE) {
        alert(`"${file.name}" больше 10 МБ`);
        continue;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        alert(`"${file.name}" - неподдерживаемый тип`);
        continue;
      }
      valid.push(file);
    }

    setFiles((prev) => [...prev, ...valid]);
    // Сброс input, чтобы можно было выбрать тот же файл повторно
    e.target.value = '';
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (disabled) return;
    if (!text.trim() && files.length === 0) return;

    onSend({ content: text.trim(), files });
    setText('');
    setFiles([]);
  };

  const handleKeyDown = (e) => {
    // Enter — отправить, Shift+Enter — перенос строки
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-gray-200 bg-white px-4 py-3"
    >
      <div className="max-w-3xl mx-auto">
        {/* Превью прикреплённых файлов */}
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {files.map((f, i) => (
              <AttachmentChip
                key={i}
                attachment={{ fileName: f.name, sizeBytes: f.size }}
                onRemove={() => removeFile(i)}
                variant="preview"
              />
            ))}
          </div>
        )}

        {/* Строка ввода */}
        <div className="flex items-end gap-2">
                   <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            className="p-2 text-gray-500 hover:text-[#a0a0a0] hover:bg-gray-100
                       rounded-lg transition disabled:opacity-50
                       disabled:cursor-not-allowed"
            title="Прикрепить файл"
          >
            <PaperClipIcon className="w-5 h-5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            hidden
            onChange={handleFileSelect}
            accept=".pdf,.png,.jpg,.jpeg,.txt,.docx"
          />

          {/* Текстовое поле */}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Напишите сообщение..."
            rows={1}
            className="flex-1 resize-none border border-gray-300 rounded-2xl
                       px-4 py-2 focus:outline-none focus:ring-2
                       focus:ring-[#FF5B23] focus:border-transparent
                       max-h-32 disabled:bg-gray-50"
            style={{ minHeight: '40px' }}
          />

                    <button
            type="submit"
            disabled={disabled || (!text.trim() && files.length === 0)}
            className="p-2 bg-[#FF5B23] text-white rounded-2xl
                       hover:bg-[#e04f1f] transition disabled:opacity-50
                       disabled:cursor-not-allowed"
            title="Отправить"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Подсказка */}
        <p className="text-xs text-gray-400 mt-1 text-center">
          Enter - отправить, Shift+Enter - новая строка
        </p>
      </div>
    </form>
  );
}