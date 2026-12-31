import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux';
import { pushRealtimeNotification } from '../features/notifications/notificationSlice';
import { useToast } from './useToast';

export const useSocket = () => {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const { toast } = useToast();

  useEffect(() => {
    if (!user || !token) return;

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
    };
  }, [user, token, dispatch, toast]);
};
