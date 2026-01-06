import React, { useState } from "react";
import { X } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import type { ButtonContent, Message } from "../../types/chat.types";
interface DetailDrawerProps {
  data: Message;
  isLatest: boolean;
  handleButtonClick: (type: string, title: string, payload: string) => void;
}

const DetailDrawer = ({
  data,
  isLatest,
  handleButtonClick,
}: DetailDrawerProps) => {
  const [selectedDetail, setSelectedDetail] = useState<ButtonContent | null>(
    null
  );
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  const handleViewDetails = (content: ButtonContent) => {
    setSelectedDetail(content);
  };

  const toggleListItem = (index: number) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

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
      <div className="detailDrawer min-w-50 sm:w-57.5 lg:w-67.5 max-w-67.5 mx-auto">
        {/* Main Carousel */}
        {isLatest && (
          <Carousel className="w-full">
            <CarouselContent>
              {Array.isArray(data?.data)
                ? data?.data?.map((item, index) => (
                    <CarouselItem key={index}>
                      <Card className="rounded-4xl">
                        <CardContent className="bg-(--primary-color) rounded-4xl">
                          {item.img && (
                            <img
                              src={item.img}
                              alt={item.title}
                              className="cardContent w-full sm:h-44 md:h-48 object-cover mb-3 sm:mb-4 rounded-t-4xl"
                            />
                          )}

                          <div className="pb-4">
                            {/* Title */}
                            <h3 className="item-title bg-(--secondary-color) text-white text-lg text-center font-semibold sm:font-bold sm:text-base md:text-lg py-1 mb-2 sm:mb-3 my-4">
                              {item.title}
                            </h3>
                            <div className="px-4">
                              {/* Subtitle */}
                              {item.subtitle && (
                                <p className="item-subtitle text-sm text-center mb-3 sm:mb-4 line-clamp-3 text-gray-100">
                                  {item.subtitle}
                                </p>
                              )}

                              {/* Buttons */}
                              {item.button && (
                                <div className="item-button flex flex-wrap justify-between">
                                  {item.button?.contents?.map(
                                    (content, idx) => (
                                      <React.Fragment key={idx}>
                                        <Button
                                          onClick={() =>
                                            handleViewDetails(content)
                                          }
                                          variant="default"
                                          className="text-[10px] sm:text-xs md:text-sm px-2 sm:px-3 py-1 sm:py-1.5"
                                        >
                                          {content.title}
                                        </Button>

                                        {content.Back_icon &&
                                          !content.Back_icon.ignore && (
                                            <Button
                                              onClick={() =>
                                                handleButtonClick(
                                                  data.type ?? "",
                                                  content.Back_icon?.title ??
                                                    "",
                                                  content?.Back_icon?.payload ??
                                                    ""
                                                )
                                              }
                                              variant="secondary"
                                              className="text-[10px] sm:text-xs md:text-sm px-2 sm:px-3 py-1 sm:py-1.5"
                                            >
                                              {content.Back_icon.title}
                                            </Button>
                                          )}
                                      </React.Fragment>
                                    )
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </CarouselItem>
                  ))
                : ""}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        )}
        {/* Detail Drawer */}
        {selectedDetail && selectedDetail.Details && (
          <div className="fixed inset-0 bg-opacity-50 z-50 flex items-center justify-center p-2 sm:p-4">
            <div className="bg-white min-w-screen w-screen max-w-screen sm:max-w-4xl max-h-[80vh] overflow-y-auto">
              {/* Header */}
              <div className="sticky top-0 bg-white border-b p-3 sm:p-4 flex justify-between items-center">
                <h5 className="text-lg sm:text-xl font-bold text-center">
                  {selectedDetail.Details.title}
                </h5>
                <Button
                  onClick={() => setSelectedDetail(null)}
                  variant="ghost"
                  size="icon"
                  className="hover:bg-gray-100"
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6 text-red-600" />
                </Button>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-6 text-gray-700">
                {selectedDetail.Details.subtitle && (
                  <h4 className="text-base sm:text-lg font-semibold mb-3">
                    {selectedDetail.Details.subtitle}
                  </h4>
                )}

                {selectedDetail.Details.paragraph && (
                  <p className="mb-4 text-sm sm:text-base text-justify">
                    {selectedDetail.Details.paragraph}
                  </p>
                )}

                {/* Images */}
                {selectedDetail.Details.img &&
                  selectedDetail.Details.img.map((imgItem, idx) => (
                    <div key={idx} className="mb-4">
                      <img
                        src={imgItem.img}
                        alt="Detail"
                        className="w-full rounded-lg mb-2"
                      />
                      {imgItem.subtitle && (
                        <p className="text-gray-600 text-xs sm:text-sm">
                          {imgItem.subtitle}
                        </p>
                      )}
                    </div>
                  ))}

                {/* Subtitle Sections with Lists */}
                {selectedDetail.Details.subtitle1?.map(
                  (section, sectionIdx) => (
                    <div key={sectionIdx} className="mb-6">
                      <h4 className="text-base sm:text-lg font-semibold mb-2 text-gray-800">
                        {section.title}
                      </h4>

                      {section.subtitle && (
                        <p className="text-gray-600 mb-3 text-sm sm:text-base">
                          {section.subtitle}
                        </p>
                      )}

                      {section.listitem && (
                        <ul className="space-y-1 px-2 text-sm sm:text-base">
                          {section.listitem.map((item, itemIdx) => (
                            <li key={itemIdx} className="ml-4 list-decimal">
                              <div
                                onClick={() => toggleListItem(itemIdx)}
                                className="cursor-text transition text-justify"
                                dangerouslySetInnerHTML={{
                                  __html: item.text,
                                }}
                              />

                              {item.paragraph && expandedItems.has(itemIdx) && (
                                <ul className="ml-6 mt-2">
                                  <li className="text-gray-600 list-none pt-3  text-justify">
                                    {item.paragraph}
                                  </li>
                                </ul>
                              )}

                              {item.data && (
                                <ul className="ml-6 mt-2 space-y-1">
                                  {item.data.map((subItem, subIdx) => (
                                    <li
                                      key={subIdx}
                                      className="list-disc text-gray-600  text-justify"
                                      dangerouslySetInnerHTML={{
                                        __html: subItem.subtext,
                                      }}
                                    />
                                  ))}
                                </ul>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )
                )}

                {/* Action Buttons */}
                {selectedDetail.Details.button && (
                  <div className="flex flex-wrap justify-between gap-2 sm:gap-3 mt-6 mb-2">
                    {selectedDetail.Details.button.contents.map(
                      (btn, btnIdx) => (
                        <Button
                          key={btnIdx}
                          onClick={() =>
                            handleButtonClick(
                              data.type ?? "",
                              btn.title ?? "",
                              btn.payload ?? ""
                            )
                          }
                          variant="default"
                          className="text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-1.5"
                        >
                          {btn.title}
                        </Button>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailDrawer;
