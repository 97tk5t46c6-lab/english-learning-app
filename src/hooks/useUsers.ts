import { useState, useCallback } from 'react';

export interface User {
  id: string;
  name: string;
}

interface UsersData {
  users: User[];
  currentUserId: string;
}

const STORAGE_KEY = 'el-users';

function loadUsers(): UsersData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  // Default: single user
  const defaultUser: User = { id: 'default', name: '默认用户' };
  return { users: [defaultUser], currentUserId: 'default' };
}

function saveUsers(data: UsersData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let nextId = Date.now();

export function useUsers() {
  const [data, setData] = useState<UsersData>(loadUsers);

  const currentUser = data.users.find(u => u.id === data.currentUserId) || data.users[0];

  const switchUser = useCallback((userId: string) => {
    setData(prev => {
      const next = { ...prev, currentUserId: userId };
      saveUsers(next);
      return next;
    });
  }, []);

  const addUser = useCallback((name: string) => {
    const id = `user_${nextId++}`;
    setData(prev => {
      const next = {
        users: [...prev.users, { id, name }],
        currentUserId: id,
      };
      saveUsers(next);
      return next;
    });
  }, []);

  return {
    users: data.users,
    currentUser,
    switchUser,
    addUser,
  };
}
