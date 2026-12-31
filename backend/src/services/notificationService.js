import { Notification } from '../models/Notification.js';
import { emitToUser } from '../config/socket.js';

export const createNotification = async ({
  recipient,
  type = 'system',
  title,
  message,
  link = '',
  metadata = {},
}) => {
  const notification = await Notification.create({
    recipient,
    type,
    title,
    message,
    link,
    metadata,
  });

  emitToUser(recipient, 'notification:new', notification);
  return notification;
};
