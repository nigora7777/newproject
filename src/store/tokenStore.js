// import { create } from 'zustand';

// export const useTokenStore = create((set) => ({
//   token: '',
//   setToken: (token) => set({ token }),
//   clearToken: () => set({ token: '' }),
// }));



import { create } from 'zustand';

export const useTokenStore = create((set) => ({
  token: '',
  user: { displayName: 'Пользователь API', email: 'token@auth.local' }, // Дефолтный заглушечный юзер
  setToken: (token) => set({ token }),
  setUser: (user) => set({ user }),
  clearToken: () => set({ token: '', user: null }),
}));