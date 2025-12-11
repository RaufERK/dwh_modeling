// hooks/useWebSocket.ts
import { useEffect, useRef, useCallback } from 'react';
import io, { Socket } from 'socket.io-client';

export const useWebSocket = (url: string) => {
    const socketRef = useRef<Socket | null>(null);

    const connect = useCallback(() => {
        socketRef.current = io(url, {
            transports: ['websocket', 'polling']
        });

        socketRef.current.on('connect', () => {
            console.log('WebSocket connected');
        });

        socketRef.current.on('disconnect', () => {
            console.log('WebSocket disconnected');
        });

        socketRef.current.on('error', (error) => {
            console.error('WebSocket error:', error);
        });

        return socketRef.current;
    }, [url]);

    const disconnect = useCallback(() => {
        if (socketRef.current) {
            socketRef.current.disconnect();
            socketRef.current = null;
        }
    }, []);

    const emit = useCallback((event: string, data: any) => {
        if (socketRef.current) {
            socketRef.current.emit(event, data);
        }
    }, []);

    const on = useCallback((event: string, callback: (...args: any[]) => void) => {
        if (socketRef.current) {
            socketRef.current.on(event, callback);
        }
    }, []);

    const off = useCallback((event: string, callback?: (...args: any[]) => void) => {
        if (socketRef.current) {
            if (callback) {
                socketRef.current.off(event, callback);
            } else {
                socketRef.current.off(event);
            }
        }
    }, []);

    useEffect(() => {
        return () => {
            disconnect();
        };
    }, [disconnect]);

    return {
        connect,
        disconnect,
        emit,
        on,
        off,
        isConnected: () => socketRef.current?.connected || false
    };
};