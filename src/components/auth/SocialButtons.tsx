export function SocialButtons() {
  return (
    <div className="socials">
      <button type="button" className="social-btn">
        <img
          src="https://www.svgrepo.com/show/475656/google-color.svg"
          alt="Google"
          width={18}
          height={18}
        />
        Google
      </button>
      <button type="button" className="social-btn">
        <i className="fa-brands fa-facebook" style={{ color: '#1877F2', fontSize: 18 }} />
        Facebook
      </button>
    </div>
  );
}

