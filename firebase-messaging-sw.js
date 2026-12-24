// firebase-messaging-sw.js — วางไว้โฟลเดอร์เดียวกับ index.html (https://sis-shak1r.github.io/kruSWM/)
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyDympXGNEhI29Ruhy71pxeuwxlOcoueyag',
  authDomain: 'smart-islam-school.firebaseapp.com',
  projectId: 'smart-islam-school',
  storageBucket: 'smart-islam-school.firebasestorage.app',
  messagingSenderId: '24882421588',
  appId: '1:24882421588:web:71eb0f529b0733b9acf2c1'
});

const APP_URL = 'https://sis-shak1r.github.io/kruSWM/';
const ICON = APP_URL + 'favicon.png';

const messaging = firebase.messaging();

// ให้ service worker เวอร์ชันใหม่ทำงานทันที
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// เซิร์ฟเวอร์ส่งแบบ data-only → แสดงแจ้งเตือนเองที่นี่ (ทำงานเมื่อแอพปิดอยู่/อยู่เบื้องหลัง)
messaging.onBackgroundMessage((payload) => {
  const d = payload.data || {};
  const isChat = d.type === 'chat';
  const options = {
    body: d.body || '',
    icon: d.icon || ICON,
    badge: ICON,
    tag: isChat ? 'c-' + d.roomId : 'n-' + (d.notificationId || Date.now()),
    renotify: isChat,
    data: {
      type: isChat ? 'chat' : 'notification',
      id: d.notificationId || '',
      roomId: d.roomId || '',
      link: d.link || ''
    }
  };
  if (d.image) options.image = d.image;
  return self.registration.showNotification(d.title || 'SWM Teacher', options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const isChat = data.type === 'chat' && data.roomId;

  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if (c.url.indexOf(APP_URL) === 0 && 'focus' in c) {
        await c.focus();
        c.postMessage(isChat
          ? { type: 'open-chat', roomId: data.roomId }
          : { type: 'open-notification', id: data.id || '' });
        return;
      }
    }
    let query = '';
    if (isChat) query = '?c=' + encodeURIComponent(data.roomId);
    else if (data.id) query = '?n=' + encodeURIComponent(data.id);
    await self.clients.openWindow(APP_URL + query);
  })());
});
