// services/websocketService.ts
class WebSocketService {
    // Явно указываем URL для Socket.io
    baseUrl = 'http://localhost:8000';

    getUrl() {
        return this.baseUrl;
    }
}

export const websocketService = new WebSocketService();