import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { policyName } from '../data/policies';
import { answerFor } from '../utils/rag';
import { clearPersistedState, loadPersistedState, savePersistedState } from '../utils/storage';
import {
  isOpsRole,
  sanitizeActiveTab,
  sanitizeName,
  sanitizePolicyId,
  validateChatMessage,
  validateLogin,
} from '../utils/validation';

const AppContext = createContext(null);

const DEFAULT_NAMES = {
  member: 'Member',
  provider: 'Provider Desk',
  agent: 'Agent',
  officer: 'Claims Officer',
};

const AI_RESPONSE_DELAY_MS = 900;

function getInitialRefs(saved) {
  const maxMsgId = saved?.messages?.reduce((max, m) => Math.max(max, m.id ?? 0), 0) ?? 0;
  const maxTicketNum =
    saved?.queue?.reduce((max, t) => {
      const num = parseInt(String(t.id).replace('TCK-', ''), 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 1000) ?? 1000;

  return {
    msgSeq: Math.max(maxMsgId + 1, saved?.msgSeq ?? 1),
    ticketSeq: Math.max(maxTicketNum + 1, saved?.ticketSeq ?? 1001),
  };
}

function createInitialState() {
  const saved = loadPersistedState();
  const refs = getInitialRefs(saved);

  return {
    state: {
      screen: saved?.screen ?? 'login',
      role: saved?.role ?? null,
      name: saved?.name ?? '',
      policyId: saved?.policyId ?? null,
      activeTab: saved?.activeTab ?? 'chat',
      messages: saved?.messages ?? [],
      queue: saved?.queue ?? [],
      drawerMsgId: null,
      input: '',
      isLoading: false,
      isSigningIn: false,
      error: null,
    },
    refs,
  };
}

export function AppProvider({ children }) {
  const initial = useRef(createInitialState()).current;

  const [screen, setScreen] = useState(initial.state.screen);
  const [role, setRole] = useState(initial.state.role);
  const [name, setName] = useState(initial.state.name);
  const [policyId, setPolicyId] = useState(initial.state.policyId);
  const [activeTab, setActiveTab] = useState(initial.state.activeTab);
  const [messages, setMessages] = useState(initial.state.messages);
  const [queue, setQueue] = useState(initial.state.queue);
  const [drawerMsgId, setDrawerMsgId] = useState(initial.state.drawerMsgId);
  const [input, setInput] = useState(initial.state.input);
  const [isLoading, setIsLoading] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState(null);

  const msgSeq = useRef(initial.refs.msgSeq);
  const ticketSeq = useRef(initial.refs.ticketSeq);
  const storageWarned = useRef(false);

  const dismissError = useCallback(() => setError(null), []);

  useEffect(() => {
    const saved = savePersistedState({
      screen,
      role,
      name,
      policyId,
      activeTab,
      messages,
      queue,
      msgSeq: msgSeq.current,
      ticketSeq: ticketSeq.current,
    });

    if (!saved && screen === 'app' && !storageWarned.current) {
      storageWarned.current = true;
      setError('Unable to save your session locally. Data may not persist after refresh.');
    }
  }, [screen, role, name, policyId, activeTab, messages, queue]);

  const selectRole = (roleId) => {
    setRole(roleId);
    if (roleId === 'agent' || roleId === 'officer') {
      setPolicyId(null);
    }
    setActiveTab((tab) => sanitizeActiveTab(tab, roleId));
  };

  const setActiveTabSafe = (tab) => {
    setActiveTab(sanitizeActiveTab(tab, role));
  };

  const signIn = async () => {
    const validationErrors = validateLogin({ role, policyId, name });
    if (Object.keys(validationErrors).length > 0) {
      return { ok: false, errors: validationErrors };
    }

    setIsSigningIn(true);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const displayName = sanitizeName(name) || DEFAULT_NAMES[role] || 'User';
      setName(displayName);
      setPolicyId(sanitizePolicyId(policyId, role));
      setActiveTab(sanitizeActiveTab('chat', role));
      setScreen('app');
      return { ok: true, errors: {} };
    } catch {
      setError('Sign-in failed. Please try again.');
      return { ok: false, errors: { form: 'Sign-in failed. Please try again.' } };
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOut = () => {
    clearPersistedState();
    setScreen('login');
    setRole(null);
    setPolicyId(null);
    setName('');
    setMessages([]);
    setQueue([]);
    setActiveTab('chat');
    setDrawerMsgId(null);
    setInput('');
    setError(null);
    setIsLoading(false);
    msgSeq.current = 1;
    ticketSeq.current = 1001;
  };

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    const validationError = validateChatMessage(text);
    if (validationError) {
      return { ok: false, error: validationError };
    }
    if (isLoading) {
      return { ok: false, error: 'Please wait for the current answer to finish.' };
    }

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { id: msgSeq.current++, role: 'user', text, time: now };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, AI_RESPONSE_DELAY_MS));

      const scope = role === 'member' || role === 'provider' ? policyId : null;
      const result = answerFor(text, scope);

      const aiMsg = {
        id: msgSeq.current++,
        role: 'ai',
        time: now,
        confidence: result.confidence,
        matches: result.matches,
        refused: result.refused,
        feedback: null,
        escalated: false,
        ticketId: null,
        text: result.refused
          ? "I can't find a supported answer to this in the approved policy documents, so I won't guess. I can escalate this to a human officer with our conversation attached."
          : result.text,
      };

      setMessages((prev) => [...prev, aiMsg]);
      return { ok: true };
    } catch {
      setError('Something went wrong while generating an answer. Please try again.');
      return { ok: false, error: 'Something went wrong while generating an answer.' };
    } finally {
      setIsLoading(false);
    }
  };

  const setFeedback = (msgId, feedback) => {
    try {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId ? { ...m, feedback: m.feedback === feedback ? null : feedback } : m,
        ),
      );
    } catch {
      setError('Unable to save feedback.');
    }
  };

  const escalate = (aiMsg) => {
    try {
      const userMsg = [...messages].reverse().find((m) => m.role === 'user' && m.id < aiMsg.id);
      const ticketId = `TCK-${ticketSeq.current++}`;

      setQueue((prev) => [
        ...prev,
        {
          id: ticketId,
          question: userMsg ? userMsg.text : '(no question captured)',
          aiAnswer: aiMsg.text,
          confidence: aiMsg.confidence,
          role,
          name,
          scheme: policyId ? policyName(policyId) : 'Unspecified',
          status: 'Open',
          time: new Date().toLocaleString([], {
            hour: '2-digit',
            minute: '2-digit',
            month: 'short',
            day: 'numeric',
          }),
        },
      ]);

      setMessages((prev) =>
        prev.map((m) => (m.id === aiMsg.id ? { ...m, escalated: true, ticketId } : m)),
      );
    } catch {
      setError('Unable to create escalation ticket. Please try again.');
    }
  };

  const resolveTicket = (ticketId) => {
    try {
      setQueue((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: 'Resolved' } : t)),
      );
    } catch {
      setError('Unable to update ticket status.');
    }
  };

  const toggleDrawer = (msgId) => {
    setDrawerMsgId((prev) => (prev === msgId ? null : msgId));
  };

  const value = {
    screen,
    role,
    name,
    policyId,
    activeTab,
    messages,
    queue,
    drawerMsgId,
    input,
    isLoading,
    isSigningIn,
    error,
    setName,
    setPolicyId,
    setActiveTab: setActiveTabSafe,
    setInput,
    selectRole,
    signIn,
    signOut,
    sendMessage,
    setFeedback,
    escalate,
    resolveTicket,
    toggleDrawer,
    closeDrawer: () => setDrawerMsgId(null),
    dismissError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
