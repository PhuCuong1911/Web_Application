function SinhVien({ ten, nganh, email, sdt }) {
  return (
    <div className="sinh-vien">
      <h2>{ten}</h2>
      <p>
        <b>Ngành:</b>
        {nganh}
      </p>
      <p>
        <b>Email:</b>
        {email}
      </p>
      <p>
        <b>SĐT:</b>
        {sdt}
      </p>
    </div>
  );
}

export default SinhVien;
