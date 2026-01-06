import React, { useState } from "react";
import type { Message } from "../../types/chat.types";

interface LocationProps {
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

const Location = ({
  data,
  isLatest,
  renderMessage,
  messageSend,
}: LocationProps) => {
  const [showInput, setShowInput] = useState(false);
  const [locationInput, setLocationInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [inputError, setInputError] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  if (!data) return null;

  const allData = data.allData;
  if (!allData) return null;

  const handleGetLocation = () => {
    setIsSearching(true);

    if (!navigator.geolocation) {
      alert("Sorry, your browser does not support HTML5 geolocation.");
      setIsSearching(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        try {
          const locationData = {
            latitude: position.coords.latitude as number,
            longitude: position.coords.longitude as number,
            data_type: "Nearest Branch Location" as string,
          };
          renderMessage(locationData.data_type, null, "user", "text");
          messageSend(null, null, locationData);

          setIsVisible(false);
        } catch (err) {
          console.error("Location error:", err);
          setIsSearching(false);
        }
      },
      (error) => {
        setIsSearching(false);

        let errorMessage = "";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage =
              "You have denied the request for Geolocation. Please enable it in your browser settings:\n\n" +
              "1. Chrome (Desktop): Click the lock icon in the address bar, select Location > Allow, and refresh.\n" +
              "2. Safari (Mac): Go to Safari > Preferences > Websites > Location, set to Allow.\n" +
              "3. For more help, refer to your browser's location settings.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage =
              "Location information is unavailable. Please check your device settings.";
            break;
          case error.TIMEOUT:
            errorMessage =
              "The request to get your location timed out. Please try again.";
            break;
          default:
            errorMessage = "An unknown error occurred. Please try again later.";
        }

        alert(errorMessage);
      }
    );
  };

  const handleTypeLocation = () => {
    setShowInput(true);
  };

  const handleSearchLocation = () => {
    const trimmedInput = locationInput.trim();

    if (!trimmedInput) {
      setInputError(true);
      return;
    }

    const message = `branch near ${trimmedInput}`;
    renderMessage(message, null, "user", "text");
    messageSend(message, null);

    setIsVisible(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearchLocation();
    }
  };

  const handleClose = () => {
    setIsVisible(false);
  };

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

      {isLatest && isVisible && (
        <div className="relative bg-white rounded-lg shadow-md p-6 border border-gray-200 w-full">
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center text-[#900D12] hover:bg-gray-100 rounded-xs transition-colors cursor-pointer"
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

          {/* Header */}
          {allData.header && (
            <h3 className="text-lg font-semibold text-gray-800 mb-3 pr-6 text-center">
              {allData.header}
            </h3>
          )}

          {/* Image */}
          {allData.img && (
            <div className="flex justify-center mb-4">
              <img
                src={allData.img}
                alt="Location"
                className="w-20 h-20 object-contain"
              />
            </div>
          )}

          {/* Subtitle */}
          {allData.subtitle && (
            <p className="text-sm text-gray-600 mb-4 leading-relaxed text-center">
              {Array.isArray(allData.subtitle)
                ? allData?.subtitle?.map((line: any, i: number) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < allData.subtitle.length - 1 && <br />}
                    </React.Fragment>
                  ))
                : allData.subtitle}
            </p>
          )}

          {/* Buttons */}
          {allData.button?.contents && (
            <div className="space-y-3">
              {allData.button.contents?.map(
                (content: { title: string; type: string }, index: number) => (
                  <div key={index}>
                    {content.type === "send_location" && (
                      <button
                        onClick={handleGetLocation}
                        disabled={isSearching}
                        className="w-full bg-[#900D12] text-white py-2.5 px-4 rounded-md hover:bg-[#7a0b0f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium cursor-pointer"
                      >
                        {isSearching ? "Searching..." : content.title}
                      </button>
                    )}

                    {content.type === "type_location" && !showInput && (
                      <button
                        onClick={handleTypeLocation}
                        className="w-full bg-transparent text-[#900D12] py-2.5 px-4 rounded-md border border-[#900D12] hover:bg-[#900D12] hover:text-white transition-colors text-sm font-medium cursor-pointer"
                      >
                        {content.title}
                      </button>
                    )}
                  </div>
                )
              )}

              {showInput && (
                <div
                  className={`flex items-center gap-2 ${
                    inputError ? "animate-shake" : ""
                  }`}
                >
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={locationInput}
                      onChange={(e) => {
                        setLocationInput(e.target.value);
                        setInputError(false);
                      }}
                      onFocus={() => setInputError(false)}
                      onKeyPress={handleKeyPress}
                      placeholder={
                        inputError
                          ? "Please enter a valid location"
                          : "Type Location"
                      }
                      autoComplete="off"
                      className={`w-full py-2 px-4 border text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-[#900D12] ${
                        inputError
                          ? "border-red-500 text-red-500 placeholder-red-400"
                          : "border-gray-300"
                      }`}
                    />
                  </div>
                  <button
                    onClick={handleSearchLocation}
                    className="bg-[#900D12] text-white p-2.5 rounded-md hover:bg-[#7a0b0f] transition-colors cursor-pointer"
                    aria-label="Search"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Location;
