export interface Message {
  id: string;
  botName: string | null;
  content: string;
  sender: "user" | "bot" | "agentMessage";
  timestamp: Date;
  type?: string;
  audioUrl?: string;
  buttons?: {
    title?: string;
    payload?: string;
    type?: string;
    text?: string;
    link?: string;
  }[];
  data?: DataItem[];
  dataObj?: DataObj;
  allData?: any;

  subtype?: string;
  action?: string;
  back?: { title: string; payload: string };

  goBack?: { dataSave: boolean; render: true };
}

export interface UserDetails {
  name: string;
  phone: string;
  email: string;
  subject: string;
}

export type Attachment = {
  payload: {
    mediaId: string;
    path: string;
  } | null;
  type: string;
} | null;

export interface TransferRequest {
  text: string;
  id: string;
  type: string;
  ping?: boolean;
  notification?: boolean;
  buttons?: {
    title: string;
    payload: string;
  }[];
}

export interface BotMessage {
  result: string;
  sender: string;
  message: string;
  text: string;
  id: string;
  type: string;
  uiMsg: string;
  response_time: number;
  "Tool Used?": boolean;
  "Language Required": string;
  intentTime: number;
  GatedTime: number;
  AgentInvokeTime: number;
  custom: {
    path: string;
    text: string;
    type: string;
  };
  question: string;

  agentName?: string;
  ping?: boolean;
  notification?: boolean;
  buttons?: any;

  agentId: string;
  attachment?: {
    type: string;
    payload: string;
    size: number;
  };
  isOfflineMessage: boolean;
  targetCategory: string;
  targetSource: string;

  subtitle?: string;
  title?: string;
  data?: any;

  subtype?: string;
  action?: string;
  back?: { title: string; payload: string };

  button?: { contents?: { title: string; type: string }[] };
  for?: string;
  header?: string;
  img?: string;

  name?: string;
  post?: string;
  form?: Elements;

  goBack?: { dataSave: boolean; render: boolean };
}

export interface Elements {
  elements: {
    label: string;
    order: string;
    title: string;
    type: string;
    placeholder: string;
    utterances?: {
      message: string;
    }[];
    validation?: {
      type: string;
      error: string;
    };
    button?: {
      submit: string;
      type: string;
    }[];
  }[];
}

export interface DataObj {
  Name: string;
  subtitle: string;
  info: Array<{
    key: string;
    title: string;
    value: string;
  }>;
  button?: {
    title: string;
    payload?: string;
    link?: string;
  };
  facebook: Array<{
    title: string;
    img: string;
    link: string;
  }>;
}

export interface DataItem {
  title?: string;
  subtitle?: string;
  interest?: string;
  img?: string;
  button?: {
    contents?: ButtonContent[];
  };

  id?: string;
  lable?: string;
  data?: { for?: string; id?: string }[];
  placeholder?: string;
  type?: string;
  validation?: {
    required?: boolean;
    fullName?: boolean;
    droper?: boolean;
    email?: boolean;
  };

  number?: number;
  question?: string;
  answer?: string;

  for?: string;
  header?: string;

  Map?: { latitude?: string; longitude?: string };
  features?: { District?: string; location?: string; phone?: string };
}

export interface ButtonContent {
  title?: string;
  id?: string;
  Back_icon?: BackIcon;
  Details?: DetailsContent;
  type?: string;
}

export interface BackIcon {
  title: string;
  payload: string;
  purchase_interest: string;
  ignore?: string;
}

export interface DetailsContent {
  title?: string;
  paragraph?: string;
  subtitle?: string;
  subtitle1?: SubtitleSection[];
  button?: {
    contents: DetailsButton[];
  };
  interest?: string;
  img?: {
    img?: string;
    subtitle?: string;
  }[];
}

export interface SubtitleSection {
  title: string;
  subtitle?: string;
  listitem?: {
    text: string;
    paragraph: string;
    data: {
      subtext: string;
    }[];
  }[];
}

export interface DetailsButton {
  title: string;
  payload?: string;
  link?: string;
}

export interface VoiceResponse {
  mediaId: string;
  path: string;
}

export interface ValidationRules {
  required: boolean;
  fullName?: boolean;
  droper?: boolean;
  email?: boolean;
  suggestion?: boolean;
  problem?: boolean;
  mobile?: boolean;
}

export interface FormDataInner {
  for: string;
  id?: string;
}

export interface FormField {
  id: string;
  label: string;
  placeholder: string;
  type: string;
  validation: ValidationRules;
  data?: FormDataInner[]; // for dropdowns, etc.
}

export interface FormDetail {
  title: string;
  type: "form";
  subtype?: string;
  action: string;
  buttons: {
    data: {
      title?: string;
      payload?: string;
      type?: string;
      text?: string;
    }[];
  };
  data: FormField[];
  back: { title: string; payload: string };
  goBack: { dataSave: boolean; render: boolean };
}

export interface VisitorData {
  visitorId: string;
  details: OrganizationDetails | null;
  userDetails: UserLead | null;
}

export interface OrganizationDetails {
  header_Logo: string;
  header_Name: string;
  bot_Logo: string;
  Welcome_Message: string;
  gdpr: boolean;
  country: string;
  primaryColor: string;
  secondaryColor: string;
  org_id: string;
  branch_id: string;
  region_id: string;
  name: string;
}

export interface UserLead {
  visitorId: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  source: string;
  category: string;
  joined: boolean;
  connected: boolean;
  UserConnectedDetails: {
    org_id: string;
    branch_id: string;
    region_id: string | null;
  };
  navigationHistory: Record<string, unknown>;
  sessionHistory: Record<string, string>;
  phone: string;
}

export interface VisitorContextType {
  visitorData: VisitorData;
  isLoading: boolean;
  error: string | null;
}
