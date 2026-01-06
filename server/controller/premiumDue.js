const ServerServices = require("../services/server.services");

const generateAuth = async function (req, res) {
  try {
    const authURL = `${process.env.PRABHU_URL}/api/Auth/token`;
    let bodyData = {
      userName: process.env.PRABHU_USERNAME,
      password: process.env.PRABHU_PASSWORD,
    };
    let response = await ServerServices.getAuthToken(authURL, bodyData);
    let data = await response.json();

    return data.tokenString;
  } catch (error) {
    console.log("Error:", error);
  }
};

exports.premiumController = async function (req, res, next) {
  try {
    const authToken = await generateAuth();

    let url = "";
    let title = "";
    let subtitle = "";
    let error_message = "";
    let bodyData = {};
    console.log(req.body, "request body from premiumController>>>");
    if (req.body.subtype === "premiumDue") {
      url = `${process.env.PRABHU_URL}/api/PolicyHolder/PolicyholderDuePremiumList`;
      title = "Your Premium Due Details";
      subtitle = "Premium Due";
      error_message = "No premium is currently due for this policy!";
    } else if (req.body.subtype === "transitionHistory") {
      url = `${process.env.PRABHU_URL}/api/PolicyHolder/PaymentHistoryByPolicyNo`;
      title = "Your Transaction History Details";
      subtitle = "Transaction History";
      error_message = "No transaction history found for this policy!";
    } else if (req.body.subtype === "issuedPolicy") {
      url = `${process.env.PRABHU_URL}/api/PolicyHolder/GetIssuedPolicies`;
      title = "Your Issued Policy Details";
      subtitle = "Issued Policy";
      error_message = "No issued policies found for this policy!";
    } else {
      url = `${process.env.PRABHU_URL}/api/PolicyHolder/GetPolicyloanInformation`;
      title = "Your Policy Loan Details";
      subtitle = "Policy Loan";
      error_message = "No Information found for Policy Loan";
    }

    bodyData = {
      policyNo: req.body.policyNumber || "",
      dob: req.body.dob || "",
      lastName: req.body.lastName || "",
    };

    console.log(url, "url and body Data of premiumController>>>", bodyData);

    let headers = {
      "Content-Type": "application/json",
      Authorization: "Bearer " + authToken,
    };

    let response = await ServerServices.httpService(
      url,
      headers,
      (method = "POST"),
      bodyData
    );

    let data = await response.json();

    console.log(data, "data received response>>>", data.data);

    if (data.code == 100) {
      let requiredData = finalResult(data.data ?? data, title, subtitle);

      console.log(requiredData, "Final Result from required Data>>>");

      if (requiredData.data.length === 0) {
        return res.status(404).json({ status: "fail", message: error_message });
      }

      return res.status(200).json({ data: requiredData });
    } else if (data.code === 101) {
      return res.status(400).json({
        status: "fail",
        message:
          data.message ||
          "Sorry we could not find any information regarding your details",
      });
    } else {
      return res.status(400).json({
        status: "fail",
        message:
          data.message ||
          "Sorry we could not find any information regarding your details",
      });
    }
  } catch (error) {
    console.log("Error:", error);
  }
};

const finalResult = function (input, title, subtitle) {
  const excludedKeys = [
    "code",
    "UserName",
    "userName",
    "message",
    "productCode",
    "currentStatus",
    "agentCode",
    "gender",
    "clientId",
    "term",
    "payTerm",
    "maturityDate",
  ];

  let accident_process = {
    title: title,
    type: "ListItem",
    subtitle: subtitle,
    multi: false,
    prabhuApi: true,
    data: [],
  };

  let foundLoanId = false;
  let isLoanIdNull = false;

  function formatKey(key) {
    const exceptions = ["DOB", "Age", "DOC", "MOP", "PAN", "TIN"];
    if (exceptions.includes(key.toUpperCase())) {
      return key.toUpperCase();
    }
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  }

  function processEntry(key, value) {
    if (excludedKeys.includes(key)) return;

    if (key === "loanId") {
      foundLoanId = true;
      if (value === null) {
        isLoanIdNull = true;
      }
    }

    if (value === null || value === undefined) return;

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (typeof item === "object" && item !== null) {
          Object.entries(item).forEach(([subKey, subValue]) => {
            processEntry(subKey, subValue);
          });
        } else {
          accident_process.data.push({
            title: formatKey(key),
            subtitle: `${item}`,
          });
        }
      });
    } else if (typeof value === "object") {
      Object.entries(value).forEach(([subKey, subValue]) => {
        processEntry(subKey, subValue);
      });
    } else {
      accident_process.data.push({
        title: formatKey(key),
        subtitle: `${value}`,
      });
    }
  }

  const resultArray = Array.isArray(input) ? input : [input];

  resultArray.forEach((itemObj) => {
    Object.entries(itemObj).forEach(([key, value]) => {
      processEntry(key, value);
    });
  });

  if (foundLoanId && isLoanIdNull) {
    accident_process.data.push({
      title: "Information",
      subtitle: "You have not taken any loan. You are eligible to take a loan",
    });
  }

  return accident_process;
};
