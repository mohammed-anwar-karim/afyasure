import { POLICIES } from '../data/policies';
import { ROLES } from '../data/roles';

const NAME_PATTERN = /^[\p{L}\s'-]+$/u;

const VALID_ROLE_IDS = new Set(ROLES.map((r) => r.id));
const VALID_POLICY_IDS = new Set(POLICIES.map((p) => p.id));
const VALID_TABS = new Set(['chat', 'queue', 'dashboard']);
const VALID_SCREENS = new Set(['login', 'app']);
const OPS_ROLES = new Set(['agent', 'officer']);

const MAX_MESSAGES = 200;
const MAX_QUEUE_ITEMS = 100;
const MAX_STORAGE_BYTES = 512_000;

export function isOpsRole(role) {
  return OPS_ROLES.has(role);
}

export function roleNeedsScheme(role) {
  return role === 'member' || role === 'provider';
}

export function isValidRole(role) {
  return VALID_ROLE_IDS.has(role);
}

export function isValidPolicyId(policyId) {
  return VALID_POLICY_IDS.has(policyId);
}

export function sanitizeRole(role) {
  return isValidRole(role) ? role : null;
}

export function sanitizePolicyId(policyId, role) {
  if (!policyId || !isValidPolicyId(policyId)) return null;
  if (!roleNeedsScheme(role)) return null;
  return policyId;
}

export function sanitizeActiveTab(activeTab, role) {
  if (!VALID_TABS.has(activeTab)) return 'chat';
  if ((activeTab === 'queue' || activeTab === 'dashboard') && !isOpsRole(role)) {
    return 'chat';
  }
  return activeTab;
}

export function sanitizeName(name) {
  if (typeof name !== 'string') return '';
  const trimmed = name.trim().slice(0, 50);
  if (!trimmed) return '';
  if (trimmed.length < 2 || !NAME_PATTERN.test(trimmed)) return '';
  return trimmed;
}

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.slice(0, maxLen);
}

function sanitizeMessage(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const role = raw.role === 'user' || raw.role === 'ai' ? raw.role : null;
  if (!role) return null;

  const id = Number.isInteger(raw.id) && raw.id > 0 ? raw.id : null;
  if (id === null) return null;

  const text = sanitizeText(raw.text, 500);
  if (!text) return null;

  const message = {
    id,
    role,
    text,
    time: sanitizeText(raw.time, 32),
  };

  if (role === 'ai') {
    message.confidence =
      typeof raw.confidence === 'number' && raw.confidence >= 0 && raw.confidence <= 1
        ? raw.confidence
        : 0;
    message.matches = Array.isArray(raw.matches)
      ? raw.matches
          .filter(
            (m) =>
              m &&
              typeof m === 'object' &&
              m.doc &&
              typeof m.doc.id === 'string' &&
              typeof m.doc.section === 'string' &&
              typeof m.doc.title === 'string' &&
              typeof m.doc.text === 'string',
          )
          .slice(0, 5)
      : [];
    message.refused = Boolean(raw.refused);
    message.feedback = raw.feedback === 'up' || raw.feedback === 'down' ? raw.feedback : null;
    message.escalated = Boolean(raw.escalated);
    message.ticketId =
      typeof raw.ticketId === 'string' ? sanitizeText(raw.ticketId, 32) : null;
  }

  return message;
}

function sanitizeTicket(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const id = typeof raw.id === 'string' ? sanitizeText(raw.id, 32) : null;
  if (!id) return null;

  return {
    id,
    question: sanitizeText(raw.question, 500) || '(no question captured)',
    aiAnswer: sanitizeText(raw.aiAnswer, 2000),
    confidence:
      typeof raw.confidence === 'number' && raw.confidence >= 0 && raw.confidence <= 1
        ? raw.confidence
        : 0,
    role: sanitizeRole(raw.role) ?? 'member',
    name: sanitizeText(raw.name, 50) || 'User',
    scheme: sanitizeText(raw.scheme, 80) || 'Unspecified',
    status: raw.status === 'Resolved' ? 'Resolved' : 'Open',
    time: sanitizeText(raw.time, 48),
  };
}

export function sanitizePersistedState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const role = sanitizeRole(raw.role);
  const screen = VALID_SCREENS.has(raw.screen) ? raw.screen : 'login';
  const policyId = sanitizePolicyId(raw.policyId, role);
  const name = sanitizeName(raw.name ?? '');

  let activeTab = sanitizeActiveTab(raw.activeTab ?? 'chat', role);

  const messages = Array.isArray(raw.messages)
    ? raw.messages.map(sanitizeMessage).filter(Boolean).slice(-MAX_MESSAGES)
    : [];

  const queue = Array.isArray(raw.queue)
    ? raw.queue.map(sanitizeTicket).filter(Boolean).slice(-MAX_QUEUE_ITEMS)
    : [];

  const msgSeq =
    Number.isInteger(raw.msgSeq) && raw.msgSeq > 0
      ? raw.msgSeq
      : messages.reduce((max, m) => Math.max(max, m.id ?? 0), 0) + 1;

  const ticketSeq =
    Number.isInteger(raw.ticketSeq) && raw.ticketSeq > 1000
      ? raw.ticketSeq
      : queue.reduce((max, t) => {
          const num = parseInt(String(t.id).replace('TCK-', ''), 10);
          return Number.isNaN(num) ? max : Math.max(max, num);
        }, 1000) + 1;

  const sanitized = {
    screen: role && screen === 'app' ? 'app' : role ? screen : 'login',
    role,
    name,
    policyId,
    activeTab,
    messages,
    queue,
    msgSeq,
    ticketSeq,
  };

  if (sanitized.screen === 'app' && !sanitized.role) {
    sanitized.screen = 'login';
  }

  if (sanitized.screen === 'app' && roleNeedsScheme(sanitized.role) && !sanitized.policyId) {
    sanitized.screen = 'login';
  }

  sanitized.activeTab = sanitizeActiveTab(sanitized.activeTab, sanitized.role);

  return sanitized;
}

export function validateLogin({ role, policyId, name }) {
  const errors = {};

  if (!role) {
    errors.role = 'Please select how you are using AfyaSure Assist.';
  } else if (!isValidRole(role)) {
    errors.role = 'Please select a valid role.';
  }

  const needsScheme = roleNeedsScheme(role);
  if (needsScheme && !policyId) {
    errors.policyId = 'Please select your policy scheme.';
  } else if (policyId && !isValidPolicyId(policyId)) {
    errors.policyId = 'Please select a valid policy scheme.';
  } else if (policyId && !needsScheme) {
    errors.policyId = 'Policy scheme is not required for this role.';
  }

  const trimmedName = name.trim();
  if (trimmedName) {
    if (trimmedName.length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    } else if (trimmedName.length > 50) {
      errors.name = 'Name must be 50 characters or fewer.';
    } else if (!NAME_PATTERN.test(trimmedName)) {
      errors.name = 'Name can only contain letters, spaces, hyphens, and apostrophes.';
    }
  }

  return errors;
}

export function validateChatMessage(text) {
  const trimmed = text.trim();

  if (!trimmed) {
    return 'Please enter a question.';
  }
  if (trimmed.length < 3) {
    return 'Question must be at least 3 characters.';
  }
  if (trimmed.length > 500) {
    return 'Question must be 500 characters or fewer.';
  }

  return null;
}

export function getMaxStorageBytes() {
  return MAX_STORAGE_BYTES;
}
