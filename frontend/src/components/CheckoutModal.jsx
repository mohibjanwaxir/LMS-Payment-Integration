
import React, { useState } from 'react';
import {
  PayPalScriptProvider,
  PayPalButtons,
} from '@paypal/react-paypal-js';
import api from '../api';

export default function CheckoutModal({ course, onClose, onSuccess }) {
  const [status, setStatus] = useState({
    error: null,
    success: false,
  });

  const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;

  const initialOptions = {
    'client-id': clientId,
    currency: 'USD',
    intent: 'capture',
  };

  const price = Number(course.price);

  return (
    <div className="modal-overlay">
      <div className="modal">
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>

        <h2 style={{ marginBottom: '0.5rem' }}>Checkout</h2>

        <p style={{ color: '#475569', marginBottom: '0.75rem' }}>
          {course.title}
        </p>

        <h3 style={{ marginBottom: '1.25rem' }}>
          Total: ${price.toFixed(2)} USD
        </h3>

        {status.error && (
          <div className="error">{status.error}</div>
        )}

        {status.success ? (
          <div className="success">
            Payment confirmed! Course unlocked.
          </div>
        ) : !clientId ? (
          <div className="error">
            PayPal is not configured yet. Sandbox Client ID is required
            to enable checkout.
          </div>
        ) : (
          <PayPalScriptProvider options={initialOptions}>
            <PayPalButtons
              style={{
                layout: 'vertical',
                shape: 'rect',
              }}
              createOrder={async () => {
                setStatus({ error: null, success: false });

                try {
                  const { data } = await api.post(
                    '/payments/create-order',
                    { courseId: course._id }
                  );

                  return data.id;
                } catch (err) {
                  setStatus({
                    error:
                      err.response?.data?.error ||
                      'Could not initiate PayPal order.',
                    success: false,
                  });

                  throw err;
                }
              }}
              onApprove={async (data) => {
                try {
                  const { data: result } = await api.post(
                    '/payments/capture-order',
                    {
                      orderID: data.orderID,
                      courseId: course._id,
                    }
                  );

                  if (result.success) {
                    setStatus({
                      error: null,
                      success: true,
                    });

                    onSuccess(result.purchasedCourses);
                  }
                } catch (err) {
                  setStatus({
                    error:
                      err.response?.data?.error ||
                      'Payment verification failed.',
                    success: false,
                  });
                }
              }}
              onError={() => {
                setStatus({
                  error: 'An error occurred with PayPal.',
                  success: false,
                });
              }}
            />
          </PayPalScriptProvider>
        )}
      </div>
    </div>
  );
}
