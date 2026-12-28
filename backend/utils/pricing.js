export const getDeliveryFee = () => {
  const value = Number(process.env.DELIVERY_FEE ?? 20);
  return Number.isFinite(value) ? value : 20;
};