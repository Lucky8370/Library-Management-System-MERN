import { createContext, useState } from "react";

const AuthContext = createContext();

function authProvider(){
    const {user , setUser } = useState(null);
    const {token , setToken } = useState(null);

    return AuthContext.Provider
}

