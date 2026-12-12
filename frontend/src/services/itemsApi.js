
import axios from 'axios';
import { API_URL } from '../config';

// preluam toate obiectele din inventar
export const getItems = async () => {
  const response = await axios.get(`${API_URL}/api/items`);
  return response.data.data;
};
