// socket.ts
import { io, type Socket } from "socket.io-client";
import type { BotMessage, VoiceResponse } from "../types/chat.types";

let socket: Socket | null = null;

export const connectSocket = (
  onConnect: () => void,
  onDisconnect: () => void,
  onConnectError: (error: any) => void,
  onBotMessage: (data: BotMessage) => void,
  onBotTyping: () => void,
  onBotStopTyping: () => void,
  onVoiceResponse: (data: VoiceResponse) => void,
  onLivechatStarted: (data: string) => void,
  onLivechatEnded: () => void
): Socket => {
  if (!socket) {
    const env = import.meta.env;
    const socketUrl = `${env.VITE_SOCKET_PROTOCOL}://${env.VITE_SOCKET_HOST}:${env.VITE_SOCKET_PORT}`;

    socket = io(socketUrl, {
      transports: ["websocket", "polling"],
      autoConnect: true,
      timeout: 20000,
    });

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("message:received", onBotMessage);
    socket.on("bot:typing", onBotTyping);
    socket.on("botStop:typing", onBotStopTyping);
    socket.on("voice:response", onVoiceResponse);
    socket.on("livechat:started", onLivechatStarted);
    socket.on("livechat:ended", onLivechatEnded);
  }

  return socket;
};

export const getSocket = (): Socket | null => socket;

export const disconnectSocket = () => {
  if (socket) {
    console.log("I am inside socket disconnect");
    socket.disconnect();
    socket = null;
  }
};
