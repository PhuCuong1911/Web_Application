import { useState } from "react";

const TOI_DA_NOI_DUNG = 250;
const TOI_THIEU_TEN = 2;
const TOI_THIEU_NOI_DUNG = 5;
const DANH_SACH_CHU_DE = ["React", "JavaScript", "UI/UX", "Chia sẻ học tập"];

function lamSachChuoi(chuoiGoc) {
  return chuoiGoc
    .replace(/<[^>]*>/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function kiemTraForm(tacGia, noiDung) {
  const loi = {};

  if (!tacGia) {
    loi.tacGia = "Vui lòng nhập tên tác giả.";
  } else if (tacGia.length < TOI_THIEU_TEN) {
    loi.tacGia = `Tên tác giả phải có ít nhất ${TOI_THIEU_TEN} ký tự.`;
  }

  if (!noiDung) {
    loi.noiDung = "Nội dung bài viết không được để trống.";
  } else if (noiDung.length < TOI_THIEU_NOI_DUNG) {
    loi.noiDung = `Nội dung bài viết cần tối thiểu ${TOI_THIEU_NOI_DUNG} ký tự.`;
  } else if (noiDung.length > TOI_DA_NOI_DUNG) {
    loi.noiDung = `Nội dung không được vượt quá ${TOI_DA_NOI_DUNG} ký tự.`;
  }

  return loi;
}

function CreatePostForm({ onThemBai, tenMacDinh }) {
  const [tacGia, setTacGia] = useState(tenMacDinh);
  const [chuDe, setChuDe] = useState(DANH_SACH_CHU_DE[0]);
  const [noiDung, setNoiDung] = useState("");
  const [loi, setLoi] = useState({});
  const [thongBao, setThongBao] = useState("");
  const [loiGui, setLoiGui] = useState("");
  const [dangGui, setDangGui] = useState(false);

  const tacGiaSach = lamSachChuoi(tacGia);
  const noiDungSach = lamSachChuoi(noiDung);
  const chuaHopLe =
    Object.keys(kiemTraForm(tacGiaSach, noiDungSach)).length > 0;

  async function xuLyGui(e) {
    e.preventDefault();
    const loiMoi = kiemTraForm(tacGiaSach, noiDungSach);
    if (Object.keys(loiMoi).length > 0) {
      setLoi(loiMoi);
      setThongBao("");
      return;
    }

    setLoiGui("");
    setDangGui(true);
    try {
      await onThemBai({ tacGia: tacGiaSach, chuDe, noiDung: noiDungSach });
      setTacGia(tenMacDinh);
      setChuDe(DANH_SACH_CHU_DE[0]);
      setNoiDung("");
      setLoi({});
      setThongBao("Đã đăng bài! Cảm ơn bạn đã chia sẻ 💗");
    } catch (error) {
      setLoiGui(error.message);
      setThongBao("");
    } finally {
      setDangGui(false);
    }
  }

  function xoaNoiDung() {
    setTacGia(tenMacDinh);
    setChuDe(DANH_SACH_CHU_DE[0]);
    setNoiDung("");
    setLoi({});
    setThongBao("");
  }

  return (
    <section className="post-form-card" aria-labelledby="form-title">
      <div className="form-heading">
        <span className="form-icon">✎</span>
        <div>
          <span className="section-kicker">Viết điều bạn muốn</span>
          <h2 id="form-title">Tạo bài viết mới</h2>
        </div>
      </div>
      <form onSubmit={xuLyGui} className="post-form" noValidate>
        <div className="form-group">
          <label htmlFor="tac-gia">
            Tên của bạn <span>*</span>
          </label>
          <input
            id="tac-gia"
            type="text"
            placeholder="Ví dụ: Nguyễn An"
            value={tacGia}
            aria-invalid={Boolean(loi.tacGia)}
            onChange={(e) => {
              setTacGia(e.target.value);
              if (loi.tacGia) setLoi((truoc) => ({ ...truoc, tacGia: "" }));
            }}
          />
          {loi.tacGia && <small className="error-text">{loi.tacGia}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="chu-de">
            Chủ đề <span>*</span>
          </label>
          <select
            id="chu-de"
            value={chuDe}
            onChange={(e) => setChuDe(e.target.value)}
          >
            {DANH_SACH_CHU_DE.map((cd) => (
              <option key={cd} value={cd}>
                {cd}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="noi-dung">
            Nội dung <span>*</span>
            <span
              className={
                noiDung.length > TOI_DA_NOI_DUNG
                  ? "dem-ky-tu vuot"
                  : "dem-ky-tu"
              }
            >
              ({noiDung.length}/{TOI_DA_NOI_DUNG})
            </span>
          </label>
          <textarea
            id="noi-dung"
            rows="5"
            placeholder="Hôm nay bạn học được điều gì thú vị?"
            value={noiDung}
            aria-invalid={Boolean(loi.noiDung)}
            onChange={(e) => {
              setNoiDung(e.target.value);
              if (loi.noiDung) setLoi((truoc) => ({ ...truoc, noiDung: "" }));
            }}
          />
          {loi.noiDung && <small className="error-text">{loi.noiDung}</small>}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="submit-button"
            disabled={chuaHopLe || dangGui}
          >
            <span>{dangGui ? "Đang đăng..." : "Đăng bài"}</span>
            <span aria-hidden="true">→</span>
          </button>
          {(tacGia || noiDung || chuDe !== DANH_SACH_CHU_DE[0]) && (
            <button type="button" className="clear-button" onClick={xoaNoiDung}>
              Xóa nội dung
            </button>
          )}
        </div>
        {thongBao && (
          <p className="form-success" role="status">
            {thongBao}
          </p>
        )}
        {loiGui && (
          <p className="form-error" role="alert">
            {loiGui}
          </p>
        )}
      </form>
    </section>
  );
}

export default CreatePostForm;
