import React from "react";
import {
  popFromGoBackHistory,
  getGoBackHistoryLength,
} from "../hooks/goBackStore";
import { ChevronsLeft } from "lucide-react";
import type { Message } from "../types/chat.types";

interface GoBackButtonProps {
  messageSend: (
    message: string | null,
    attachment: any,
    location?: any
  ) => void;
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  setShowMenu: (value: boolean) => void;
  setLatestQuickReplyId: (value: string | null) => void;
}

const GoBackButton: React.FC<GoBackButtonProps> = ({
  setMessages,
  setShowMenu,
  setLatestQuickReplyId,
}) => {
  const handleGoBack = () => {
    const historyLength = getGoBackHistoryLength();
    const previousState = popFromGoBackHistory();
    if (historyLength >= 1 && previousState) {
      if (previousState) {
        setMessages((prev) => [...prev, previousState]);

        if (
          previousState.type === "quick_reply" ||
          previousState.type === "detailDrawer" ||
          previousState.type === "pagination" ||
          previousState.type === "location" ||
          previousState.type === "generalSlider" ||
          previousState.type === "contact" ||
          previousState.type === "formContactSection"
        ) {
          setLatestQuickReplyId(previousState.id);
        } else {
          setLatestQuickReplyId(null);
        }
      }
    } else {
      setShowMenu(true);
    }
  };

  return (
    <div className="flex justify-center items-center">
      <button
        type="button"
        className="flex bg-(--secondary-color) cursor-pointer text-white rounded-xl px-4 py-2 text-sm sm:text-base hover:bg-(--primary-color) transition-all duration-200"
        onClick={handleGoBack}
      >
        <ChevronsLeft size={20} className="" /> Go Back
      </button>
    </div>
  );
};

export default GoBackButton;
