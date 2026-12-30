import { useRef, useState } from "react";
import CommunityMap from "./CommunityMap";

// Uncontrolled Component: giá trị nằm trong DOM, chỉ đọc qua ref khi nhấn gửi
function Footer() {
  const gopYRef = useRef(null);
  const [thongBao, setThongBao] = useState("");

  function xuLyGopY(e) {
    e.preventDefault();
    const giaTri = gopYRef.current.value.trim();

    if (!giaTri) {
      setThongBao("Vui lòng nhập góp ý trước khi gửi.");
      return;
    }

    setThongBao(`Đã ghi nhận góp ý: "${giaTri}"`);
    gopYRef.current.value = "";
  }

  return (
    <footer className="footer">
      <div className="footer-content-layout">
        <CommunityMap />
        <div className="footer-side">
          <div className="footer-inner">
            <div>
              <span className="footer-brand">Letters Social Mini</span>
              <p>Nơi mỗi câu chuyện nhỏ đều được trân trọng.</p>
            </div>
            <form onSubmit={xuLyGopY} className="footer-form">
              <label htmlFor="gop-y">Bạn nghĩ gì về không gian này?</label>
              <div className="footer-input-row">
                <input
                  id="gop-y"
                  ref={gopYRef}
                  type="text"
                  placeholder="Góp ý nhanh..."
                  aria-label="Góp ý nhanh"
                />
                <button type="submit">Gửi</button>
              </div>
              {thongBao && (
                <p className="footer-thong-bao" role="status">
                  {thongBao}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
      <p className="copyright">
        © 2026 · Phát triển bởi <strong>PhuCuong1911</strong> · Được tạo với
        nhiều yêu thương
      </p>
    </footer>
  );
}

export default Footer;
