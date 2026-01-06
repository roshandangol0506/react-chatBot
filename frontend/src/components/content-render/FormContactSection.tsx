import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@radix-ui/react-popover";
import { CalendarIcon, X } from "lucide-react";
import { useState } from "react";
import type { Message, VisitorData } from "../../types/chat.types";
import { Button } from "../ui/button";
import { Calendar } from "../ui/calendar";

interface FormContactProps {
  data: Message;
  isLatest: boolean;
  renderMessage: (
    message: string | null,
    audio: string | null,
    sender: "user" | "bot" | "agentMessage",
    type: any
  ) => void;
  visitorData: VisitorData;
}

interface FormData {
  [key: string]: string;
}

interface ValidationError {
  [key: string]: string;
}

interface DatePickerState {
  [key: string]: boolean;
}

const FormContactSection = ({
  data,
  isLatest,
  renderMessage,
  visitorData,
}: FormContactProps) => {
  const [formData, setFormData] = useState<FormData>({});
  const [errors, setErrors] = useState<ValidationError>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [datePickerOpen, setDatePickerOpen] = useState<DatePickerState>({});
  const env = import.meta.env;

  if (!data) return null;

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateField = (
    type: string,
    value: string
  ): { isValid: boolean; message: string } => {
    let isValid = true;
    let message = "";

    if (type === "policy") {
      if (value === "") {
        message = "Policy Number should not be empty";
        isValid = false;
      } else if (!/^(ML\d{10}|[1-79]\d{11})$/.test(value)) {
        message = "Please Enter Valid Policy Number";
        isValid = false;
      }
    } else if (type === "lastName") {
      if (value === "") {
        message = "Last Name should not be empty";
        isValid = false;
      } else if (!/^[A-Za-z.]{2,}$/.test(value)) {
        message = "Enter a valid last name (only letters)";
        isValid = false;
      }
    } else if (type === "date") {
      if (value === "") {
        message = "Date of Birth is required";
        isValid = false;
      } else if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        message = "Enter DOB in yyyy-mm-dd format";
        isValid = false;
      }
    }

    return { isValid, message };
  };

  const handleDateChange = (name: string, date: Date | undefined) => {
    if (date) {
      setDate(date);
      const formattedDate = date.toISOString().split("T")[0];
      setFormData((prev) => ({ ...prev, [name]: formattedDate }));
      if (errors[name]) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        });
      }
    }
    setDatePickerOpen((prev) => ({ ...prev, [name]: false }));
  };

  const handleSubmit = async () => {
    const newErrors: ValidationError = {};
    let isAllValid = true;

    // Validate all fields
    data.allData.form.elements.forEach((element: any) => {
      if (element.validation) {
        const value = formData[element.label] || "";
        const validation = validateField(element.validation.type, value);

        if (!validation.isValid) {
          newErrors[element.label] = validation.message;
          isAllValid = false;
        }
      }
    });

    setErrors(newErrors);

    if (!isAllValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData: any = {
        ...formData,
        visitorId: visitorData.visitorId,
      };

      if (data.allData?.subtype) {
        submitData.subtype = data.allData.subtype;
      }

      const response = await fetch(
        `${env.VITE_SOCKET_PROTOCOL}://${env.VITE_SOCKET_HOST}:${env.VITE_SOCKET_PORT}/${data.allData.post}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(submitData),
        }
      );

      const result = await response.json();
      console.log(result, "consoling data after submitting");
      if (result.status === "fail" || result.status === "error") {
        renderMessage(result.message, null, "bot", null);
        setFormData({});
        setErrors({});
        return;
      }

      // Handle different response types
      if (result.template) {
        renderMessage(
          "Your interest to become an agent has been forwarded to the concerned department. We will get back to you soon.",
          null,
          "bot",
          null
        );
      } else if (result.data) {
        // Handle other data types based on your requirements
        console.log("Response data:", result.data);
      }

      setFormData({});
      setErrors({});
    } catch (error) {
      console.error("Error submitting form:", error);
      renderMessage("Server error, please try again", null, "bot", null);

      setFormData({});
      setErrors({});
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    renderMessage(data.allData.exitMSG, null, "bot", null);
    setFormData({});
    setErrors({});
  };

  return (
    <div>
      <div className="message-content mb-3">
        {(data.sender === "bot" || data.sender === "agentMessage") && (
          <p className="text-(--primary-color) font-extrabold">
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

      {isLatest && data.allData?.form?.elements && (
        <div className="contactcard relative top-1.5 bg-white p-6 rounded-lg shadow-md">
          <button
            onClick={handleClose}
            className="absolute right-5 top-3 text-(--primary-color) cursor-pointer hover:text-(--secondary-color)"
            style={{ width: "13px" }}
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6 text-(--primary-color)" />
          </button>

          <h6 className="font-bold text-center text-(--primary-color) mb-2">
            {data.allData.name}
          </h6>

          <p
            className="text-xs font-medium leading-tight pb-2.5"
            style={{ borderBottom: "2px solid #900D12" }}
          >
            Please fill in the details below
          </p>

          {/* Form Fields */}
          <div className="mt-4">
            <ul className="space-y-4 p-2">
              {data.allData.form.elements.map((element: any, index: number) => {
                if (element.type === "textbox") {
                  return (
                    <li key={index} className="flex flex-col">
                      <label className="mb-1 text-sm font-medium">
                        {element.title}
                      </label>
                      <input
                        name={element.label}
                        type="text"
                        placeholder={element.placeholder}
                        value={formData[element.label] || ""}
                        onChange={(e) =>
                          handleInputChange(element.label, e.target.value)
                        }
                        onFocus={(e) => {
                          handleInputChange(element.label, e.target.value);
                        }}
                        className={`text-sm text-center p-2.5 border rounded-lg ${
                          errors[element.label]
                            ? "border-(--primary-color)"
                            : "border-(--secondary-color)"
                        }`}
                      />
                      {errors[element.label] && (
                        <p className="error-msg text-(--primary-color) text-xs mt-1 text-center">
                          {errors[element.label]}
                        </p>
                      )}
                    </li>
                  );
                }

                if (element.type === "date") {
                  return (
                    <li key={index} className="flex flex-col">
                      <label className="mb-1 text-sm font-medium">
                        {element.title}
                      </label>
                      <Popover
                        open={datePickerOpen[element.label] || false}
                        onOpenChange={(open) =>
                          setDatePickerOpen((prev) => ({
                            ...prev,
                            [element.label]: open,
                          }))
                        }
                      >
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={`w-full justify-between font-normal text-center ${
                              errors[element.label]
                                ? "border-red-500"
                                : "border-gray-300"
                            }`}
                          >
                            <span className="flex-1 text-center">
                              {date
                                ? date.toLocaleDateString()
                                : element.placeholder}
                            </span>
                            <CalendarIcon className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="m-auto w-auto overflow-hidden p-0"
                          align="start"
                        >
                          <Calendar
                            mode="single"
                            selected={date}
                            captionLayout="dropdown"
                            fromYear={1955}
                            onSelect={(date) =>
                              handleDateChange(element.label, date)
                            }
                            disabled={(date) => date > new Date()}
                          />
                        </PopoverContent>
                      </Popover>
                      {errors[element.label] && (
                        <p className="error-msg text-red-600 text-xs mt-1 text-center">
                          {errors[element.label]}
                        </p>
                      )}
                    </li>
                  );
                }

                if (element.type === "submitbutton") {
                  return (
                    <li key={index}>
                      <div className="flex justify-center gap-2.5 mt-4">
                        {element.button.map((btnObj: any, btnIndex: number) => (
                          <button
                            key={btnIndex}
                            onClick={
                              btnObj.type === "submit"
                                ? handleSubmit
                                : handleClose
                            }
                            disabled={isSubmitting && btnObj.type === "submit"}
                            className="px-4 py-2 rounded-lg text-white font-medium cursor-pointer text-sm"
                            style={{
                              backgroundColor:
                                btnObj.type === "submit"
                                  ? "var(--primary-color)"
                                  : "var(--secondary-color)",
                            }}
                          >
                            {isSubmitting && btnObj.type === "submit"
                              ? "Loading..."
                              : btnObj.submit}
                          </button>
                        ))}
                      </div>
                    </li>
                  );
                }

                return null;
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormContactSection;
