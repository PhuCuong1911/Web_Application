import { useEffect, useRef, useState } from "react";

const TOI_DA_NOI_DUNG = 250;
const TOI_THIEU_TEN = 2;
const TOI_THIEU_NOI_DUNG = 5;
const DANH_SACH_CHU_DE = ["React", "JavaScript", "UI/UX", "Chia sẻ học tập"];
const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN?.trim();
const TOA_DO_MAC_DINH = [106.6297, 10.8231];
const KIEU_BAN_DO = {
  duongPho: {
    ten: "Đường phố",
    bieuTuong: "🗺️",
    url: "mapbox://styles/mapbox/streets-v12",
  },
  veTinh: {
    ten: "Vệ tinh",
    bieuTuong: "🛰️",
    url: "mapbox://styles/mapbox/satellite-streets-v12",
  },
  banDem: {
    ten: "Ban đêm",
    bieuTuong: "🌙",
    url: "mapbox://styles/mapbox/dark-v11",
  },
};

function taoUrlMapbox(endpoint, params) {
  const searchParams = new URLSearchParams({
    ...params,
    access_token: MAPBOX_ACCESS_TOKEN,
  });
  return `https://api.mapbox.com/search/searchbox/v1/${endpoint}?${searchParams}`;
}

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
  const banDoRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const searchAbortRef = useRef(null);
  const retrieveAbortRef = useRef(null);
  const [searchSessionToken, setSearchSessionToken] = useState(() =>
    crypto.randomUUID(),
  );
  const [tacGia, setTacGia] = useState(tenMacDinh);
  const [chuDe, setChuDe] = useState(DANH_SACH_CHU_DE[0]);
  const [noiDung, setNoiDung] = useState("");
  const [tuKhoaDiaDiem, setTuKhoaDiaDiem] = useState("");
  const [goiYDiaDiem, setGoiYDiaDiem] = useState([]);
  const [viTriDaChon, setViTriDaChon] = useState(null);
  const [banDoSanSang, setBanDoSanSang] = useState(false);
  const [kieuBanDo, setKieuBanDo] = useState("duongPho");
  const [dangTimDiaDiem, setDangTimDiaDiem] = useState(false);
  const [dangLayViTri, setDangLayViTri] = useState(false);
  const [loiDiaDiem, setLoiDiaDiem] = useState("");
  const [loiBanDo, setLoiBanDo] = useState("");
  const [loi, setLoi] = useState({});
  const [thongBao, setThongBao] = useState("");
  const [loiGui, setLoiGui] = useState("");
  const [dangGui, setDangGui] = useState(false);

  useEffect(() => {
    if (!MAPBOX_ACCESS_TOKEN || !banDoRef.current) return undefined;

    let dangHoatDong = true;
    let map;
    let marker;

    async function khoiTaoBanDo() {
      try {
        const [{ default: mapboxgl }] = await Promise.all([
          import("mapbox-gl"),
          import("mapbox-gl/dist/mapbox-gl.css"),
        ]);
        if (!dangHoatDong || !banDoRef.current) return;

        map = new mapboxgl.Map({
          container: banDoRef.current,
          accessToken: MAPBOX_ACCESS_TOKEN,
          style: KIEU_BAN_DO.duongPho.url,
          center: TOA_DO_MAC_DINH,
          zoom: 11,
        });
        marker = new mapboxgl.Marker({ color: "#df4d34" });
        const handleMapClick = (event) => {
          retrieveAbortRef.current?.abort();
          searchAbortRef.current?.abort();
          const { lng, lat } = event.lngLat;
          const toaDo = [lng, lat];
          marker.setLngLat(toaDo).addTo(map);
          setViTriDaChon({
            ten: "Vị trí trên bản đồ",
            kinhDo: lng,
            viDo: lat,
          });
          setTuKhoaDiaDiem("");
          setGoiYDiaDiem([]);
          setLoiDiaDiem("");
          setDangTimDiaDiem(false);
        };
        const handleMapError = (event) => {
          setLoiBanDo(
            event.error?.message ||
              "Không thể tải bản đồ Mapbox. Vui lòng thử lại.",
          );
        };

        mapRef.current = map;
        markerRef.current = marker;
        map.addControl(new mapboxgl.NavigationControl(), "top-right");
        map.on("click", handleMapClick);
        map.on("error", handleMapError);
        setBanDoSanSang(true);
      } catch (error) {
        if (dangHoatDong) {
          setLoiBanDo(
            error.message || "Không thể tải thư viện Mapbox. Vui lòng thử lại.",
          );
        }
      }
    }

    khoiTaoBanDo();

    return () => {
      dangHoatDong = false;
      searchAbortRef.current?.abort();
      retrieveAbortRef.current?.abort();
      marker?.remove();
      map?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const tuKhoa = tuKhoaDiaDiem.trim();
    if (!MAPBOX_ACCESS_TOKEN || tuKhoa.length < 2) return undefined;

    const abortController = new AbortController();
    searchAbortRef.current = abortController;
    const timeoutId = window.setTimeout(async () => {
      setDangTimDiaDiem(true);
      setLoiDiaDiem("");

      try {
        const url = taoUrlMapbox("suggest", {
          q: tuKhoa,
          language: "vi",
          country: "VN",
          limit: "6",
          types: "poi,address,place,locality,neighborhood",
          session_token: searchSessionToken,
        });
        const response = await fetch(url, { signal: abortController.signal });
        if (!response.ok) {
          throw new Error(`Mapbox trả về lỗi ${response.status}.`);
        }

        const ketQua = await response.json();
        setGoiYDiaDiem(ketQua.suggestions || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setGoiYDiaDiem([]);
          setLoiDiaDiem(
            error.message || "Không thể tìm địa điểm. Vui lòng thử lại.",
          );
        }
      } finally {
        if (!abortController.signal.aborted) setDangTimDiaDiem(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
      abortController.abort();
    };
  }, [tuKhoaDiaDiem, searchSessionToken]);

  async function chonGoiYDiaDiem(goiY) {
    if (!goiY.mapbox_id || !mapRef.current || !markerRef.current) return;

    searchAbortRef.current?.abort();
    retrieveAbortRef.current?.abort();
    const abortController = new AbortController();
    retrieveAbortRef.current = abortController;
    setDangTimDiaDiem(true);
    setLoiDiaDiem("");

    try {
      const url = taoUrlMapbox(
        `retrieve/${encodeURIComponent(goiY.mapbox_id)}`,
        { session_token: searchSessionToken },
      );
      const response = await fetch(url, { signal: abortController.signal });
      if (!response.ok) {
        throw new Error(`Mapbox trả về lỗi ${response.status}.`);
      }

      const ketQua = await response.json();
      const feature = ketQua.features?.[0];
      const toaDo = feature?.geometry?.coordinates;
      if (
        !Array.isArray(toaDo) ||
        !Number.isFinite(toaDo[0]) ||
        !Number.isFinite(toaDo[1])
      ) {
        throw new Error("Mapbox không trả về tọa độ hợp lệ cho địa điểm này.");
      }

      const ten =
        feature.properties?.full_address ||
        feature.properties?.name ||
        goiY.full_address ||
        goiY.name;
      markerRef.current.setLngLat(toaDo).addTo(mapRef.current);
      mapRef.current.flyTo({ center: toaDo, zoom: 15 });
      setViTriDaChon({
        ten,
        kinhDo: toaDo[0],
        viDo: toaDo[1],
      });
      setTuKhoaDiaDiem("");
      setGoiYDiaDiem([]);
      setSearchSessionToken(crypto.randomUUID());
    } catch (error) {
      if (error.name !== "AbortError") {
        setLoiDiaDiem(
          error.message || "Không thể lấy vị trí địa điểm. Vui lòng thử lại.",
        );
      }
    } finally {
      if (!abortController.signal.aborted) setDangTimDiaDiem(false);
    }
  }

  function doiKieuBanDo(kieuMoi) {
    const kieu = KIEU_BAN_DO[kieuMoi];
    if (!kieu || !mapRef.current) return;

    setKieuBanDo(kieuMoi);
    mapRef.current.setStyle(kieu.url);
  }

  function layViTriHienTai() {
    if (!navigator.geolocation) {
      setLoiBanDo("Trình duyệt này không hỗ trợ lấy vị trí hiện tại.");
      return;
    }

    setDangLayViTri(true);
    setLoiBanDo("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const banDo = mapRef.current;
        const marker = markerRef.current;
        if (!banDo || !marker) {
          setLoiBanDo("Bản đồ chưa sẵn sàng để hiển thị vị trí.");
          setDangLayViTri(false);
          return;
        }

        const toaDo = [coords.longitude, coords.latitude];
        marker.setLngLat(toaDo).addTo(banDo);
        banDo.flyTo({ center: toaDo, zoom: 15, essential: true });
        setViTriDaChon({
          ten: "Vị trí của tôi",
          kinhDo: coords.longitude,
          viDo: coords.latitude,
        });
        setDangLayViTri(false);
      },
      (error) => {
        const thongDiep =
          error.code === error.PERMISSION_DENIED
            ? "Bạn chưa cấp quyền vị trí. Hãy cho phép truy cập vị trí trong trình duyệt."
            : error.code === error.POSITION_UNAVAILABLE
              ? "Không xác định được vị trí hiện tại của bạn."
              : "Lấy vị trí quá thời gian chờ. Vui lòng thử lại.";
        setLoiBanDo(thongDiep);
        setDangLayViTri(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  }

  function xoaViTriDaChon() {
    retrieveAbortRef.current?.abort();
    markerRef.current?.remove();
    setViTriDaChon(null);
    setDangTimDiaDiem(false);
  }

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
      setTuKhoaDiaDiem("");
      setGoiYDiaDiem([]);
      xoaViTriDaChon();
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
    setTuKhoaDiaDiem("");
    setGoiYDiaDiem([]);
    setLoiDiaDiem("");
    xoaViTriDaChon();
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
          <label htmlFor="chu-de">Chủ đề <span>*</span></label>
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
                noiDung.length > TOI_DA_NOI_DUNG ? "dem-ky-tu vuot" : "dem-ky-tu"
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

        <div className="location-picker">
          <div className="location-heading">
            <label htmlFor="tim-dia-diem">Chọn địa điểm</label>
            <span>MAPBOX</span>
          </div>
          <div className="map-toolbar">
            <div className="map-style-tabs" aria-label="Kiểu bản đồ">
              {Object.entries(KIEU_BAN_DO).map(([key, kieu]) => (
                <button
                  type="button"
                  key={key}
                  className={`map-style-button ${kieuBanDo === key ? "active" : ""}`}
                  aria-pressed={kieuBanDo === key}
                  disabled={!banDoSanSang}
                  onClick={() => doiKieuBanDo(key)}
                >
                  <span aria-hidden="true">{kieu.bieuTuong}</span>
                  {kieu.ten}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="current-location-button"
              disabled={!banDoSanSang || dangLayViTri}
              onClick={layViTriHienTai}
            >
              <span aria-hidden="true">◎</span>
              {dangLayViTri ? "Đang lấy vị trí..." : "Vị trí của tôi"}
            </button>
          </div>
          <div className="location-map-wrap">
            <div
              ref={banDoRef}
              className="location-map"
              role="region"
              aria-label="Bản đồ chọn vị trí"
            />
            <div className="location-search location-search-overlay">
              <input
                id="tim-dia-diem"
                type="search"
                autoComplete="off"
                placeholder="Tìm địa điểm..."
                value={tuKhoaDiaDiem}
                disabled={!MAPBOX_ACCESS_TOKEN || !banDoSanSang}
                aria-controls="goi-y-dia-diem"
                aria-expanded={goiYDiaDiem.length > 0}
                onChange={(event) => {
                  retrieveAbortRef.current?.abort();
                  searchAbortRef.current?.abort();
                  setTuKhoaDiaDiem(event.target.value);
                  setGoiYDiaDiem([]);
                  setLoiDiaDiem("");
                  setDangTimDiaDiem(false);
                }}
              />
              {dangTimDiaDiem && (
                <span className="location-search-status" role="status">
                  Đang tìm...
                </span>
              )}
              {goiYDiaDiem.length > 0 && (
                <ul className="location-suggestions" id="goi-y-dia-diem">
                  {goiYDiaDiem.map((goiY) => (
                    <li key={goiY.mapbox_id}>
                      <button
                        type="button"
                        onClick={() => chonGoiYDiaDiem(goiY)}
                      >
                        <strong>{goiY.name_preferred || goiY.name}</strong>
                        <span>
                          {goiY.full_address || goiY.place_formatted || ""}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {!MAPBOX_ACCESS_TOKEN && (
              <div className="mapbox-setup" role="status">
                <strong>Cần cấu hình Mapbox</strong>
                <span>
                  Thêm VITE_MAPBOX_ACCESS_TOKEN vào file .env.local để bật bản đồ
                  và tìm địa điểm.
                </span>
              </div>
            )}
            {MAPBOX_ACCESS_TOKEN && !banDoSanSang && !loiBanDo && (
              <div className="mapbox-setup" role="status">
                <strong>Đang tải bản đồ</strong>
                <span>Mapbox sẽ sẵn sàng trong giây lát.</span>
              </div>
            )}
            {MAPBOX_ACCESS_TOKEN && loiBanDo && !banDoSanSang && (
              <div className="mapbox-setup" role="alert">
                <strong>Không thể tải bản đồ</strong>
                <span>{loiBanDo}</span>
              </div>
            )}
          </div>
          <p className="location-help">
            Tìm địa điểm hoặc nhấn trực tiếp lên bản đồ để chọn vị trí.
          </p>
          {loiDiaDiem && (
            <p className="location-error" role="alert">
              {loiDiaDiem}
            </p>
          )}
          {loiBanDo && (
            <p className="location-error" role="alert">
              {loiBanDo}
            </p>
          )}
          {viTriDaChon && (
            <div className="selected-location">
              <span aria-hidden="true">⌖</span>
              <div>
                <strong>{viTriDaChon.ten}</strong>
                <small>
                  {viTriDaChon.viDo.toFixed(5)}, {viTriDaChon.kinhDo.toFixed(5)}
                </small>
              </div>
              <button
                type="button"
                aria-label="Bỏ chọn vị trí"
                onClick={xoaViTriDaChon}
              >
                ×
              </button>
            </div>
          )}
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
