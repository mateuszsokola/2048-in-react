import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextCoreWebVitals,
  {
    // New React Compiler rules. The compiler is not enabled in this project.
    rules: {
      "react-hooks/refs": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/use-memo": "warn",
    },
  },
  { ignores: [".next/", "out/", "coverage/", "next-env.d.ts"] },
];

export default config;
