import { useState } from 'react';
import { useApp } from '../../context/AppContext';

export default function Composer() {
  const { input, setInput, sendMessage, isLoading } = useApp();
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  const handleSend = async () => {
    setTouched(true);
    const result = await sendMessage();
    if (!result.ok) {
      setError(result.error);
    } else {
      setError('');
      setTouched(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (value) => {
    setInput(value);
    if (touched && error) {
      setError('');
    }
  };

  const charCount = input.trim().length;
  const nearLimit = charCount > 450;

  return (
    <div className="composer">
      <div className="composer-field">
        <input
          type="text"
          placeholder="Ask about your cover, a limit, or a claim…"
          value={input}
          maxLength={500}
          disabled={isLoading}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => setTouched(true)}
          className={error && touched ? 'input-error' : ''}
          aria-invalid={Boolean(error && touched)}
          aria-describedby={error ? 'composer-error' : undefined}
        />
        <div className="composer-meta">
          {error && touched && (
            <p id="composer-error" className="field-error">
              {error}
            </p>
          )}
          <span className={`char-count ${nearLimit ? 'char-count-warn' : ''}`}>
            {charCount}/500
          </span>
        </div>
      </div>
      <button
        type="button"
        className="send-btn"
        onClick={handleSend}
        disabled={isLoading || !input.trim()}
      >
        {isLoading ? '…' : 'Send'}
      </button>
    </div>
  );
}
