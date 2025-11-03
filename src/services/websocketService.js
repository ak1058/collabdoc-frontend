import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { getRawAuthToken } from '../utils/cookies'; // We need the raw token

const API_BASE_URL = 'http://localhost:8080';

let stompClient = null;
let subscriptions = [];

// Callbacks for the component to hook into
// --- THIS IS THE FIX ---
// The variables were named incorrectly.
let onContentReceivedCallback = () => {};
let onChangesReceivedCallback = () => {};
// -------------------------

/**
 * Creates a new STOMP client.
 */
const createClient = () => {
  return new Client({
    webSocketFactory: () => new SockJS(`${API_BASE_URL}/ws`),
    connectHeaders: {
      Authorization: `Bearer ${getRawAuthToken()}`,
    },
    debug: (str) => {
      console.log('STOMP: ' + str);
    },
    reconnectDelay: 5000,
    heartbeatIncoming: 0, // Disable incoming heartbeat
    heartbeatOutgoing: 10000, // Send heartbeat every 10s
  });
};

/**
 * Connects to the WebSocket service for a specific document.
 */
const connect = (documentId, onContentReceived, onChangesReceived) => {
  if (stompClient && stompClient.active) {
    console.warn('STOMP: Already connected.');
    return;
  }

  // Assign callbacks (this line will now work)
  onContentReceivedCallback = onContentReceived;
  onChangesReceivedCallback = onChangesReceived;

  stompClient = createClient();

  // 4. Set the onConnect callback
  stompClient.onConnect = (frame) => {
    console.log('STOMP: Connected successfully.', frame);

    // A) Subscribe to "full content" (private)
    const contentSub = stompClient.subscribe(
      `/user/topic/document/${documentId}/content`, 
      (message) => {
        try {
          // This message is *always* a JSON object
          const content = JSON.parse(message.body);
          onContentReceivedCallback(content);
        } catch (e) {
          console.error('Failed to parse content message:', e, message.body);
        }
      }
    );

    // B) Subscribe to "live changes" (public)
    const changesSub = stompClient.subscribe(
      `/topic/document/${documentId}/changes`, 
      (message) => {
        try {
          // Parse the new payload: { delta: {...}, sender: "amit" }
          const payload = JSON.parse(message.body);
          onChangesReceivedCallback(payload); // <-- Pass the whole payload
        } catch (e) {
          console.error('Failed to parse changes message:', e, message.body);
        }
      }
    );

    subscriptions = [contentSub, changesSub];

    // C) Send "Join" message
    stompClient.publish({
      destination: `/app/document/${documentId}/join`,
    });
  };

  // 5. Set error callback
  stompClient.onStompError = (frame) => {
    console.error('STOMP: Broker reported error: ' + frame.headers['message']);
    console.error('STOMP: Error details: ' + frame.body);
  };

  // 6. Activate the client
  stompClient.activate();
};

/**
 * Disconnects the STOMP client.
 */
const disconnect = () => {
  if (stompClient) {
    // Unsubscribe from all
    subscriptions.forEach(sub => sub.unsubscribe());
    subscriptions = [];
    
    stompClient.deactivate();
    stompClient = null;
    console.log('STOMP: Disconnected.');
  }
};

/**
 * Publishes an edit to the server.
 */
const sendEdit = (documentId, delta, fullDelta) => { // <-- UPDATED
  if (stompClient && stompClient.active) {
    stompClient.publish({
      destination: `/app/document/${documentId}/edit`,
      body: JSON.stringify({
        delta: delta,
        fullDelta: fullDelta, // <-- SEND FULL DELTA
      }),
    });
  } else {
    console.error('STOMP: Cannot send edit, client is not active.');
  }
};

export const websocketService = {
  connect,
  disconnect,
  sendEdit,
};

