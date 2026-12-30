import { useEffect, useState } from "react";
import PostCard from "./components/PostCard";
import CreatePostForm from "./components/CreatePostForm";
import Footer from "./components/Footer";
import AuthPage from "./components/AuthPage";

const API_URL = "https://jsonplaceholder.typicode.com/posts";
const SESSION_KEY = "letters-social-session";

const danhSachBaiViet = [
  {
    id: 1,
    tacGia: "Nguyễn Minh Anh",
    gio: "08:30",
    noiDung: "Hôm nay bắt đầu học React!",
    chuDe: "React",
    luotThich: 4,
  },
  {
    id: 2,
    tacGia: "Trần Quốc Bảo",
    gio: "09:15",
    noiDung: "Mình vừa tạo Component đầu tiên.",
    chuDe: "JavaScript",
    luotThich: 7,
  },
  {
    id: 3,
    tacGia: "Lê Hoài Nam",
    gio: "10:00",
    noiDung: "Props giúp tái sử dụng giao diện.",
    chuDe: "UI/UX",
    luotThich: 2,
  },
  {
    id: 4,
    tacGia: "Phạm Thu Hà",
    gio: "11:20",
    noiDung: "State thay đổi, giao diện cập nhật.",
    chuDe: "React",
    luotThich: 9,
  },
  {
    id: 5,
    tacGia: "Võ Gia Huy",
    gio: "13:45",
    noiDung: "Cùng xây dựng Letters Social Mini!",
    chuDe: "Chia sẻ học tập",
    luotThich: 3,
  },
];

function App() {
  const [baiViet, setBaiViet] = useState(danhSachBaiViet);
  const [chuDeDangLoc, setChuDeDangLoc] = useState("Tất cả");
  const [kieuSapXep, setKieuSapXep] = useState("moi-nhat");
  const [dangTai, setDangTai] = useState(true);
  const [loiTai, setLoiTai] = useState("");
  const [tuKhoa, setTuKhoa] = useState("");
  const [trang, setTrang] = useState("bang-tin");
  const [nguoiDung, setNguoiDung] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const dieuKhien = new AbortController();

    async function taiBaiViet() {
      try {
        const phanHoi = await fetch(`${API_URL}?_limit=5`, {
          signal: dieuKhien.signal,
        });
        if (!phanHoi.ok) throw new Error(`Lỗi HTTP ${phanHoi.status}`);
        const duLieu = await phanHoi.json();
        const tenTacGia = [
          "Nguyễn Minh Anh",
          "Trần Quốc Bảo",
          "Lê Hoài Nam",
          "Phạm Thu Hà",
          "Võ Gia Huy",
        ];
        setBaiViet(
          duLieu.map((bv, index) => ({
            id: bv.id,
            tacGia: tenTacGia[index % tenTacGia.length],
            gio: "Vừa cập nhật",
            noiDung: bv.body,
            chuDe: ["React", "JavaScript", "UI/UX", "Chia sẻ học tập"][index % 4],
            luotThich: (bv.id * 3) % 11,
          })),
        );
      } catch (error) {
        if (error.name !== "AbortError") {
          setLoiTai("Không thể tải dữ liệu từ máy chủ. Đang hiển thị dữ liệu mẫu.");
        }
      } finally {
        if (!dieuKhien.signal.aborted) setDangTai(false);
      }
    }

    taiBaiViet();
    return () => dieuKhien.abort();
  }, []);

  async function themBaiViet(duLieuMoi) {
    const phanHoi = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: duLieuMoi.noiDung.slice(0, 40),
        body: duLieuMoi.noiDung,
        userId: 1,
      }),
    });
    if (!phanHoi.ok) throw new Error(`Không thể đăng bài (HTTP ${phanHoi.status})`);
    const duLieuApi = await phanHoi.json();

    const gio = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const baiMoi = {
      id: duLieuApi.id || Date.now(),
      tacGia: duLieuMoi.tacGia,
      chuDe: duLieuMoi.chuDe,
      gio,
      noiDung: duLieuMoi.noiDung,
      luotThich: 0,
    };

    setBaiViet((truoc) => [baiMoi, ...truoc]);
  }

  function thichBaiViet(id) {
    setBaiViet((truoc) =>
      truoc.map((bv) =>
        bv.id === id ? { ...bv, luotThich: bv.luotThich + 1 } : bv,
      ),
    );
  }

  function boThichBaiViet(id) {
    setBaiViet((truoc) =>
      truoc.map((bv) =>
        bv.id === id
          ? { ...bv, luotThich: Math.max(0, bv.luotThich - 1) }
          : bv,
      ),
    );
  }

  function xoaBaiViet(id) {
    setBaiViet((truoc) => truoc.filter((bv) => bv.id !== id));
  }

  useEffect(() => {
    document.title = `Letters Social - ${baiViet.length} bài viết`;
  }, [baiViet.length]);

  const cacChuDe = [
    "Tất cả",
    ...new Set(baiViet.map((bai) => bai.chuDe).filter(Boolean)),
  ];
  const baiVietTheoChuDe =
    chuDeDangLoc === "Tất cả"
      ? baiViet
      : baiViet.filter((bai) => bai.chuDe === chuDeDangLoc);
  const baiVietDaLoc = baiVietTheoChuDe.filter((bai) =>
    `${bai.tacGia} ${bai.noiDung} ${bai.chuDe}`
      .toLowerCase()
      .includes(tuKhoa.trim().toLowerCase()),
  );
  const baiVietHienThi =
    kieuSapXep === "quan-tam"
      ? [...baiVietDaLoc].sort((a, b) => b.luotThich - a.luotThich)
      : baiVietDaLoc;

  function dangNhap(phien) {
    setNguoiDung(phien);
    setTrang("bang-tin");
  }

  function dangXuat() {
    sessionStorage.removeItem(SESSION_KEY);
    setNguoiDung(null);
  }

  if (trang === "dang-nhap" || trang === "dang-ky") {
    return (
      <AuthPage
        cheDo={trang}
        onDoiCheDo={setTrang}
        onDangNhap={dangNhap}
        onQuayVe={() => setTrang("bang-tin")}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="Letters Social Mini">
            <span className="brand-mark">L</span>
            <span>
              <strong>Letters</strong>
              <small>Social Mini</small>
            </span>
          </a>
          <div className="header-actions">
            {nguoiDung ? (
              <>
                <span className="current-user">
                  <span>{nguoiDung.hoTen.charAt(0).toUpperCase()}</span>
                  {nguoiDung.hoTen}
                </span>
                <button type="button" className="auth-link" onClick={dangXuat}>
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => setTrang("dang-nhap")}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  className="register-button"
                  onClick={() => setTrang("dang-ky")}
                >
                  Đăng ký
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="page">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">Không gian học tập của chúng mình</span>
            <h1>Chia sẻ một chút <em>điều hay</em> hôm nay nhé!</h1>
            <p>
              Ghi lại cảm xúc, kiến thức và những khoảnh khắc đáng nhớ cùng cả lớp.
            </p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <span className="art-bubble bubble-one">✦</span>
            <span className="art-bubble bubble-two">♡</span>
            <span className="art-bubble bubble-three">☁</span>
            <span className="art-card">Hôm nay<br /><strong>cũng rất xinh!</strong></span>
          </div>
        </section>

        <div className="content-grid">
          <aside className="composer-column">
            <CreatePostForm
              onThemBai={themBaiViet}
              tenMacDinh={nguoiDung?.hoTen || ""}
            />
          </aside>

          <section className="feed-column" aria-labelledby="feed-title">
            <div className="feed-heading">
              <div>
                <span className="section-kicker">Cập nhật mới nhất</span>
                <h2 id="feed-title">Bảng tin lớp học</h2>
              </div>
              <span className="post-count">{baiViet.length} bài viết</span>
            </div>

            {dangTai && <p className="feed-status">Đang tải bài viết từ máy chủ...</p>}
            {loiTai && (
              <p className="feed-status error" role="alert">
                {loiTai}
              </p>
            )}

            <div className="search-row">
              <label htmlFor="tim-bai">Tìm kiếm bài viết</label>
              <input
                id="tim-bai"
                type="search"
                value={tuKhoa}
                onChange={(e) => setTuKhoa(e.target.value)}
                placeholder="Tìm theo tên, nội dung hoặc chủ đề..."
              />
            </div>

            <nav className="feed-sort-nav" aria-label="Sắp xếp bài viết">
              <span>Sắp xếp:</span>
              <button
                type="button"
                className={kieuSapXep === "moi-nhat" ? "active" : ""}
                aria-pressed={kieuSapXep === "moi-nhat"}
                onClick={() => setKieuSapXep("moi-nhat")}
              >
                ✦ Mới nhất
              </button>
              <button
                type="button"
                className={kieuSapXep === "quan-tam" ? "active" : ""}
                aria-pressed={kieuSapXep === "quan-tam"}
                onClick={() => setKieuSapXep("quan-tam")}
              >
                ♥ Được quan tâm
              </button>
            </nav>

            <div className="filter-row" aria-label="Lọc bài viết theo chủ đề">
              {cacChuDe.map((chuDe) => (
                <button
                  type="button"
                  key={chuDe}
                  className={`filter-chip ${chuDeDangLoc === chuDe ? "active" : ""}`}
                  onClick={() => setChuDeDangLoc(chuDe)}
                >
                  {chuDe}
                </button>
              ))}
            </div>

            {baiVietDaLoc.length === 0 ? (
              <div className="empty-state">
                <span>☁️</span>
                <h3>Không tìm thấy bài viết</h3>
                <p>Hãy thử từ khóa hoặc chủ đề khác nhé!</p>
              </div>
            ) : (
              <div className="post-list">
                {baiVietHienThi.map((bv) => (
                  <PostCard
                    key={bv.id}
                    tacGia={bv.tacGia}
                    chuDe={bv.chuDe}
                    gio={bv.gio}
                    noiDung={bv.noiDung}
                    luotThich={bv.luotThich}
                    onThich={() => thichBaiViet(bv.id)}
                    onBoThich={() => boThichBaiViet(bv.id)}
                    onXoa={() => xoaBaiViet(bv.id)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
