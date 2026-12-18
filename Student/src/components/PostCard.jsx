import { useState } from "react";

function PostCard({
  tacGia,
  chuDe,
  gio,
  noiDung,
  luotThich,
  onThich,
  onBoThich,
  onXoa,
}) {
  const [daThich, setDaThich] = useState(false);
  const [lanBam, setLanBam] = useState(0);

  function bamThich() {
    const trangThaiMoi = !daThich;
    setDaThich(trangThaiMoi);
    setLanBam((truoc) => truoc + 1);
    if (trangThaiMoi) onThich();
    else onBoThich();
  }

  function bamXoa() {
    if (window.confirm("Bạn có chắc muốn xóa bài viết này?")) {
      onXoa();
    }
  }

  return (
    <article className="card">
      <div className="card-author-row">
        <div className="author">
          <span className="avatar">{tacGia.charAt(0).toUpperCase()}</span>
          <div>
            <strong>{tacGia}</strong>
            <span className="time">{gio}</span>
          </div>
        </div>
        {chuDe && <span className="topic-badge">{chuDe}</span>}
      </div>
      <p className="post-content">{noiDung}</p>
      <div className="card-actions">
        <div className={`khung-thich ${daThich ? "da-thich" : ""}`}>
          {daThich && (
            <span key={lanBam} className="hieu-ung-tim" aria-hidden="true">
              <i>♥</i>
              <i>✦</i>
              <i>♥</i>
            </span>
          )}
          <button
            className={`like-button ${daThich ? "active" : ""}`}
            onClick={bamThich}
            aria-pressed={daThich}
          >
            <span className="heart-icon" aria-hidden="true">
              {daThich ? "♥" : "♡"}
            </span>
            <span className="like-label">
              {daThich ? "Đã thích" : "Thích"}
            </span>
            <span key={lanBam} className="like-count">
              {luotThich}
            </span>
          </button>
        </div>
        <button className="delete-button" onClick={bamXoa}>
          Xóa bài
        </button>
      </div>
    </article>
  );
}

export default PostCard;
