/* DOANH SỐ QUY ĐỔI VÀ KPI THEO LINE — P5.
 *
 * ── VÌ SAO HỆ SỐ QUY ĐỔI LÀ MỘT PHÉP CHIA, KHÔNG PHẢI MỘT PHÉP NHÂN ──
 *
 * Chủ dự án chốt 12/09/2026: `doanh số quy đổi = lợi nhuận ÷ hệ số`.
 *
 * Hệ số ấy chính là TỈ SUẤT LỢI NHUẬN MỤC TIÊU của line. Hệ quả đáng ghim,
 * vì nó là cách đọc con số ra nghĩa: bán ĐÚNG tỉ suất mục tiêu thì quy đổi
 * ra BẰNG ĐÚNG doanh số thuần; lãi dày hơn mục tiêu thì quy đổi vượt lên
 * trên doanh số thật; hạ giá để chạy số thì quy đổi tụt xuống dưới.
 *
 * Lý do nghiệp vụ (nguyên văn ý chủ dự án): một tủ lạnh 30 triệu lãi 1
 * triệu và một máy giặt 10 triệu cũng lãi 1 triệu — máy giặt đem lại tỉ
 * suất lớn hơn hẳn. Chấm theo doanh số thuần thì nhân viên chỉ chạy hàng
 * giá trị lớn, và còn được phép HẠ lợi nhuận để về số cho nhanh. Chia cho
 * hệ số là bỏ hẳn đường đó: một đồng lãi đổi ra bao nhiêu "doanh số" tuỳ
 * thuộc line ấy được kỳ vọng lãi bao nhiêu phần trăm.
 *
 * ── VÌ SAO KHÔNG CÓ LUẬT RIÊNG CHO BTL / CHIẾT KHẤU / QUÀ TẶNG / PHỤ PHÍ ──
 *
 * MỘT công thức duy nhất, áp cho mọi dòng. Không phải vì lười tách, mà vì
 * P4 đã đặt `loi_nhuan` của từng loại dòng về đúng con số nghiệp vụ của nó,
 * nên phép chia tự ra đúng kết quả mà không cần ai phân loại lại:
 *
 *   phụ phí cố định  giá nhập = giá bán  → lợi nhuận 0     → quy đổi 0
 *   BTL ghép được    "2 dòng thông báo"  → lợi nhuận 0     → quy đổi 0
 *   BTL không ghép   tiền âm             → lợi nhuận âm    → quy đổi âm
 *   chiết khấu gộp   âm theo thiết kế    → lợi nhuận âm    → quy đổi âm
 *   dòng 0 đồng      có giá vốn, bán 0đ  → lợi nhuận âm    → quy đổi âm
 *   chưa có giá vốn  không biết          → lợi nhuận null  → quy đổi null
 *
 * Ba dòng âm cuối TRỪ vào doanh số quy đổi của line, và đó là chủ ý: quà
 * tặng kèm và hàng trả lại là chi phí thật, chúng hạ tỉ suất thật. Thêm một
 * luật "bỏ qua dòng âm" ở đây là dựng bản luật thứ hai về "dòng nào tính
 * tiền", cạnh bản P4 đã có — và chỗ hai bản trôi khỏi nhau là chỗ tiền sai.
 *
 * `loi_nhuan === null` KHÔNG được hoá 0: "chưa biết lãi bao nhiêu" và "lãi
 * 0 đồng" là hai chuyện khác nhau, đúng lý do `dienGiaNhap()` đã để null.
 *
 * ── HỆ QUẢ VỀ PHẠM VI, CẦN BIẾT TRƯỚC KHI ĐỌC SỐ ──
 *
 * Chuỗi phụ thuộc: quy đổi ← lợi nhuận ← giá vốn ← khớp mã. Mà
 * `MOC_KHOP_MA = "2026-09"`. Nên kỳ trước 09/2026 KHÔNG có quy đổi, và đó
 * là giới hạn dữ liệu giá của Tracking, không phải việc chưa làm. Biểu đồ
 * không bị ảnh hưởng: chủ dự án chốt chart vẫn vẽ bằng doanh số THUẦN, cố ý
 * không kéo nguồn doanh số thứ hai vào đó.
 */

/* Nhãn "Kho" của cột Nơi nhập — MƯỢN của `khop-ma.mjs`, cố ý không chép lại.
 * Cột "Tỉ lệ tồn kho" (P6) đếm đúng những dòng mang nhãn ấy, nên hai chỗ dùng
 * hai chuỗi khác nhau là tỉ lệ tụt về 0% mà bảng vẫn trông bình thường —
 * đúng lớp lỗi "hai nơi phải khớp mà không ai đối chiếu". */
import { NHAN_TON_KHO } from "./khop-ma.mjs";
/* Thưởng và lương ở MODULE RIÊNG, không nhét thêm vào file này: chúng phân
 * loại theo hệ số quy đổi nên phải đọc kết quả của file này, nhưng chúng là
 * một miền nghiệp vụ khác hẳn (tiền trả cho người, không phải tiền bán hàng)
 * và có bộ hằng số riêng. Xem `luong.mjs`. */
import { luongTheoLine } from "./luong.mjs";

/** Đường dẫn hai nhánh trên Firebase. Khai MỘT chỗ để script nạp, Gateway
 *  đọc và Gateway ghi không bao giờ trỏ lệch nhau.
 *
 *  Cả hai nằm dưới `bc/quyetdinh` chứ không mở nhánh mới: (a) đúng nghĩa
 *  "quyết định của người", và (b) nhánh đó đã có rules live
 *  (`.read: quantri|quanly`, `.write: false`, ghi qua Gateway) nên nhánh con
 *  THỪA HƯỞNG sẵn — không phải sửa rules rồi publish tay trên Console, tức
 *  bớt đúng một bước có thể quên. Cùng lý do `bc/quyetdinh/line` đã chọn. */
export const DUONG_BANG_KPI = "bc/quyetdinh/kpi";
export const DUONG_GIA_DUNG = "bc/quyetdinh/gia-dung";

/* Cùng phép làm tròn với `dong-hang.mjs`, `khop-ma.mjs` và `btl.mjs` — CHÉP
 * đúng, có chủ đích. Một phép làm tròn khác ở đây là tổng của bảng đơn lệch
 * tổng của từng dòng đúng vài đồng, và không ai lần ra được vì sao. */
const lamTron = (n) => Math.round((Number(n) || 0) * 100) / 100;

/** Hệ số mặc định của tám line "còn lại" — chủ dự án chốt 12/09/2026:
 *  "Các nhân viên khác: KPI 1.300.000, hệ số quy đổi 5,5%". */
const KPI_KHAC = 1_300_000_000;
const HE_SO_KHAC = 5.5;

/* ─────────────── Hạt giống: bộ số chủ dự án chốt 12/09/2026 ───────────────
 *
 * ĐƠN VỊ, và đây là chỗ dễ sai 1.000 lần nên ghi thẳng ra:
 *
 *   `kpi`        lưu bằng ĐỒNG. Chủ dự án gõ "2.700.000" và nói rõ "2 tỷ 7
 *                đã được ghi gọn", tức ô nhập nói NGHÌN đồng — cùng đơn vị
 *                với mọi cột "nghìn đ" đang hiện. Gateway nhân 1.000 ở lượt
 *                ghi, nhánh này luôn là ĐỒNG. Cùng kỷ luật với `min_price`
 *                của Tracking ở P4: đơn vị được QUY ĐỔI ở biên, không bao
 *                giờ để hai đơn vị cùng sống trong một nhánh.
 *   `he_so_pt`   lưu bằng PHẦN TRĂM (7.5 nghĩa là 7,5%), không phải phân số
 *                (0.075). Hậu tố `_pt` không phải để cho đẹp: 7,5 và 0,075
 *                đều là số hợp lệ, nên nếu tên trường không nói đơn vị thì
 *                một lượt ghi lẫn dạng sẽ sai tiền 100 lần mà vẫn "chạy".
 *                `kiemBangKpi()` canh khoảng (0, 100] để bắt đúng ca ấy.
 *
 * `he_so_gia_dung_pt` CHỈ Nội thành có — chủ dự án chốt: riêng tab đó mới có
 * hệ số quy đổi gia dụng. Line không khai trường này thì mọi dòng của nó ăn
 * `he_so_pt`, kể cả dòng đã được tick là gia dụng. Cố ý không suy diễn sang
 * line khác: "chỉ chốt cho Nội thành" nghĩa là chỉ Nội thành.
 */
export const BANG_KPI_HAT_GIONG = {
  mac_dinh: {
    "Nội thành":   { kpi: 15_000_000_000, he_so_pt: 2,   he_so_gia_dung_pt: 8 },
    "Tín Phát":    { kpi:  2_700_000_000, he_so_pt: 7.5 },
    "Miền Bắc":    { kpi: KPI_KHAC, he_so_pt: HE_SO_KHAC },
    "Tổng kho":    { kpi: KPI_KHAC, he_so_pt: HE_SO_KHAC },
    "Quyết chiến": { kpi: KPI_KHAC, he_so_pt: HE_SO_KHAC },
    "Đông Á":      { kpi: KPI_KHAC, he_so_pt: HE_SO_KHAC },
    "Tân Á":       { kpi: KPI_KHAC, he_so_pt: HE_SO_KHAC },
    "Fanpage":     { kpi: KPI_KHAC, he_so_pt: HE_SO_KHAC },
    /* Shopee chưa có dòng nào tới 08/2026 nhưng VẪN khai KPI — chủ dự án
       chốt "mỗi line 1,3 tỷ, đủ cả 8". Khai sẵn thì tháng nó bắt đầu chạy
       là có ngay mức so, không phải nhớ ra mà thêm. */
    "Shopee":      { kpi: KPI_KHAC, he_so_pt: HE_SO_KHAC },
    /* "Khác" gộp 5 tên nhỏ, vẫn có KPI 1,3 tỷ như mọi line còn lại. */
    "Khác":        { kpi: KPI_KHAC, he_so_pt: HE_SO_KHAC },
  },
  /* Ghi đè theo từng kỳ: `ky["2026-09"]["Tín Phát"] = { kpi, he_so_pt }`.
     Rỗng là bình thường — mặc định áp cho mọi kỳ cho tới khi có người cố ý
     đặt riêng một tháng. */
  ky: {},
};

/* ─────────────── Kiểm bảng trước khi dùng ─────────────── */

const laSoDuong = (x) => typeof x === "number" && Number.isFinite(x) && x > 0;

/** Một bản ghi hệ số có dùng được không. Trả danh sách vấn đề. */
function kiemMotMuc(m, o, van_de) {
  if (!m || typeof m !== "object" || Array.isArray(m)) {
    van_de.push({ ma: "muc-khong-phai-doi-tuong", vi: o });
    return;
  }
  /* `kpi` được phép vắng (line chưa đặt mức) nhưng KHÔNG được phép là 0 hay
     âm: chia-đạt-bao-nhiêu-phần-trăm cho một KPI bằng 0 ra vô cực, và một
     KPI âm thì không có nghĩa nào cả. Vắng mặt thì màn hình hiện "chưa đặt
     KPI" — một câu thật, khác hẳn "đạt ∞%". */
  if (m.kpi !== undefined && m.kpi !== null && !laSoDuong(m.kpi)) {
    van_de.push({ ma: "kpi-khong-hop-le", vi: o + ".kpi" });
  }
  for (const t of ["he_so_pt", "he_so_gia_dung_pt"]) {
    if (m[t] === undefined || m[t] === null) continue;
    if (!laSoDuong(m[t])) { van_de.push({ ma: "he-so-khong-hop-le", vi: o + "." + t }); continue; }
    /* Trần 100%: chốt đơn vị, không phải chốt nghiệp vụ. Một hệ số ghi lẫn
       dạng phân số (0.075 thay vì 7.5) vẫn lọt qua "số dương" và vẫn chia ra
       một con số trông bình thường — sai đúng 100 lần. Trần này không bắt
       được ca đó một mình, nhưng nó bắt ca ngược lại (gõ 750 thay vì 7,5) và
       nói thẳng nhánh này đo bằng phần trăm. */
    if (m[t] > 100) van_de.push({ ma: "he-so-vuot-100", vi: o + "." + t });
  }
}

/** Bảng KPI có dùng được không. Trả danh sách vấn đề — rỗng là dùng được.
 *
 *  Vì sao phải kiểm: bảng này là DỮ LIỆU người sửa được trên Firebase, nó
 *  KHÔNG đi qua bộ kiểm của repo. Cùng lý do `kiemBangLine()` tồn tại. Khác
 *  `kiemBangLine()` ở một chỗ: bảng KPI sai thì KHÔNG nổ cả bảng đơn —
 *  quy đổi là MỘT cột, còn doanh số/số đơn/khách hàng đọc được mà không cần
 *  nó. Bên gọi vì vậy nhận danh sách vấn đề và nói ra, chứ không ném. */
export function kiemBangKpi(bang) {
  const van_de = [];
  if (!bang || typeof bang !== "object" || Array.isArray(bang)) {
    return [{ ma: "bang-khong-phai-doi-tuong", vi: null }];
  }
  if (bang.mac_dinh !== undefined && bang.mac_dinh !== null) {
    if (typeof bang.mac_dinh !== "object" || Array.isArray(bang.mac_dinh)) {
      van_de.push({ ma: "mac-dinh-khong-phai-doi-tuong", vi: "mac_dinh" });
    } else {
      for (const line of Object.keys(bang.mac_dinh)) {
        kiemMotMuc(bang.mac_dinh[line], "mac_dinh." + line, van_de);
      }
    }
  }
  if (bang.ky !== undefined && bang.ky !== null) {
    if (typeof bang.ky !== "object" || Array.isArray(bang.ky)) {
      van_de.push({ ma: "ky-khong-phai-doi-tuong", vi: "ky" });
    } else {
      for (const k of Object.keys(bang.ky)) {
        const cua = bang.ky[k];
        if (!cua || typeof cua !== "object" || Array.isArray(cua)) {
          van_de.push({ ma: "ky-khong-phai-doi-tuong", vi: "ky." + k });
          continue;
        }
        for (const line of Object.keys(cua)) kiemMotMuc(cua[line], "ky." + k + "." + line, van_de);
      }
    }
  }
  return van_de;
}

/* ─────────────── Hệ số đang áp cho một line trong một kỳ ─────────────── */

/* Những khoá Gateway gắn kèm mỗi lượt ghi (audit trail). Chúng KHÔNG phải
 * hệ số, nên phép hợp nhất phải bỏ qua — nếu không, một bản ghi đè chỉ đặt
 * `kpi` sẽ kéo theo `boi`/`luc` của chính nó và che mất gì khác. */
const KHOA_DAU_VET = new Set(["boi", "luc"]);

const locMuc = (m) => {
  const ra = {};
  if (!m || typeof m !== "object") return ra;
  for (const k of Object.keys(m)) {
    if (KHOA_DAU_VET.has(k)) continue;
    if (m[k] === undefined || m[k] === null) continue;
    ra[k] = m[k];
  }
  return ra;
};

/** Hệ số và KPI đang áp cho `line` trong `ky`.
 *
 *  Hợp nhất THEO TỪNG TRƯỜNG, không phải "có bản ghi đè thì thay cả bản":
 *  đặt riêng KPI của tháng 9 mà không nhắc tới hệ số thì hệ số phải vẫn là
 *  mặc định, chứ không biến mất. Đó là điều làm bộ "mặc định chung + ghi đè
 *  từng kỳ" (chủ dự án chốt 12/09/2026) dùng được thật: anh chỉ gõ đúng thứ
 *  muốn đổi.
 *
 *  `tu` nói từng trường đến từ đâu — màn hình cần nói rõ "đang là mặc định"
 *  hay "riêng tháng này", nếu không người sửa không biết mình vừa đổi cho
 *  một tháng hay cho mọi tháng. */
export function hanhKpi(bangKpi, line, ky) {
  const b = bangKpi && typeof bangKpi === "object" ? bangKpi : {};
  const md = locMuc((b.mac_dinh || {})[line]);
  const rieng = locMuc(((b.ky || {})[ky] || {})[line]);

  const ra = { kpi: null, he_so_pt: null, he_so_gia_dung_pt: null, tu: {} };
  for (const t of ["kpi", "he_so_pt", "he_so_gia_dung_pt"]) {
    if (rieng[t] !== undefined) { ra[t] = rieng[t]; ra.tu[t] = "ky"; }
    else if (md[t] !== undefined) { ra[t] = md[t]; ra.tu[t] = "mac_dinh"; }
    else ra.tu[t] = null;
  }
  /* `co_rieng_ky`: có bản ghi đè cho đúng kỳ này hay không — để màn hình
     hiện được nút "bỏ riêng tháng này". Khác `tu`: một bản ghi đè chỉ đặt
     `kpi` vẫn là "có riêng kỳ này" dù `he_so_pt` đến từ mặc định. */
  ra.co_rieng_ky = Object.keys(rieng).length > 0;
  return ra;
}

/* ─────────────── Điền doanh số quy đổi vào bảng đơn ─────────────── */

/** Tick "gia dụng" của một dòng.
 *
 *  Quyết định về MỘT MẶT HÀNG (chủ dự án chốt 12/09/2026), nên khoá là
 *  `khoa_ten` — đúng công thức CLAUDE.md quy định cho loại quyết định này,
 *  và đúng khoá `khopMaChoBangDon()` đã gắn sẵn vào từng dòng. Hệ quả là nó
 *  áp cho MỌI kỳ, kể cả kỳ chưa nhập: tick "máy giặt" một lần là tháng sau
 *  không phải tick lại.
 *
 *  Một tick chưa khớp dòng nào KHÔNG phải "quyết định mồ côi" và không được
 *  cảnh báo — CLAUDE.md nói thẳng quyết định về một mặt hàng áp cho cả kỳ
 *  chưa nhập. Băng mồ côi của P4 chỉ dành cho quyết định về MỘT DÒNG
 *  (`bc/quyetdinh/dong`), nơi mất dòng thật là mất chỗ áp. */
const laGiaDung = (d, giaDung) => {
  if (!d || !d.khoa_ten) return false;
  const m = giaDung && giaDung[d.khoa_ten];
  return !!(m && m.gia_dung === true);
};

/* ─────────────── Bốn cột mới của tab [Tổng hợp] — P6 ───────────────
 *
 * Chủ dự án chốt 12/09/2026, khi P6 mở ra: bảng [Tổng hợp] đổi từ 8 cột
 * thành 15. Bốn con số dưới đây là phần Engine phải tính thêm; mười một cột
 * còn lại đã có sẵn hoặc còn xếp chỗ (nhóm lương).
 *
 * ── "Số sản phẩm" — ĐẾM CÁI, KHÔNG ĐẾM DÒNG ──
 *
 * Cột cũ tên "Dòng hàng" đếm số dòng (`so_dong`). Chủ dự án chốt đổi sang
 * TỔNG SỐ LƯỢNG bán ra: một đơn bán 3 tivi + 1 tủ lạnh là 4, không phải 2.
 * `so_dong` VẪN GIỮ trong bản kê — nó là thứ đối chiếu với bảng đơn, và bỏ
 * một trường đang đúng chỉ vì màn hình thôi hiện nó là tự tay xoá một đường
 * dò lỗi.
 *
 * Chiết khấu và phụ phí cố định KHÔNG được đếm. Cả hai đều không phải mặt
 * hàng — `dungBangDon()` gán cứng `so_luong: 1` cho dòng chiết khấu gộp, nên
 * đếm nó là mỗi đơn có chiết khấu tự cộng thêm một "sản phẩm" không hề bán
 * ra. Cùng lý do `khopMaChoBangDon()` đã loại hai loại dòng ấy khỏi phép
 * khớp mã.
 *
 * Dòng BTL thì CÓ đếm, và đếm cả số âm: `btl.mjs` đặt `so_luong` về 0 (ghép
 * được) hoặc −1 (trả lại không ghép), nên phép cộng tự ra SỐ LƯỢNG THỰC BÁN.
 * Bỏ dấu âm ở đây là nói công ty bán ra nhiều hơn thực tế.
 *
 * ── "Tỉ lệ tồn kho" — công thức chủ dự án chốt 12/09/2026 ──
 *
 *     tỉ lệ = doanh số thuần của những dòng XUẤT TỪ KHO ÷ doanh số thuần
 *
 * "Xuất từ kho" = cột `Nơi nhập` ghi đúng chữ `"Kho"` — KHÔNG phải một luật
 * thứ hai dựng riêng ở đây. Chủ dự án chốt "chỉ lấy số liệu sẵn trong V2",
 * và nhãn ấy đã do `chonNoiNhap()` của P4 đặt ra từ chính dữ liệu Tracking
 * (kho có hàng hôm đó thì kho THẮNG mọi NCC). Nhờ định nghĩa bám đúng cột
 * đang hiện, người đối chiếu tay chỉ việc lọc cột `Nơi nhập` = Kho rồi cộng
 * cột `Tổng bán` — ra đúng tử số. Một công thức không kiểm tay được là một
 * công thức không ai tin.
 *
 * Hệ quả cố ý: vận chuyển và lắp đặt cũng mang nhãn "Kho" (P4 — "công của
 * chính nhà mình, xuất từ kho") nên chúng nằm trong tử số. Đúng như cột
 * đang hiện, và đó là điều kiện để phép kiểm tay khớp.
 *
 * `ty_le_ton_kho_pt` để `null` khi KHÔNG MỘT DÒNG NÀO biết nơi nhập —
 * nghĩa là kỳ trước `MOC_KHOP_MA`, hoặc Tracking hỏng. Hoá 0% ở đó là để
 * một ô trống nói "line này không bán đồng nào từ kho", một câu sai hẳn.
 * `doanh_so_chua_ro_nguon` đếm phần hàng CHƯA biết nguồn để màn hình dán
 * được nhãn thiếu, đúng cách `don_thieu_quy_doi` đang làm.
 *
 * ── "Lợi nhuận" ──
 *
 * Cộng `loi_nhuan` của MỌI dòng biết được, kể cả chiết khấu và dòng âm —
 * cùng luật với `doanh_so_quy_doi` ngay trên, và cùng lý do: P4 đã đặt
 * `loi_nhuan` của từng loại dòng về đúng con số nghiệp vụ của nó.
 */
const laObjThuong = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** Tỉ lệ tồn kho của một bản kê line — phần trăm, hoặc `null` khi CHƯA BIẾT.
 *
 *  Hai lối ra `null`, hai câu khác nhau nhưng cùng một kết luận "không nói
 *  được":
 *    · không dòng nào biết nơi nhập (kỳ trước `MOC_KHOP_MA`, hay Tracking
 *      hỏng) — mẫu số có số nhưng tử số hoàn toàn mù;
 *    · doanh số thuần ≤ 0 (một tháng toàn trả hàng) — chia cho nó ra một
 *      tỉ lệ âm hoặc vô cực, không có nghĩa nào để đọc. */
function tyLeTonKho(o) {
  if (!(o.doanh_so_ro_nguon > 0)) return null;
  if (!(o.doanh_so > 0)) return null;
  return lamTron(o.doanh_so_tu_kho * 100 / o.doanh_so);
}

/** Tỉ suất lợi nhuận — cột chủ dự án chốt 15/09/2026.
 *
 *  Công thức anh nêu nguyên văn: "tổng lợi nhuận chia cho tổng giá bán mỗi
 *  nhân viên". `doanh_so` ở đây LÀ tổng giá bán ấy — doanh số thuần, tức
 *  cột "Doanh số thuần" đang hiện ngay cạnh, sau khi đã trừ chiết khấu và
 *  áp sửa tay. Cùng một đại lượng file Summary tay của anh đang chia
 *  (`G4/E4`, lợi nhuận trên Tổng bán), nên hai bảng ra cùng con số.
 *
 *  `null` khi doanh số bằng 0 — chia cho 0 ra vô cực, và một line chưa bán
 *  gì thì "tỉ suất" không có nghĩa nào cả. KHÔNG trả 0: 0% nghĩa là bán mà
 *  không lãi đồng nào, khác hẳn "chưa bán".
 *
 *  Con số này CÓ THỂ ÂM và đó là thật, không phải lỗi: một tháng toàn hàng
 *  trả lại hoặc bán lỗ ra lợi nhuận âm. Không kẹp về 0. */
/** Tỉ suất thực có dưới tỉ suất mục tiêu không. `null` khi thiếu một vế. */
function duoiHeSo(tySuat, heSo) {
  if (tySuat === null || tySuat === undefined) return null;
  if (!laSoDuong(heSo)) return null;
  return tySuat < heSo;
}

function tySuatLoiNhuan(o) {
  if (!(o.doanh_so > 0)) return null;
  const ln = Number(o.loi_nhuan);
  if (!Number.isFinite(ln)) return null;
  return lamTron(ln * 100 / o.doanh_so);
}

/** Chênh phần trăm giữa tháng này và tháng trước — cột "Vs. Tháng trước".
 *
 *  Chủ dự án chốt 12/09/2026: so bằng DOANH SỐ THUẦN. Chọn đại lượng ấy có
 *  một hệ quả tốt mà quy đổi/lợi nhuận không có — doanh số thuần có đủ từ
 *  01/2025, nên cột này so được NGAY ở kỳ 09/2026, không phải chờ hai tháng
 *  liên tiếp cùng nằm sau `MOC_KHOP_MA`.
 *
 *  `null` khi không có số tháng trước, hoặc tháng trước bằng 0 (chia cho 0
 *  ra vô cực). Hai ca ấy KHÁC nhau với người đọc — "chưa có số để so" và
 *  "tháng trước chưa bán gì, tháng này có" — nên `doanh_so_ky_truoc` đi kèm
 *  để màn hình nói đúng câu, thay vì cùng hiện một dấu gạch cho cả hai. */
function chenhPhanTram(nay, truoc) {
  if (typeof truoc !== "number" || !Number.isFinite(truoc) || truoc <= 0) return null;
  return lamTron(((Number(nay) || 0) - truoc) * 100 / truoc);
}

function oTrong() {
  return {
    doanh_so: 0, so_don: 0, so_dong: 0,
    doanh_so_quy_doi: 0, don_thieu_quy_doi: 0,
    so_san_pham: 0,
    loi_nhuan: 0, don_thieu_loi_nhuan: 0,
    doanh_so_tu_kho: 0, doanh_so_ro_nguon: 0, doanh_so_chua_ro_nguon: 0,
    /* TỔNG GIÁ TRỊ nhập/bán — chủ dự án chốt 13/09/2026, cho dòng TỔNG của
       bảng đơn. KHÔNG phải Σ đơn giá (cộng thẳng giá của một cái TV với giá
       của một cái tủ lạnh không ra một khoản tiền có nghĩa) — là Σ(đơn giá ×
       SL) của từng dòng, tức tổng vốn nhập và tổng giá trị bán ra thật sự. */
    tong_gia_nhap: 0, dong_thieu_gia_nhap: 0, tong_gia_ban: 0,
  };
}

/** Một dòng góp gì vào bản kê của line. Tách khỏi vòng lặp chính để bốn luật
 *  "dòng nào được tính" nằm CẠNH NHAU — rải chúng ra giữa thân vòng lặp là
 *  cách chắc nhất để lượt sửa sau bỏ sót một luật. */
function congThemVaoLine(o, d) {
  const tien = Number(d.tong_ban) || 0;
  const laHang = !d.la_chiet_khau && !d.la_phu_phi_co_dinh;
  const sl = Number(d.so_luong) || 0;

  if (laHang) o.so_san_pham += sl;

  if (d.loi_nhuan !== null && d.loi_nhuan !== undefined) {
    o.loi_nhuan = lamTron(o.loi_nhuan + (Number(d.loi_nhuan) || 0));
  }

  /* Tổng giá trị nhập/bán — chỉ tính trên HÀNG THẬT, cùng luật với
     `so_san_pham`: chiết khấu và phụ phí cố định không phải mặt hàng, kể
     chúng vào đây là cộng một đơn giá không hề tồn tại.

     `gia_ban` (đơn giá từ sổ) LUÔN có, nên Σ(gia_ban × SL) tính được ngay.
     `gia_nhap` thì KHÔNG — kỳ ngoài phạm vi khớp mã, hoặc dòng chưa tra ra
     giá, `gia_nhap` là `null`. Cộng `null × SL` bằng NaN sẽ làm hỏng cả tổng
     của những dòng khác cộng chung; bỏ qua và ĐẾM RIÊNG số dòng thiếu — cùng
     kỷ luật "cộng phần biết được, đếm riêng phần thiếu" đang chạy cho lợi
     nhuận và cho lợi nhuận theo ngày. */
  if (laHang) {
    o.tong_gia_ban = lamTron(o.tong_gia_ban + (Number(d.gia_ban) || 0) * sl);
    if (d.gia_nhap !== null && d.gia_nhap !== undefined) {
      o.tong_gia_nhap = lamTron(o.tong_gia_nhap + (Number(d.gia_nhap) || 0) * sl);
    } else {
      o.dong_thieu_gia_nhap++;
    }
  }

  const noi = typeof d.noi_nhap === "string" ? d.noi_nhap.trim() : "";
  if (noi) {
    o.doanh_so_ro_nguon = lamTron(o.doanh_so_ro_nguon + tien);
    if (noi === NHAN_TON_KHO) o.doanh_so_tu_kho = lamTron(o.doanh_so_tu_kho + tien);
  } else if (laHang) {
    /* Chỉ HÀNG mới bị kể là "chưa rõ nguồn". Chiết khấu và Chênh VAT vốn
       KHÔNG có nơi nhập theo thiết kế của P4 — kể chúng vào đây là dán nhãn
       thiếu lên một ô cố ý để trống. */
    o.doanh_so_chua_ro_nguon = lamTron(o.doanh_so_chua_ro_nguon + tien);
  }
}

/** Điền `doanh_so_quy_doi` cho từng dòng, từng đơn, từng ngày và cả bảng;
 *  cộng bản kê KPI theo line.
 *
 *  Lấy hệ số theo `don.line` chứ không theo `bang.line`: ở tab [Tổng hợp]
 *  bảng chứa MỌI line cùng lúc, mỗi đơn phải ăn hệ số của chính line mình.
 *  Đi theo `bang.line` thì Tổng hợp sẽ quy đổi cả công ty bằng một hệ số duy
 *  nhất — một con số trông bình thường mà sai hoàn toàn.
 *
 *  Trả về bản kê theo line; cũng gắn luôn vào `bang.tom_tat_kpi` để Gateway
 *  không phải ghép lại. */
export function dienDoanhSoQuyDoi(bang, bangKpi, ky, giaDung) {
  if (!bang || !Array.isArray(bang.ngay)) return bang;

  const theoLine = new Map();
  /* Một line hỏi một lần rồi giữ lại: bảng một tháng có hàng nghìn dòng, và
     `hanhKpi()` dựng object mới mỗi lượt gọi. */
  const hanhCua = new Map();
  const layHanh = (line) => {
    if (!hanhCua.has(line)) hanhCua.set(line, hanhKpi(bangKpi, line, ky));
    return hanhCua.get(line);
  };

  let tongQuyDoi = null;

  for (const ng of bang.ngay) {
    let quyDoiNgay = null;
    /* Lợi nhuận theo NGÀY — chủ dự án chốt 13/09/2026 để hàng băng ngày (nay
       là một trình thả xuống) nói đủ ba con số mà không phải mở ra mới thấy.
       Cùng luật với line: cộng phần BIẾT ĐƯỢC, đếm riêng số đơn còn thiếu.
       Hoá phần thiếu thành 0 là để một con số nhỏ đọc như một con số đủ. */
    let loiNhuanNgay = 0, thieuNgay = 0;
    for (const don of ng.don) {
      const h = layHanh(don.line);
      let quyDoiDon = null;
      for (const d of don.dong) {
        const gd = laGiaDung(d, giaDung);
        /* Hệ số gia dụng chỉ có ở line khai nó (Nội thành). Line khác tick
           rồi cũng ăn hệ số thường — xem `BANG_KPI_HAT_GIONG`. */
        const hs = (gd && h.he_so_gia_dung_pt !== null) ? h.he_so_gia_dung_pt : h.he_so_pt;
        d.la_gia_dung = gd;
        /* Hệ số đã áp cho dòng, ghi lại để báo cáo phân tích so TỈ SUẤT của
           dòng với ĐÚNG mức kỳ vọng của nó (`phan-tich.mjs`, chốt 28/11/2026)
           — không tự tra lại bảng KPI lần thứ hai, vì hai nơi tra là hai nơi
           có thể lệch nhau (gia dụng Nội thành 8% chứ không phải 2%). */
        d.he_so_pt = (laSoDuong(hs) && hs <= 100) ? hs : null;
        /* Ba lý do để null, và cả ba đều là "chưa biết", không phải "bằng 0":
           chưa có giá vốn nên chưa có lợi nhuận; line chưa khai hệ số; hệ số
           không dùng được. Hoá 0 ở đây là để một ô trống nói "line này không
           đem lại đồng quy đổi nào" thay người. */
        if (d.loi_nhuan === null || d.loi_nhuan === undefined
            || !laSoDuong(hs) || hs > 100) {
          d.doanh_so_quy_doi = null;
          continue;
        }
        d.doanh_so_quy_doi = lamTron(Number(d.loi_nhuan) * 100 / hs);
        quyDoiDon = lamTron((quyDoiDon || 0) + d.doanh_so_quy_doi);
      }
      /* ── QUY ĐỔI CỦA BONUS (chủ dự án chốt 12/09/2026) ──
         Bonus là một khoản cộng vào lợi nhuận của cả ĐƠN, nên nó quy đổi
         bằng hệ số THƯỜNG của line — không bao giờ bằng hệ số gia dụng.
         Hệ số gia dụng là thuộc tính của một MẶT HÀNG (`laGiaDung(d)`), mà
         bonus không thuộc mặt hàng nào: nó là tiền công giao nhận của cả
         đơn. Cho nó ăn hệ số gia dụng vì đơn tình cờ có một món gia dụng là
         gán một luật của dòng lên một thứ không phải dòng.

         Tính Ở ĐÂY chứ không ở `bonus.mjs`: mọi con số quy đổi của bảng đều
         cộng trong chính vòng lặp này. Tách ra hai nơi thì tổng của line và
         tổng của đơn cộng theo hai đường, và chỗ lệch chỉ lộ ra ở con số
         cuối tháng. */
      const bonus = don.bonus && Number.isFinite(Number(don.bonus.tien))
        ? Number(don.bonus.tien) : 0;
      const quyDoiBonus = (bonus > 0 && laSoDuong(h.he_so_pt) && h.he_so_pt <= 100)
        ? lamTron(bonus * 100 / h.he_so_pt) : 0;
      don.quy_doi_bonus = quyDoiBonus || null;

      /* Tổng của ĐƠN chỉ có nghĩa khi MỌI dòng của đơn đã quy đổi được —
         cùng luật `don.loi_nhuan` của P4 ("thiếu một dòng → null"). Cộng
         phần biết được rồi gọi nó là tổng của đơn là nói một con số thiếu mà
         không dán nhãn thiếu. */
      const duQuyDoi = don.dong.every((d) => d.doanh_so_quy_doi !== null);
      don.doanh_so_quy_doi = duQuyDoi ? lamTron((quyDoiDon || 0) + quyDoiBonus) : null;

      const o = theoLine.get(don.line) || oTrong();
      o.doanh_so = lamTron(o.doanh_so + (Number(don.tong_ban) || 0));
      o.so_don++;
      o.so_dong += don.dong.length;
      /* Tổng của LINE cộng mọi dòng quy đổi được, kể cả khi đơn chứa nó còn
         thiếu dòng khác — khác hẳn luật của `don`. Cố ý: đây là con số người
         dùng đối chiếu KPI, và "bỏ cả đơn vì một dòng chưa có giá" làm nó
         tụt mà không ai biết tụt bao nhiêu. `don_thieu_quy_doi` đếm số đơn
         chưa đủ, để màn hình nói thẳng tổng này còn nợ bao nhiêu đơn. */
      let duLoiNhuan = true;
      for (const d of don.dong) {
        congThemVaoLine(o, d);
        if (d.loi_nhuan === null || d.loi_nhuan === undefined) duLoiNhuan = false;
        if (d.doanh_so_quy_doi === null) continue;
        o.doanh_so_quy_doi = lamTron(o.doanh_so_quy_doi + d.doanh_so_quy_doi);
        quyDoiNgay = lamTron((quyDoiNgay || 0) + d.doanh_so_quy_doi);
        tongQuyDoi = lamTron((tongQuyDoi || 0) + d.doanh_so_quy_doi);
      }
      /* Bonus vào tổng của LINE theo đúng luật của line, không theo luật của
         đơn: line cộng mọi phần quy đổi được, kể cả khi đơn chứa nó còn
         thiếu dòng khác (xem chú thích ngay trên). Một đơn còn thiếu giá vốn
         mà đã được duyệt bonus thì phần bonus ấy vẫn là tiền chắc chắn. */
      if (quyDoiBonus) {
        o.doanh_so_quy_doi = lamTron(o.doanh_so_quy_doi + quyDoiBonus);
        quyDoiNgay = lamTron((quyDoiNgay || 0) + quyDoiBonus);
        tongQuyDoi = lamTron((tongQuyDoi || 0) + quyDoiBonus);
      }
      /* Lợi nhuận của LINE cộng từ từng DÒNG (`congThemVaoLine`), nên bonus —
         thứ gắn vào ĐƠN, không gắn vào dòng nào — phải cộng tường minh ở
         đây. Thiếu dòng này thì cột Lợi nhuận của [Tổng hợp] thấp hơn tổng
         cột Lợi nhuận của chính tab line ấy, đúng lớp lỗi im lặng mà bảng
         [Tổng hợp] vừa phải sửa ở P6. */
      if (bonus > 0) {
        o.loi_nhuan = lamTron(o.loi_nhuan + bonus);
        loiNhuanNgay = lamTron(loiNhuanNgay + bonus);
      }
      for (const d of don.dong) {
        if (d.loi_nhuan === null || d.loi_nhuan === undefined) continue;
        loiNhuanNgay = lamTron(loiNhuanNgay + (Number(d.loi_nhuan) || 0));
      }
      if (!duLoiNhuan) thieuNgay++;

      if (!duQuyDoi) o.don_thieu_quy_doi++;
      /* Đếm RIÊNG khỏi `don_thieu_quy_doi`, không dùng lại con số kia. Hai
         cột trống vì hai lý do khác nhau: quy đổi còn trống thêm khi line
         chưa khai hệ số, mà lúc ấy lợi nhuận vẫn biết rõ. Dùng chung một bộ
         đếm là dán nhãn "còn thiếu" lên một cột đã đủ. */
      if (!duLoiNhuan) o.don_thieu_loi_nhuan++;
      theoLine.set(don.line, o);
    }
    ng.doanh_so_quy_doi = quyDoiNgay;
    ng.loi_nhuan = loiNhuanNgay;
    ng.don_thieu_loi_nhuan = thieuNgay;
  }

  bang.tom_tat.doanh_so_quy_doi = tongQuyDoi;

  /* Bản kê KPI: thêm mức KPI và phần trăm đạt cho từng line có mặt. */
  const line = {};
  for (const [ten, o] of theoLine) {
    const h = layHanh(ten);
    line[ten] = {
      ...o,
      kpi: h.kpi,
      he_so_pt: h.he_so_pt,
      he_so_gia_dung_pt: h.he_so_gia_dung_pt,
      /* Đạt bao nhiêu phần trăm KPI. `null` khi line chưa đặt KPI — màn hình
         hiện "chưa đặt KPI", không hiện "0%" (hai câu khác nhau hẳn). */
      dat_pt: laSoDuong(h.kpi) ? lamTron(o.doanh_so_quy_doi * 100 / h.kpi) : null,
      ty_le_ton_kho_pt: tyLeTonKho(o),
      ty_suat_loi_nhuan_pt: tySuatLoiNhuan(o),
      /* Tỉ suất thực có THẤP HƠN tỉ suất MỤC TIÊU của line không (chủ dự án
         chốt 17/09/2026 — màn hình bôi đỏ ô ấy).

         Cờ tính ở ĐÂY chứ không để màn hình so hai số: "thế nào là dưới mục
         tiêu" là một luật đọc số, và hệ số quy đổi là con số đang chia ra cả
         cột Quy đổi lẫn cột Thưởng. Một ngày nào đó luật ấy có ngoại lệ
         (line gia dụng chẳng hạn) thì sửa một chỗ, không phải đi tìm trong
         sáu nghìn dòng HTML.

         `null` — KHÔNG phải `false` — khi thiếu một trong hai vế: chưa đặt
         hệ số, hoặc line chưa bán gì nên không có tỉ suất. "Chưa biết" và
         "đạt mục tiêu" là hai chuyện khác nhau, và tô trắng cho cả hai thì
         người đọc không phân biệt được. */
      ty_suat_duoi_he_so: duoiHeSo(tySuatLoiNhuan(o), h.he_so_pt),
    };
  }

  bang.tom_tat_kpi = {
    line,
    /* Hệ số đang áp cho line đang xem — dải setup trên màn hình đọc đúng ô
       này. `null` ở tab [Tổng hợp]: ở đó không có một hệ số nào để sửa. */
    hanh: bang.line ? layHanh(bang.line) : null,
  };
  return bang;
}

/** Tổng KPI và tổng quy đổi của CẢ công ty, theo thứ tự line chính thức.
 *
 *  Tách khỏi `dienDoanhSoQuyDoi()` vì nó cần `thu_tu` của bảng line — danh
 *  sách line CHÍNH THỨC, khai tường minh (xem `line.mjs`). Suy thứ tự từ
 *  những line có đơn thì một line chưa chạy tháng này sẽ biến khỏi bảng
 *  [Tổng hợp] thay vì hiện ra với số 0 và mức KPI của nó. */
export function gopKpiToanCongTy(tomTatKpi, thuTu, doanhSoLineKyTruoc, doanhSoLineNamTruoc) {
  const cua = (tomTatKpi && tomTatKpi.line) || {};
  const ds = Array.isArray(thuTu) ? thuTu : Object.keys(cua);

  let kpi = 0, quy_doi = 0, doanh_so = 0, so_don = 0, co_kpi = false;
  const g = oTrong();
  for (const ten of ds) {
    const o = cua[ten];
    if (!o) continue;
    doanh_so = lamTron(doanh_so + (o.doanh_so || 0));
    quy_doi = lamTron(quy_doi + (o.doanh_so_quy_doi || 0));
    so_don += o.so_don || 0;
    if (laSoDuong(o.kpi)) { kpi = lamTron(kpi + o.kpi); co_kpi = true; }
    /* Cộng lại từ bản kê từng line chứ không quét lại bảng đơn: quét hai lần
       là hai phép cộng có thể lệch nhau, và lúc lệch thì không ai biết hàng
       TỔNG hay hàng line mới là con số đúng. */
    g.so_san_pham += o.so_san_pham || 0;
    g.loi_nhuan = lamTron(g.loi_nhuan + (o.loi_nhuan || 0));
    g.don_thieu_loi_nhuan += o.don_thieu_loi_nhuan || 0;
    g.don_thieu_quy_doi += o.don_thieu_quy_doi || 0;
    g.doanh_so_tu_kho = lamTron(g.doanh_so_tu_kho + (o.doanh_so_tu_kho || 0));
    g.doanh_so_ro_nguon = lamTron(g.doanh_so_ro_nguon + (o.doanh_so_ro_nguon || 0));
    g.doanh_so_chua_ro_nguon = lamTron(g.doanh_so_chua_ro_nguon + (o.doanh_so_chua_ro_nguon || 0));
  }
  g.doanh_so = doanh_so;

  /* Tháng trước của CẢ CÔNG TY cộng MỌI line trong bảng kỳ trước, kể cả line
     tháng này không có đơn nào. Lọc theo line có mặt tháng này là so một
     tháng đủ với một tháng đã bị cắt bớt — con số chênh sẽ dương lên một
     cách giả tạo đúng bằng phần bị cắt. */
  const congMoc = (m) => {
    if (!laObjThuong(m)) return null;
    let t = 0;
    for (const v of Object.values(m)) {
      if (typeof v === "number" && Number.isFinite(v)) t = lamTron(t + v);
    }
    return t;
  };
  const truoc = congMoc(doanhSoLineKyTruoc);
  const namTruoc = congMoc(doanhSoLineNamTruoc);

  return {
    doanh_so, so_don,
    doanh_so_quy_doi: quy_doi,
    kpi: co_kpi ? kpi : null,
    dat_pt: co_kpi && kpi > 0 ? lamTron(quy_doi * 100 / kpi) : null,
    so_san_pham: g.so_san_pham,
    loi_nhuan: g.loi_nhuan,
    don_thieu_loi_nhuan: g.don_thieu_loi_nhuan,
    don_thieu_quy_doi: g.don_thieu_quy_doi,
    doanh_so_tu_kho: g.doanh_so_tu_kho,
    doanh_so_chua_ro_nguon: g.doanh_so_chua_ro_nguon,
    ty_le_ton_kho_pt: tyLeTonKho(g),
    ty_suat_loi_nhuan_pt: tySuatLoiNhuan({ doanh_so, loi_nhuan: g.loi_nhuan }),
    /* Hàng TỔNG KHÔNG có cờ "dưới hệ số": mười line mười hệ số khác nhau,
       nên không có một mục tiêu nào để so tổng với. Để vắng mặt hẳn thay vì
       `false` — `false` đọc ra "đã đạt mục tiêu", một câu không ai nói. */
    doanh_so_ky_truoc: truoc,
    vs_thang_truoc_pt: chenhPhanTram(doanh_so, truoc),
    doanh_so_nam_truoc: namTruoc,
    vs_nam_truoc_pt: chenhPhanTram(doanh_so, namTruoc),
  };
}

/** Cột "Vs. Tháng trước" cho TỪNG line — bảng riêng, khoá theo tên line.
 *
 *  Tách khỏi `tom_tat_kpi.line` chứ không nhét thêm hai trường vào đó, và lý
 *  do là một ca nghiệp vụ thật: một line bán 500 triệu tháng trước rồi tháng
 *  này KHÔNG có đơn nào sẽ không có mục trong `line` (bản kê ấy chỉ gom line
 *  có đơn). Nhét vào đó thì đúng con số đáng nhìn nhất — một line vừa sập
 *  hẳn — lại là con số duy nhất không hiện ra. Bảng này phủ MỌI line chính
 *  thức, nên line ấy hiện ra đúng −100%.
 *
 *  Không thể sửa bằng cách thêm mục rỗng vào `line`: `gopKpiToanCongTy()`
 *  cộng KPI của mọi line CÓ MẶT trong `line`, nên thêm mục vào đó là tổng
 *  KPI tự phình theo những line không chạy tháng này — đúng thứ `title` của
 *  ô "Đạt" đang hứa là không xảy ra. */
export function vsThangTruocTheoLine(tomTatKpi, thuTu, doanhSoLineKyTruoc) {
  return soVoiMoc(tomTatKpi, thuTu, doanhSoLineKyTruoc,
                  "doanh_so_ky_truoc", "vs_thang_truoc_pt");
}

/* ─────────── "Tính tới hôm nay" (MTD), chủ dự án chốt 15/09/2026 ───────────
 *
 * Nửa đầu mỗi tháng, so doanh số 15 ngày với TRỌN 30 ngày tháng trước thì
 * cột luôn âm — âm vì lịch, không vì bán kém. Chủ dự án nói đúng vấn đề:
 * "hôm nay mới đến 15/10 nhưng so với tháng trước đang so full tháng thì
 * chắc chắn sẽ thấp hơn".
 *
 * Nên MỖI CỘT mang HAI con số, ngăn bằng dấu "/" ngay trong chính ô ấy
 * (anh chốt: "chia cột làm 2 phần… không cần phải giải thích số liệu, tôi
 * có thể tự hiểu"): so cả tháng, rồi so cùng số ngày.
 *
 * MỐC CẮT LÀ NGÀY HÔM NAY, anh chọn giữa hai phương án. Hệ quả phải nhớ:
 * hôm nào chưa kịp tải sổ thì mấy ngày thiếu ấy tính là 0 đồng, và vế MTD
 * tụt xuống vì thiếu dữ liệu chứ không phải vì bán kém. Phương án kia (cắt
 * tới ngày cuối CÓ dữ liệu) không có nhược điểm đó nhưng anh đã cân nhắc và
 * chọn phương án này — "tính tới hôm nay" đúng nghĩa đen hơn.
 *
 * CHỈ áp khi kỳ đang xem CHỨA ngày hôm nay. Một tháng đã đóng sổ thì "tới
 * hôm nay" chính là trọn tháng, và in ra hai con số bằng hệt nhau chỉ tổ
 * làm người đọc đi tìm xem chúng khác nhau chỗ nào.
 */

/** Cộng doanh số của một line tới hết NGÀY TRONG THÁNG của mốc.
 *
 *  So NGÀY TRONG THÁNG (hai ký tự cuối), KHÔNG so cả chuỗi "YYYY-MM-DD" —
 *  và đây là một lỗi đã viết ra rồi bị bài kiểm bắt lại, đáng ghi:
 *
 *    mốc  "2026-09-15"   (hôm nay, kỳ đang xem)
 *    ngày "2026-08-20"   (một ngày của kỳ MỐC — tháng KHÁC)
 *
 *  So cả chuỗi thì `"2026-08-20" < "2026-09-15"`, nên ngày 20/08 lọt vào
 *  phép cộng "tới ngày 15" và vế MTD ra đúng bằng vế cả tháng — cột mới trở
 *  thành một bản sao vô nghĩa của cột cũ, không có gì báo. Bản chất: hai vế
 *  so sánh NẰM Ở HAI THÁNG KHÁC NHAU, nên thứ duy nhất đem so được là ngày
 *  thứ mấy trong tháng.
 *
 *  So hai ký tự cuối bằng chuỗi là đủ và đúng: chúng luôn có đệm số 0
 *  ("01"…"31"), nên thứ tự chuỗi trùng thứ tự số.
 *
 *  Trả `null` khi line ấy không có bản kê ngày nào: "không có dữ liệu để
 *  cắt" khác hẳn "cắt ra 0 đồng", và màn hình hiện hai câu khác nhau. */
function congToiMoc(theoNgayCuaLine, moc) {
  if (!laObjThuong(theoNgayCuaLine)) return null;
  const ngayMoc = String(moc).slice(8, 10);
  let t = 0;
  for (const ngay of Object.keys(theoNgayCuaLine)) {
    if (String(ngay).slice(8, 10) > ngayMoc) continue;
    const v = Number(theoNgayCuaLine[ngay]);
    if (Number.isFinite(v)) t = lamTron(t + v);
  }
  return t;
}

/** Phần trăm thời gian ĐÃ TRÔI QUA của kỳ, tính theo ngày dương lịch —
 *  cột "Đạt" tô xanh nhạt khi doanh số quy đổi theo kịp con số này (chủ dự
 *  án chốt 17/09/2026: "ngày 15 là đã 50% thời gian của tháng rồi, nếu KPI
 *  đạt 50% thì tức là kịp tiến độ").
 *
 *  Ngày dương lịch chứ không ngày công: KPI là mục tiêu của cả tháng, không
 *  của riêng những hôm đi làm — và ngày công thì mỗi line một con số, nên
 *  lấy nó làm mẫu số là mười line có mười cái thước đo khác nhau.
 *
 *  Ngày hôm nay TÍNH VÀO tử số (ngày 15 của tháng 30 ngày ra 50%): hôm nay
 *  là một ngày đang bán, không phải một ngày chưa tới.
 *
 *  `null` khi kỳ đang xem không chứa hôm nay — tháng đã đóng sổ thì "kịp
 *  tiến độ" chính là "đạt 100%", thứ ba mức tô cũ đã nói rồi. */
function tienDoKy(moc, ky) {
  if (!ngayTrongKy(moc, ky)) return null;
  const nam = Number(ky.slice(0, 4)), thang = Number(ky.slice(5, 7));
  /* Ngày 0 của tháng SAU = ngày cuối của tháng này. Không gõ bảng 30/31 và
     không tự xử lý năm nhuận — `Date.UTC` biết cả hai. */
  const soNgay = new Date(Date.UTC(nam, thang, 0)).getUTCDate();
  const homNay = Number(String(moc).slice(8, 10));
  if (!(soNgay > 0) || !(homNay > 0)) return null;
  return lamTron(Math.min(homNay, soNgay) * 100 / soNgay);
}

/** Kỳ "YYYY-MM" có chứa ngày "YYYY-MM-DD" không. */
const ngayTrongKy = (ngay, ky) =>
  typeof ngay === "string" && typeof ky === "string"
  && /^\d{4}-\d{2}-\d{2}$/.test(ngay) && ngay.slice(0, 7) === ky;

/** Gắn vế MTD vào một bảng so sánh đã dựng (`vs_line` hoặc `vs_line_nam`).
 *
 *  Sửa TẠI CHỖ chứ không dựng bảng thứ hai: hai bảng song song cho cùng một
 *  cột là hai chỗ để danh sách line trôi khỏi nhau, và line nào có ở bảng
 *  này mà thiếu ở bảng kia sẽ hiện ra một nửa ô trống không ai giải thích
 *  được. */
function ganMtd(bangSo, tomTatKpi, theoNgayMoc, moc, tenMoc, tenChenh) {
  if (!laObjThuong(theoNgayMoc)) return;
  const cua = (tomTatKpi && tomTatKpi.line) || {};
  for (const ten of Object.keys(bangSo)) {
    /* Tử số là doanh số của chính line trong kỳ đang xem. KHÔNG cắt lại nó
       theo mốc: kỳ đang xem vốn không thể có dòng nào của ngày mai, nên nó
       ĐÃ là "tính tới hôm nay". Cắt thêm một lần nữa chỉ thêm một chỗ để
       lệch với cột Doanh số thuần ngay bên cạnh. */
    const nay = (cua[ten] && cua[ten].doanh_so) || 0;
    const m = congToiMoc(theoNgayMoc[ten], moc);
    bangSo[ten][tenMoc] = m;
    bangSo[ten][tenChenh] = chenhPhanTram(nay, m);
  }
}

/** Cột "So với năm trước" — CÙNG THÁNG của năm trước, chủ dự án chốt
 *  15/09/2026.
 *
 *  Dùng lại nguyên bộ máy của "Vs. Tháng trước", đổi mỗi cái mốc đem ra so.
 *  Hai cột trả lời hai câu khác hẳn nhau và đều cần: tháng trước bắt được
 *  đà ngắn hạn, còn cùng kỳ năm trước là thứ duy nhất nhìn qua được MÙA VỤ
 *  — tháng 2 luôn thấp hơn tháng 1 vì Tết, và so với tháng 1 thì năm nào
 *  cũng ra một con số âm chẳng nói lên điều gì.
 *
 *  Doanh số thuần có đủ từ 01/2025 (xem `chenhPhanTram`), nên kỳ 09/2026 so
 *  được ngay với 09/2025 — không phải chờ thêm tháng nào. */
export function vsNamTruocTheoLine(tomTatKpi, thuTu, doanhSoLineNamTruoc) {
  return soVoiMoc(tomTatKpi, thuTu, doanhSoLineNamTruoc,
                  "doanh_so_nam_truoc", "vs_nam_truoc_pt");
}

/** Bộ máy chung của hai cột trên. Một bản chứ không hai: hai bản sao của
 *  cùng một vòng lặp là hai chỗ để luật "gộp cả hai nguồn tên" trôi khỏi
 *  nhau, và chỗ trôi ấy làm một line vừa sập hẳn biến mất khỏi đúng cột
 *  đáng nhìn nhất. */
function soVoiMoc(tomTatKpi, thuTu, doanhSoMoc, tenMoc, tenChenh) {
  const cua = (tomTatKpi && tomTatKpi.line) || {};
  const moc = laObjThuong(doanhSoMoc) ? doanhSoMoc : null;
  /* Gộp cả hai nguồn tên: danh sách line chính thức, VÀ line thực sự có đơn
     trong kỳ. Line thứ hai lọt ra ngoài danh sách chính thức là dấu hiệu
     bảng line thiếu — nhưng nó vẫn hiện trên bảng, nên nó vẫn phải có ô. */
  const ten = new Set([...(Array.isArray(thuTu) ? thuTu : []), ...Object.keys(cua)]);

  const ra = {};
  for (const t of ten) {
    const nay = (cua[t] && cua[t].doanh_so) || 0;
    const m = moc && typeof moc[t] === "number" && Number.isFinite(moc[t])
      ? moc[t] : null;
    ra[t] = { [tenMoc]: m, [tenChenh]: chenhPhanTram(nay, m) };
  }
  return ra;
}

/** Thứ tự hiện line ở tab [Tổng hợp]: DOANH SỐ THUẦN giảm dần.
 *
 *  Chủ dự án chốt 12/09/2026, thay cho `thu_tu` cố định của bảng line. Thứ
 *  tự cố định vẫn là DANH SÁCH line chính thức — nó quyết định line nào CÓ
 *  MẶT trên bảng (một line chưa chạy tháng này vẫn phải hiện ra với số 0,
 *  xem `line.mjs`); chỉ thứ tự sắp xếp là đổi.
 *
 *  Hoà thì giữ nguyên thứ tự khai — mọi line 0 đồng vì vậy xếp đúng thứ tự
 *  quen thuộc ở cuối bảng, không xáo lại mỗi lượt mở.
 *
 *  Sắp ở Engine chứ không ở màn hình: "sắp theo cái gì" là một luật đọc số,
 *  và hai màn hình sắp bằng hai bản của cùng một luật là hai bảng đọc ra hai
 *  thứ hạng khác nhau (LUẬT SỐ 1). */
export function sapLineTheoDoanhSo(tomTatKpi, thuTu) {
  const cua = (tomTatKpi && tomTatKpi.line) || {};
  const ds = Array.isArray(thuTu) && thuTu.length ? [...thuTu] : Object.keys(cua);
  return ds
    .map((ten, i) => ({ ten, i, ds: (cua[ten] && cua[ten].doanh_so) || 0 }))
    .sort((a, b) => (b.ds - a.ds) || (a.i - b.i))
    .map((x) => x.ten);
}

/* ─────────────── Một cửa cho vỏ Worker gọi ─────────────── */

/** Áp KPI lên một bảng đơn đã dựng: kiểm bảng, điền quy đổi, cộng tổng.
 *
 *  Gói ba việc lại thành MỘT hàm vì `dungBangDonKemMa()` và
 *  `dungBangDonSuaTay()` đều phải làm đủ cả ba, và hai bản sao của cùng một
 *  thứ tự gọi là đúng chỗ để chúng trôi khỏi nhau.
 *
 *  KHÔNG NÉM, kể cả khi bảng KPI sai — khác hẳn `gopTheoLine()` với bảng
 *  line. Lý do: quy đổi là MỘT cột, còn doanh số, số đơn, khách hàng, giá
 *  vốn đều đọc được mà không cần nó. Chặn cả bảng đơn vì một nhánh phụ sai
 *  là lấy đi nhiều hơn phần bị mất. Nhưng cũng KHÔNG im lặng trả quy đổi
 *  rỗng: `van_de`/`thieu_bang` đi kèm để màn hình nói thẳng vì sao cột ấy
 *  trống — đúng ba trạng thái tách bạch của CLAUDE.md ("có / không có /
 *  CHƯA BIẾT vì nguồn hỏng"). */
export function apDungKpi(bang, bangKpi, ky, giaDung, thuTu, doanhSoLineKyTruoc, bangCong,
                          doanhSoLineNamTruoc, mtd) {
  /* Vắng hẳn bảng KPI và bảng KPI SAI là hai chuyện khác nhau, nên báo bằng
     hai trường khác nhau. Vắng là trạng thái bình thường trước lượt nạp hạt
     giống đầu tiên; sai là một nhánh dữ liệu có người sửa tay làm hỏng. */
  const thieu_bang = bangKpi === null || bangKpi === undefined;
  const van_de = thieu_bang ? [] : kiemBangKpi(bangKpi);
  const dung = thieu_bang || van_de.length ? null : bangKpi;

  dienDoanhSoQuyDoi(bang, dung, ky, giaDung);
  bang.tom_tat_kpi.tong = gopKpiToanCongTy(bang.tom_tat_kpi, thuTu, doanhSoLineKyTruoc,
                                           doanhSoLineNamTruoc);
  /* Thứ tự line của tab [Tổng hợp] đi KÈM bản kê, không để màn hình tự sắp
     (P6 — xem `sapLineTheoDoanhSo`). */
  bang.tom_tat_kpi.thu_tu = sapLineTheoDoanhSo(bang.tom_tat_kpi, thuTu);
  bang.tom_tat_kpi.vs_line = vsThangTruocTheoLine(bang.tom_tat_kpi, thuTu, doanhSoLineKyTruoc);
  /* Tham số `doanhSoLineNamTruoc` đứng CUỐI danh sách, sau `bangCong`, dù về
     nghĩa nó thuộc cùng nhóm với `doanhSoLineKyTruoc`. Cố ý: thêm tham số ở
     cuối thì một Gateway bản CŨ gọi Engine bản MỚI vẫn chạy đúng (nó không
     truyền, ta nhận `undefined`, cột để trống), còn chèn vào giữa là mọi
     tham số sau nó lệch một chỗ — `bangCong` nhận nhầm bảng doanh số, và
     lương cả công ty tính sai trong im lặng. Đúng bẫy số 4 của ROADMAP. */
  bang.tom_tat_kpi.vs_line_nam = vsNamTruocTheoLine(bang.tom_tat_kpi, thuTu,
                                                    doanhSoLineNamTruoc);

  /* Vế "tính tới hôm nay" gắn thêm vào hai bảng vừa dựng. Chỉ khi kỳ đang
     xem CHỨA hôm nay — tháng đã đóng sổ thì "tới hôm nay" là trọn tháng, và
     hai con số bằng hệt nhau chỉ tổ làm người đọc đi tìm chỗ khác biệt. */
  const moc = mtd && mtd.ngay_hom_nay;
  bang.tom_tat_kpi.moc_mtd = ngayTrongKy(moc, ky) ? moc : null;
  /* Phần trăm thời gian đã trôi của tháng — mốc "kịp tiến độ" của cột Đạt.
     Một con số cho CẢ BẢNG (mọi line cùng một cái lịch), nên để ở gốc
     `tom_tat_kpi` chứ không nhân bản vào từng line. */
  bang.tom_tat_kpi.tien_do_pt = tienDoKy(moc, ky);
  if (bang.tom_tat_kpi.moc_mtd) {
    ganMtd(bang.tom_tat_kpi.vs_line, bang.tom_tat_kpi, mtd.ky_truoc_theo_ngay, moc,
           "doanh_so_ky_truoc_mtd", "vs_thang_truoc_mtd_pt");
    ganMtd(bang.tom_tat_kpi.vs_line_nam, bang.tom_tat_kpi, mtd.nam_truoc_theo_ngay, moc,
           "doanh_so_nam_truoc_mtd", "vs_nam_truoc_mtd_pt");
    /* Hàng TỔNG: cộng MỌI line của bảng mốc, đúng kỷ luật `gopKpiToanCongTy`
       đang theo với vế cả tháng — lọc theo line có mặt tháng này là so một
       tháng đủ với một tháng đã bị cắt bớt. */
    const congHet = (m) => {
      if (!laObjThuong(m)) return null;
      let t = 0;
      for (const ten of Object.keys(m)) t = lamTron(t + (congToiMoc(m[ten], moc) || 0));
      return t;
    };
    const t = bang.tom_tat_kpi.tong;
    if (t) {
      t.doanh_so_ky_truoc_mtd = congHet(mtd.ky_truoc_theo_ngay);
      t.vs_thang_truoc_mtd_pt = chenhPhanTram(t.doanh_so, t.doanh_so_ky_truoc_mtd);
      t.doanh_so_nam_truoc_mtd = congHet(mtd.nam_truoc_theo_ngay);
      t.vs_nam_truoc_mtd_pt = chenhPhanTram(t.doanh_so, t.doanh_so_nam_truoc_mtd);
    }
  }
  /* Lương chạy CUỐI CÙNG, sau khi bản kê theo line đã có đủ `he_so_pt`,
     `dat_pt` và `doanh_so_quy_doi` — nó chia trên cả ba. Chạy trước là tính
     thưởng trên một bảng chưa điền xong. */
  bang.tom_tat_kpi.luong = luongTheoLine(bang.tom_tat_kpi, bangCong);
  bang.tom_tat_kpi.thieu_bang = thieu_bang;
  bang.tom_tat_kpi.van_de = van_de;
  return bang;
}
