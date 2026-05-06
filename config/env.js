const DEFAULT_STAGES_BY_MODE = {
  smoke: [
    { duration: "2s", target: 2 },
    { duration: "2s", target: 2 },
    { duration: "2s", target: 0 },
  ],
  load: [
    { duration: "2m", target: 50 },
    { duration: "8m", target: 50 },
    { duration: "2m", target: 0 },
  ],
  stress: [
    { duration: "2m", target: 100 },
    { duration: "5m", target: 200 },
    { duration: "2m", target: 0 },
  ],
};

const TEST_MODE = (__ENV.TEST_MODE || "smoke").toLowerCase();
const selectedStages = DEFAULT_STAGES_BY_MODE[TEST_MODE] || DEFAULT_STAGES_BY_MODE.smoke;

export const CONFIG = {
  baseUrl: __ENV.BASE_URL || "https://tcf-oms-qa.azurewebsites.net",
  tokenUrl:
    __ENV.TOKEN_URL ||
    "https://login.microsoftonline.com/3d01761b-07ff-4fe4-9c67-43c329f38cff/oauth2/v2.0/token",
  stages: selectedStages,
  testMode: TEST_MODE,
};

// Credentials must come from the environment — do not commit real values to git.
export const AUTH = {
  clientId: __ENV.CLIENT_ID || "",
  clientSecret: __ENV.CLIENT_SECRET || "",
  username: __ENV.TCF_USERNAME || "",
  password: __ENV.TCF_PASSWORD || "",
  scope: __ENV.TCF_SCOPE || "",
};

export const REF_IDS = {
  schoolId: __ENV.SCHOOL_ID || "b6ac4ba1-a201-406c-884a-d19b1b6dfb1a",
  sessionId: __ENV.SESSION_ID || "ae869950-eb19-4901-91e6-da809c7545a5",
  classId: __ENV.CLASS_ID || "e3837bbe-7c49-4eab-906f-38d8a7af2925",
  createdBy: __ENV.CREATED_BY || "ac4edeba-c7c9-45a0-9e1c-867bdadba029",
  headLkpId1: Number(__ENV.HEAD_LKP_ID_1 || 257),
  headLkpId2: Number(__ENV.HEAD_LKP_ID_2 || 254),
  invoiceItemId1: __ENV.INVOICE_ITEM_ID_1 || "D37F489A-99D9-4A20-813F-47E4D3467DEE",
  invoiceItemId2: __ENV.INVOICE_ITEM_ID_2 || "7D70ACF8-7151-4DA1-B89A-9167ECB3130F",
};
