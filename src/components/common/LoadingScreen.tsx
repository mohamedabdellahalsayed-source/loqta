export function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="loading-screen__content">
        <div className="loading-screen__spinner">
          <div className="loading-screen__logo">
            <img src="/images/logo.png" alt="لقطة" />
          </div>
          <div className="loading-screen__ring"></div>
        </div>
        <h3 className="loading-screen__text">جاري التحميل...</h3>
      </div>
    </div>
  );
}
