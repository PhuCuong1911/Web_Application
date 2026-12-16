function PostCard({ tacGia, gio, noiDung, luotThich, onThich }) {
  return (
    <article className="card">
      <div className="card-row">
        <strong>{tacGia}</strong>
        <span className="time">{gio}</span>
      </div>
      <p>{noiDung}</p>
      <div className="card-row">
        <span>{luotThich} lượt thích</span>
        <button className="btn" onClick={onThich}>
          Thích
        </button>
      </div>
    </article>
  );
}

export default PostCard;
