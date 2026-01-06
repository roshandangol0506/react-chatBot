import type { Message } from "../../types/chat.types";

interface QuickReplyProps {
  data: Message;
  isLatest: boolean;
  handleButtonClick: (type: string, title: string, payload: string) => void;
  setInsuranceCategory: (value: string) => void;
}

const QuickReply = ({
  data,
  isLatest,
  handleButtonClick,
  setInsuranceCategory,
}: QuickReplyProps) => {
  if (!data) return null;

  const handlOnClick = (type: string, title: string, payload: string) => {
    handleButtonClick(type, title || "", payload || "");
    setInsuranceCategory(title);
  };
  return (
    <div className="">
      <div className="message-content mb-3">
        {(data.sender === "bot" || data.sender === "agentMessage") && (
          <p className="text-(--primary-color) font-bold">{data.botName}</p>
        )}
        <p className="text-base sm:text-lg wrap-break-words">{data.content}</p>
        <span className="message-time">
          {data.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>

      {data.buttons && data.buttons.length > 0 && isLatest && (
        <div className="flex flex-wrap gap-2 justify-center items-center">
          {data.buttons.map((item, key) => (
            <div key={key}>
              {item.link ? (
                <a
                  className="bg-(--primary-color) cursor-pointer text-white rounded-xl px-4 py-2 text-sm sm:text-base hover:bg-(--secondary-color) transition-all duration-200"
                  href={item.link}
                  target="_blank"
                >
                  {item.title}
                </a>
              ) : (
                <button
                  className="bg-(--primary-color) cursor-pointer text-white rounded-xl px-4 py-2 text-sm sm:text-base hover:bg-(--secondary-color) transition-all duration-200"
                  onClick={() =>
                    handlOnClick(
                      "quick_reply",
                      item?.title || "",
                      item.payload || ""
                    )
                  }
                >
                  {item.title}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuickReply;
