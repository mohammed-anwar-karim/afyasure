import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { POLICIES } from '../data/policies';
import { ROLES } from '../data/roles';
import { validateLogin } from '../utils/validation';

export default function Login() {
  const {
    role,
    name,
    policyId,
    isSigningIn,
    setName,
    setPolicyId,
    selectRole,
    signIn,
  } = useApp();

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const needsScheme = role === 'member' || role === 'provider';

  const runValidation = () => validateLogin({ role, policyId, name });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = runValidation();
    setErrors(nextErrors);
    setTouched({ role: true, policyId: true, name: true });

    if (Object.keys(nextErrors).length > 0) return;

    const result = await signIn();
    if (!result.ok && result.errors) {
      setErrors(result.errors);
    }
  };

  const handleRoleSelect = (roleId) => {
    selectRole(roleId);
    if (touched.role) {
      setErrors(runValidation());
    }
  };

  const handleSchemeChange = (value) => {
    setPolicyId(value || null);
    if (touched.policyId) {
      setErrors(runValidation());
    }
  };

  const handleNameChange = (value) => {
    setName(value);
    if (touched.name) {
      setErrors(runValidation());
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="brand-row">
          <div className="brand-mark">A</div>
          <div className="brand-name">AfyaSure Assist</div>
        </div>
        <p className="brand-sub">
          AI Claims & Policy Assistant — approved-document answers with citations.
        </p>
        <h1>Sign in</h1>
        <p className="lede">
          Choose how you&apos;re using AfyaSure Assist today. This is a simulated sign-in for
          the prototype — no real credentials required.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <span className="field-label">I am a…</span>
          <div className={`role-grid ${errors.role && touched.role ? 'has-error' : ''}`}>
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`role-card ${role === r.id ? 'active' : ''}`}
                onClick={() => handleRoleSelect(r.id)}
                aria-pressed={role === r.id}
              >
                <div className="rtitle">{r.title}</div>
                <div className="rdesc">{r.desc}</div>
              </button>
            ))}
          </div>
          {errors.role && touched.role && <p className="field-error">{errors.role}</p>}

          {needsScheme && (
            <div className="row-gap">
              <label className="field-label" htmlFor="schemeSelect">
                My policy scheme
              </label>
              <select
                id="schemeSelect"
                value={policyId ?? ''}
                onChange={(e) => handleSchemeChange(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, policyId: true }))}
                className={errors.policyId && touched.policyId ? 'input-error' : ''}
                aria-invalid={Boolean(errors.policyId && touched.policyId)}
              >
                <option value="">Select a scheme…</option>
                {POLICIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id})
                  </option>
                ))}
              </select>
              {errors.policyId && touched.policyId && (
                <p className="field-error">{errors.policyId}</p>
              )}
            </div>
          )}

          <div className="row-gap">
            <label className="field-label" htmlFor="nameInput">
              Display name (optional)
            </label>
            <input
              type="text"
              id="nameInput"
              placeholder="e.g. Amina"
              value={name}
              maxLength={50}
              onChange={(e) => handleNameChange(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              className={errors.name && touched.name ? 'input-error' : ''}
              aria-invalid={Boolean(errors.name && touched.name)}
            />
            {errors.name && touched.name && <p className="field-error">{errors.name}</p>}
          </div>

          <button className="continue-btn" type="submit" disabled={isSigningIn}>
            {isSigningIn ? 'Signing in…' : 'Continue'}
          </button>
        </form>

        <p className="fine-print">
          Answers are grounded only in approved AfyaSure policy documents. Sensitive or
          low-confidence requests are escalated to a human officer.
        </p>
      </div>
    </div>
  );
}
