// src/auth/getGraphToken.js

import { graphRequest } from "./authConfig";

export async function getGraphToken(msalInstance, forceInteractive = false) {
  try {
    if (!msalInstance) {
      console.error("❌ MSAL instance is null or undefined in getGraphToken.");
      throw new Error("MSAL instance not provided to getGraphToken.");
    }

    const accounts = msalInstance.getAllAccounts();
    const activeAccount = msalInstance.getActiveAccount();

    if (!activeAccount && accounts.length > 0) {
      msalInstance.setActiveAccount(accounts[0]);
    }

    const accountForAcquisition = activeAccount || (accounts.length > 0 ? accounts[0] : null);

    if (!accountForAcquisition) {
      console.warn("⚠️ No account available for token acquisition.");
      if (forceInteractive) {
        console.warn("Attempting loginPopup as no account found and forceInteractive is true.");
        const popupResponse = await msalInstance.loginPopup({ ...graphRequest });
        // console.log("🔹 Retrieved MS Graph Token via Initial Login Popup:", popupResponse.accessToken.substring(0, 20) + '...');
        return { accessToken: popupResponse.accessToken, interactionRequired: false };
      }
      return { accessToken: null, interactionRequired: true }; // No account, implies interaction is needed
    }

    // Attempt silent token acquisition
    const response = await msalInstance.acquireTokenSilent({
      ...graphRequest,
      account: accountForAcquisition,
    });

    // console.log("🔹 Retrieved MS Graph Token (silent):", response.accessToken.substring(0, 20) + '...');
    return { accessToken: response.accessToken, interactionRequired: false };

  } catch (error) {
    console.error("❌ Graph token acquisition failed:", error, error.errorCode);

    if (error.errorCode === "interaction_required" || error.errorCode === "token_acquired_silently_from_cache_failed" || error.name === "InteractionRequiredAuthError") {
      console.warn("Interaction required for Graph token acquisition.");
      if (forceInteractive) {
        console.warn("Attempting interactive popup as forceInteractive is true.");
        try {
          const popupResponse = await msalInstance.acquireTokenPopup({
            ...graphRequest,
            account: msalInstance.getActiveAccount()
          });
          // console.log("🔹 Retrieved MS Graph Token via Popup:", popupResponse.accessToken.substring(0, 20) + '...');
          return { accessToken: popupResponse.accessToken, interactionRequired: false };
        } catch (popupError) {
          console.error("❌ Graph token acquisition via popup failed:", popupError);
          return { accessToken: null, interactionRequired: true }; // Popup failed or user closed it
        }
      } else {
        console.warn("Interactive authentication not forced. Skipping interactive popup.");
        return { accessToken: null, interactionRequired: true }; // Silent failed, interaction needed, but not forced
      }
    } else if (error.name === "BrowserAuthError" && error.errorCode === "interaction_in_progress") {
        console.warn("Interaction already in progress. Skipping new interactive request to avoid conflict.");
        return { accessToken: null, interactionRequired: false }; // Interaction in progress, don't trigger new one
    }
    return { accessToken: null, interactionRequired: false }; // Other errors, no immediate interaction needed
  }
}




// import { msalInstance } from "../index";

// const graphRequest = {
//   scopes: ["User.Read"], // Add more scopes as needed
// };

// async function getGraphToken() {
//   try {
//     // 🔑 Initialize MSAL first!
//     if (!msalInstance.initialized) {
//       await msalInstance.initialize(); // 💥 This prevents the crash
//     }

//     let accounts = msalInstance.getAllAccounts();
//     if (accounts.length === 0) {
//       console.warn("⚠️ No logged-in accounts found. Redirecting to login...");
//       await msalInstance.loginPopup(graphRequest);
//       accounts = msalInstance.getAllAccounts();
//     }

//     if (accounts.length === 0) {
//       console.error("❌ User still not logged in. Cannot fetch Graph token.");
//       return null;
//     }

//     const response = await msalInstance.acquireTokenSilent({
//       ...graphRequest,
//       account: accounts[0],
//     });

//     console.log("🔹 Retrieved MS Graph Token:", response.accessToken);
//     return response.accessToken;
//   } catch (error) {
//     console.error("❌ Graph token acquisition failed:", error);
//     return null;
//   }
// }

// export default getGraphToken;
