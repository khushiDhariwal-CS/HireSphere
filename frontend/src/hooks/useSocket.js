import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux';
import { pushRealtimeNotification, fetchNotifications } from '../features/notifications/notificationSlice';
import { useToast } from './useToast';

export const useSocket = () => {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const { toast } = useToast();

  useEffect(() => {
    if (!user || !token) return;

    // On serverless deployments notifications are read from durable database state.
    // Also reconcile after reconnects to avoid missing cross-instance events.
    const refresh = () => { if (!document.hidden) dispatch(fetchNotifications()); };
    const interval = setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    if (import.meta.env.VITE_NOTIFICATION_POLL_ONLY === 'true') {
      return () => { clearInterval(interval); window.removeEventListener('focus', refresh); };
    }
    const socketUrl = import.meta.env.VITE_SOCKET_URL || '/';
    const socket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('notification:new', (notification) => {
      dispatch(pushRealtimeNotification(notification));
      toast({
        title: notification.title,
        message: notification.message,
        type: 'info',
      });
    });

    return () => {
      socket.disconnect();
      clearInterval(interval);
      window.removeEventListener('focus', refresh);
    };
  }, [user, token, dispatch, toast]);
};
