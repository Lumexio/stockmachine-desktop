export function getPlanLimits(planId) {
  switch (planId) {
    case 'max': return { products: 5000 };
    case 'pro': return { products: 1000 };
    case 'free':
    default:
      return { products: 100 };
  }
}

export function isPlanLimitReached(planId, currentCount, entity = 'products') {
  if (entity !== 'products') return false;
  const limits = getPlanLimits(planId);
  return currentCount >= limits.products;
}
