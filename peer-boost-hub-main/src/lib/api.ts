const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  getToken(): string | null {
    return this.token || localStorage.getItem('auth_token');
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  getCurrentUserId(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userId;
    } catch (error) {
      console.error('Failed to decode token:', error);
      return null;
    }
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    const token = this.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth endpoints
  async login(credentials: { email: string; password: string }) {
    const result = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (result.token) {
      this.setToken(result.token);
    }
    return result;
  }

  async register(userData: { full_name: string; email?: string; password: string }) {
    const result = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    if (result.token) {
      this.setToken(result.token);
    }
    return result;
  }

  // Profile endpoints
  async getProfiles() {
    return this.request('/profiles');
  }

  async getProfile(id: string) {
    return this.request(`/profiles/${id}`);
  }

  async updateProfile(id: string, data: any) {
    return this.request(`/profiles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Doubts endpoints
  async getDoubts() {
    return this.request('/doubts');
  }

  async createDoubt(doubt: any) {
    return this.request('/doubts', {
      method: 'POST',
      body: JSON.stringify(doubt),
    });
  }

  async updateDoubt(id: string, data: any) {
    return this.request(`/doubts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Doubt responses endpoints
  async getDoubtResponses(doubtId: string) {
    return this.request(`/doubt-responses/doubt/${doubtId}`);
  }

  async createDoubtResponse(response: any) {
    return this.request('/doubt-responses', {
      method: 'POST',
      body: JSON.stringify(response),
    });
  }

  async updateDoubtResponse(id: string, data: any) {
    return this.request(`/doubt-responses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getPointsLog(userId: string) {
    return this.request(`/points-log/user/${userId}`);
  }

  async createPointsLog(entry: any) {
    return this.request('/points-log', {
      method: 'POST',
      body: JSON.stringify(entry),
    });
  }

  // Notes endpoints
  async getNotes() {
    return this.request('/notes');
  }

  async createNote(note: { title: string; description?: string; subject: string; branch?: string; file: File }) {
    const formData = new FormData();
    formData.append('title', note.title);
    if (note.description) formData.append('description', note.description);
    formData.append('subject', note.subject);
    if (note.branch) formData.append('branch', note.branch);
    formData.append('file', note.file);

    const url = `${API_BASE_URL}/notes`;
    const headers: Record<string, string> = {};
    const token = this.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async updateNote(id: string, data: any) {
    return this.request(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteNote(id: string) {
    return this.request(`/notes/${id}`, {
      method: 'DELETE',
    });
  }

  // Skills endpoints
  async getSkills() {
    return this.request('/skills');
  }

  async createSkill(skill: { title: string; description: string; category: string; max_attendees: number; session_date?: string }) {
    return this.request('/skills', {
      method: 'POST',
      body: JSON.stringify(skill),
    });
  }

  async updateSkill(id: string, data: any) {
    return this.request(`/skills/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteSkill(id: string) {
    return this.request(`/skills/${id}`, {
      method: 'DELETE',
    });
  }

  async getSkillBookings(skillId: string) {
    return this.request(`/skills/${skillId}/bookings`);
  }

  async bookSkill(skillId: string) {
    return this.request(`/skills/${skillId}/bookings`, {
      method: 'POST',
    });
  }

  async confirmBooking(skillId: string, bookingId: string, isConfirmed: boolean) {
    return this.request(`/skills/${skillId}/bookings/${bookingId}`, {
      method: 'PUT',
      body: JSON.stringify({ is_confirmed: isConfirmed }),
    });
  }

  async deleteBooking(skillId: string, bookingId: string) {
    return this.request(`/skills/${skillId}/bookings/${bookingId}`, {
      method: 'DELETE',
    });
  }

  // Badges endpoints (assuming we add this to backend)
  async getBadges() {
    return this.request('/badges');
  }

  // Add more endpoints as needed...
}

export const apiClient = new ApiClient();
