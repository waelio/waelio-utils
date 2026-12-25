import { notifyMe, type NotifyPayload } from './utils/notify_me';

export { notifyMe, notifyMe as _notifyMe };
export type { NotifyPayload };

export default {
  notifyMe,
  _notifyMe: notifyMe,
};
