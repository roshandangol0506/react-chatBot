const ServerServices = require("../services/server.services");
const AppError = require("../utils/appError");
const { successResponse } = require("../utils/successResponse");
const Email = require("./email");

const loggerModule = require("../logger/main");
const { client } = require("../utils/redis");
const { errorLogger, accessLogger } = loggerModule;

// const url =`https://${process.env.DASHBOARD_SERVER}/rest/v1/Organizations/${process.env.ORGANIZATION_ID}/leads`
const url = `${process.env.DASHBOARD_PROTOCOL}://${process.env.DASHBOARD_SERVER}:${process.env.DASHBOARD_PORT}/rest/v1/Organizations/${process.env.ORGANIZATION_ID}/leads`;
const apoinmentURL = `${process.env.DASHBOARD_PROTOCOL}://${process.env.DASHBOARD_SERVER}:${process.env.DASHBOARD_PORT}/rest/v1/schedulers`;

exports.userInterestController = async function (req, res, next) {
  const url = `${process.env.CONTROL_PANEL_PROTOCOL}://${process.env.CONTROL_PANEL_URL}/api/leads?branchId=${req.body.branch_id}`;
  const panelKey = process.env.CONTROL_PANEL_KEY;

  let headers = {
    "Content-Type": "application/json",
    apikey: panelKey,
  };

  console.log(req.body, "req body of user Interest>>>");
  let bodyData = {
    sender: req.body.visitorId,
    first_name: req.body.fullname,
    email: req.body.mobile_email,
    phone: req.body.mobileNumber || "No Number",
    type: "userInterest",
    interest: req.body.interest
      ? `${req.body.interest} (${req.body.description})`
      : req.body.droper
      ? `${req.body.droper}  (${req.body.description})`
      : "",
    source_group: req.body.source || "web",
    description: "User Location= " + req.body.current_address || "",
    organization_id: req.body.org_id,
    last_name: "",
  };
  console.log(bodyData, "body Data to pass in dashboard>>>", url);
  let response = await ServerServices.httpService(
    url,
    headers,
    (method = "POST"),
    bodyData
  );
  let data = await response.json();
  console.log(data, "Response after posing in dashboard>>>");
  let type = "User Interest submitted successfully.";
  if (data.success) {
    successResponse(res, data, type, "success", 200);
    const USER_REDIS_KEY = `${process.env.ORGANIZATION_ID}:users`;

    let jsondata = {
      name: data.data?.first_name ? data.data?.first_name : "",
      email: data.data?.email ? data.data?.email : "",
      mobile: data.data?.phone
        ? data.data?.phone
        : data.data?.mobile
        ? data.data?.mobile
        : data.data?.details?.phone_number
        ? data.data?.details?.phone_number
        : data.data?.details?.phoneNumber
        ? data.data?.details?.phoneNumber
        : "",
    };

    await client.hset(USER_REDIS_KEY, data.data?.sender, jsondata, [
      "navigationHistory",
    ]);

    let mailConfig = {
      fullName: bodyData.first_name,
      product: bodyData.interest,
      email: bodyData.email,
      mobile: bodyData.phone,
      address: req.body.current_address ? req.body.current_address : "",
      emailTo: process.env.USERINTEREST,
    };
    if (mailConfig.product.length > 0 || mailConfig.product) {
      await new Email(mailConfig).userInterest();
    }
  } else {
    return next(new AppError("Something went wrong", 400));
  }
};
