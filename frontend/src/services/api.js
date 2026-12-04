import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Any successful admin write (create / update / delete / sync) makes the public-site cache stale.
// The timestamp lives in localStorage, so dataCache.js sees it in this tab on the next read AND
// in any other open tab through the `storage` event.
export const CACHE_INVALIDATED_KEY = 'portfolio-cache:invalidated-at';
const WRITE_METHODS = ['post', 'put', 'patch', 'delete'];

const markPublicDataStale = (config = {}) => {
  const method = (config.method || '').toLowerCase();
  const url = config.url || '';
  if (!WRITE_METHODS.includes(method) || !url.startsWith('/admin')) return;
  if (url.startsWith('/admin/messages')) return; // inbox actions do not change public content
  try {
    localStorage.setItem(CACHE_INVALIDATED_KEY, String(Date.now()));
  } catch {
    // storage unavailable: the 60s freshness window still applies
  }
};

API.interceptors.response.use(
  (response) => {
    markPublicDataStale(response.config);
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export default API;
