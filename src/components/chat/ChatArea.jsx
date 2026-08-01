import { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { SUGGESTIONS } from '../../data/suggestions';
import TypingIndicator from '../TypingIndicator';
import Message from './Message';
import Composer from './Composer';
import CitationDrawer from './CitationDrawer';

export default function ChatArea() {
  const { messages, drawerMsgId, sendMessage, isLoading } = useApp();
  const msgsRef = useRef(null);

  const activeMsg = messages.find((m) => m.id === drawerMsgId);

  useEffect(() => {
    if (msgsRef.current) {
      msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSuggestion = async (question) => {
    if (isLoading) return;
    await sendMessage(question);
  };

  return (
    <div className="chat-area">
      <div className="chat-col">
        <div className="messages" ref={msgsRef}>
          {messages.length === 0 ? (
            <div className="empty-state">
              <h3>Ask about cover, limits or claims</h3>
              <p>
                Questions are answered only from approved AfyaSure policy documents. If evidence
                is insufficient, I&apos;ll say so and offer to escalate.
              </p>
              <div className="suggestions">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="chip"
                    disabled={isLoading}
                    onClick={() => handleSuggestion(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((m) => (
                <Message key={m.id} message={m} />
              ))}
              {isLoading && <TypingIndicator />}
            </>
          )}
        </div>
        <Composer />
      </div>
      <CitationDrawer message={activeMsg} />
    </div>
  );
}
