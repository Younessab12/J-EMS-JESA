// auth/getAccessToken.js
// Import loginRequest and any other necessary configs from your new authConfig.js
import { loginRequest } from "./authConfig"; // Assuming authConfig.js is in the same 'auth' folder

async function getAccessToken(msalInstance) { // <-- NOW TAKES msalInstance as an ARGUMENT
    if (!msalInstance) {
        console.error("❌ MSAL instance is null or undefined in getAccessToken.");
        throw new Error("MSAL instance not provided.");
    }

    try {
        const accounts = msalInstance.getAllAccounts();
        if (accounts.length === 0) {
            console.warn("⚠️ No logged-in accounts found. Redirecting to login...");
            await msalInstance.loginPopup(loginRequest);
        }

        const updatedAccounts = msalInstance.getAllAccounts();
        if (updatedAccounts.length === 0) {
            console.error("❌ User still not logged in. Cannot fetch token.");
            return null;
        }
        msalInstance.setActiveAccount(updatedAccounts[0]);

        const response = await msalInstance.acquireTokenSilent({
            ...loginRequest,
            account: updatedAccounts[0],
        });

        // console.log("🔹 Retrieved Access Token:", response.accessToken);
        return response.accessToken;
    } catch (error) {
        console.error("❌ Token acquisition failed:", error);
        if (error.errorCode === "interaction_required") {
            console.warn("Interaction required for token acquisition. Consider triggering login or redirect.");
        }
        return null;
    }
}

export default getAccessToken;




// import { msalInstance, loginRequest } from "../index";

// async function getAccessToken() {
//     try {
//         const accounts = msalInstance.getAllAccounts();
//         if (accounts.length === 0) {
//             console.warn("⚠️ No logged-in accounts found. Redirecting to login...");
//             await msalInstance.loginPopup(loginRequest);  // Try to log in
//         }

//         // Re-fetch accounts after login attempt
//         const updatedAccounts = msalInstance.getAllAccounts();
//         if (updatedAccounts.length === 0) {
//             console.error("❌ User still not logged in. Cannot fetch token.");
//             return null;
//         }
   
//         // Acquire token silently
//         const response = await msalInstance.acquireTokenSilent({
//             ...loginRequest,
//             account: updatedAccounts[0],
//         });

//         console.log("🔹 Retrieved Access Token:", response.accessToken);
//         return response.accessToken;
//     } catch (error) {
//         console.error("❌ Token acquisition failed:", error);
//         return null;
//     }
// }

// export default getAccessToken;
