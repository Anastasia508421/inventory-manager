
import axios from 'axios';
import { API_URL } from '../config';

// preluam toate obiectele din inventar
export const getItems = async () => {
  const response = await axios.get(`${API_URL}/api/items`);
  return response.data.data;
};

// adaugam un obiect nou
export const createItem = async (item) => {
  const response = await axios.post(`${API_URL}/api/items`, item);
  return response.data.data;
};

// actualizam un obiect existent
export const updateItem = async (id, item) => {
  const response = await axios.put(`${API_URL}/api/items/${id}`, item);
  return response.data.data;
};

// stergem un obiect din inventar
export const deleteItem = async (id) => {
  await axios.delete(`${API_URL}/api/items/${id}`);
};
