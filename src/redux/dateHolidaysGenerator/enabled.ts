// AI insights are on only with the flag set and a key to send: a missing key counts as off, like the flag, so a build
// without one shows nothing rather than a block that can only fail
export const IS_AI_INSIGHTS_ENABLED =
  import.meta.env.VITE_REACT_APP_IS_GROQ_ENABLED === 'true' && Boolean(import.meta.env.VITE_REACT_APP_GROQ_API_KEY);
