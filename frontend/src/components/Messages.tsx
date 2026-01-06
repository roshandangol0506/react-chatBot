import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import { useVisitor } from "../context/org.context";
import WelcomeMessage from "./content-render/WelcomeMessage";
import Typing from "./Typing";
import QuickReply from "./content-render/QuickReply";
import GeneralReply from "./content-render/GeneralReply";
import DetailDrawer from "./content-render/DetailDrawer";
import type { Message } from "../types/chat.types";
import Pagination from "./content-render/Pagination";
import Location from "./content-render/Location";
import GeneralSlider from "./content-render/GeneralSlider";
import Contact from "./content-render/Contact";
import FormContactSection from "./content-render/FormContactSection";
import GoBackButton from "./goBackButton";

interface MessagesProps {
  isTyping: boolean;
  messages: Message[];
  renderMessage: (
    message: string | null,
    audio: string | null,
    sender: "user" | "bot" | "agentMessage",
    type: any
  ) => void;
  messageSend: (
    message: string | null,
    attachment: any,
    location?: { latitude: number; longitude: number; data_type: string } | null
  ) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  latestQuickReplyId: string | null;
  handleButtonClick: (type: string, title: string, payload: string) => void;
  setInsuranceCategory: (value: string) => void;
  showMenu: boolean;
  showGoBackButton: boolean;
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  setShowMenu: (value: boolean) => void;
  setLatestQuickReplyId: (value: string | null) => void;
}

const Messages = ({
  messages,
  renderMessage,
  messageSend,
  isTyping,
  messagesEndRef,
  latestQuickReplyId,
  handleButtonClick,
  setInsuranceCategory,
  showMenu,
  showGoBackButton,
  setMessages,
  setShowMenu,
  setLatestQuickReplyId,
}: MessagesProps) => {
  const { visitorData } = useVisitor();

  return (
    <div className={`messages-container ${showMenu ? "hidden!" : ""}`}>
      {messages.length === 0 && <WelcomeMessage />}

      {messages.map((message, key) => (
        <div
          key={key}
          className={`message ${
            message.sender === "user" ? "user-message" : "bot-message"
          }`}
        >
          {(message.sender === "bot" || message.sender === "agentMessage") && (
            <div className="message-avatar">
              <Avatar>
                <AvatarImage
                  src={visitorData?.details?.bot_Logo || "/placeholder.svg"}
                />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
            </div>
          )}
          {message.type === "quick_reply" ? (
            <QuickReply
              data={message}
              isLatest={message.id === latestQuickReplyId}
              handleButtonClick={handleButtonClick}
              setInsuranceCategory={setInsuranceCategory}
            />
          ) : message.type === "detailDrawer" ? (
            <DetailDrawer
              data={message}
              isLatest={message.id === latestQuickReplyId}
              handleButtonClick={handleButtonClick}
            />
          ) : message.type === "pagination" ? (
            <Pagination
              data={message}
              isLatest={message.id === latestQuickReplyId}
            />
          ) : message.type === "location" ? (
            <Location
              data={message}
              isLatest={message.id === latestQuickReplyId}
              renderMessage={renderMessage}
              messageSend={messageSend}
            />
          ) : message.type === "generalSlider" ? (
            <GeneralSlider
              data={message}
              isLatest={message.id === latestQuickReplyId}
            />
          ) : message.type === "contact" ? (
            <Contact
              data={message}
              isLatest={message.id === latestQuickReplyId}
              renderMessage={renderMessage}
              messageSend={messageSend}
            />
          ) : message.type === "formContactSection" ? (
            <FormContactSection
              data={message}
              isLatest={message.id === latestQuickReplyId}
              renderMessage={renderMessage}
              visitorData={visitorData}
            />
          ) : (
            <GeneralReply data={message} />
          )}
        </div>
      ))}

      {isTyping && <Typing />}
      {showGoBackButton && (
        <GoBackButton
          messageSend={messageSend}
          setMessages={setMessages}
          setShowMenu={setShowMenu}
          setLatestQuickReplyId={setLatestQuickReplyId}
        />
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};

export default Messages;
