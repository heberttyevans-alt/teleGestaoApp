const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "");

export const apiUrl = (path) => {
    if (!API_BASE_URL) {
        throw new Error(
            "Configure EXPO_PUBLIC_API_URL no arquivo .env do app mobile.",
        );
    }

    return `${API_BASE_URL}${path}`;
};

export const apiRequest = async (
    path,
    { token, method = "GET", body } = {},
) => {
    const headers = {
        Accept: "application/json",
    };

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const url = apiUrl(path);
    let response;

    try {
        response = await fetch(url, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch (error) {
        throw new Error(
            `Não foi possível conectar à API em ${url}. Verifique a rede e o endereço configurado. ${error.message}`,
        );
    }

    const textoResposta = await response.text();
    let resultado;

    if (textoResposta) {
        try {
            resultado = JSON.parse(textoResposta);
        } catch {
            throw new Error("A API retornou uma resposta inválida.");
        }
    }

    if (!response.ok) {
        throw new Error(
            resultado?.erro ||
            resultado?.mensagem ||
            `A requisição falhou (${response.status}).`,
        );
    }

    return resultado;
};
