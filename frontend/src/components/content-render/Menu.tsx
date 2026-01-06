import { useEffect, useState } from "react";

export interface MenuData {
  title: string;
  payload?: string;
  icon: string;
  link?: string;
}

export interface MenuMessage {
  title: string;
  type: string;
  goBack: {
    dataSave: boolean;
    render: boolean;
  };
  welcomeImage: string;
  descriptionEnglish: string;
  descriptionNepali: string;
  data: MenuData[];
}

interface MenuProps {
  welcomeMessage: string;
  renderMessage: (
    message: string | null,
    audio: string | null,
    sender: "user" | "bot" | "agentMessage",
    type: any
  ) => void;
  messageSend: (message: string | null, attachment: any) => void;
}

const Menu = ({ welcomeMessage, renderMessage, messageSend }: MenuProps) => {
  const [menuMessage, setMenuMessage] = useState<MenuMessage>({
    title: "",
    type: "",
    goBack: {
      dataSave: false,
      render: false,
    },
    welcomeImage: "",
    descriptionEnglish: "",
    descriptionNepali: "",
    data: [],
  });

  useEffect(() => {
    setMenuMessage({
      title: welcomeMessage,
      type: "hamburger",
      goBack: {
        dataSave: true,
        render: true,
      },
      welcomeImage: "images/menu/logo-himalayan.png",
      descriptionEnglish: welcomeMessage,
      descriptionNepali:
        "नमस्ते, म प्रभु महालक्ष्मी च्याटबोट - तपाईको स्वचालित सहायक | म तपाईलाई कसरी सहयोग गर्न सक्छु ?",
      data: [
        {
          title: "Product and Services",
          payload: "/product_info",
          icon: "images/menu/product.png",
        },
        {
          title: "Policy Services",
          payload: "/policy",
          icon: "images/menu/policyservice.png",
        },
        {
          title: "Agency",
          payload: "/agency_general",
          icon: "images/menu/agency.png",
        },
        {
          title: "Buy",
          link: "https://login.pmlil.com/auth",
          icon: "images/menu/buy-button.png",
        },
        {
          title: "Claim",
          payload: "/about_claim_info",
          icon: "images/menu/claim.png",
        },
        {
          title: "Payment",
          payload: "/payment",
          icon: "images/menu/operation.png",
        },
        {
          title: "Branches",
          payload: "/branch_handle",
          icon: "images/menu/branches.png",
        },
        {
          title: "Contact Us",
          payload: "/main_office_fed_com",
          icon: "images/menu/bank.png",
        },
      ],
    });
  }, [welcomeMessage]);

  const handleClick = (title: string | null, payload: string | null) => {
    if (title && payload) {
      renderMessage(title, null, "user", "text");
      messageSend(payload, null);
    }
  };

  return (
    <div className="menu-container">
      <div
        className="bg-[#383838] p-6 text-white"
        dangerouslySetInnerHTML={{
          __html: welcomeMessage || "",
        }}
      />
      <div className="bg-white p-6 overflow-y-auto grid grid-cols-3 gap-x-4 gap-y-6">
        {menuMessage.data.map((item, index) => (
          <div
            key={index}
            onClick={() =>
              item.link
                ? window.open(item.link, "_blank")
                : handleClick(item.title as string, item.payload as string)
            }
            className="flex flex-col items-center cursor-pointer group"
          >
            <div className="flex justify-center items-center border-2 border-(--primary-color) rounded-3xl text-center text-(--primary-color) font-bold">
              <img
                src={item.icon}
                alt={item.title}
                width={50}
                height={60}
                className="m-4 transition-transform duration-600 ease-in-out group-hover:scale-115"
              />
            </div>
            {item.link ? (
              <a
                className="flex justify-center text-center text-(--primary-color) mt-1"
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.title}
              </a>
            ) : (
              <span className="flex justify-center text-center text-(--primary-color) mt-1">
                {item.title}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Menu;
