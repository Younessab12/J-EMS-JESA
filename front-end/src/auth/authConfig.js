// src/authConfig.js

export const msalConfig = {
  auth: {
    clientId: "1257ab7c-a270-45c0-9bbc-98034932b9ef",
    authority: "https://login.microsoftonline.com/jesagroup.onmicrosoft.com",
    redirectUri: window.location.origin
  },
  cache: {
    cacheLocation: "sessionStorage",
    storeAuthStateInCookie: false,
  },
  // OPTIONAL: Add MSAL logging here if you want it part of your centralized config
  system: {
    loggerOptions: {
      loggerCallback: (level, message, containsPii) => {
        if (containsPii) {
          return;
        }
        switch (level) {
          case 0: // Verbose
            console.debug("MSAL Debug:", message);
            return;
          case 1: // Info
            console.info("MSAL Info:", message);
            return;
          case 2: // Warning
            console.warn("MSAL Warn:", message);
            return;
          case 3: // Error
            console.error("MSAL Error:", message);
            return;
          default:
            return;
        }
      },
      piiLoggingEnabled: false,
      logLevel: 0, // Set to 0 for Verbose during development/debugging
    },
  },
};

export const loginRequest = {
  scopes: ["1257ab7c-a270-45c0-9bbc-98034932b9ef/.default"], // Your custom scope
};


// <--- ADD THIS graphRequest HERE NOW
export const graphRequest = {
  scopes: ["User.Read"], // Add all necessary Microsoft Graph scopes here
};