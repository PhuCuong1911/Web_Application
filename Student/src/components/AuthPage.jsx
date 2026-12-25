import { useState } from "react";

const USERS_KEY = "letters-social-users";
const SESSION_KEY = "letters-social-session";

async function bamMatKhau(matKhau) {
  const duLieu = new TextEncoder().encode(matKhau);
  const hash = await crypto.subtle.digest("SHA-256", duLieu);
  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function layNguoiDungDaDangKy() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function AuthPage({ cheDo, onDoiCheDo, onDangNhap, onQuayVe }) {
  const [hoTen, setHoTen] = useState("");
  const [email, setEmail] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [loi, setLoi] = useState("");
  const [dangXuLy, setDangXuLy] = useState(false);
  const dangKy = cheDo === "dang-ky";

  async function xuLyXacThuc(e) {
    e.preventDefault();
    setLoi("");
    const emailSach = email.trim().toLowerCase();

    if (dangKy && hoTen.trim().length < 2) {
      setLoi("Họ tên cần có ít nhất 2 ký tự.");
      return;
    }
    if (!emailSach.includes("@")) {
      setLoi("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }
    if (matKhau.length < 6) {
      setLoi("Mật khẩu cần có ít nhất 6 ký tự.");
      return;
    }

    setDangXuLy(true);
    try {
      const danhSach = layNguoiDungDaDangKy();
      const matKhauDaBam = await bamMatKhau(matKhau);

      if (dangKy) {
        if (danhSach.some((nguoiDung) => nguoiDung.email === emailSach)) {
          setLoi("Email này đã được đăng ký.");
          return;
        }

        const nguoiDungMoi = {
          hoTen: hoTen.trim(),
          email: emailSach,
          matKhau: matKhauDaBam,
        };
        localStorage.setItem(
          USERS_KEY,
          JSON.stringify([...danhSach, nguoiDungMoi]),
        );
        const phien = { hoTen: nguoiDungMoi.hoTen, email: nguoiDungMoi.email };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(phien));
        onDangNhap(phien);
      } else {
        const nguoiDung = danhSach.find(
          (item) => item.email === emailSach && item.matKhau === matKhauDaBam,
        );
        if (!nguoiDung) {
          setLoi("Email hoặc mật khẩu không chính xác.");
          return;
        }

        const phien = { hoTen: nguoiDung.hoTen, email: nguoiDung.email };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(phien));
        onDangNhap(phien);
      }
    } catch {
      setLoi("Không thể xử lý tài khoản. Vui lòng thử lại.");
    } finally {
      setDangXuLy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <button type="button" className="back-button" onClick={onQuayVe}>
          ← Về bảng tin
        </button>
        <div className="auth-brand">
          <span className="brand-mark">L</span>
          <div>
            <strong>Letters Social</strong>
            <small>Không gian học tập của chúng mình</small>
          </div>
        </div>

        <div className="auth-copy">
          <span className="section-kicker">
            {dangKy ? "Bắt đầu từ hôm nay" : "Chào mừng quay lại"}
          </span>
          <h1>{dangKy ? "Tạo tài khoản mới" : "Đăng nhập"}</h1>
          <p>
            {dangKy
              ? "Chỉ mất một phút để cùng chia sẻ những điều thú vị."
              : "Đăng nhập để lưu tên của bạn khi tạo bài viết."}
          </p>
        </div>

        <form className="auth-form" onSubmit={xuLyXacThuc} noValidate>
          {dangKy && (
            <div className="form-group">
              <label htmlFor="ho-ten">Họ và tên</label>
              <input
                id="ho-ten"
                type="text"
                value={hoTen}
                onChange={(e) => setHoTen(e.target.value)}
                placeholder="Ví dụ: Nguyễn An"
                autoComplete="name"
              />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
              autoComplete="email"
            />
          </div>
          <div className="form-group">
            <label htmlFor="mat-khau">Mật khẩu</label>
            <input
              id="mat-khau"
              type="password"
              value={matKhau}
              onChange={(e) => setMatKhau(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              autoComplete={dangKy ? "new-password" : "current-password"}
            />
          </div>
          {loi && (
            <p className="auth-error" role="alert">
              {loi}
            </p>
          )}
          <button className="auth-submit" type="submit" disabled={dangXuLy}>
            {dangXuLy
              ? "Đang xử lý..."
              : dangKy
                ? "Tạo tài khoản"
                : "Đăng nhập"}
          </button>
        </form>

        <p className="auth-switch">
          {dangKy ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
          <button
            type="button"
            onClick={() => onDoiCheDo(dangKy ? "dang-nhap" : "dang-ky")}
          >
            {dangKy ? "Đăng nhập" : "Đăng ký ngay"}
          </button>
        </p>
      </section>
      <aside className="auth-art" aria-hidden="true">
        <span>CHIA SẺ</span>
        <strong>Mỗi câu chuyện<br />đều đáng quý.</strong>
        <i>✦</i>
      </aside>
    </main>
  );
}

export default AuthPage;
