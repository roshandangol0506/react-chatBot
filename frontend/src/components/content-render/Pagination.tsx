import type { Message } from "../../types/chat.types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";

interface PaginationProps {
  data: Message;
  isLatest: boolean;
}

const Pagination = ({ data, isLatest }: PaginationProps) => {
  if (!data) return null;
  return (
    <div>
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
      {isLatest && (
        <Accordion type="single" collapsible className=" bg-white">
          {Array.isArray(data?.data)
            ? data?.data?.map((item) => (
                <AccordionItem
                  key={item.number}
                  value={`item-${item.number}`}
                  className=""
                >
                  <AccordionTrigger className="text-left px-4 text-sm font-medium text-gray-800 hover:bg-gray-50">
                    <span className="font-semibold">{item.number}.</span>
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="px-4 py-3 text-xs text-gray-700 bg-gray-50 rounded-b-lg">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))
            : ""}
        </Accordion>
      )}
    </div>
  );
};

export default Pagination;
