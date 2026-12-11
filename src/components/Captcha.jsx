import { forwardRef, useImperativeHandle, useState } from "react";

/* Math CAPTCHA — React port of vanilla/js/captcha.js.
   Parent grabs a ref and calls validate()/showError()/clearError()/regenerate(). */
const Captcha = forwardRef(function Captcha(_props, ref) {
  const [challenge, setChallenge] = useState(() => {
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    return { a, b, answer: a + b };
  });
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  useImperativeHandle(ref, () => ({
    validate: () => value.trim() !== "" && Number(value) === challenge.answer,
    showError: () => setError(true),
    clearError: () => setError(false),
    regenerate: () => {
      const a = Math.floor(Math.random() * 9) + 1;
      const b = Math.floor(Math.random() * 9) + 1;
      setChallenge({ a, b, answer: a + b });
      setValue("");
      setError(false);
    },
  }));

  return (
    <>
      <div
        className="captcha-box"
        role="group"
        aria-label="Security check"
        style={error ? { borderColor: "var(--color-danger)" } : undefined}
      >
        <span className="captcha-challenge" aria-hidden="true">
          {challenge.a} + {challenge.b} = ?
        </span>
        <span className="visually-hidden">What is {challenge.a} plus {challenge.b}?</span>
        <input
          type="number"
          inputMode="numeric"
          autoComplete="off"
          placeholder="?"
          aria-label="CAPTCHA answer"
          required
          value={value}
          aria-invalid={error || undefined}
          onChange={(e) => { setValue(e.target.value); setError(false); }}
        />
        <button
          type="button"
          className="btn btn-ghost btn-small captcha-refresh"
          aria-label="Refresh CAPTCHA"
          title="Refresh"
          onClick={() => {
            const a = Math.floor(Math.random() * 9) + 1;
            const b = Math.floor(Math.random() * 9) + 1;
            setChallenge({ a, b, answer: a + b });
            setValue("");
            setError(false);
          }}
        >
          ↻
        </button>
      </div>
      <p className="error-text captcha-error" style={{ display: error ? "block" : "none", color: "var(--color-danger)", fontSize: "0.82rem", marginTop: 6 }}>
        Incorrect answer. Try again.
      </p>
    </>
  );
});

export default Captcha;
