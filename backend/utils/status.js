const transitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["assigned", "cancelled"],
  assigned: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: []
};

export function canTransition(from, to) {
  return transitions[from]?.includes(to) ?? false;
}

export const ORDER_STATUSES = Object.keys(transitions);