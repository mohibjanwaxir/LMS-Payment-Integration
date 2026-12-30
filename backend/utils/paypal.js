
const axios = require('axios');

const {
  PAYPAL_CLIENT_ID,
  PAYPAL_CLIENT_SECRET,
  PAYPAL_API_BASE,
} = process.env;

const API_BASE =
  PAYPAL_API_BASE || 'https://api-m.sandbox.paypal.com';

async function generateAccessToken() {
  if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
    throw new Error('PayPal credentials are not configured.');
  }

  const auth = Buffer.from(
    `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`
  ).toString('base64');

  const response = await axios.post(
    `${API_BASE}/v1/oauth2/token`,
    'grant_type=client_credentials',
    {
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      timeout: 15000,
    }
  );

  if (!response.data.access_token) {
    throw new Error('Unable to generate PayPal access token.');
  }

  return response.data.access_token;
}

async function createPayPalOrder(
  amount,
  currency = 'USD',
  description = 'Premium LMS Course'
) {
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error('Invalid payment amount.');
  }

  const accessToken = await generateAccessToken();

  const response = await axios.post(
    `${API_BASE}/v2/checkout/orders`,
    {
      intent: 'CAPTURE',
      purchase_units: [
        {
          description,
          amount: {
            currency_code: currency,
            value: numericAmount.toFixed(2),
          },
        },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 20000,
    }
  );

  if (!response.data.id) {
    throw new Error('PayPal did not return an order ID.');
  }

  return response.data;
}

async function capturePayPalOrder(orderID) {
  if (!orderID) {
    throw new Error('PayPal order ID is required.');
  }

  const accessToken = await generateAccessToken();

  const response = await axios.post(
    `${API_BASE}/v2/checkout/orders/${encodeURIComponent(orderID)}/capture`,
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 20000,
    }
  );

  return response.data;
}

module.exports = {
  generateAccessToken,
  createPayPalOrder,
  capturePayPalOrder,
};
