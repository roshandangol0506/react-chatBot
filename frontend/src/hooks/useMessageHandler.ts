import { useCallback } from "react";
import { getSocket } from "../socket/socket";
import type {
  BotMessage,
  Message,
  UserDetails,
  VisitorData,
} from "../types/chat.types";
import { addToGoBackHistory } from "./goBackStore";

export const useMessageHandler = (
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>,
  setshiftKey: React.Dispatch<React.SetStateAction<boolean>>,
  setLatestQuickReplyId: React.Dispatch<React.SetStateAction<string | null>>,
  livechatRef: React.MutableRefObject<boolean>,
  livechatAgentName: React.MutableRefObject<string>,
  visitorData: VisitorData,
  userDetails: UserDetails,
  setShowMenu: React.Dispatch<React.SetStateAction<boolean>>,
  setShowGoBackButton: React.Dispatch<React.SetStateAction<boolean>>
) => {
  const renderMessage = useCallback(
    (
      message: string | null,
      audio: string | null,
      sender: "user" | "bot" | "agentMessage",
      type: string,
      data: any = [],
      allData?: BotMessage | null,
      goBack?: { dataSave: boolean; render: boolean } | null
    ) => {
      setShowMenu(false);
      const userMessage: Message = {
        id: Date.now().toString(),
        botName: livechatRef.current
          ? livechatAgentName.current || "Agent"
          : visitorData.details?.name || null,
        content: message ? message : type === "audio" ? "Voice message" : "",
        sender: sender,
        timestamp: new Date(),
        type: type,
        ...(audio ? { audioUrl: audio as string } : {}),
        ...(type === "quick_reply" && data.length > 0 ? { buttons: data } : {}),
        ...((type === "detailDrawer" ||
          type === "pagination" ||
          type === "generalSlider") &&
        data.length > 0
          ? { data: data }
          : {}),
        ...(type === "contact" && data ? { dataObj: data } : {}),
        ...((type === "location" || type === "formContactSection") && allData
          ? { allData: allData }
          : {}),
      };
      setMessages((prev) => [...prev, userMessage]);
      if (
        type === "quick_reply" ||
        type === "detailDrawer" ||
        type === "pagination" ||
        type === "location" ||
        type === "generalSlider" ||
        type === "contact" ||
        type === "formContactSection"
      ) {
        setLatestQuickReplyId(userMessage.id);
      } else {
        setLatestQuickReplyId(null);
      }

      if (goBack && goBack.dataSave) {
        const historyMessage = {
          ...userMessage,
          id: `${userMessage.id}_goBack_${Date.now()}`,
        };
        if (goBack.render) {
          addToGoBackHistory(historyMessage);
        }
        setShowGoBackButton(true);
      }
    },
    [
      livechatRef,
      livechatAgentName,
      visitorData,
      setMessages,
      setLatestQuickReplyId,
    ]
  );

  const messageSend = useCallback(
    async (
      message: string | null,
      attachment: any,
      location?: {
        latitude: number;
        longitude: number;
        data_type: string;
      } | null
    ) => {
      const socket = getSocket();
      if (!socket) return;
      setShowGoBackButton(false);
      if (!livechatRef.current) {
        setshiftKey(true);
        if (message?.startsWith("livechat:request:")) {
          socket.emit(
            "livechat:request",
            message.split("livechat:request:")[1]
          );
          return;
        }
        socket.emit(
          "user:message",
          location ? location : message,
          userDetails,
          visitorData?.details || null,
          visitorData?.visitorId || null,
          "web",
          attachment
        );
      } else {
        socket.emit(
          "message:sent",
          {
            ...(message && { text: message }),
            ...(message && { payload: message }),
            attachment,
          },
          null,
          visitorData?.details || null
        );
      }
    },
    [livechatRef, setshiftKey, userDetails, visitorData]
  );

  return { renderMessage, messageSend };
};
