import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { apiRequest } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [sessao, setSessao] = useState(null);

    const entrar = useCallback(async (email, senha) => {
        const resultado = await apiRequest("/api/auth/login", {
            method: "POST",
            body: { email, senha },
        });

        if (!resultado?.token || !resultado?.usuario) {
            throw new Error("A resposta de login da API está incompleta.");
        }

        setSessao({
            token: resultado.token,
            usuario: resultado.usuario,
        });
    }, []);

    const sair = useCallback(() => {
        setSessao(null);
    }, []);

    const valor = useMemo(
        () => ({
            token: sessao?.token ?? null,
            usuario: sessao?.usuario ?? null,
            entrar,
            sair,
        }),
        [sessao, entrar, sair],
    );

    return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error("useAuth precisa ser usado dentro de AuthProvider.");
    }

    return contexto;
}
