import { PaperClipIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function AttachmentChip({ attachment, onRemove, variant = 'bubble' }) {
  const sizeKb = (attachment.sizeBytes / 1024).toFixed(1);
  const isPreview = variant === 'preview';

  const baseClasses =
    'inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm max-w-xs';
  const variantClasses = isPreview
    ? 'bg-gray-100 text-gray-700 border border-gray-200'
    : 'bg-white/20 text-current hover:bg-white/30 transition';

  const content = (
    <>
      <PaperClipIcon className="w-4 h-4 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="truncate font-medium">{attachment.fileName}</div>
        <div className="text-xs opacity-75">{sizeKb} КБ</div>
      </div>
      {isPreview && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-1 text-gray-400 hover:text-[#FF5B23]"
          aria-label="Удалить файл"
        >
          <XMarkIcon className="w-4 h-4" />
        </button>
      )}
    </>
  );

  if (isPreview) {
    return <div className={`${baseClasses} ${variantClasses}`}>{content}</div>;
  }

  return (
    <a
      href={attachment.downloadUrl}
      target="_blank"
      rel="noreferrer"
      className={`${baseClasses} ${variantClasses}`}
    >
      {content}
    </a>
  );
}