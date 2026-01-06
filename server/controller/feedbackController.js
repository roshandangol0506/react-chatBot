const catchAsync = require("../utils/catchAsync");
const {
  postToServer,
  newPostToServer,
} = require("../services/server.services");
const AppError = require("../utils/appError");
const { successResponse } = require("../utils/successResponse");
const Email = require("./email");

exports.feedback = catchAsync(async (req, res, next) => {
  const url = `${process.env.CONTROL_PANEL_PROTOCOL}://${process.env.CONTROL_PANEL_URL}/api/leads?branchId=${req.body.branch_id}`;
  const panelKey = process.env.CONTROL_PANEL_KEY;

  const bodyData = {
    sender: req.body.visitorId,
    first_name: req.body.fullName,
    email: req.body.emailAddress,
    phone: req.body.mobileNumber,
    type: req.body.interest || req.body.type || "",
    interest: req.body.interest || req.body.type || "",
    source_group: "web",
    description: req.body.suggestion,
    organization_id: req.body.org_id,
    last_name: "",
  };
  let headers = {
    "Content-Type": "application/json",
    apikey: panelKey,
  };

  let response = await newPostToServer(url, bodyData, headers);
  let data = await response;
  let message = `Thank you for your feedback — our team will review it soon.`;
  let types = req.body.type;
  if (response.success) {
    successResponse(res, data, message, "success", 200);

    // const USER_REDIS_KEY = `${process.env.ORGANIZATION_ID}:users`;

    // let jsondata = {
    //   name: data.data?.first_name ? data.data?.first_name : "",
    //   email: data.data?.email ? data.data?.email : "",
    //   mobile: data.data?.phone
    //     ? data.data?.phone
    //     : data.data?.mobile
    //     ? data.data?.mobile
    //     : data.data?.details?.phone_number
    //     ? data.data?.details?.phone_number
    //     : data.data?.details?.phoneNumber
    //     ? data.data?.details?.phoneNumber
    //     : "",
    // };

    // await client.hset(USER_REDIS_KEY, data.data?.sender, jsondata, ["navigationHistory"]);
    let mailConfig = data;
    mailConfig.emailTo = process.env.EMAIL_TO;
    mailConfig.type = types;
    mailConfig.title = req.body.title ? req.body.title : "";

    await new Email(mailConfig).feedbackComplain();
  } else {
    return next(new AppError("Something went wrong", 400));
  }
});
