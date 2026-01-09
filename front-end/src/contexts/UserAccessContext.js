import React, { createContext, useContext, useState } from 'react';

const UserAccessContext = createContext();

export const UserAccessProvider = ({ children }) => {
  const [accessibleProjectIds, setAccessibleProjectIds] = useState([]);

  return (
    <UserAccessContext.Provider value={{ accessibleProjectIds, setAccessibleProjectIds }}>
      {children}
    </UserAccessContext.Provider>
  );
};

export const useUserAccess = () => useContext(UserAccessContext);
