
import axios from 'axios';
import { API_URL } from '../config';
import { loadSession, clearSession } from './authApi';

export const UNAUTHORIZED_EVENT = 'inventory:unauthorized';

// cream clientul pentru inventar
const itemsClient = axios.create({
  baseURL: `${API_URL}/api/items`,
});

// adaugam tokenul la fiecare cerere
itemsClient.interceptors.request.use((config) => {
  const session = loadSession();

  if (session) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }

  return config;
});

// tratam tokenul invalid sau expirat
itemsClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearSession();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    return Promise.reject(error);
  }
);

// preluam toate obiectele din inventar
export const getItems = async () => {
  const response = await itemsClient.get('');
  return response.data.data;
};

// adaugam un obiect nou
export const createItem = async (item) => {
  const response = await itemsClient.post('', item);
  return response.data.data;
};

// actualizam un obiect existent
export const updateItem = async (id, item) => {
  const response = await itemsClient.put(`/${id}`, item);
  return response.data.data;
};

// stergem un obiect din inventar
export const deleteItem = async (id) => {
  await itemsClient.delete(`/${id}`);
};

// preluam fisierul csv de la server
export const exportCSV = async () => {
  const response = await itemsClient.get('/export.csv', {
    responseType: 'blob',
  });

  return response.data;
};
