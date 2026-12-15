import "../styles/logo.css";

const Logo = () => {
  return (
    <div className="logo-container">
      <svg
        className="mediscan-icon"
        viewBox="0 0 72 72"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M56 18H16a4 4 0 00-4 4v32a4 4 0 004 4h40a4 4 0 004-4V22a4 4 0 00-4-4z"
          fill="none"
          stroke="#0f766e"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle
          cx="36"
          cy="34"
          r="10"
          fill="none"
          stroke="#14b8a6"
          strokeWidth="2.5"
        />

        <path d="M30 24v8h-4v8h8v-8h4v-8z" fill="#0f766e" />

        <path
          d="M42 24l4 2l4-2M44 28l4 2l4-2"
          stroke="#cbd5e1"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.6"
        />

        <path
          d="M18 30h6M18 38h6M18 46h6"
          stroke="#0f766e"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.4"
        />
      </svg>

      <div className="wordmark">
        <div className="brand-name">
          Medi<span>Scan</span>
        </div>

        <div className="brand-subtitle">AI Medicine Recognition</div>
      </div>
    </div>
  );
};

export default Logo;
