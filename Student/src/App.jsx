import { useEffect, useState } from "react";
import PostCard from "./components/PostCard";
import CreatePostForm from "./components/CreatePostForm";
import Footer from "./components/Footer";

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

  function themBaiViet(duLieuMoi) {
    const gio = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const baiMoi = {
      id: Date.now(),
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
  const baiVietDaLoc =
    chuDeDangLoc === "Tất cả"
      ? baiViet
      : baiViet.filter((bai) => bai.chuDe === chuDeDangLoc);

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
          <span className="header-pill">Lớp Ứng dụng Web ✨</span>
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
            <CreatePostForm onThemBai={themBaiViet} />
          </aside>

          <section className="feed-column" aria-labelledby="feed-title">
            <div className="feed-heading">
              <div>
                <span className="section-kicker">Cập nhật mới nhất</span>
                <h2 id="feed-title">Bảng tin lớp học</h2>
              </div>
              <span className="post-count">{baiViet.length} bài viết</span>
            </div>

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
                <h3>Chưa có bài viết ở chủ đề này</h3>
                <p>Hãy thử chủ đề khác hoặc chia sẻ câu chuyện đầu tiên nhé!</p>
              </div>
            ) : (
              <div className="post-list">
                {baiVietDaLoc.map((bv) => (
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
