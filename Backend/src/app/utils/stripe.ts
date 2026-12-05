import Stripe from 'stripe';
// Created only when a key is configured, so the server can boot without Stripe.
// Stripe keys are read here, since the central config no longer defines them.
const secretKey = process.env.STRIPE_SECRET_KEY;
const stripe = secretKey ? new Stripe(secretKey, { apiVersion: '2025-08-27.basil' }) : null;

export const requireStripe = (): Stripe => {
  if (!stripe) {
    throw new Error('STRIPE_SECRET_KEY is not configured');
  }
  return stripe;
};

export default stripe;
