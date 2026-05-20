import MockAdapter from 'axios-mock-adapter';
import { api } from './client'; // Укажите правильный путь к вашему файлу с axios.create

export const initMockServer = () => {
  // Задержку здесь ставим 0, так как мы будем управлять временем вручную через setTimeout
  const mock = new MockAdapter(api, { delayResponse: 0 });

  // 1. Имитация истории чата
  mock.onGet('/chat/history').reply((config) => {
    const authHeader = config.headers?.Authorization;
    if (!authHeader || authHeader.includes('error')) {
      return [401, { message: 'Unauthorized' }];
    }
    return [
      200,
      [
        { id: '1', role: 'user', content: 'Привет!', timestamp: new Date().toISOString() },
        { id: '2', role: 'assistant', content: 'Привет! Mock-сервер активен. Введите сообщение.', timestamp: new Date().toISOString() }
      ]
    ];
  });

  // 2. Имитация отправки сообщения
  mock.onPost('/chat/send').reply((config) => {
    const authHeader = config.headers?.Authorization;
    if (!authHeader || authHeader.includes('error')) {
      return [401, { message: 'Unauthorized' }];
    }

    // Возвращаем базовый успешный статус, а всю магию прогресса берет на себя функция sendMessage
    return [200, { success: true }];
  });
};