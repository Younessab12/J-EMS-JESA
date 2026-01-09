// src/api/graph.js

import { getGraphToken } from "../auth/getGraphToken";

// fetchProfilePhoto will NOT force an interactive popup (it's for initial display)
export async function fetchProfilePhoto(msalInstance) {
  try {
    const tokenResult = await getGraphToken(msalInstance, false); // Get the result object
    const token = tokenResult.accessToken;
    const interactionNeeded = tokenResult.interactionRequired; // Capture this flag

    if (!token) {
        if (interactionNeeded) {
            console.warn("No token for Microsoft Graph for photo (silent acquisition failed and interaction required).");
        } else {
            console.warn("No token for Microsoft Graph for photo (silent acquisition failed for other reason).");
        }
        return null; // Return null if no token
    }

    const response = await fetch("https://graph.microsoft.com/v1.0/me/photo/$value", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      const errorText = await response.text();
      // console.error(`Failed to fetch photo from Graph: ${response.status} ${response.statusText} - ${errorText}`);
      if (response.status === 404) {
          // console.warn("User has no profile photo on Microsoft Graph (404 Not Found).");
      }
      return null;
    }

    const blob = await response.blob();

    // Convert blob to Base64 string
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result); // This will be the Base64 string
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  } catch (err) {
    console.error("❌ Error fetching profile photo:", err);
    return null;
  }
}

// fetchUserInfo will force an interactive popup (it's tied to an explicit user click)
export async function fetchUserInfo(msalInstance) {
  try {
    const tokenResult = await getGraphToken(msalInstance, true); // Still force interactive
    const token = tokenResult.accessToken;
    // const interactionNeeded = tokenResult.interactionRequired; // Not strictly needed here, as we force interactive

    if (!token) throw new Error("No token for Microsoft Graph (interactive acquisition failed)");

    const response = await fetch("https://graph.microsoft.com/v1.0/me", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch user info: ${response.status} ${response.statusText} - ${errorText}`);
    }
    const data = await response.json();
    return {
      name: data.displayName,
      email: data.mail || data.userPrincipalName,
      position: data.jobTitle || "N/A",
      office: data.officeLocation || "N/A",
    };
  } catch (err) {
    console.error("❌ Error fetching user info:", err);
    return null;
  }
}




// import getGraphToken from "../auth/getGraphToken";

// export async function fetchProfilePhoto() {
//   try {
//     const token = await getGraphToken();
//     if (!token) throw new Error("No token for Microsoft Graph");

//     const response = await fetch("https://graph.microsoft.com/v1.0/me/photo/$value", {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     });

//     if (!response.ok) {
//       throw new Error(`Failed to fetch photo: ${response.status}`);
//     }

//     const blob = await response.blob();
//     return URL.createObjectURL(blob);
//   } catch (err) {
//     console.error("❌ Error fetching profile photo:", err);
//     return null;
//   }
// }

// export async function fetchUserInfo() {
//   try {
//     const token = await getGraphToken();
//     if (!token) throw new Error("No token for Microsoft Graph");

//     const response = await fetch("https://graph.microsoft.com/v1.0/me", {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     });

//     if (!response.ok) {
//       throw new Error(`Failed to fetch user info: ${response.status}`);
//     }

//     const data = await response.json();
//     return {
//       name: data.displayName,
//       email: data.mail || data.userPrincipalName,
//       position: data.jobTitle || "N/A",
//       office: data.officeLocation || "N/A",
//     };
//   } catch (err) {
//     console.error("❌ Error fetching user info:", err);
//     return null;
//   }
// }
