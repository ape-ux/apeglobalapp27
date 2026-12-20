# Authentication

The AGN API uses API key authentication for all requests.

---

## API Key Authentication

Include your API key in every request using the `X-API-Key` header:

```bash
curl -X GET "https://api.amassglobal.com/v1/rates/lcl" \
  -H "X-API-Key: YOUR_API_KEY"
```

Alternatively, you can pass the API key as a query parameter (less secure, not recommended for production):

```bash
curl -X GET "https://api.amassglobal.com/v1/rates/lcl?api_key=YOUR_API_KEY"
```

---

## API Key Management

### Key Properties

| Property | Description |
|----------|-------------|
| `api_key` | Unique 32-character key |
| `key_name` | Human-readable identifier |
| `tier` | Access level (standard, premium, enterprise) |
| `rate_limits` | Requests per hour/day |
| `markup_percentage` | Custom markup on rates (if applicable) |
| `is_active` | Whether the key is currently valid |

### Requesting a New Key

Contact partners@amassglobal.com with:

1. Company name and contact information
2. Intended use case (internal integration, customer-facing, etc.)
3. Expected request volume

### Rotating Keys

For security, rotate your API keys periodically:

1. Request a new key from your account manager
2. Update your applications to use the new key
3. Verify the new key works correctly
4. Request deactivation of the old key

---

## Security Best Practices

### DO

- Store API keys in environment variables or secrets management
- Use HTTPS for all API calls
- Implement key rotation on a regular schedule
- Monitor your API usage for anomalies

### DON'T

- Hardcode API keys in source code
- Commit API keys to version control
- Share API keys between environments (use separate keys for dev/staging/prod)
- Expose API keys in client-side code

---

## Environment Variables Example

### Node.js

```javascript
// Load from environment
const apiKey = process.env.AGN_API_KEY;

const response = await fetch('https://api.amassglobal.com/v1/rates/lcl', {
  headers: {
    'X-API-Key': apiKey,
    'Content-Type': 'application/json'
  }
});
```

### Python

```python
import os
import requests

api_key = os.environ.get('AGN_API_KEY')

response = requests.get(
    'https://api.amassglobal.com/v1/rates/lcl',
    headers={
        'X-API-Key': api_key,
        'Content-Type': 'application/json'
    }
)
```

### .env File

```bash
# .env (add to .gitignore!)
AGN_API_KEY=your_api_key_here
AGN_ENVIRONMENT=production
```

---

## Error Responses

### 401 Unauthorized

```json
{
  "success": false,
  "error": {
    "code": "INVALID_API_KEY",
    "message": "The provided API key is invalid or has been deactivated"
  }
}
```

### 403 Forbidden

```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_PERMISSIONS",
    "message": "Your API key does not have access to this endpoint",
    "required_tier": "premium"
  }
}
```

### 429 Rate Limited

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "You have exceeded your rate limit",
    "retry_after": 3600,
    "limit": 100,
    "used": 100
  }
}
```

---

## IP Whitelisting (Enterprise)

Enterprise tier customers can restrict API access to specific IP addresses:

1. Provide your static IP addresses to your account manager
2. We'll configure IP restrictions on your API key
3. Requests from non-whitelisted IPs will be rejected with 403

---

## Next Steps

- [Getting Started](./getting-started.md) - Make your first API call
- [Rate Endpoints](./endpoints/rates.md) - Start quoting rates
