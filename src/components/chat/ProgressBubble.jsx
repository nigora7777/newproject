import { CheckIcon, XMarkIcon, ArrowPathIcon } from '@heroicons/react/24/solid';

const STATUS_ICONS = {
  pending: (
    // Пустой кружок
    <span className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
  ),
  running: (
    // Крутилка из Heroicons
    <ArrowPathIcon className="w-5 h-5 text-[#a0a0a0] animate-spin flex-shrink-0" />
  ),
  done: (
    // Зелёный кружок с галочкой
    <span className="w-5 h-5 rounded-full bg-[#2365bc] flex items-center
                     justify-center flex-shrink-0">
      <CheckIcon className="w-3.5 h-3.5 text-white" strokeWidth={3} />
    </span>
  ),
  error: (
    // Красный кружок с крестиком
    <span className="w-5 h-5 rounded-full bg-red-500 flex items-center
                     justify-center flex-shrink-0">
      <XMarkIcon className="w-3.5 h-3.5 text-white" strokeWidth={3} />
    </span>
  ),
};

const TEXT_COLORS = {
  pending: 'text-gray-400',
  running: 'text-gray-900 font-medium',
  done: 'text-gray-700',
  error: 'text-red-600 font-medium',
};

export default function ProgressBubble({ stages, errorMessage }) {
  return (
    <div className="flex justify-start">
      <div className="bg-white text-gray-900 rounded-2xl rounded-bl-md
                      border border-gray-200 shadow-sm px-4 py-3 max-w-[75%]">
        <div className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wide">
          Обработка документа
        </div>

        <ul className="space-y-2">
          {stages.map((stage) => (
            <li key={stage.id} className="flex items-center gap-3">
              {STATUS_ICONS[stage.status]}
              <span className={`text-sm ${TEXT_COLORS[stage.status]}`}>
                {stage.label}
              </span>
            </li>
          ))}
        </ul>

        {errorMessage && (
          <div className="mt-2 text-xs text-red-600 border-t border-red-100 pt-2">
            {errorMessage}
          </div>
        )}
      </div>
    </div>
  );
}