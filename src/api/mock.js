import MockAdapter from 'axios-mock-adapter';
import { api } from './client';

export const initMockServer = () => {
  // Задержка ответа 0, настройка вручную в chat.js
  const mock = new MockAdapter(api, { delayResponse: 0 });

  
  mock.onGet('/chat/messages').reply((config) => {
    const authHeader = config.headers?.Authorization;
    
    // Если токен равен 'error' или пустой —  ошибка 401 "имитация"
    if (!authHeader || authHeader.includes('error')) {
      return [401, { message: 'Unauthorized' }];
    }

    // Если токен правильный — возвращаем стартовую историю чата
    return [
      200,
      {
        messages: [
        //   { id: '1', role: 'user', content: 'Привет!', timestamp: new Date().toISOString() },
          { id: '2', role: 'assistant', content: 'Привет! Mock-сервер активен. Введите сообщение и прикрепите файлы.', timestamp: new Date().toISOString() }
        ]
      }
    ];
  });

  // 2. Имитация отправки сообщения
  mock.onPost('/chat/send').reply((config) => {
    const authHeader = config.headers?.Authorization;
    if (!authHeader || authHeader.includes('error')) {
      return [401, { message: 'Unauthorized' }];
    }
    return [200, { success: true }];
  });
};
