/* SỔ CHI TIẾT MUA HÀNG (MISA) — giá nhập DỰ PHÒNG. Chủ dự án chốt 28/11/2026.
 *
 * ── VÌ SAO ──
 *
 * Giá vốn theo ngày bán lấy từ Tracking (`min-ngay`): báo giá các NCC Tracking
 * theo dõi, cộng tồn kho của chính Tracking. Không lấy từ MISA. Đo tháng
 * 11/2026: 53 dòng đã có mã mà vẫn thiếu giá — NO_DATA (chưa nguồn nào báo
 * giá mã ấy, ví dụ lò vi sóng R-211TV-BK mua của Việt Hàn), OUT_OF_STOCK (mọi
 * nguồn báo hết hàng hôm ấy dù mình bán từ hàng có sẵn), SOURCE_UNAVAILABLE.
 *
 * Chủ dự án: hàng nào bán ra cũng BẮT BUỘC đã nhập trên MISA trước (phải có
 * tồn mới xuất được). Nên Sổ chi tiết mua hàng là nguồn giá nhập chắc chắn
 * cho đúng những dòng Tracking không trả lời được.
 *
 * ── BA LUẬT CHỦ DỰ ÁN CHỐT (28/11/2026) ──
 *
 *   1. CHỈ DÙNG KHI TRACKING KHÔNG CÓ GIÁ. Tracking vẫn là nguồn chính
 *      (CLAUDE.md — "Nguồn dữ liệu giá"); giá mua MISA chỉ lấp chỗ trống.
 *   2. ĐƠN GIÁ SAU CHIẾT KHẤU = "Giá trị nhập kho/Tổng giá trị" ÷ SL.
 *      Ví dụ R-211TV-BK ngày 13/11: 16.800.000 ÷ 12 = 1.400.000 (không phải
 *      đơn giá 1.450.000 trước chiết khấu 600.000).
 *   3. LẦN MUA GẦN NHẤT, VÀO HOẶC TRƯỚC NGÀY BÁN. Không có lần nào trước ngày
 *      bán thì để trống — dòng vào màn Chờ duyệt, không lấy lần mua SAU.
 *
 * ── KHỚP HÀNG MUA ↔ HÀNG BÁN: hai cách, không có cách thứ ba ──
 *
 *   a. CÙNG khoá tên hàng (`khoaTenHang` — đúng công thức `inv/map`): hai sổ
 *      cùng của MISA, cùng một danh mục hàng.
 *   b. CÙNG mã bảng giá: tên hàng mua đi qua ĐÚNG bộ khớp của `khop-ma.mjs`
 *      (quyết định gán tay + cụm từ trọn vẹn). Không có phép so gần đúng nào.
 *
 * Ghi nhãn rõ ở dòng: `nguon_gia = "misa-mua"`, ngày mua, NCC — "máy lấy
 * giá ở đâu" không bao giờ thành một con số không nhãn (CLAUDE.md).
 */
import { chuanHoaChu, doiNgay, doiSo } from "./gop-ban-hang.mjs";
import { khoaTenHang, dungBoKhop, khopTenHang } from "./khop-ma.mjs";

const laObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const lamTron = (x) => Math.round(x * 100) / 100;

/* Bố cục — đã xác minh trên file thật 28/11/2026 ("Xuất Excel (dạng dữ liệu)",
 * tháng 11/2026, 886 dòng): tên báo cáo hàng 1, kỳ hàng 2, tiêu đề hàng 4,
 * hàng 5 mô tả phụ, dữ liệu từ hàng 6, dòng "Tổng cộng" ở cuối. */
export const MUA_HANG_TIEU_DE = 4;
export const MUA_HANG_DAU = 6;
export const COT_MUA = {
  ngay: 0, ma_ncc: 1, ten_ncc: 2, ten_hang: 3, so_luong: 4, don_gia: 5, gia_tri: 6, chiet_khau: 7,
};
const NEO_MUA = [
  { cot: COT_MUA.ngay, chua: "ngày hạch toán" },
  { cot: COT_MUA.ten_ncc, chua: "tên nhà cung cấp" },
  { cot: COT_MUA.ten_hang, chua: "tên hàng" },
  { cot: COT_MUA.so_luong, chua: "số lượng" },
  { cot: COT_MUA.gia_tri, chua: "giá trị nhập kho" },
];

const deSo = (v) => (chuanHoaChu(v) || "").toLowerCase();

/** Ma trận ô có đúng là "Sổ chi tiết mua hàng" dạng dữ liệu không. Trả danh
 *  sách neo KHÔNG khớp — rỗng là khớp. */
export function kiemBoCucMua(bang) {
  const lech = [];
  const ten = deSo(Array.isArray(bang) && Array.isArray(bang[0]) ? bang[0][0] : null);
  if (!ten.includes("sổ chi tiết mua hàng")) lech.push({ hang: 1, cot: 0, mong: "sổ chi tiết mua hàng", duoc: ten || "(trống)" });
  const hang = Array.isArray(bang) ? bang[MUA_HANG_TIEU_DE - 1] : null;
  for (const neo of NEO_MUA) {
    const duoc = deSo(Array.isArray(hang) ? hang[neo.cot] : null);
    if (!duoc.includes(neo.chua)) lech.push({ hang: MUA_HANG_TIEU_DE, cot: neo.cot, mong: neo.chua, duoc: duoc || "(trống)" });
  }
  return lech;
}

/** Những kỳ mà file KHAI là phủ TRỌN, đọc từ dòng 2 của sổ ("Tháng 11 năm
 *  2026", "Năm 2025", "Từ ngày 01/10/2026 đến ngày 30/11/2026").
 *
 *  Vì sao cần: sổ mua thưa ngày — một tháng có khi chỉ mua vài hôm. Nếu luật
 *  phủ sóng chỉ nhìn ngày đầu/cuối CÓ DÒNG thì xoá một phiếu mua ngày 02 trên
 *  MISA là mọi lượt nạp sau bị từ chối mãi. File đã khai là cả tháng thì nó
 *  là câu trả lời đầy đủ cho tháng ấy, kể cả khi ít dòng hơn. */
export function kyPhuTronMua(bang) {
  const dong2 = chuanHoaChu(Array.isArray(bang) && Array.isArray(bang[1]) ? bang[1][0] : null) || "";
  let tu = null, den = null;
  let m = dong2.match(/Tháng\s+(\d{1,2})\s+năm\s+(\d{4})/i);
  if (m) { tu = [+m[2], +m[1]]; den = [+m[2], +m[1]]; }
  else if ((m = dong2.match(/^Năm\s+(\d{4})$/i))) { tu = [+m[1], 1]; den = [+m[1], 12]; }
  else if ((m = dong2.match(/Từ ngày\s+(\d{2})\/(\d{2})\/(\d{4})\s+đến ngày\s+(\d{2})\/(\d{2})\/(\d{4})/i))) {
    /* Tháng đầu chỉ phủ trọn khi bắt đầu từ ngày 01; tháng cuối khi kết thúc
       đúng ngày cuối tháng. */
    const cuoiThang = (y, mo) => new Date(Date.UTC(y, mo, 0)).getUTCDate();
    tu = +m[1] === 1 ? [+m[3], +m[2]] : [+m[3], +m[2] + 1];
    den = +m[4] === cuoiThang(+m[6], +m[5]) ? [+m[6], +m[5]] : [+m[6], +m[5] - 1];
  }
  if (!tu || !den) return [];
  const ra = [];
  let y = tu[0], mo = tu[1];
  if (mo > 12) { y++; mo = 1; }
  for (let i = 0; i < 400; i++) {
    if (y > den[0] || (y === den[0] && mo > den[1])) break;
    ra.push(y + "-" + String(mo).padStart(2, "0"));
    mo++; if (mo > 12) { mo = 1; y++; }
  }
  return ra;
}

/** Trích sổ mua hàng thành cây theo kỳ.
 *
 *  Trả `{ ky: { "YYYY-MM": { tu, den, so_dong, h: { <khoá tên>: { t, m: [[ngày
 *  YYYYMMDD, đơn giá sau CK, SL, mã NCC, tên NCC]] } } } }, tom_tat, canh_bao }`.
 *
 *  Bỏ (và ĐẾM) những dòng không dùng được làm giá: SL ≤ 0 hay giá trị ≤ 0
 *  (trả lại hàng mua, hàng tặng của NCC) — một đơn giá 0 đồng đem làm giá
 *  vốn là lãi ảo. Ném lỗi khi bố cục sai (CLAUDE.md — nguồn hỏng thì nổ). */
export function xuLySoMua(bang) {
  const lech = kiemBoCucMua(bang);
  if (lech.length) {
    const e = new Error("so-mua: bố cục không phải Sổ chi tiết mua hàng (dạng dữ liệu)");
    e.lech = lech;
    throw e;
  }
  const ky = {};
  const canh_bao = { khong_ngay: 0, khong_dung_duoc: 0, khong_ten: 0 };
  let so_dong = 0, tong_gia_tri = 0;
  for (let i = MUA_HANG_DAU - 1; i < bang.length; i++) {
    const h = bang[i];
    if (!Array.isArray(h)) continue;
    const ngay = doiNgay(h[COT_MUA.ngay]);
    if (!ngay) {
      /* Dòng "Tổng cộng" và dòng trống cuối sổ không có ngày — không phải
         lỗi. Một dòng CÓ tên hàng mà không đọc được ngày mới đáng đếm. */
      if (chuanHoaChu(h[COT_MUA.ten_hang])) canh_bao.khong_ngay++;
      continue;
    }
    const ten = chuanHoaChu(h[COT_MUA.ten_hang]);
    if (!ten) { canh_bao.khong_ten++; continue; }
    const sl = doiSo(h[COT_MUA.so_luong]);
    const giaTri = doiSo(h[COT_MUA.gia_tri]);
    if (!(sl > 0) || !(giaTri > 0)) { canh_bao.khong_dung_duoc++; continue; }

    const o = ky[ngay.ky] || (ky[ngay.ky] = { tu: ngay.ngay, den: ngay.ngay, so_dong: 0, h: {} });
    if (ngay.ngay < o.tu) o.tu = ngay.ngay;
    if (ngay.ngay > o.den) o.den = ngay.ngay;
    o.so_dong++;
    const khoa = khoaTenHang(ten);
    const muc = o.h[khoa] || (o.h[khoa] = { t: ten, m: [] });
    muc.m.push([Number(ngay.ngay.replace(/-/g, "")), lamTron(giaTri / sl), sl,
      chuanHoaChu(h[COT_MUA.ma_ncc]) || "", chuanHoaChu(h[COT_MUA.ten_ncc]) || ""]);
    so_dong++;
    tong_gia_tri += giaTri;
  }
  return { ky, ky_phu_tron: kyPhuTronMua(bang),
    tom_tat: { so_dong, so_ky: Object.keys(ky).length, tong_gia_tri: lamTron(tong_gia_tri) }, canh_bao };
}

/** Luật phủ sóng của MỘT kỳ: nạp lại thì khoảng ngày mới phải PHỦ khoảng cũ.
 *  Một file chỉ có 15→20/11 mà đè lên kỳ đang có 01→28/11 là xoá mất mười
 *  mấy ngày mua hàng — từ chối cả lượt, cùng luật với sổ bán hàng. */
export function kiemPhuSongMua(cu, moi) {
  if (!laObj(cu) || !cu.tu || !cu.den) return null;
  if (moi.tu > cu.tu || moi.den < cu.den) return { cu: { tu: cu.tu, den: cu.den }, moi: { tu: moi.tu, den: moi.den } };
  return null;
}

/** Luật phủ sóng cho CẢ lượt nạp: mọi kỳ trong file mới so với kỳ đang có.
 *  Trả danh sách kỳ vi phạm — rỗng là được ghi. Từ chối CẢ lượt nếu có một
 *  kỳ vi phạm: ghi nửa chừng là để lại một dải kỳ nửa cũ nửa mới. */
export function kiemPhuSongMuaCaLuot(cayCu, kyMoi, kyPhuTron) {
  const cu = laObj(cayCu) ? cayCu : {};
  const tron = new Set(Array.isArray(kyPhuTron) ? kyPhuTron : []);
  const ra = [];
  for (const ky of Object.keys(laObj(kyMoi) ? kyMoi : {}).sort()) {
    /* File khai phủ trọn kỳ này → nó là câu trả lời đầy đủ, ghi đè được. */
    if (tron.has(ky)) continue;
    const v = kiemPhuSongMua(cu[ky], kyMoi[ky]);
    if (v) ra.push({ ky, ...v });
  }
  return ra;
}

/* Số lần mua GIỮ LẠI cho mỗi tên hàng trong bản gọn. Chỉ cần lần gần nhất
   trước mỗi ngày bán; giữ vài lần để dòng bán ngày cũ (nhập lại kỳ trước,
   BTL tra theo ngày gốc) vẫn tìm được đúng lần mua của thời điểm ấy. */
const GIU_LAN_MUA = 12;

/* ── NHÀ CUNG CẤP KHÔNG PHẢI NGUỒN GIÁ MUA — chủ dự án chốt 28/11/2026 ──
 *
 * "SHOPEE ONLINE" trên sổ mua KHÔNG phải một lần mua hàng: đó là hàng của
 * đơn Shopee bị khách trả lại, kế toán nhập lại kho THEO GIÁ SHOPEE TRẢ (tiền
 * bán sau phí sàn). Lấy nó làm giá nhập là đặt giá vốn ≈ giá bán — lợi nhuận
 * của mọi lần bán sau đó về gần 0, và gợi ý giá cho dòng BTL trừ sai phần lãi.
 * Gặp thật: 4/16 gợi ý BTL tháng 11 trỏ vào "SHOPEE ONLINE" đúng ngày hoặc
 * một ngày trước ngày hàng trả về.
 *
 * Danh sách ĐÓNG, so NGUYÊN tên đã chuẩn hoá — không so chứa chuỗi: một NCC
 * thật có chữ "Shopee" trong tên (ví dụ một gian hàng mình mua về bán) không
 * bị loại ngầm. Sàn khác cũng nhập trả hàng kiểu này thì thêm tên vào đây.
 *
 * Dữ liệu thô ở `bc/mua` GIỮ NGUYÊN (người vẫn đối chiếu được với MISA); chỉ
 * lọc ở lúc DÙNG — cả lúc dựng bản gọn lẫn lúc dựng chỉ mục, để bản gọn đã
 * ghi trước luật này cũng không lọt qua cho tới lượt tải sổ mua kế tiếp. */
export const NCC_KHONG_LA_GIA_MUA = ["SHOPEE ONLINE"];
const tenNccChuan = (t) => (chuanHoaChu(t) || "").toUpperCase().replace(/\s+/g, " ").trim();
const BO_NCC_LOAI = new Set(NCC_KHONG_LA_GIA_MUA.map(tenNccChuan));
export const laNccLoai = (ten) => BO_NCC_LOAI.has(tenNccChuan(ten));

/** Bản GỌN cho lượt dựng bảng đơn: gộp mọi kỳ của `bc/mua` → mỗi khoá tên
 *  giữ `GIU_LAN_MUA` lần mua gần nhất. Gateway ghi nó ra `bc/gia-mua` sau mỗi
 *  lượt nạp sổ mua, để mỗi lượt mở bảng đơn chỉ đọc MỘT nhánh nhỏ thay vì cả
 *  lịch sử mua hàng. */
export function dungGiaMuaGon(cayMua) {
  const gon = {};
  for (const ky of Object.keys(laObj(cayMua) ? cayMua : {}).sort()) {
    const o = cayMua[ky];
    if (!laObj(o) || !laObj(o.h)) continue;
    for (const khoa of Object.keys(o.h)) {
      const muc = o.h[khoa];
      if (!laObj(muc) || !Array.isArray(muc.m)) continue;
      const g = gon[khoa] || (gon[khoa] = { t: muc.t, m: [] });
      for (const x of muc.m) {
        if (!Array.isArray(x) || laNccLoai(x[4])) continue;
        g.m.push([x[0], x[1], x[4] || x[3] || ""]);
      }
    }
  }
  for (const khoa of Object.keys(gon)) {
    if (!gon[khoa].m.length) { delete gon[khoa]; continue; }
    gon[khoa].m.sort((a, b) => a[0] - b[0]);
    gon[khoa].m = gon[khoa].m.slice(-GIU_LAN_MUA);
  }
  return gon;
}

/** Chỉ mục tra cứu: theo khoá tên, và theo MÃ bảng giá (qua đúng bộ khớp). */
export function chiMucGiaMua(gon, nguon) {
  const theoTen = new Map(), theoMa = new Map();
  if (!laObj(gon)) return { theoTen, theoMa };
  let bo = null;
  try { bo = nguon ? dungBoKhop(nguon) : null; } catch (e) { bo = null; }
  for (const khoa of Object.keys(gon)) {
    const g = gon[khoa];
    if (!laObj(g) || !Array.isArray(g.m) || !g.m.length) continue;
    const ds = g.m.filter((x) => Array.isArray(x) && !laNccLoai(x[2]))
      .map((x) => ({ ngay: x[0], gia: x[1], ncc: x[2] || "", ten: g.t }));
    if (!ds.length) continue;
    theoTen.set(khoa, ds);
    if (bo) {
      const kq = khopTenHang(g.t, bo);
      if (kq.ma) {
        if (!theoMa.has(kq.ma)) theoMa.set(kq.ma, []);
        theoMa.get(kq.ma).push(...ds);
      }
    }
  }
  for (const ds of theoMa.values()) ds.sort((a, b) => a.ngay - b.ngay);
  return { theoTen, theoMa };
}

/** Lần mua gần nhất VÀO HOẶC TRƯỚC `ngay` ("YYYY-MM-DD"), hoặc `null`.
 *  Khoá tên trước (cùng danh mục MISA), mã bảng giá sau. */
export function timGiaMua(chiMuc, { khoaTen, ma }, ngay) {
  const moc = Number(String(ngay || "").replace(/-/g, ""));
  if (!moc) return null;
  const tim = (ds) => {
    if (!ds) return null;
    for (let i = ds.length - 1; i >= 0; i--) if (ds[i].ngay <= moc) return ds[i];
    return null;
  };
  const r = (khoaTen && tim(chiMuc.theoTen.get(khoaTen))) || (ma && tim(chiMuc.theoMa.get(ma))) || null;
  if (!r) return null;
  const s = String(r.ngay);
  return { gia: r.gia, ngay: s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6, 8), ncc: r.ncc, ten: r.ten };
}

/* Tên NCC rút gọn cho ô Nơi nhập — chỉ để HIỂN THỊ (tên đầy đủ đi kèm ở
   `gia_mua_ncc`). Bỏ mấy chữ loại hình doanh nghiệp chung, giữ phần riêng. */
const CHU_CHUNG = /(?<=^|\s)(CÔNG TY|CONG TY|CTY|TNHH|CỔ PHẦN|CP|THƯƠNG MẠI|TM|XUẤT NHẬP KHẨU|XNK|DỊCH VỤ|DV|ĐẦU TƯ|PHÁT TRIỂN|SẢN XUẤT|MỘT THÀNH VIÊN|MTV|ĐIỆN MÁY)(?=\s|$)/giu;
export function tenNccNgan(ten) {
  const s = String(ten || "").replace(CHU_CHUNG, " ").replace(/\s+/g, " ").trim();
  return s || String(ten || "").trim();
}

/** Lấp giá nhập TỪ SỔ MUA cho những dòng Tracking không có giá. SỬA TẠI CHỖ.
 *
 *  Chạy NGAY SAU `dienGiaNhap` và TRƯỚC `apDungSuaTay`: sửa tay vẫn thắng
 *  (CLAUDE.md), và `apDungSuaTay` cộng lại lợi nhuận + tổng từ đầu nên ở đây
 *  chỉ đặt giá nhập. Dòng BTL ghép được tra theo NGÀY BÁN GỐC (`btl.mjs`);
 *  BTL không rõ đơn gốc thì KHÔNG lấp (lợi nhuận của nó chờ người duyệt). */
export function dienGiaMua(bang, chiMuc) {
  if (!chiMuc || (!chiMuc.theoTen.size && !chiMuc.theoMa.size)) return bang;
  const tt = bang.tom_tat_gia || null;
  let n = 0;
  for (const ng of bang.ngay) {
    for (const don of ng.don) {
      for (const d of don.dong) {
        if (d.la_chiet_khau || d.la_phu_phi_co_dinh) continue;
        if (d.gia_nhap !== null && d.gia_nhap !== undefined) continue;
        if (d.btl_can_gia_goc || d.btl_chua_ro_tien || d.la_thu_hoi) continue;
        const r = timGiaMua(chiMuc, { khoaTen: d.khoa_ten || khoaTenHang(d.ma_san_pham), ma: d.ma_bang_gia },
          d.btl_ngay_goc || ng.ngay);
        if (!r) continue;
        const lyCu = d.ly_do_chua_gia;
        d.gia_nhap = r.gia;
        d.nguon_gia = "misa-mua";
        d.ngay_gia = r.ngay;
        d.gia_mua_ncc = r.ncc || null;
        d.noi_nhap = r.ncc ? tenNccNgan(r.ncc) : null;
        d.noi_nhap_tu_kho = false;
        d.kho_chua_ro = false;
        d.ly_do_chua_gia = null;
        n++;
        if (tt) {
          tt.co_gia = (tt.co_gia || 0) + 1;
          tt.chua_co_gia = Math.max(0, (tt.chua_co_gia || 0) - 1);
          if (lyCu && tt.theo_ly_do && tt.theo_ly_do[lyCu]) {
            tt.theo_ly_do[lyCu]--;
            if (!tt.theo_ly_do[lyCu]) delete tt.theo_ly_do[lyCu];
          }
        }
      }
    }
  }
  if (tt) tt.tu_so_mua = n;
  return bang;
}
