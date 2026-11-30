/* PHƯƠNG ÁN BÁN — ghép TỒN KHO, GIÁ THỊ TRƯỜNG, BẢNG CHÀO B2B (Tracking) với
 * SỐ BÁN THẬT (Reports). Chủ dự án duyệt 30/11/2026.
 *
 * ── VÌ SAO CÓ FILE NÀY ──
 *
 * Báo cáo phân tích tới hôm nay chỉ nhìn được cái ĐÃ BÁN. Chủ dự án muốn nó
 * nhìn được cả cái ĐANG CẦM và cái THỊ TRƯỜNG ĐANG CHÀO, để trả lời những câu
 * một người bán buôn (line Nội thành) hỏi mỗi sáng:
 *
 *   · hàng nào nằm kho lâu, phải đẩy — và có nên CẮT LỖ theo giá thị trường
 *     để ra hàng xoay vòng vốn không (khi tồn nhiều hoặc giá sập sâu)
 *   · mã nào thị trường đang LÊN giá — nâng lại giá chào
 *   · giá chào B2B đang cao hơn / thấp hơn chỗ rẻ nhất thị trường bao nhiêu
 *   · mã nào giá đang TỐT HẲN so với lịch sử, trong khi lịch sử bán (cả mùa
 *     vụ năm trước) cho thấy có cầu — cân nhắc NHẬP / TRỮ
 *   · mã nào bán nhanh mà tồn sắp hết
 *
 * Chủ dự án dặn rõ: đó là GỢI Ý, không phải khuôn ép. Nên file này làm hai
 * việc tách bạch: (1) dựng BẢNG SỐ đầy đủ theo từng mã — tồn, giá tồn, Min
 * NCC, giá chào, tốc độ bán, biến động giá, mùa vụ — để AI và người tự đào
 * thêm; (2) gắn vài TÍN HIỆU tất định với ngưỡng là hằng số ở đầu file, để
 * những ca rõ ràng không phụ thuộc vào việc AI có để ý hay không.
 *
 * Mọi tiền ĐÃ là ĐỒNG (Gateway quy đổi từ nghìn ở `src/tracking.js`).
 */

/** Ngưỡng tín hiệu — đổi ở đây là đổi cho mọi báo cáo. */
export const NGUONG_BAN = {
  ngay_ton_cham: 60,       // đủ hàng bán > 60 ngày theo tốc độ 60 ngày qua → tồn chậm
  ngay_sap_het: 10,        // đủ hàng bán < 10 ngày → sắp hết
  thi_truong_duoi_von_pt: 3,  // Min NCC thấp hơn giá tồn ≥ 3% → thị trường dưới giá vốn
  bien_dong_pt: 3,         // Min đổi ≥ 3% so với 30 ngày trước → lên/xuống giá
  gia_tot_pt: 5,           // Min hiện tại thấp hơn ≥ 5% so với trung vị lịch sử → giá tốt
  ban_co_cau: 2,           // bán ≥ 2 chiếc / 60 ngày, hoặc ≥ 3 chiếc mùa vụ năm trước → có cầu
  /* Min NCC là giá NHÀ CUNG CẤP bán cho khách buôn — chào trên đó vài phần
     trăm là biên bình thường. Đo thật 30/11/2026: ngưỡng 0% gắn cờ 198 mã,
     tức gần như mọi mã có giá chào. Chỉ gắn khi đắt hơn rõ. */
  chao_cao_pt: 3,
};
const TOP_TIN_HIEU = 20, TRAN_BANG = 300;

const laSo = (v) => typeof v === "number" && Number.isFinite(v);
const lamTron = (n) => Math.round((Number(n) || 0) * 100) / 100;
const pt = (a, b) => (laSo(a) && laSo(b) && b > 0 ? lamTron((a - b) * 100 / b) : null);
const congNgay = (ngay, n) => new Date(Date.parse(ngay) + n * 86400000).toISOString().slice(0, 10);

/** Số bán theo mã trong [tu, den] từ các bảng tháng đã dựng (mã = mã bảng giá). */
function banTheoMa(bangs, tu, den) {
  const ra = new Map();
  for (const b of bangs) for (const ng of (b && Array.isArray(b.ngay) ? b.ngay : [])) {
    if (ng.ngay < tu || ng.ngay > den) continue;
    for (const don of ng.don || []) for (const d of don.dong || []) {
      if (!d.ma_bang_gia || d.la_chiet_khau || d.la_phu_phi_co_dinh || d.la_btl) continue;
      const sl = Number(d.so_luong) || 0;
      if (sl <= 0) continue;
      const o = ra.get(d.ma_bang_gia) || { sl: 0, doanh_so: 0, loi_nhuan: 0, co_ln: 0, noi_thanh_sl: 0 };
      o.sl += sl;
      o.doanh_so += Number(d.tong_ban) || 0;
      if (laSo(d.loi_nhuan)) { o.loi_nhuan += d.loi_nhuan; o.co_ln += sl; }
      if (don.line === "Nội thành") o.noi_thanh_sl += sl;
      ra.set(d.ma_bang_gia, o);
    }
  }
  return ra;
}

/** Min (giá thị trường đã gộp tồn) và giá tồn TẠI một ngày, từ các mốc đổi. */
function minTai(mocs, ngay) {
  let ra = null;
  for (const m of mocs || []) { if (m[0] <= ngay) ra = m; else break; }
  return ra ? ra[1] : null;
}
function trungVi(ds) {
  const x = ds.filter(laSo).sort((a, b) => a - b);
  if (!x.length) return null;
  const g = Math.floor(x.length / 2);
  return x.length % 2 ? x[g] : (x[g - 1] + x[g]) / 2;
}

/** Bảng phương án bán.
 *
 *  `kinhDoanh` — `{ <mã>: {ten, nganh, hang, ton_sl, gia_ton, min, min_ncc,
 *     ncc_re, gia_chao, gia_thuc_nhap, co_b2b} }` (đồng).
 *  `lichSu`    — `{ <mã>: [[ngày, Min, giá tồn], …] }` mốc đổi (đồng).
 *  `bangs`     — các bảng tháng đã dựng phủ 60 ngày tới `den`.
 *  `bangMuaVu` — `[{ky, vai, bang}]` cùng tháng / tháng tới năm trước. */
export function phuongAnBan(kinhDoanh, lichSu, bangs, bangMuaVu, den) {
  if (!kinhDoanh || typeof kinhDoanh !== "object") throw new Error("ban-hang: thiếu dữ liệu kinh doanh");
  const ls = lichSu && typeof lichSu === "object" ? lichSu : {};
  const b30 = banTheoMa(bangs || [], congNgay(den, -29), den);
  const b60 = banTheoMa(bangs || [], congNgay(den, -59), den);
  const muaVu = banTheoMa((bangMuaVu || []).map((x) => x && x.bang).filter(Boolean), "0000-00-00", "9999-99-99");
  const truoc30 = congNgay(den, -30);

  const dong = [];
  let giaTriTon = 0, soMaTon = 0;
  for (const [ma, x] of Object.entries(kinhDoanh)) {
    const s30 = b30.get(ma), s60 = b60.get(ma), mv = muaVu.get(ma);
    const ban60 = s60 ? s60.sl : 0;
    const ton = laSo(x.ton_sl) && x.ton_sl > 0 ? x.ton_sl : 0;
    if (!ton && !x.co_b2b && !ban60 && !(mv && mv.sl)) continue;
    const tocDo = ban60 / 60;
    const mocs = ls[ma] || [];
    const min30 = minTai(mocs, truoc30);
    const mins = mocs.map((m) => m[1]).filter(laSo);
    const o = {
      ma, ten: x.ten, nganh: x.nganh, hang: x.hang,
      ton_sl: ton || 0, gia_ton: x.gia_ton, gia_tri_ton: ton && laSo(x.gia_ton) ? ton * x.gia_ton : null,
      min_ncc: x.min_ncc, ncc_re: x.ncc_re, gia_chao: x.gia_chao, gia_thuc_nhap: x.gia_thuc_nhap,
      ban_sl_30: s30 ? s30.sl : 0, ban_sl_60: ban60, ban_noi_thanh_60: s60 ? s60.noi_thanh_sl : 0,
      gia_ban_tb_60: s60 && s60.sl ? lamTron(s60.doanh_so / s60.sl) : null,
      ty_suat_60_pt: s60 && s60.co_ln && s60.doanh_so ? lamTron(s60.loi_nhuan * 100 / s60.doanh_so) : null,
      ban_sl_mua_vu_nam_truoc: mv ? mv.sl : 0,
      ngay_ton: ton ? (tocDo > 0 ? Math.round(ton / tocDo) : null) : 0,
      min_30_ngay_truoc: min30,
      bien_dong_30_pt: pt(x.min, min30),
      min_thap_nhat_ls: mins.length ? Math.min(...mins) : null,
      min_trung_vi_ls: trungVi(mins),
      so_moc_ls: mocs.length,
      thi_truong_vs_von_pt: pt(x.min_ncc, x.gia_ton),
      chao_vs_thi_truong_pt: pt(x.gia_chao, x.min_ncc),
    };
    if (ton) { soMaTon++; if (o.gia_tri_ton) giaTriTon += o.gia_tri_ton; }

    const N = NGUONG_BAN;
    const tonCham = ton > 0 && (ban60 === 0 || (o.ngay_ton !== null && o.ngay_ton > N.ngay_ton_cham));
    const co = [];
    if (tonCham) co.push("ton-cham");
    /* Thị trường bán RẺ HƠN giá vốn của hàng mình đang cầm — tồn chậm, hoặc giá
       đang trượt, thì đây là ca phải cân nhắc CẮT LỖ theo thị trường (chủ dự
       án: "chấp nhận cắt lỗ để ra hàng xoay vòng vốn"). */
    if (ton > 0 && laSo(o.thi_truong_vs_von_pt) && o.thi_truong_vs_von_pt <= -N.thi_truong_duoi_von_pt
        && (tonCham || (laSo(o.bien_dong_30_pt) && o.bien_dong_30_pt <= -N.bien_dong_pt))) {
      co.push("can-nhac-cat-lo");
      o.lo_neu_ban_theo_thi_truong = ton * (x.min_ncc - x.gia_ton);
    }
    if (laSo(o.bien_dong_30_pt) && o.bien_dong_30_pt >= N.bien_dong_pt && (ton > 0 || x.co_b2b)) co.push("thi-truong-len");
    if (laSo(o.chao_vs_thi_truong_pt) && o.chao_vs_thi_truong_pt > N.chao_cao_pt) co.push("chao-cao-hon-thi-truong");
    if (laSo(o.chao_vs_thi_truong_pt) && o.chao_vs_thi_truong_pt < 0) co.push("chao-thap-hon-thi-truong");
    const coCau = ban60 >= N.ban_co_cau || o.ban_sl_mua_vu_nam_truoc >= N.ban_co_cau + 1;
    if (laSo(x.min_ncc) && laSo(o.min_trung_vi_ls) && o.so_moc_ls >= 2 && coCau
        && pt(x.min_ncc, o.min_trung_vi_ls) <= -N.gia_tot_pt) co.push("gia-tot-can-nhac-nhap");
    if (ton > 0 && o.ban_sl_30 > 0 && o.ngay_ton !== null && o.ngay_ton < N.ngay_sap_het) co.push("sap-het");
    o.tin_hieu = co;
    dong.push(o);
  }

  const theo = (ten, khoa) => dong.filter((o) => o.tin_hieu.includes(ten))
    .sort((a, b) => (Number(b[khoa]) || 0) - (Number(a[khoa]) || 0)).slice(0, TOP_TIN_HIEU);
  const tinHieu = {
    ton_cham: theo("ton-cham", "gia_tri_ton"),
    can_nhac_cat_lo: dong.filter((o) => o.tin_hieu.includes("can-nhac-cat-lo"))
      .sort((a, b) => (a.lo_neu_ban_theo_thi_truong || 0) - (b.lo_neu_ban_theo_thi_truong || 0)).slice(0, TOP_TIN_HIEU),
    thi_truong_len: theo("thi-truong-len", "bien_dong_30_pt"),
    chao_cao_hon_thi_truong: theo("chao-cao-hon-thi-truong", "chao_vs_thi_truong_pt"),
    chao_thap_hon_thi_truong: dong.filter((o) => o.tin_hieu.includes("chao-thap-hon-thi-truong"))
      .sort((a, b) => a.chao_vs_thi_truong_pt - b.chao_vs_thi_truong_pt).slice(0, TOP_TIN_HIEU),
    gia_tot_can_nhac_nhap: theo("gia-tot-can-nhac-nhap", "ban_sl_60"),
    sap_het: theo("sap-het", "ban_sl_30"),
  };
  /* Bảng đầy đủ cho AI tự đào: ưu tiên mã đang cầm tiền (giá trị tồn), rồi mã
     bán nhiều. Có trần để JSON không phình. */
  const bang = dong.slice().sort((a, b) => ((b.gia_tri_ton || 0) - (a.gia_tri_ton || 0)) || (b.ban_sl_60 - a.ban_sl_60))
    .slice(0, TRAN_BANG);
  return {
    den, nguong: NGUONG_BAN,
    tong: { so_ma_ton: soMaTon, gia_tri_ton: Math.round(giaTriTon), so_ma_xet: dong.length,
      dem_tin_hieu: Object.fromEntries(Object.entries(tinHieu).map(([k, v]) => [k, dong.filter((o) => o.tin_hieu.includes(k.replace(/_/g, "-"))).length])) },
    tin_hieu: tinHieu,
    bang,
  };
}
