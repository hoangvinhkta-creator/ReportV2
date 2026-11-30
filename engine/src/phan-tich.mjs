/* BÁO CÁO PHÂN TÍCH DOANH SỐ — chủ dự án chốt 28/11/2026.
 *
 * ── VÌ SAO CÓ FILE NÀY ──
 *
 * Lịch mới trên máy Mac: 9h nhập sổ + hiện Chờ duyệt, người duyệt xong trong
 * khoảng 9h–10h, 10h ra MỘT báo cáo toàn diện, 12h đẩy Google Sheet. Báo cáo
 * 10h đọc lại bảng đơn ĐÃ DỰNG (mọi lớp: khớp mã, giá vốn, giá mua MISA, BTL,
 * sửa tay, quy đổi, KPI) và gom ra những gì người quản lý cần nhìn trong một
 * buổi sáng. Nó KHÔNG tính lại một con số tiền nào của bảng đơn — chỉ gom.
 *
 * Phần nhận xét bằng lời do Claude Code trên máy Mac viết, đọc ĐÚNG JSON này
 * (không đọc bảng đơn thô), nên mọi con số nó nói đều có gốc ở đây. Muốn đổi
 * một luật gắn cờ thì đổi ở file này, không đổi ở câu lệnh gửi cho AI.
 *
 * ── HAI LOẠI CỜ CHỦ DỰ ÁN ĐÒI ──
 *
 *   1. DÒNG LÀM DOANH SỐ QUY ĐỔI ÂM — lợi nhuận < 0. Quy đổi = lợi nhuận ÷ hệ
 *      số (`kpi.mjs`), nên đúng những dòng này kéo tụt KPI. Chia ba loại để
 *      người đọc biết dòng nào là chủ ý (hàng trả lại, quà tặng 0đ) và dòng
 *      nào đáng soi (bán dưới giá nhập). Chiết khấu gộp KHÔNG phải một mặt
 *      hàng — đứng riêng một dòng tổng, không lẫn vào danh sách mã.
 *
 *   2. TỈ SUẤT CAO BẤT THƯỜNG — tỉ suất lợi nhuận của dòng ≥ 1,3 × hệ số quy
 *      đổi của CHÍNH dòng ấy. Chủ dự án chọn ngưỡng 1,3 (28/11/2026) từ ba ví
 *      dụ: 3% ở Nội thành (hệ số 2%), 10% ở Tín Phát (7,5%), 8% ở line khác
 *      (5,5%) đều phải bị gắn cờ. Lãi dày bất thường thường là GIÁ NHẬP SAI
 *      (gõ nhầm đơn vị, lấy nhầm nguồn) — và giá nhập sai thì quy đổi, KPI,
 *      lương thưởng sai theo. Hệ số đọc từ `d.he_so_pt` mà `kpi.mjs` đã áp
 *      (gia dụng Nội thành là 8%, không phải 2%) — không tra bảng KPI lần hai.
 *
 * ── KHÔNG CÓ DỮ LIỆU KHÁCH ──
 *
 * Đầu vào có tên, SĐT, địa chỉ khách; đầu ra thì không một trường nào. JSON
 * này còn được gửi cho AI viết nhận xét — `bc/khach` đóng với mọi vai, và
 * không được mở cửa sau bằng một bản báo cáo (CLAUDE.md).
 */

import { phuongAnBan } from "./ban-hang.mjs";


/** Ngưỡng "cao bất thường" — bội số của hệ số quy đổi. Chủ dự án chốt. */
export const BOI_TY_SUAT_CAO = 1.3;

/** Shopee có NGƯỠNG RIÊNG — chủ dự án chốt 29/11/2026. Giá bán Shopee gồm cả
 *  phí sàn, nên lợi nhuận tính trên giá bán thường 40–70% và ngưỡng 1,3 × hệ
 *  số gắn cờ 725 dòng một tháng — không ai đọc hết, tức không phát hiện được
 *  gì. Shopee chỉ bị gắn cờ khi tỉ suất VƯỢT 20% — chỉ một điều kiện (chủ dự
 *  án sửa lại 29/11/2026: bản "hoặc lãi dòng > 1,5 triệu" gắn cờ cả máy sấy
 *  tỉ suất 11%). */
export const NGUONG_RIENG = { Shopee: { ty_suat_pt: 20 } };

/** VÀ lãi vượt (lợi nhuận − doanh số × hệ số) phải trên 1.000.000 đ — chủ dự
 *  án chốt 30/11/2026: hàng nhỏ dễ vượt tỉ suất nhưng phần dư chỉ vài chục
 *  nghìn, hiện ra thì danh sách dài mà không đổi được con số nào đáng kể. */
export const LAI_VUOT_TOI_THIEU = 1_000_000;
/** Trần độ dài danh sách gắn cờ: đủ cho một tháng thật, không phình JSON. */
const TRAN_DS = 200;
const TOP = 15;
/* Mặt hàng: 30 mã — đủ cho lượt AI dò giá đối thủ (30/11/2026); màn hình vẽ 15. */
const TOP_MH = 30;

const lamTron = (n) => Math.round((Number(n) || 0) * 100) / 100;
const so = (v) => (v === null || v === undefined || v === "" ? null : Number(v));
const laSo = (v) => typeof v === "number" && Number.isFinite(v);
const tySuat = (ln, ds) => (laSo(ln) && laSo(ds) && ds > 0 ? lamTron(ln * 100 / ds) : null);

/** Một dòng có phải mặt hàng thật không (chiết khấu, phụ phí thì không). */
const laHang = (d) => !d.la_chiet_khau && !d.la_phu_phi_co_dinh;

function loaiDongAm(d) {
  if (d.la_btl) return "tra-lai";
  if (d.la_dong_0d || (Number(d.gia_ban) || 0) === 0) return "qua-tang-0d";
  return "ban-lo";
}

/** Tóm tắt MỘT dòng cho danh sách gắn cờ — chỉ trường hàng hoá và tiền. */
function tomDong(ng, don, d) {
  return {
    khoa: d.khoa || null,
    so_ct: don.so_ct, ngay: ng.ngay, line: don.line || null, nhan_vien: don.nhan_vien || null,
    ten: d.ma_san_pham, ma: d.ma_hien || d.ma_bang_gia || null,
    sl: Number(d.so_luong) || 0, gia_ban: so(d.gia_ban), gia_nhap: so(d.gia_nhap),
    nguon_gia: d.nguon_gia || (d.noi_nhap_tu_kho ? "ton-kho" : d.gia_nhap !== null && d.gia_nhap !== undefined ? "tracking" : null),
    tong_ban: Number(d.tong_ban) || 0, loi_nhuan: so(d.loi_nhuan),
    quy_doi: so(d.doanh_so_quy_doi), he_so_pt: so(d.he_so_pt),
    da_sua_tay: !!d.da_sua_tay,
  };
}

function cong(bo, khoa, them, d) {
  let o = bo.get(khoa);
  if (!o) { o = { ...them, doanh_so: 0, loi_nhuan: 0, dong_thieu_ln: 0, so_luong: 0 }; bo.set(khoa, o); }
  o.doanh_so = lamTron(o.doanh_so + (Number(d.tong_ban) || 0));
  o.so_luong += laHang(d) ? Number(d.so_luong) || 0 : 0;
  if (d.loi_nhuan === null || d.loi_nhuan === undefined) o.dong_thieu_ln++;
  else o.loi_nhuan = lamTron(o.loi_nhuan + Number(d.loi_nhuan));
  return o;
}

/** Dòng người đã bấm "Đã kiểm tra" (chủ dự án chốt 29/11/2026) — ẩn khỏi
 *  danh sách gắn cờ để mỗi sáng chỉ còn chuyện MỚI. Ẩn đúng khi giá nhập và
 *  doanh số của dòng còn y như lúc bấm: một bên đổi là hiện lại, vì người đã
 *  kiểm trên hai con số cũ — cùng luật "Giữ giá sổ" của Chờ duyệt. */
function daKiem(dk, d) {
  const g = dk && d.khoa ? dk[d.khoa] : null;
  if (!g || typeof g !== "object") return false;
  const bang = (a, b) => (a === null || a === undefined ? b === null || b === undefined
    : Math.abs(Number(a) - Number(b)) < 0.5);
  return bang(g.gia_nhap, d.gia_nhap) && bang(g.tong_ban, d.tong_ban);
}

const raDs = (bo, n) => [...bo.values()]
  .map((o) => ({ ...o, ty_suat_pt: tySuat(o.loi_nhuan, o.doanh_so),
    /* Giá bán / giá nhập BÌNH QUÂN một chiếc — để so với giá niêm yết của đối
       thủ (30/11/2026). Chỉ khi mọi dòng có lợi nhuận, nếu không giá nhập bình
       quân là con số thiếu một phần. */
    gia_ban_tb: o.so_luong > 0 ? lamTron(o.doanh_so / o.so_luong) : null,
    gia_nhap_tb: o.so_luong > 0 && !o.dong_thieu_ln ? lamTron((o.doanh_so - o.loi_nhuan) / o.so_luong) : null }))
  .sort((a, b) => b.doanh_so - a.doanh_so)
  .slice(0, n || Infinity);

/** Số của KỲ BÁO CÁO — chủ dự án chốt 29/11/2026: báo cáo chạy sáng Chủ nhật
 *  (báo cáo tuần: 7 ngày tới hôm qua) và sáng thứ Ba, thứ Năm (từ ngày làm
 *  báo cáo gần nhất tới hôm qua). Kỳ có thể vắt qua hai tháng, nên nhận MỌI
 *  bảng tháng chạm tới và chỉ cộng những ngày nằm trong [tu, den]. Cộng lại
 *  từ dòng đã tính (lợi nhuận, quy đổi của `kpi.mjs`), không tính lại tiền. */
function kyBaoCao(bangs, tu, den) {
  const laNgay = (x) => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
  if (!laNgay(tu) || !laNgay(den) || tu > den) return null;
  const tong = { doanh_so: 0, loi_nhuan: 0, quy_doi: 0, so_don: 0, dong_thieu_ln: 0 };
  const line = new Map(), nv = new Map(), ngay = [];
  /* Nhân viên × ngành (30/11/2026): mạnh/yếu theo ngành hàng và biên lợi nhuận
     — phần "từng nhân viên" của báo cáo tháng đọc đúng bảng này. */
  const nvNganh = new Map();
  const cong1 = (o, don) => {
    o.so_don++;
    for (const d of don.dong || []) {
      o.doanh_so = lamTron(o.doanh_so + (Number(d.tong_ban) || 0));
      if (d.loi_nhuan === null || d.loi_nhuan === undefined) o.dong_thieu_ln++;
      else o.loi_nhuan = lamTron(o.loi_nhuan + Number(d.loi_nhuan));
      if (laSo(so(d.doanh_so_quy_doi))) o.quy_doi = lamTron(o.quy_doi + Number(d.doanh_so_quy_doi));
    }
    if (don.bonus && laSo(Number(don.bonus.tien))) o.loi_nhuan = lamTron(o.loi_nhuan + Number(don.bonus.tien));
    if (laSo(so(don.quy_doi_bonus))) o.quy_doi = lamTron(o.quy_doi + Number(don.quy_doi_bonus));
  };
  const moi = (them) => ({ ...them, doanh_so: 0, loi_nhuan: 0, quy_doi: 0, so_don: 0, dong_thieu_ln: 0 });
  for (const b of bangs) {
    for (const ng of (b && Array.isArray(b.ngay) ? b.ngay : [])) {
      if (ng.ngay < tu || ng.ngay > den) continue;
      const n = moi({ ngay: ng.ngay });
      for (const don of ng.don || []) {
        cong1(tong, don); cong1(n, don);
        const l = don.line || "—", v = don.nhan_vien || "_chua_xac_dinh";
        if (!line.has(l)) line.set(l, moi({ line: l }));
        if (!nv.has(v)) nv.set(v, moi({ nhan_vien: v, line: don.line || null }));
        cong1(line.get(l), don); cong1(nv.get(v), don);
        for (const d of don.dong || []) {
          if (!laHang(d)) continue;
          const k = v + "\x1f" + (d.nganh_hang || "Chưa phân loại");
          if (!nvNganh.has(k)) nvNganh.set(k, { nhan_vien: v, nganh: d.nganh_hang || "Chưa phân loại", doanh_so: 0, loi_nhuan: 0, so_luong: 0, dong_thieu_ln: 0 });
          const o = nvNganh.get(k);
          o.doanh_so = lamTron(o.doanh_so + (Number(d.tong_ban) || 0));
          o.so_luong += Number(d.so_luong) || 0;
          if (d.loi_nhuan === null || d.loi_nhuan === undefined) o.dong_thieu_ln++;
          else o.loi_nhuan = lamTron(o.loi_nhuan + Number(d.loi_nhuan));
        }
      }
      ngay.push(n);
    }
  }
  const tySuatO = (o) => ({ ...o, ty_suat_pt: tySuat(o.loi_nhuan, o.doanh_so) });
  const soNgay = Math.round((Date.parse(den) - Date.parse(tu)) / 86400000) + 1;
  return {
    tu, den, so_ngay: soNgay, so_ngay_co_don: ngay.length,
    tong: { ...tySuatO(tong), doanh_so_tb_ngay: ngay.length ? lamTron(tong.doanh_so / ngay.length) : null },
    theo_line: [...line.values()].map(tySuatO).sort((a, b) => b.doanh_so - a.doanh_so),
    theo_nhan_vien: [...nv.values()].map(tySuatO).sort((a, b) => b.quy_doi - a.quy_doi),
    theo_ngay: ngay.sort((a, b) => (a.ngay < b.ngay ? -1 : 1)).map(tySuatO),
    nhan_vien_nganh: [...nvNganh.values()].map(tySuatO)
      .sort((a, b) => (a.nhan_vien !== b.nhan_vien ? (a.nhan_vien < b.nhan_vien ? -1 : 1) : b.doanh_so - a.doanh_so)),
  };
}

/** Mùa vụ (30/11/2026): cùng tháng năm trước và THÁNG TỚI năm trước — để
 *  báo cáo tháng gợi ý nhập hàng/đẩy ngành theo mùa từ chính lịch sử bán của
 *  công ty. Chỉ doanh số và số lượng: kỳ cũ có thể chưa có giá vốn. */
function muaVu(ds) {
  if (!Array.isArray(ds)) return null;
  return ds.filter((x) => x && x.bang && Array.isArray(x.bang.ngay)).map(({ ky, vai, bang: b }) => {
    const ng = new Map(), mh = new Map();
    let doanh_so = 0, so_don = 0;
    for (const n of b.ngay) for (const don of n.don || []) {
      so_don++;
      for (const d of don.dong || []) {
        doanh_so = lamTron(doanh_so + (Number(d.tong_ban) || 0));
        if (!laHang(d)) continue;
        cong(ng, d.nganh_hang || "Chưa phân loại", { nganh: d.nganh_hang || "Chưa phân loại" }, d);
        cong(mh, d.ma_bang_gia || d.khoa_ten || d.ma_san_pham, { ten: d.ma_san_pham, ma: d.ma_hien || d.ma_bang_gia || null }, d);
      }
    }
    const gon = (o) => ({ ...(o.nganh ? { nganh: o.nganh } : { ten: o.ten, ma: o.ma }), doanh_so: o.doanh_so, so_luong: o.so_luong });
    return { ky, vai, doanh_so, so_don,
      theo_nganh: [...ng.values()].sort((a, b) => b.doanh_so - a.doanh_so).slice(0, 20).map(gon),
      mat_hang_top: [...mh.values()].sort((a, b) => b.so_luong - a.so_luong).slice(0, 15).map(gon) };
  });
}

/** Gắn KỲ TRƯỚC vào kỳ báo cáo — chủ dự án chốt 30/11/2026: "báo cáo mới cần
 *  liên kết với dữ liệu cũ để thấy tương quan kỳ trước với kỳ này". Kỳ trước
 *  do Gateway chọn (cùng độ dài, liền trước; báo cáo tháng = tháng liền trước)
 *  và tính bằng ĐÚNG hàm `kyBaoCao` — hai kỳ cùng một phép cộng. */
function soVoiTruoc(nay, truoc) {
  if (!nay) return null;
  if (!truoc) return { ...nay, ky_truoc: null, so_voi_truoc: null };
  const pt = (a, b) => (laSo(a) && laSo(b) && b !== 0 ? lamTron((a - b) * 100 / Math.abs(b)) : null);
  const truocLine = new Map(truoc.theo_line.map((x) => [x.line, x]));
  const truocNv = new Map(truoc.theo_nhan_vien.map((x) => [x.nhan_vien, x]));
  const kem = (o, t) => ({ ...o, doanh_so_truoc: t ? t.doanh_so : null, loi_nhuan_truoc: t ? t.loi_nhuan : null,
    vs_truoc_pt: t ? pt(o.doanh_so, t.doanh_so) : null });
  const { theo_ngay: _bo, ...gonTruoc } = truoc;
  return {
    ...nay,
    theo_line: nay.theo_line.map((o) => kem(o, truocLine.get(o.line))),
    theo_nhan_vien: nay.theo_nhan_vien.map((o) => kem(o, truocNv.get(o.nhan_vien))),
    ky_truoc: gonTruoc,
    so_voi_truoc: {
      doanh_so_pt: pt(nay.tong.doanh_so, truoc.tong.doanh_so),
      loi_nhuan_pt: pt(nay.tong.loi_nhuan, truoc.tong.loi_nhuan),
      quy_doi_pt: pt(nay.tong.quy_doi, truoc.tong.quy_doi),
      so_don_pt: pt(nay.tong.so_don, truoc.tong.so_don),
      doanh_so_tb_ngay_pt: pt(nay.tong.doanh_so_tb_ngay, truoc.tong.doanh_so_tb_ngay),
      ty_suat_truoc_pt: truoc.tong.ty_suat_pt,
    },
  };
}

/** CÙNG KỲ NĂM TRƯỚC (30/11/2026 — báo cáo tháng 10 viết "chưa so được với
 *  cùng kỳ năm trước vì JSON không có số này"). Dùng lại các bảng mùa vụ
 *  Gateway đã dựng (cùng tháng / tháng tới năm trước), cộng đúng những ngày
 *  [tu − 1 năm, den − 1 năm]. Kỳ vắt sang tháng năm trước chưa dựng thì phần
 *  ấy thiếu — `ngay_thieu` nói ra thay vì để một con số trông như đủ. */
function soVoiNamTruoc(nay, bangMuaVu, tu, den) {
  if (!nay || !Array.isArray(bangMuaVu) || !bangMuaVu.length) return nay;
  const lui = (x) => String(Number(x.slice(0, 4)) - 1).padStart(4, "0") + x.slice(4);
  const tuN = lui(tu), denN = lui(den);
  const bangs = bangMuaVu.map((x) => x && x.bang).filter(Boolean);
  const kt = kyBaoCao(bangs, tuN, denN);
  if (!kt) return nay;
  const coThang = new Set(bangMuaVu.map((x) => x && x.ky));
  const thieu = [tuN.slice(0, 7), denN.slice(0, 7)].filter((k) => !coThang.has(k));
  const pt = (a, b) => (laSo(a) && laSo(b) && b !== 0 ? lamTron((a - b) * 100 / Math.abs(b)) : null);
  return { ...nay,
    ky_nam_truoc: { tu: kt.tu, den: kt.den, tong: kt.tong, theo_line: kt.theo_line, thieu_thang: [...new Set(thieu)] },
    so_voi_nam_truoc: { doanh_so_pt: pt(nay.tong.doanh_so, kt.tong.doanh_so), so_don_pt: pt(nay.tong.so_don, kt.tong.so_don) } };
}

/** Báo cáo phân tích của MỘT kỳ.
 *
 *  `bang` — bảng đơn đã dựng trọn của tab [Tổng hợp] (mọi line).
 *  `tuyChon.hom_nay` — "YYYY-MM-DD" giờ VN; "ngày xét" là ngày có đơn gần
 *     nhất TRƯỚC hôm nay (sổ lúc 9h đã có vài đơn sáng nay — so một buổi
 *     sáng với cả ngày là kết luận sai).
 *  `tuyChon.cho_duyet` — bộ đếm của màn Chờ duyệt lúc này: còn việc chờ thì
 *     báo cáo nói rõ số liệu còn tạm tính. */
export function phanTich(bang, tuyChon) {
  const tc = tuyChon && typeof tuyChon === "object" ? tuyChon : {};
  if (!bang || !Array.isArray(bang.ngay)) throw new Error("phan-tich: thiếu bảng đơn");
  const tk = bang.tom_tat_kpi || {};
  const homNay = typeof tc.hom_nay === "string" ? tc.hom_nay : null;
  const dk = tc.da_kiem && typeof tc.da_kiem === "object" ? tc.da_kiem : {};
  const daAn = { dong_am: 0, ty_suat_cao: 0 };
  const traLai = { so_dong: 0, loi_nhuan: 0 };
  const thuHoiChuaKhop = [];
  const quaNho = { so_dong: 0, loi_nhuan: 0 };

  const nhanVien = new Map(), nganh = new Map(), hang = new Map(), matHang = new Map();
  const dongAm = [], tySuatCao = [];
  const amTheoLoai = {};
  const chietKhau = { so_dong: 0, tien: 0 };
  const heSoLine = new Map();

  for (const ng of bang.ngay) {
    for (const don of (Array.isArray(ng.don) ? ng.don : [])) {
      const nv = don.nhan_vien || "_chua_xac_dinh";
      const coCk = (don.dong || []).some((d) => d.la_chiet_khau);
      if (!nhanVien.has(nv)) nhanVien.set(nv, { nhan_vien: nv, line: don.line || null, so_don: 0,
        dong_am: 0, dong_ty_suat_cao: 0, quy_doi: 0, doanh_so: 0, loi_nhuan: 0, dong_thieu_ln: 0, so_luong: 0 });
      const o = nhanVien.get(nv);
      for (const d of (Array.isArray(don.dong) ? don.dong : [])) {
        cong(nhanVien, nv, null, d);
        if (d.la_chiet_khau) {
          chietKhau.so_dong++;
          chietKhau.tien = lamTron(chietKhau.tien + (Number(d.tong_ban) || 0));
          continue;
        }
        if (!laHang(d)) continue;
        if (!d.la_gia_dung && laSo(so(d.he_so_pt)) && !heSoLine.has(don.line)) heSoLine.set(don.line, Number(d.he_so_pt));
        cong(nganh, d.nganh_hang || "Chưa phân loại", { nganh: d.nganh_hang || "Chưa phân loại" }, d);
        cong(hang, d.hang || "Chưa phân loại", { hang: d.hang || "Chưa phân loại" }, d);
        const khoaMh = d.ma_bang_gia || d.khoa_ten || d.ma_san_pham;
        const mh = cong(matHang, khoaMh, { ten: d.ma_san_pham, ma: d.ma_hien || d.ma_bang_gia || null }, d);
        if (!mh.ma && (d.ma_hien || d.ma_bang_gia)) mh.ma = d.ma_hien || d.ma_bang_gia;

        const ln = so(d.loi_nhuan);
        /* Phiếu thu hồi chưa truy ra dòng gốc (30/11/2026, `btl.mjs`): dòng về
           0 nên không lỗ, nhưng doanh số đơn gốc CHƯA bị trừ — phải nói ra. */
        if (d.la_thu_hoi && d.btl_trang_thai !== "khop")
          thuHoiChuaKhop.push({ ...tomDong(ng, don, d), don_goc: d.btl_doi_ct || null, ly_do: d.btl_trang_thai });
                const anDi = daKiem(dk, d);
        /* Hàng trả lại KHÔNG vào danh sách âm — chủ dự án chốt 29/11/2026: nó
           là phần bù trừ của đơn gốc (lợi nhuận = −lãi đơn gốc, `btl.mjs`),
           không phải một lần bán làm âm doanh số. Chỉ đếm riêng. */
        if (laSo(ln) && ln < 0 && d.la_btl) { traLai.so_dong++; traLai.loi_nhuan = lamTron(traLai.loi_nhuan + ln); }
        /* Quà 0đ giá vốn dưới 500 nghìn: không liệt kê (chốt 30/11/2026, cùng
           cờ `can_soi_lo` của `sua-tay.mjs`) — chỉ đếm. */
        else if (laSo(ln) && ln < 0 && d.can_soi_lo === false) { quaNho.so_dong++; quaNho.loi_nhuan = lamTron(quaNho.loi_nhuan + ln); }
        else if (laSo(ln) && ln < 0 && anDi) daAn.dong_am++;
        else if (laSo(ln) && ln < 0) {
          const loai = loaiDongAm(d);
          dongAm.push({ ...tomDong(ng, don, d), loai });
          const a = amTheoLoai[loai] || (amTheoLoai[loai] = { so_dong: 0, loi_nhuan: 0 });
          a.so_dong++; a.loi_nhuan = lamTron(a.loi_nhuan + ln);
          o.dong_am++;
        }
        const ds = Number(d.tong_ban) || 0;
        const hs = so(d.he_so_pt);
        if (laSo(ln) && ln > 0 && ds > 0 && laSo(hs) && hs > 0 && !d.la_btl) {
          const ts = ln * 100 / ds;
          const rieng = NGUONG_RIENG[don.line];
          const nguong = rieng ? rieng.ty_suat_pt : hs * BOI_TY_SUAT_CAO;
          const vuot = rieng ? ts > rieng.ty_suat_pt : ts >= nguong;
          const laiVuot = ln - ds * hs / 100;
          const dangSoi = vuot && laiVuot > LAI_VUOT_TOI_THIEU;
          if (dangSoi && anDi) daAn.ty_suat_cao++;
          if (dangSoi && !anDi) {
            const lnDon = so(don.loi_nhuan), dsDon = so(don.tong_ban);
            tySuatCao.push({
              ...tomDong(ng, don, d),
              ty_suat_pt: lamTron(ts), nguong_pt: lamTron(nguong),
              /* Phần lãi VƯỢT mức kỳ vọng (hệ số) — xếp theo nó: một tủ lạnh
                 lãi dư 2 triệu đáng soi trước mười cái giá treo dư 5 nghìn. */
              lai_vuot: lamTron(ln - ds * hs / 100),
              /* Chiết khấu gộp nằm ở dòng riêng của ĐƠN, nên tỉ suất của một
                 dòng có thể dày hơn tỉ suất thật của cả đơn. Kèm tỉ suất đơn
                 để người đọc không gắn nhầm "bất thường" cho một đơn bình
                 thường. */
              don_co_chiet_khau: coCk, ty_suat_don_pt: tySuat(lnDon, dsDon),
            });
            o.dong_ty_suat_cao++;
          }
        }
      }
      o.so_don++;
      if (don.bonus && laSo(Number(don.bonus.tien))) o.loi_nhuan = lamTron(o.loi_nhuan + Number(don.bonus.tien));
      o.quy_doi = lamTron((o.quy_doi || 0) + (Number(don.doanh_so_quy_doi) || 0));
    }
  }

  dongAm.sort((a, b) => (a.loi_nhuan || 0) - (b.loi_nhuan || 0));
  tySuatCao.sort((a, b) => b.lai_vuot - a.lai_vuot);

  /* Theo ngày — và "ngày xét": ngày có đơn gần nhất trước hôm nay. */
  const theoNgay = bang.ngay.map((ng) => ({
    ngay: ng.ngay, doanh_so: lamTron(ng.doanh_so), loi_nhuan: so(ng.loi_nhuan),
    so_don: Number(ng.so_don) || (ng.don || []).length, quy_doi: so(ng.doanh_so_quy_doi),
  })).sort((a, b) => (a.ngay < b.ngay ? -1 : 1));
  const ngayDu = theoNgay.filter((x) => !homNay || x.ngay < homNay);
  const xet = ngayDu.length ? ngayDu[ngayDu.length - 1] : null;
  const truocXet = xet ? ngayDu.slice(0, -1) : [];
  const tb = truocXet.length
    ? lamTron(truocXet.reduce((s, x) => s + x.doanh_so, 0) / truocXet.length) : null;
  const ngay_xet = xet ? {
    ...xet, ty_suat_pt: tySuat(xet.loi_nhuan, xet.doanh_so),
    doanh_so_tb_ngay_truoc: tb,
    vs_tb_pt: tb && tb > 0 ? lamTron((xet.doanh_so - tb) * 100 / tb) : null,
  } : null;

  /* Theo line — từ bản kê KPI đã cộng sẵn (`kpi.mjs`), không cộng lại. */
  const tienDo = laSo(tk.tien_do_pt) ? tk.tien_do_pt : null;
  const duPhong = (qd, kpi) => {
    if (!laSo(qd) || !tienDo || tienDo <= 0 || tienDo >= 100) return { du_phong_quy_doi: null, du_phong_dat_pt: null };
    const dp = lamTron(qd * 100 / tienDo);
    return { du_phong_quy_doi: dp, du_phong_dat_pt: laSo(kpi) && kpi > 0 ? lamTron(dp * 100 / kpi) : null };
  };
  const theoLine = Object.entries(tk.line || {}).map(([line, o]) => {
    const vs = (tk.vs_line || {})[line] || {};
    return {
      line, doanh_so: so(o.doanh_so), so_don: so(o.so_don), loi_nhuan: so(o.loi_nhuan),
      ty_suat_pt: so(o.ty_suat_loi_nhuan_pt) ?? tySuat(o.loi_nhuan, o.doanh_so),
      he_so_pt: heSoLine.has(line) ? heSoLine.get(line) : null,
      quy_doi: so(o.doanh_so_quy_doi), kpi: so(o.kpi), dat_pt: so(o.dat_pt),
      ...duPhong(so(o.doanh_so_quy_doi), so(o.kpi)),
      cham_tien_do: laSo(so(o.dat_pt)) && tienDo !== null ? so(o.dat_pt) < tienDo : null,
      vs_thang_truoc_mtd_pt: so(vs.vs_thang_truoc_mtd_pt),
      don_thieu_loi_nhuan: so(o.don_thieu_loi_nhuan),
    };
  }).sort((a, b) => (b.doanh_so || 0) - (a.doanh_so || 0));

  const t = tk.tong || {};
  const tong = {
    doanh_so: so(t.doanh_so) ?? so(bang.tom_tat && bang.tom_tat.doanh_so),
    so_don: so(t.so_don), loi_nhuan: so(t.loi_nhuan),
    ty_suat_pt: so(t.ty_suat_loi_nhuan_pt), quy_doi: so(t.doanh_so_quy_doi),
    kpi: so(t.kpi), dat_pt: so(t.dat_pt), ...duPhong(so(t.doanh_so_quy_doi), so(t.kpi)),
    tien_do_pt: tienDo,
    vs_thang_truoc_mtd_pt: so(t.vs_thang_truoc_mtd_pt), vs_nam_truoc_mtd_pt: so(t.vs_nam_truoc_mtd_pt),
    don_thieu_loi_nhuan: so(t.don_thieu_loi_nhuan),
    ty_le_ton_kho_pt: so(t.ty_le_ton_kho_pt),
  };

  const nv = [...nhanVien.values()].map((o) => ({
    nhan_vien: o.nhan_vien, line: o.line, so_don: o.so_don, doanh_so: o.doanh_so,
    loi_nhuan: o.loi_nhuan, ty_suat_pt: tySuat(o.loi_nhuan, o.doanh_so), quy_doi: o.quy_doi || 0,
    dong_thieu_ln: o.dong_thieu_ln, dong_am: o.dong_am, dong_ty_suat_cao: o.dong_ty_suat_cao,
  })).sort((a, b) => b.quy_doi - a.quy_doi);

  const tg = bang.tom_tat_gia || {};
  return {
    ky: tc.ky || null, hom_nay: homNay,
    nguong: { boi_ty_suat_cao: BOI_TY_SUAT_CAO, rieng: NGUONG_RIENG, lai_vuot_toi_thieu: LAI_VUOT_TOI_THIEU },
    da_an: daAn,
    tong, ngay_xet, theo_ngay: theoNgay, theo_line: theoLine, theo_nhan_vien: nv,
    theo_nganh: raDs(nganh, TOP), theo_hang: raDs(hang, TOP), mat_hang_top: raDs(matHang, TOP_MH),
    co: {
      dong_am: dongAm.slice(0, TRAN_DS),
      dong_am_tong: { so_dong: dongAm.length, loi_nhuan: lamTron(dongAm.reduce((s, x) => s + (x.loi_nhuan || 0), 0)), theo_loai: amTheoLoai },
      chiet_khau: chietKhau,
      tra_lai: traLai,
      qua_tang_nho: quaNho,
      thu_hoi_chua_khop: thuHoiChuaKhop,
      ty_suat_cao: tySuatCao.slice(0, TRAN_DS),
      ty_suat_cao_tong: { so_dong: tySuatCao.length, lai_vuot: lamTron(tySuatCao.reduce((s, x) => s + x.lai_vuot, 0)) },
    },
    chua_co_gia: { so_dong: so(tg.chua_co_gia) || 0, theo_ly_do: tg.theo_ly_do || {} },
    cho_duyet: tc.cho_duyet || null,
    mua_vu: muaVu(tc.bang_mua_vu),
    /* Phương án bán (30/11/2026, `ban-hang.mjs`): chỉ khi Gateway đọc được dữ
       liệu kinh doanh của Tracking; không có thì `null` và Gateway nói lý do. */
    ban_hang: tc.kinh_doanh ? phuongAnBan(tc.kinh_doanh, tc.min_lich_su,
      [bang, ...(Array.isArray(tc.bang_them) ? tc.bang_them : []), ...(Array.isArray(tc.bang_60) ? tc.bang_60 : [])],
      tc.bang_mua_vu, tc.den || tc.ngay_cuoi || homNay) : null,
    ky_bao_cao: soVoiNamTruoc(soVoiTruoc(
      kyBaoCao([bang, ...(Array.isArray(tc.bang_them) ? tc.bang_them : [])], tc.tu, tc.den),
      kyBaoCao([bang, ...(Array.isArray(tc.bang_them) ? tc.bang_them : [])], tc.tu_truoc, tc.den_truoc)),
      tc.bang_mua_vu, tc.tu, tc.den),
  };
}
