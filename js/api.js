class ApiService {
    constructor() {
        this.baseUrl = 'https://sandbox-api.chrobinson.com/v1'; // Default to sandbox
        this.token = null;
        this.tokenExpiry = null;
    }

    getCredentials() {
        return {
            clientId: localStorage.getItem('chr_client_id'),
            clientSecret: localStorage.getItem('chr_client_secret')
        };
    }

    async authenticate() {
        const { clientId, clientSecret } = this.getCredentials();

        if (!clientId || !clientSecret) {
            throw new Error('Missing API Credentials');
        }

        // Check if token is valid
        if (this.token && this.tokenExpiry && new Date() < this.tokenExpiry) {
            return this.token;
        }

        try {
            const response = await fetch(`${this.baseUrl}/auth/token`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    grant_type: 'client_credentials',
                    client_id: clientId,
                    client_secret: clientSecret
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error_description || 'Authentication Failed');
            }

            const data = await response.json();
            this.token = data.access_token;
            // Set expiry (minus 5 minutes buffer)
            this.tokenExpiry = new Date(new Date().getTime() + (data.expires_in - 300) * 1000);

            return this.token;
        } catch (error) {
            console.error('Auth Error:', error);
            throw error;
        }
    }

    async getQuote(params) {
        try {
            const token = await this.authenticate();

            const response = await fetch(`${this.baseUrl}/ltl/quotes`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(this.mapQuoteParams(params))
            });

            if (!response.ok) {
                throw new Error('Failed to fetch quotes');
            }

            const data = await response.json();
            return this.mapQuoteResponse(data);

        } catch (error) {
            console.warn('API Call Failed (likely CORS or Auth), falling back to mock data:', error);
            // Re-throw to let the app handle the fallback
            throw error;
        }
    }

    // Map App Params to API Payload
    mapQuoteParams(params) {
        return {
            origin: {
                postalCode: params.originZip,
                countryCode: 'US'
            },
            destination: {
                postalCode: params.destZip,
                countryCode: 'US'
            },
            items: [
                {
                    weight: {
                        value: parseFloat(params.weight),
                        unit: 'LBS'
                    },
                    freightClass: params.freightClass,
                    handlingUnit: {
                        count: parseInt(params.palletCount),
                        type: 'PLT'
                    }
                }
            ],
            pickupDate: new Date().toISOString().split('T')[0]
        };
    }

    // Map API Response to App Format
    mapQuoteResponse(data) {
        // This depends on the actual API response structure
        // Assuming a standard list of options
        if (!data.quotes) return [];

        return data.quotes.map((q, i) => ({
            id: q.quoteId || `api-${i}`,
            name: q.carrierName || 'Unknown Carrier',
            logo: 'https://via.placeholder.com/100x50?text=Carrier', // Placeholder
            transitTime: `${q.transitDays || 3} Days`,
            price: q.totalAmount || 0,
            rating: 4.0 // Default
        }));
    }
}

const apiService = new ApiService();
