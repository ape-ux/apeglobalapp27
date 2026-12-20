import axios, { AxiosInstance } from 'axios';

export class XanoClient {
    private client: AxiosInstance;

    constructor(baseURL: string | undefined, apiKey: string | undefined) {
        if (!baseURL) throw new Error('XANO_API_URL is required');

        this.client = axios.create({
            baseURL,
            headers: apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {}
        });
    }

    async get(path: string, params?: any) {
        const response = await this.client.get(path, { params });
        return response.data;
    }

    async post(path: string, data?: any) {
        const response = await this.client.post(path, data);
        return response.data;
    }

    async put(path: string, data?: any) {
        const response = await this.client.put(path, data);
        return response.data;
    }

    async delete(path: string) {
        const response = await this.client.delete(path);
        return response.data;
    }
}
