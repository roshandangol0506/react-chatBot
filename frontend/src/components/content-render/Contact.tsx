import { useState } from "react";
import type { Message } from "../../types/chat.types";

interface ContactProps {
  data: Message;
  isLatest: boolean;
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
}

const Contact = ({
  data,
  isLatest,
  renderMessage,
  messageSend,
}: ContactProps) => {
  const [isVisible, setIsVisible] = useState(true);

  if (!data) return null;

  const handleClose = () => {
    setIsVisible(false);
  };

  const handleButtonClick = () => {
    if (data.dataObj?.button) {
      const { payload, link, title } = data.dataObj.button;

      if (payload) {
        renderMessage(title, null, "user", "text");
        messageSend(payload, null);
      } else if (link) {
        window.open(link, "_blank");
      }
    }
  };

  const renderPhoneNumbers = (phoneValue: string, title: string) => {
    const phoneNumbers = phoneValue.split("/");

    return (
      <li className="flex flex-wrap">
        <span className="text-[13px] font-bold mr-1.5">{title}: </span>
        {phoneNumbers.map((number, index) => (
          <span key={index}>
            <a href={`tel:${number}`} className="text-[13px] hover:underline">
              {number}
            </a>
            {index < phoneNumbers.length - 1 && (
              <span className="text-[#900D12] mx-0.5">/</span>
            )}
          </span>
        ))}
      </li>
    );
  };

  if (!isVisible) return null;

  return (
    <div>
      <div className="message-content mb-3">
        {(data.sender === "bot" || data.sender === "agentMessage") && (
          <p className="text-[#900D12] font-extrabold">
            {data.botName || "Bot"}
          </p>
        )}
        {data.content && (
          <p className="text-base sm:text-lg wrap-break-words mb-1.5">
            {data.content}
          </p>
        )}
        <span className="message-time text-xs text-gray-600">
          {data.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>

      {data.dataObj && isLatest && (
        <div className="contactcard relative top-1.5 bg-white p-4 rounded-lg shadow-md">
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center text-red-600 hover:bg-gray-100 rounded transition-colors cursor-pointer"
            aria-label="Close"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          {/* Name */}
          <h6 className="font-bold text-center text-[#900D12] mb-2.5">
            {data.dataObj?.Name}
          </h6>

          {/* Subtitle */}
          <p className="text-center border-b-2 border-[#900D12] pb-2.5 text-xs font-medium leading-3.5 mb-4">
            {data.dataObj?.subtitle}
          </p>

          {/* Contact Information */}
          <div className="contactlist">
            <ul className="list-none p-0 mb-4">
              {data.dataObj?.info.map((element, index) => {
                if (element.key === "Email") {
                  return (
                    <li key={index} className="flex mb-2">
                      <span className="text-[13px] font-bold">
                        {element.title}:
                      </span>
                      <span className="text-[13px] pl-1.5 wrap-break-word">
                        <a
                          href={`mailto:${element.value}?subject=Contact US`}
                          className="hover:underline"
                        >
                          {element.value}
                        </a>
                      </span>
                    </li>
                  );
                }

                if (element.key === "Phone") {
                  return (
                    <div key={index} className="mb-2">
                      {renderPhoneNumbers(element.value, element.title)}
                    </div>
                  );
                }

                if (element.key === "toll-free") {
                  return (
                    <li key={index} className="flex mb-2">
                      <span className="text-[13px] font-bold">
                        {element.title}:
                      </span>
                      <span className="text-[13px] px-1.5">
                        <a
                          href={`tel:${element.value}`}
                          className="hover:underline"
                        >
                          {element.value}
                        </a>
                      </span>
                    </li>
                  );
                }

                if (element.key === "Fax") {
                  return (
                    <li key={index} className="flex mb-2">
                      <span className="text-[13px] font-bold">
                        {element.title}:
                      </span>
                      <span className="text-[13px] px-1.5">
                        {element.value}
                      </span>
                    </li>
                  );
                }

                return null;
              })}
            </ul>
          </div>

          {/* Google Maps */}
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3532.316786669471!2d85.31739197542328!3d27.707503725484656!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39eb190fc0e2860b%3A0x3d2a232a5cc86438!2sPrabhu%20Mahalaxmi%20Life%20Insurance%20Ltd!5e0!3m2!1sen!2snp!4v1748432270572!5m2!1sen!2snp"
            width="100%"
            height="200"
            className="border-0 mt-2.5 w-full rounded"
            allowFullScreen
            loading="lazy"
          />

          {/* Button */}
          {data.dataObj?.button && (
            <button
              className="bg-[#900D12] text-white border-0 py-2.5 px-5 w-full mt-4 rounded cursor-pointer text-sm font-medium hover:bg-[#7a0a0f] transition-colors"
              onClick={handleButtonClick}
            >
              {data.dataObj?.button?.title}
            </button>
          )}

          {/* Social Media Links */}
          {data.dataObj?.facebook && data.dataObj?.facebook.length > 0 && (
            <div className="flex justify-center relative top-1.5 mt-4">
              {data.dataObj.facebook.map((elem, index) => {
                return (
                  <div key={index} className="mx-1.5">
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      href={elem.link}
                      className="group inline-block transform transition-transform duration-200 ease-in-out hover:scale-100"
                    >
                      <img
                        src={elem.img}
                        alt={elem.title}
                        className={`rounded-full ${
                          elem.link.includes("instagram")
                            ? "w-7.5 mt-0.5"
                            : "w-8"
                        } transition-transform duration-200 group-hover:scale-110`}
                      />
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Contact;
