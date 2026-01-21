
// Konfigurasi Server AWS EC2 Anda
// Port 80 terbuka berdasarkan aturan keamanan sgr-0ba27c187ec7b1dc3
export const API_BASE_URL = 'http://18.143.168.234/api'; 

// Helper untuk mengambil token auth dari local storage
const getAuthHeaders = () => {
  const token = localStorage.getItem('ayosea_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// Wrapper standar untuk Fetch API agar lebih rapi
export const api = {
  get: async (endpoint: string) => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: { ...getAuthHeaders() }
    });
    if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
    return res.json();
  },

  post: async (endpoint: string, body: any) => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeaders() 
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
    return res.json();
  },

  put: async (endpoint: string, body: any) => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeaders() 
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
    return res.json();
  },

  delete: async (endpoint: string) => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() }
    });
    if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
    return true;
  },

  // Khusus untuk Upload Gambar (Multipart/Form-Data)
  upload: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }, // Jangan set Content-Type manual untuk FormData
      body: formData
    });
    
    if (!res.ok) throw new Error('Upload failed');
    const data = await res.json();
    return data.url; // Mengembalikan URL gambar publik dari server EC2
  }
};
