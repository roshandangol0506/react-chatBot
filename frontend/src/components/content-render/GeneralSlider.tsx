import type { Message } from "../../types/chat.types";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";

interface GeneralSliderProps {
  data: Message;
  isLatest: boolean;
}

const GeneralSlider = ({ data, isLatest }: GeneralSliderProps) => {
  const renderText = (text: string | string[]) => {
    if (Array.isArray(text)) {
      return text.map((line, idx) => (
        <span key={idx}>
          {line}
          {idx < text.length - 1 && <br />}
        </span>
      ));
    }
    return text;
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

      {/* Carousel Slider */}
      {isLatest && (
        <div className="detailDrawer min-w-50 sm:w-57.5 lg:w-67.5 max-w-67.5 mx-auto">
          <Carousel
            opts={{
              align: "start",
              loop: false,
            }}
            className="w-full"
          >
            <CarouselContent>
              {Array.isArray(data?.data)
                ? data.data?.map((element: any, index: number) => (
                    <CarouselItem key={index}>
                      <div className="slide-container bg-(--primary-color) rounded-4xl shadow-sm overflow-hidden">
                        {/* Image */}
                        {element.img && (
                          <img
                            src={element.img}
                            alt="Loading..."
                            className="w-full h-auto object-cover"
                          />
                        )}

                        {/* Map */}
                        {element.Map && (
                          <iframe
                            src={`https://maps.google.com/maps?q=${element.Map.latitude},${element.Map.longitude}&hl=es;z=19&output=embed`}
                            width="100%"
                            height="200"
                            frameBorder="0"
                            style={{ border: 0 }}
                            allowFullScreen
                            className="border border-gray-300 rounded-t-4xl"
                          />
                        )}

                        {/* Content Container */}
                        <div className="">
                          {/* Title */}
                          {element.title && (
                            <h3 className="text-white text-center text-lg font-semibold mb-2 bg-(--secondary-color) my-4">
                              {renderText(element.title)}
                            </h3>
                          )}
                          <div className="px-4">
                            {/* Subtitle */}
                            {element.subtitle && (
                              <p className="text-white mb-3 line-clamp-3">
                                {renderText(element.subtitle)}
                              </p>
                            )}

                            {/* People */}
                            {element.people && element.people.phone && (
                              <div className="mb-3">
                                <p className="flex items-center gap-2 text-white">
                                  <i className="fa fa-phone"></i>
                                  {element.people.phone}
                                </p>
                              </div>
                            )}

                            {/* Features */}
                            {element.features && (
                              <div className="mb-3 space-y-1">
                                {Object.entries(element.features).map(
                                  ([key, value]: [string, any]) => {
                                    if (!value) return null;

                                    const text = Array.isArray(value)
                                      ? `${key}: ${value.join("\n     ")}`
                                      : `${key}: ${value}`;

                                    return (
                                      <p
                                        key={key}
                                        className="text-white text-sm px-2.5 py-0.5 mb-0"
                                        style={{ whiteSpace: "pre-line" }}
                                      >
                                        {text}
                                      </p>
                                    );
                                  }
                                )}
                              </div>
                            )}

                            {/* Buttons */}
                            {element.button && (
                              <div className="flex flex-wrap gap-2 mt-4">
                                {element.button.contents.map(
                                  (content: any, btnIndex: number) => (
                                    <button
                                      key={btnIndex}
                                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
                                    >
                                      {content.title}
                                    </button>
                                  )
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CarouselItem>
                  ))
                : ""}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      )}
    </div>
  );
};

export default GeneralSlider;
