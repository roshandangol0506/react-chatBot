import { useEffect, useState } from "react";
import type { FormDetail, VisitorData } from "../../types/chat.types";
import { Button } from "../ui/button";

interface FormSupportProps {
  data: FormDetail | null;
  setFormDetail: (data: FormDetail | null) => void;
  InsuranceCategory: string | null;
  visitorData: VisitorData;
  renderMessage: (
    message: string | null,
    audio: string | null,
    sender: "user" | "bot" | "agentMessage",
    type: any
  ) => void;
}

const FormSupport = ({
  data,
  setFormDetail,
  InsuranceCategory,
  visitorData,
  renderMessage,
}: FormSupportProps) => {
  if (!data) return null;

  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const env = import.meta.env;

  useEffect(() => {
    const initialValues: Record<string, string> = {};

    if (visitorData?.userDetails?.name) {
      initialValues.fullName = visitorData.userDetails.name;
    }
    if (visitorData?.userDetails?.email) {
      initialValues.emailAddress = visitorData.userDetails.email;
    }
    if (visitorData?.userDetails?.mobile) {
      initialValues.mobileNumber = visitorData.userDetails.mobile;
    }

    setFormValues(initialValues);
  }, [visitorData]);

  useEffect(() => {
    console.log(InsuranceCategory);
  }, [InsuranceCategory]);

  // Check if field should be disabled
  const isFieldDisabled = (fieldId: string): boolean => {
    if (fieldId === "fullName" && visitorData?.userDetails?.name) {
      return true;
    }
    if (fieldId === "emailAddress" && visitorData?.userDetails?.email) {
      return true;
    }
    if (fieldId === "mobileNumber" && visitorData?.userDetails?.mobile) {
      return true;
    }
    return false;
  };

  // Handle input change
  const handleChange = (id: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => ({ ...prev, [id]: "" }));
  };

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    data.data.forEach((field) => {
      const value = formValues[field.id]?.trim();
      const rules = field.validation || {};

      if (rules.required && !value) {
        newErrors[field.id] = `${field.label} is required`;
      } else if (rules.fullName && value && !/^[A-Za-z\s]+$/.test(value)) {
        newErrors[field.id] = "Full name should contain only letters";
      } else if (
        rules.email &&
        value &&
        !/^(\d{10})|([a-zA-Z0-9_\-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([a-zA-Z0-9\-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/.test(
          value
        )
      ) {
        newErrors[field.id] = "Invalid email address";
      } else if (rules.droper && value === "default") {
        newErrors[field.id] = "Please select a valid option";
      } else if ((rules.suggestion || rules.problem) && value.length <= 20) {
        newErrors[
          field.id
        ] = `There must be 20 characters in the ${field.id} !!!`;
      } else if (rules.mobile && !/^9\d{9}$/.test(value)) {
        newErrors[field.id] = `Please Enter Valid mobile number !!!`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload = {
        ...formValues,
        visitorId: visitorData?.visitorId,
        branch_id: visitorData?.details?.branch_id,
        org_id: visitorData?.details?.org_id,
        interest: InsuranceCategory,
      };

      const response = await fetch(
        `${env.VITE_SOCKET_PROTOCOL}://${env.VITE_SOCKET_HOST}:${env.VITE_SOCKET_PORT}/${data.action}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error("Failed to submit form");

      const result = await response.json();
      setFormDetail(null);
      renderMessage(result.for, null, "bot", null);
    } catch (err) {
      setFormDetail(null);
      renderMessage(
        "Sorry, there was a problem sending your details. Try again soon.",
        null,
        "bot",
        null
      );
      console.error("Error submitting form:", err);
    } finally {
      setLoading(false);
    }
  };

  // Cancel handler
  const handleCancel = () => {
    renderMessage(
      "Oops! you have cancelled the form midway",
      null,
      "bot",
      null
    );
    setFormDetail(null);
  };

  return (
    <div className="fixed inset-0 bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-[#f3f3f3] rounded-lg w-full max-w-full sm:max-w-4xl min-h-full max-h-full overflow-y-auto">
        <div className="sticky top-0 bg-[#f3f3f3] p-8 sm:p-4 flex justify-between items-center">
          {/* <h5 className="text-lg sm:text-xl font-bold">{data.title}</h5> */}
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="px-8 space-y-4">
          <h5 className="text-lg sm:text-xl font-bold text-center text-(--primary-color)">
            {data.title}
          </h5>
          {data.data.map((field) => (
            <div key={field.id}>
              {field.type !== "dropdown" && (
                <div key={field.id} className="flex flex-col">
                  <div className="relative flex flex-col pb-3">
                    <label className="font-medium mb-1">{field.label}</label>

                    {field.type === "textarea" ? (
                      <textarea
                        id={field.id}
                        placeholder={field.placeholder}
                        value={formValues[field.id] || ""}
                        onChange={(e) => handleChange(field.id, e.target.value)}
                        onFocus={(e) => handleChange(field.id, e.target.value)}
                        disabled={isFieldDisabled(field.id)}
                        className={`border rounded-md p-2 resize-none ${
                          errors[field.id]
                            ? "border-red-500"
                            : "border-gray-300"
                        } ${
                          isFieldDisabled(field.id)
                            ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                            : ""
                        }`}
                        rows={4}
                      />
                    ) : (
                      <input
                        type={field.type}
                        id={field.id}
                        placeholder={field.placeholder}
                        value={formValues[field.id] || ""}
                        onChange={(e) => handleChange(field.id, e.target.value)}
                        onFocus={(e) => handleChange(field.id, e.target.value)}
                        disabled={isFieldDisabled(field.id)}
                        className={`border rounded-md p-2 ${
                          errors[field.id]
                            ? "border-red-500"
                            : "border-gray-300"
                        } ${
                          isFieldDisabled(field.id)
                            ? "bg-gray-200 text-gray-600 cursor-not-allowed"
                            : ""
                        }`}
                      />
                    )}

                    {errors[field.id] && (
                      <span className="text-red-600 text-sm mt-1 absolute -bottom-3">
                        {errors[field.id]}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Buttons */}
          <div className="flex justify-between gap-3 pt-4 mt-6 px-6">
            {data.buttons?.data?.map((btn, i) => (
              <Button
                key={i}
                type={btn.type === "submit" ? "submit" : "button"}
                onClick={btn.type === "cancel" ? handleCancel : undefined}
                variant={btn.type === "cancel" ? "destructive" : undefined}
                className={`${
                  btn.type === "cancel"
                    ? "text-white hover:underline"
                    : "text-white hover:underline"
                }`}
                disabled={loading}
              >
                {loading && btn.type === "submit" ? "Submitting..." : btn.text}
              </Button>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormSupport;
