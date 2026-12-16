import { useState } from "react";
import PostCard from "./components/PostCard";

const danhSachBaiViet = [
  {
    id: 1,
    tacGia: "Nguyễn Minh Anh",
    gio: "08:30",
    noiDung: "Hôm nay bắt đầu học React!",
    luotThich: 4,
  },
  {
    id: 2,
    tacGia: "Trần Quốc Bảo",
    gio: "09:15",
    noiDung: "Mình vừa tạo Component đầu tiên.",
    luotThich: 7,
  },
  {
    id: 3,
    tacGia: "Lê Hoài Nam",
    gio: "10:00",
    noiDung: "Props giúp tái sử dụng giao diện.",
    luotThich: 2,
  },
  {
    id: 4,
    tacGia: "Phạm Thu Hà",
    gio: "11:20",
    noiDung: "State thay đổi, giao diện cập nhật.",
    luotThich: 9,
  },
  {
    id: 5,
    tacGia: "Võ Gia Huy",
    gio: "13:45",
    noiDung: "Cùng xây dựng Letters Social Mini!",
    luotThich: 3,
  },
];

function App() {
  const [baiViet, setBaiViet] = useState(danhSachBaiViet);
  const [hienBangTin, setHienBangTin] = useState(true);

  function thichBaiViet(id) {
    setBaiViet(
      baiViet.map((bv) =>
        bv.id === id ? { ...bv, luotThich: bv.luotThich + 1 } : bv,
      ),
    );
  }

  return (
    <>
      <header className="header">
        <h1>Letters Social Mini</h1>
        <p>Bảng tin lớp Ứng dụng Web</p>
      </header>

      <main className="container">
        <button className="btn" onClick={() => setHienBangTin(!hienBangTin)}>
          {hienBangTin ? "Ẩn bảng tin" : "Hiện bảng tin"}
        </button>

        {hienBangTin && (
          <section>
            <h2>Bảng tin ({baiViet.length} bài viết)</h2>
            {baiViet.map((bv) => (
              <PostCard
                key={bv.id}
                tacGia={bv.tacGia}
                gio={bv.gio}
                noiDung={bv.noiDung}
                luotThich={bv.luotThich}
                onThich={() => thichBaiViet(bv.id)}
              />
            ))}
          </section>
        )}
      </main>

      <footer className="footer">© 2026 | Letters Social Mini</footer>
    </>
  );
}

export default App;
