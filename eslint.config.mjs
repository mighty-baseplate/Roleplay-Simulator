import nextVitals from "eslint-config-next/core-web-vitals"

const config = [
  { ignores: [".next/**", "next-env.d.ts"] },
  ...nextVitals,
  {
    rules: {
      "react/no-unescaped-entities": "off",
      // The character pictures are small local files, so plain images are enough
      "@next/next/no-img-element": "off",
      // Entry animations start once the component is on screen
      "react-hooks/set-state-in-effect": "off",
    },
  },
]

export default config
