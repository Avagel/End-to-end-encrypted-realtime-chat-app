"use client";

import { useEffect, useRef, useCallback } from "react";

interface UseWebSocketOptions {
  onMessage: (data: any) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onError?: () => void;
}

export function useWebSocket(
  token: string | null,
  options: UseWebSocketOptions,
) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const connect = useCallback(() => {
    if (!token || !mountedRef.current) return;

    if (
      wsRef.current?.readyState === WebSocket.OPEN ||
      wsRef.current?.readyState === WebSocket.CONNECTING
    ) {
      return;
    }

    const ws = new WebSocket(`wss://whisperbox.koyeb.app/ws?token=${token}`);

    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) return;
      options.onOpen?.();
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        optionsRef.current.onMessage(data);
      } catch {}
    };

    ws.onclose = (event) => {
      if (!mountedRef.current) return;
      options.onClose?.();

      
      if (mountedRef.current && event.code !== 1000) {
        reconnectTimer.current = setTimeout(() => {
          connect();
        }, 3000);
      }
    };

    ws.onerror = () => {
      options.onError?.();
    };
  }, [token]);
  const send = useCallback((recipientId: string, payload: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          event: "message.send",
          to: recipientId,
          payload,
        }),
      );

      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (wsRef.current) {
        wsRef.current.onclose = null; 
        wsRef.current.close(1000);
      }
    };
  }, [connect]);

  return { send, wsRef };
}
