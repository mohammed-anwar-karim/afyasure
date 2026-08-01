export const POLICIES = [
  { id: 'SCH-001', name: 'Corporate Gold', members: '42,300' },
  { id: 'SCH-002', name: 'Family Silver', members: '18,900' },
];

export function policyName(id) {
  const policy = POLICIES.find((p) => p.id === id);
  return policy ? `${policy.name} (${policy.id})` : 'All schemes';
}
