// centralized fetch wrapper
const API_BASE_URL = 'http://localhost:5000/api';

interface RequestOptions extends RequestInit {
    headers?: Record<string, string>;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
        // Handle specific error codes
        if (response.status === 401) {
            // Optional: Redirect to login or dispatch unauth event
            console.warn("Unauthorized access");
            window.dispatchEvent(new CustomEvent('api-error', { detail: { message: 'Session expired. Please login again.' } }));
        }

        let errorMessage = `API Error: ${response.statusText}`;
        try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (e) {
            // ignore JSON parse error
        }

        // Dispatch global error event
        if (response.status !== 401) {
            window.dispatchEvent(new CustomEvent('api-error', { detail: { message: errorMessage } }));
        }


        throw new Error(errorMessage);
    }

    // Return null for 204 No Content
    if (response.status === 204) {
        return null as T;
    }

    return response.json();
}

export const api = {
    get: <T>(endpoint: string, headers?: Record<string, string>) =>
        request<T>(endpoint, { method: 'GET', headers }),

    post: <T>(endpoint: string, body: any, headers?: Record<string, string>) =>
        request<T>(endpoint, { method: 'POST', body: JSON.stringify(body), headers }),

    put: <T>(endpoint: string, body: any, headers?: Record<string, string>) =>
        request<T>(endpoint, { method: 'PUT', body: JSON.stringify(body), headers }),

    delete: <T>(endpoint: string, headers?: Record<string, string>) =>
        request<T>(endpoint, { method: 'DELETE', headers }),
};
