const { client } = require("./redis");
const ServerServices = require("../server.services");
const FormData = require("form-data");
require("dotenv").config();
const fetch = require("node-fetch");
require("dotenv").config();
async function generateAIResponse(
  message,
  redisDetails,
  sender,
  source,
  userDetails,
  isLiveAgentActive
) {
  let payloadData = encodeURIComponent(message);
  let type = process.env.RASA_METADATA_TYPE;

  const personalInfo = encodeURIComponent(
    JSON.stringify({
      user_name: userDetails.name || null,
      phone_number: userDetails.phoneNumber || null,
      agent_id: userDetails?.agentId || null,
      email: userDetails.email || null,
    })
  );

  const subMetadata = encodeURIComponent(
    JSON.stringify({
      org_id: redisDetails?.org_id,
      branch_id: redisDetails?.branch_id,
    })
  );

  let openAi;
  if (message.latitude && message.longitude) {
    let latitude = message.latitude;
    let longitude = message.longitude;
    openAi = `${process.env.OpenUrl}/life-non-life-insurance?query=${message.data_type}&sender=${sender}&source=${source}&latitude=${latitude}&longitude=${longitude}&type=${type}&personal_info=${personalInfo}&liveagent=${isLiveAgentActive}&metadata=${subMetadata}`;
  } else {
    openAi = `${process.env.OpenUrl}/life-non-life-insurance/?query=${payloadData}&sender=${sender}&source=${source}&type=${type}&personal_info=${personalInfo}&liveagent=${isLiveAgentActive}&metadata=${subMetadata}`; //
  }
  const response = await ServerServices.getFromServer(openAi, {
    "Content-Type": "application/json",
  });

  let responseData = await response.json();

  if (
    responseData?.result?.text?.custom ||
    responseData?.result?.[0]?.custom ||
    responseData?.result?.custom
  ) {
    responseData = [
      {
        custom:
          responseData?.result?.text?.custom ||
          responseData?.result[0]?.custom ||
          responseData?.result?.custom,
      },
    ];
  }

  return responseData;
}

async function uploadFile(audio, filename, filetype) {
  try {
    const baseUrl = `${process.env.CONTROL_PANEL_PROTOCOL}://${process.env.CONTROL_PANEL_URL}/api`;
    const panelKey = process.env.CONTROL_PANEL_KEY;

    if (!audio) throw new Error("audio is required");

    const typeMap = {
      image: "LIVE_CHAT_IMAGE",
      audio: "LIVE_CHAT_AUDIO",
      video: "LIVE_CHAT_VIDEO",
      default: "LIVE_CHAT_FILE",
    };

    const endpointMap = {
      image: "media/singleLivechat",
      audio: "files/audioUploadLivechat",
      video: "files/videoUploadLivechat",
      default: "files/pdfUploadLivechat",
    };

    const baseType = filetype.split("/")[0];
    const type = typeMap[baseType] || typeMap.default;
    const endpoint = endpointMap[baseType] || endpointMap.default;
    const url = `${baseUrl}/${endpoint}`;

    // Build FormData
    const formData = new FormData();
    formData.append(
      "file",
      audio,
      type === "LIVE_CHAT_IMAGE"
        ? { filename, contentType: filetype }
        : filename
    );
    formData.append("type", type);

    const response = await fetch(url, {
      method: "POST",
      body: formData,
      headers: {
        apikey: panelKey,
      },
    });
    const data = await response.json();
    return { ...data.data };
  } catch (error) {
    console.error("Error in uploading file: ", error);
  }
}

module.exports = { generateAIResponse, uploadFile };
