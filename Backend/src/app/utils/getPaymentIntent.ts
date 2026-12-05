import { requireStripe } from './stripe';

const getPaymentIntent = async (paymentIntentId: string) => {
  return requireStripe().paymentIntents.retrieve(paymentIntentId);
};

export default getPaymentIntent;
