import { type XmcpConfig } from "xmcp";

const config: XmcpConfig = {
  http: false,
  stdio: true,
  paths: {
    tools: "src/tools",
    prompts: false,
    resources: false,
  },
};

export default config;
