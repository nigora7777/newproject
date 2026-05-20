import { api } from './client';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fakeAiReply(userText, hasFiles) {
  if (hasFiles) {
    return `Документ обработан. По твоему запросу "${userText || '(без текста)'}" — в реальной версии ИИ здесь дал бы развёрнутый анализ содержимого.`;
  }
  return `Ты написала: "${userText}". Это mock-ответ.`;
}

function buildStages() {
  return [
    { id: 'upload', label: 'Загрузка документа', status: 'pending' },
    { id: 'ocr', label: 'Распознавание текста', status: 'pending' },
    { id: 'analyze', label: 'Анализ содержимого', status: 'pending' },
    { id: 'reply', label: 'Формирование ответа', status: 'pending' },
  ];
}

export async function getHistory() {
  const { data } = await api.get('/chat/messages');
  return data.messages || [];
}

export async function sendMessage({ content, files }, onProgress) {
  const userMessage = {
    id: Date.now(),
    role: 'user',
    content,
    timestamp: new Date().toISOString(),
    attachments: files.map((f, i) => ({
      id: `att-${Date.now()}-${i}`,
      fileName: f.name,
      sizeBytes: f.size,
      downloadUrl: URL.createObjectURL(f),
    })),
  };

  let progressMessage = null;

  if (files.length > 0) {
    progressMessage = {
      id: `progress-${Date.now()}`,
      role: 'progress',
      stages: buildStages(),
      timestamp: new Date().toISOString(),
    };

    onProgress?.(progressMessage);

    for (let i = 0; i < progressMessage.stages.length; i++) {
      progressMessage.stages[i].status = 'running';
      onProgress?.({ ...progressMessage, stages: [...progressMessage.stages] });
      await delay(900);

      progressMessage.stages[i].status = 'done';
      onProgress?.({ ...progressMessage, stages: [...progressMessage.stages] });
    }

    await delay(300);
  } else {
    await delay(500);
  }

  const assistantMessage = {
    id: Date.now() + 1,
    role: 'assistant',
    content: fakeAiReply(content, files.length > 0),
    timestamp: new Date().toISOString(),
    attachments: [],
    stages: progressMessage ? progressMessage.stages : [],
  };

  return { userMessage, assistantMessage, progressMessage, };
}