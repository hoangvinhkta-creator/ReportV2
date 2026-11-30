/* Vỏ Worker của Report Engine — MỎNG. Nghiệp vụ thật không nằm trong file
 * này: nó nằm ở các module thuần bên cạnh (`gop-ban-hang.mjs`), không import
 * gì của Cloudflare, để còn kiểm được bằng Node — đúng mẫu price-engine bên
 * Tracking. File này chỉ MỞ CỬA cho Gateway gọi qua Service Binding.
 */
import { WorkerEntrypoint } from "cloudflare:workers";
import { gopSoBanHang } from "./gop-ban-hang.mjs";
import { gopTheoLine, gopLineTheoThoiGian, gopLineTheoNgay } from "./line.mjs";
import { gopSucKhoeCongTy } from "./gop-theo-thoi-gian.mjs";
import {
  xuLySoBanHang, phamViCayKy, kiemPhuSong, doiChieuKy, dungBangDon, tomTatLine,
} from "./dong-hang.mjs";
import {
  khoaTenHang, khopMaChoBangDon, dienGiaNhap, kyCoGiaVon, maCanGiaVon, cachVietMa,
} from "./khop-ma.mjs";
import { apDungSuaTay, tinhTruDaXoa, truVaoCayKy } from "./sua-tay.mjs";
import { ghepBTL, apDungBTL, ganNguoiBanGocBTL } from "./btl.mjs";
import { apDungKpi, hanhKpi, kiemBangKpi, BANG_KPI_HAT_GIONG } from "./kpi.mjs";
import { apDungBonus, LY_DO_BONUS } from "./bonus.mjs";
import { dungKhoiSheet, COT_NGAY, COT_TIEN, HANG_DAU } from "./day-sheet.mjs";
import { khoaNhanVien } from "./gop-ban-hang.mjs";
import {
  HANG_BAO_HANH, hangChinhThuc, dsKichHoat, donHuongDan, thuTuTiepTheo, BUOC_TOI_DA,
  hangXuatExcel, chuanHoaDsModel, donModelLoaiTru, dongXuatExcel, ganLoaiTruXuat,
} from "./bao-hanh.mjs";
import { coCauNganhHang } from "./co-cau.mjs";
import { mucPhanLoai, apPhanLoaiTay } from "./phan-loai.mjs";
import { keHoachCrm, doiChieuCrm } from "./doi-chieu-crm.mjs";
import { phanTich } from "./phan-tich.mjs";
import { hangChoDuyet } from "./cho-duyet.mjs";
import { xuLySoMua, dungGiaMuaGon, chiMucGiaMua, dienGiaMua, kiemPhuSongMuaCaLuot } from "./so-mua.mjs";

/** Số phiên bản nghiệp vụ Engine — Gateway ghi vào nhật ký cùng mỗi kết quả
 *  khi có nghiệp vụ thật; P1 dùng nó chỉ để chứng minh dây đã nối. */
const PHIEN_BAN = "0.25.0-phan-tich-giao-dien";

export default class extends WorkerEntrypoint {
  /* Worker nào cũng có fetch(). Của Engine thì luôn 404 — lớp chặn CUỐI,
   * phòng khi ai đó bật nhầm workers.dev trên dashboard. Trả 404 chứ không
   * phải 403: 403 là xác nhận "có cái gì đó ở đây". */
  async fetch() {
    return new Response("Not Found", { status: 404 });
  }

  /** Hãng và ngành hàng CÓ THẬT trên bảng giá Tracking — danh sách cho
   *  trình phân loại thủ công, và cũng là danh sách Gateway đối chiếu lúc
   *  ghi. Xem `phan-loai.mjs`.
   *
   *  ĐẶT LÊN TRƯỚC lượt merge có Gateway gọi nó (bẫy số 4 — ROADMAP.md).
   *
   *  Ném lỗi khi bảng giá rỗng hay sai kiểu: một danh sách rỗng ở đây đọc
   *  lên thành "Tracking không có hãng nào" (CLAUDE.md). */
  async mucPhanLoai(nguonTracking) {
    return mucPhanLoai(nguonTracking);
  }

  /** Sổ chi tiết mua hàng (ma trận ô) → cây theo kỳ. Ném khi sai bố cục.
   *  Xem `so-mua.mjs`. ĐẶT TRƯỚC lượt Gateway gọi (bẫy số 4). */
  async xuLySoMua(bang) {
    return xuLySoMua(bang);
  }

  /** Luật phủ sóng của lượt nạp sổ mua: danh sách kỳ vi phạm, rỗng là
   *  được ghi. Luật ở Engine, Gateway chỉ hỏi (LUẬT SỐ 1). */
  async kiemPhuSongMua(cayCu, kyMoi, kyPhuTron) {
    return kiemPhuSongMuaCaLuot(cayCu, kyMoi, kyPhuTron);
  }

  /** Toàn bộ `bc/mua` → bản gọn `bc/gia-mua` cho lượt dựng bảng đơn. */
  async dungGiaMuaGon(cayMua) {
    return dungGiaMuaGon(cayMua);
  }

  /** Hàng chờ duyệt của một kỳ: tên hàng chờ gán mã (kèm gợi ý), tên chờ
   *  phân loại (kèm gợi ý), dòng giá nhập lệch/thiếu. Xem `cho-duyet.mjs`.
   *
   *  ĐẶT LÊN TRƯỚC lượt Gateway gọi nó (bẫy số 4 — ROADMAP.md): Gateway
   *  hỏi `env.REPORT_ENGINE.hangChoDuyet` có chưa rồi mới gọi. */
  async hangChoDuyet(bang, nguonTracking, tuyChon) {
    return hangChoDuyet(bang, nguonTracking, tuyChon);
  }

  /** Báo cáo phân tích của một kỳ (lượt 10h, chốt 28/11/2026): gom từ bảng
   *  đơn đã dựng, gắn cờ dòng lợi nhuận âm và tỉ suất ≥ 1,3 × hệ số. Xem
   *  `phan-tich.mjs`. Lên TRƯỚC Gateway gọi nó (bẫy số 4). */
  async phanTich(bang, tuyChon) {
    return phanTich(bang, tuyChon);
  }

  /** Số phiên bản nghiệp vụ — endpoint /api/me của Gateway gọi hàm này để
   *  chứng minh đường dây Gateway → Engine chạy thật. */
  async phienBan() {
    return PHIEN_BAN;
  }

  /** Sổ chi tiết bán hàng (ma trận ô thô) → doanh số + số đơn theo
   *  (kỳ, nhân viên, ngày). Xem `gop-ban-hang.mjs` cho toàn bộ luật.
   *
   *  ĐẶT SẴN Ở ĐÂY TỪ P2 DÙ P2 CHƯA GỌI QUA ĐƯỜNG NÀY — có chủ ý. P2 nạp mốc
   *  legacy bằng script chạy tay (`bin/nap-so-legacy.mjs`), gọi thẳng module
   *  chung; P4 (tải file qua UI) mới gọi qua Service Binding. Hai Worker
   *  build SONG SONG khi merge (ROADMAP.md, bẫy số 4), nên hàm Engine phải
   *  lên TRƯỚC lượt merge nào cho Gateway gọi nó — lượt này là lượt "lên
   *  trước" đó.
   *
   *  Ném lỗi khi bố cục sổ không khớp. Để nó ném: Gateway phải trả lỗi cho
   *  người tải file, không phải trả một bảng rỗng (CLAUDE.md — "Nguồn hỏng
   *  thì BÁO LỖI"). */
  async gopSoBanHang(bang) {
    return gopSoBanHang(bang);
  }

  /** Cây `bc/ky` + bảng line → doanh số theo LINE × tháng, kèm tách theo từng
   *  nhân viên trong line. Xem `line.mjs` cho toàn bộ lý do.
   *
   *  Gateway gọi hàm này LÚC ĐỌC, mỗi lần màn hình xin số — KHÔNG ghi kết quả
   *  vào `bc/ky`. Nhờ vậy chủ dự án sửa bảng line (thêm người, đổi tên, dời
   *  một tên sang line khác) là số đổi ngay ở lượt đọc kế tiếp, không phải
   *  nạp lại 20 tháng sổ.
   *
   *  Ném lỗi khi bảng line không hợp lệ — bảng đó là DỮ LIỆU người sửa được
   *  trên Console, không đi qua bộ kiểm của repo, nên nó sai thì phải nổ chứ
   *  không được trả một bảng thiếu line (CLAUDE.md — "Nguồn hỏng thì BÁO
   *  LỖI"). */
  async gopTheoLine(cayKy, bangLine) {
    return gopTheoLine(cayKy, bangLine);
  }

  /** Cây `bc/ky` → dữ liệu cho "màn mở" (sức khoẻ kinh doanh toàn công ty,
   *  P2(b) bước 1): doanh số + số đơn theo ngày/tháng/năm, mỗi đơn vị tách
   *  theo năm để màn hình chồng "năm nay" lên "cùng kỳ năm ngoái". Xem
   *  `gop-theo-thoi-gian.mjs` cho toàn bộ luật.
   *
   *  Lên TRƯỚC lượt Gateway gọi nó (bẫy số 4, như `gopTheoLine` ở trên) —
   *  đúng lượt merge này. */
  async gopSucKhoeCongTy(cayKy) {
    return gopSucKhoeCongTy(cayKy);
  }

  /** Cây `bc/ky` + bảng line → doanh số/số đơn của TỪNG LINE theo tháng và
   *  theo năm, cho bảng xếp hạng Line trên Dashboard. Xem `line.mjs`.
   *
   *  Tách khỏi `gopSucKhoeCongTy()` chứ không nhét thêm tham số vào đó: hàm
   *  kia không cần biết gì về line, và đổi chữ ký một hàm Gateway đang gọi
   *  thật là tự chuốc đúng bẫy số 4 vào người.
   *
   *  Lên TRƯỚC lượt Gateway gọi nó — đúng lượt merge này. */
  async gopLineTheoThoiGian(cayKy, bangLine) {
    return gopLineTheoThoiGian(cayKy, bangLine);
  }

  /* ─────────── P3 — tải sổ qua trình duyệt, nối dài dữ liệu ───────────
   *
   * Sáu hàm dưới đây lên TRƯỚC lượt Gateway gọi chúng (bẫy số 4 —
   * ROADMAP.md: hai Worker build SONG SONG khi merge, nên hàm Engine phải
   * có mặt ở một lượt merge riêng trước đó). Lượt này là lượt "lên trước".
   */

  /** Một lượt tải sổ: ma trận ô thô → tổng theo (kỳ, nhân viên, ngày) VÀ
   *  từng dòng hàng, khách, IMEI. Xem `dong-hang.mjs`.
   *
   *  Ném lỗi khi bố cục sổ sai — Gateway phải trả lỗi cho người tải file,
   *  không trả một bảng rỗng (CLAUDE.md — "Nguồn hỏng thì BÁO LỖI"). */
  async xuLySoBanHang(bang) {
    return xuLySoBanHang(bang);
  }

  /** `bc/ky/<kỳ>` đang có → khoảng ngày nó phủ, để canh lượt đè. */
  async phamViCayKy(cayKyMotKy) {
    return phamViCayKy(cayKyMotKy);
  }

  /** File mới có phủ trọn dữ liệu cũ của từng kỳ không. Không phủ thì cả
   *  lượt tải bị từ chối — nếu cho ghi, phần ngày thiếu biến mất lặng lẽ. */
  async kiemPhuSong(phamViMoi, phamViCu) {
    return kiemPhuSong(phamViMoi, phamViCu);
  }

  /** So dòng cũ ↔ dòng mới của một kỳ, và trả luôn cây dòng cuối cùng để
   *  ghi. Dòng đã sửa tay thì KHÔNG bị đè — quyết định của người không bao
   *  giờ thua một lượt tải file (CLAUDE.md — "Nhập sổ"). */
  async doiChieuKy(dongCu, dongMoi, khoaDaSua) {
    return doiChieuKy(dongCu, dongMoi, khoaDaSua);
  }

  /** Dòng hàng của một kỳ → bảng đơn hàng đã nhóm theo ngày và số chứng từ,
   *  đã gộp chiết khấu thành một dòng, đã tính sẵn mọi con số. Trình duyệt
   *  chỉ việc vẽ ra (LUẬT SỐ 1). */
  async dungBangDon(dongCuaKy, khachCuaKy, bangLine, lineMuonXem) {
    return dungBangDon(dongCuaKy, khachCuaKy, bangLine, lineMuonXem);
  }

  /** Kỳ này có những line nào, mỗi line bao nhiêu đơn — để dựng tab con. */
  async tomTatLine(dongCuaKy, bangLine) {
    return tomTatLine(dongCuaKy, bangLine);
  }

  /* ─────────── P4 — khớp mã sản phẩm với bảng giá Tracking ───────────
   *
   * Hai hàm dưới đây lên TRƯỚC lượt Gateway gọi chúng (bẫy số 4). Lượt này
   * là lượt "lên trước"; Gateway nối vào ở lượt merge sau.
   */

  /** Bảng đơn hàng ĐÃ ĐIỀN mã bảng giá, hãng, ngành hàng — cộng bản kê "còn
   *  bao nhiêu tên chưa có mã, vì lý do gì". Xem `khop-ma.mjs` cho bốn bậc
   *  khớp và lý do khớp theo biên từ.
   *
   *  `nguonTracking` = ba nhánh `/api/xuat/` đã chiếu ra (`board`, `alias`,
   *  `inv_map`) — Gateway đi lấy, Engine chỉ tính. Khoá `X-Report-Key` vì vậy
   *  không bao giờ có mặt trong Worker này.
   *
   *  GỘP với `dungBangDon()` thay vì thêm một hàm nhận lại bảng vừa dựng:
   *  đổi chữ ký một hàm Gateway đang gọi thật là tự chuốc bẫy số 4, còn bắn
   *  cả bảng qua Service Binding hai lượt là trả giá băng thông cho đúng một
   *  phép gộp. `dungBangDon()` cũ KHÔNG đổi một dòng nào.
   *
   *  Ném lỗi khi bảng giá Tracking rỗng hay sai kiểu — Gateway phải trả lỗi
   *  cho màn hình, không trả một bảng "mọi dòng đều chưa khớp" (CLAUDE.md —
   *  "Nguồn hỏng thì BÁO LỖI"). */
  async dungBangDonKemMa(dongCuaKy, khachCuaKy, bangLine, lineMuonXem, nguonTracking,
                         ky, minNgay, quyetDinh, bangKpi, giaDung, doanhSoLineKyTruoc,
                         bangCong, quyetDinhBonus, doanhSoLineNamTruoc, mtd,
                         quyetDinhPhanLoai, giaMuaGon) {
    /* Ghép BTL TRƯỚC khi dựng: dòng trả lại phải nằm ở line của người BÁN
       GỐC (`ganNguoiBanGocBTL`, luật 28/11/2026), mà line được xếp ngay lúc
       dựng bảng. Phép ghép vẫn chạy trên TOÀN kỳ như trước. */
    const ghep = ghepBTL(dongCuaKy, khachCuaKy);
    const bang = khopMaChoBangDon(
      dungBangDon(ganNguoiBanGocBTL(dongCuaKy, ghep), khachCuaKy, bangLine, lineMuonXem),
      nguonTracking, ky);
    /* PHÂN LOẠI TAY chạy NGAY SAU khớp mã, và chỉ chạm dòng KHÔNG có mã —
       mã bảng giá luôn thắng (`phan-loai.mjs`). Đặt ở đây chứ không sau cùng
       vì nó chỉ điền hai cái NHÃN, không đụng một con số nào: mọi lớp phía
       dưới (BTL, giá vốn, sửa tay, bonus, quy đổi) đọc số lượng và tiền, và
       không lớp nào đọc `hang`/`nganh_hang`. */
    apPhanLoaiTay(bang, quyetDinhPhanLoai);
    /* BÁN TRẢ LẠI chạy TRƯỚC `dienGiaNhap`: nó sửa SỐ LƯỢNG (về 0 hoặc −1),
       mà giá vốn thì nhân với số lượng. Phép ghép tự chạy trên TOÀN kỳ
       (`dongCuaKy`, chưa lọc line) để tab line nào cũng ra cùng một kết quả —
       xem `btl.mjs`. */
    apDungBTL(bang, ghep);
    /* Giá vốn chỉ có nghĩa sau khi đã khớp mã, nên hai việc đi liền trong một
       lượt. `minNgay` vắng mặt (Gateway chưa lấy được) thì bỏ qua — cột Giá
       nhập ở lại "—", KHÔNG thành 0.

       VẾ THỨ HAI, thêm 19/09/2026: kỳ trước `MOC_GIA_VON` cũng bỏ qua, dù
       `minNgay` có mặt. Từ lượt này khớp mã chạy ở MỌI kỳ, nên Gateway gọi
       `maCanGiaVon` cho cả kỳ cũ — nó trả rỗng, và `docMinNgay` thấy rỗng thì
       trả về một đối tượng RỖNG chứ không phải `null`. Một đối tượng rỗng vẫn
       là truthy, nên chỉ soi `minNgay` là `dienGiaNhap` chạy trên không có bản
       ghi nào và dán "chưa tra ra giá" lên từng dòng của hai mươi tháng cũ —
       tức biến một ô CỐ Ý để trống thành một lời than thiếu dữ liệu.

       Cổng đặt ở ĐÂY chứ không ở Gateway: "kỳ nào có giá vốn" là một luật
       nghiệp vụ (LUẬT SỐ 1), và để Gateway tự quyết là dựng bản thứ hai của
       nó. */
    if (minNgay && kyCoGiaVon(ky)) dienGiaNhap(bang, minNgay);
    /* GIÁ MUA MISA lấp chỗ Tracking không có giá (chủ dự án chốt 28/11/2026,
       `so-mua.mjs`). Cùng cổng kỳ với `dienGiaNhap`: kỳ trước mốc giá vốn vẫn
       để trống như cũ. TRƯỚC sửa tay, để người vẫn thắng. `giaMuaGon` đứng
       CUỐI danh sách tham số — bẫy số 4: Gateway cũ không truyền thì bỏ qua. */
    if (giaMuaGon && kyCoGiaVon(ky)) dienGiaMua(bang, chiMucGiaMua(giaMuaGon, nguonTracking));
    /* SỬA TAY LÀ LỚP CUỐI. Nó phải thắng mọi con số máy vừa tính ra — chủ dự
       án chốt "sửa tay luôn thắng". Chạy trước `dienGiaNhap` thì lượt điền tự
       động sẽ đè ngược lại chính quyết định của người. */
    apDungSuaTay(bang, quyetDinh);
    /* BONUS đứng SAU sửa tay và TRƯỚC quy đổi, và cả hai vế đều bắt buộc:
       sau sửa tay vì nó cộng vào `don.loi_nhuan` mà sửa tay đổi giá nhập tức
       đổi lợi nhuận; trước quy đổi vì quy đổi chia chính con số ấy. Đặt sai
       một vế là bonus không vào được doanh số quy đổi — đúng thứ chủ dự án
       yêu cầu nó phải vào. */
    apDungBonus(bang, quyetDinhBonus);
    /* DOANH SỐ QUY ĐỔI chạy CUỐI CÙNG, sau cả sửa tay — vì nó chia chính
       `loi_nhuan`, mà sửa tay thì đổi giá nhập, tức đổi lợi nhuận. Chạy trước
       sửa tay là quy đổi một con số đã bị người thay thế. */
    /* `doanhSoLineKyTruoc` đứng CUỐI, cùng lý do `ky` đứng cuối ở hàm dưới:
       hai Worker build SONG SONG khi merge (bẫy số 4 — ROADMAP.md), nên chèn
       vào giữa là bản Gateway cũ gọi lệch chỗ mọi tham số sau đó. Ở đuôi thì
       bản cũ vẫn gọi đúng, chỉ là chưa truyền — và cột "Vs. Tháng trước" để
       trống đúng một khoảng giữa hai lượt deploy, không sai số nào. */
    apDungKpi(bang, bangKpi, ky, giaDung,
      bangLine && Array.isArray(bangLine.thu_tu) ? bangLine.thu_tu : null,
      doanhSoLineKyTruoc, bangCong, doanhSoLineNamTruoc, mtd);
    return bang;
  }

  /** Bảng đơn cho kỳ NGOÀI phạm vi khớp mã — vẫn phải áp sửa tay.
   *
   *  Kỳ trước 09/2026 không có giá vốn theo ngày, nhưng một dòng bị XOÁ TAY
   *  thì vẫn phải biến khỏi bảng và khỏi mọi tổng. Gateway đi đường này khi
   *  nó không lấy dữ liệu Tracking (ngoài phạm vi, hoặc Tracking hỏng). */
  async dungBangDonSuaTay(dongCuaKy, khachCuaKy, bangLine, lineMuonXem, quyetDinh,
                          bangKpi, giaDung, ky, doanhSoLineKyTruoc, bangCong,
                          quyetDinhBonus, doanhSoLineNamTruoc, mtd,
                          quyetDinhPhanLoai) {
    /* BTL chạy ở CẢ đường này: nó là luật đọc SỔ, không phụ thuộc bảng giá
       Tracking. Kỳ ngoài phạm vi khớp mã vẫn phải trừ đúng một lượt trả hàng. */
    const ghep = ghepBTL(dongCuaKy, khachCuaKy);
    const bang = apDungBTL(
      dungBangDon(ganNguoiBanGocBTL(dongCuaKy, ghep), khachCuaKy, bangLine, lineMuonXem),
      ghep);
    /* Phân loại tay chạy ở CẢ đường này — nó không cần bảng giá Tracking,
       nên Tracking hỏng không có lý do gì làm biến mất quyết định của người.
       Khoá tự tính lại từ tên hàng khi dòng chưa mang `khoa_ten`. */
    apPhanLoaiTay(bang, quyetDinhPhanLoai);
    apDungSuaTay(bang, quyetDinh);
    /* BONUS đứng SAU sửa tay và TRƯỚC quy đổi, và cả hai vế đều bắt buộc:
       sau sửa tay vì nó cộng vào `don.loi_nhuan` mà sửa tay đổi giá nhập tức
       đổi lợi nhuận; trước quy đổi vì quy đổi chia chính con số ấy. Đặt sai
       một vế là bonus không vào được doanh số quy đổi — đúng thứ chủ dự án
       yêu cầu nó phải vào. */
    apDungBonus(bang, quyetDinhBonus);
    /* `ky` đứng CUỐI dù nó là tham số tự nhiên thứ nhất của phép tra hệ số:
       thêm vào giữa là đổi chữ ký một hàm Gateway đang gọi THẬT, tức tự
       chuốc bẫy số 4 vào người (ROADMAP.md — hai Worker build song song khi
       merge). Đuôi thì bản Gateway cũ vẫn gọi đúng, chỉ là chưa truyền.

       Đường này KHÔNG có lợi nhuận (kỳ ngoài phạm vi giá vốn) nên quy đổi ra
       null hết. Vẫn gọi, có chủ đích: `tom_tat_kpi` còn mang doanh số thuần
       theo line và MỨC KPI của từng line, nên tab [Tổng hợp] của một tháng
       cũ hiện được bảng thật kèm câu "chưa có quy đổi" — thay vì một ô trống
       không giải thích. */
    apDungKpi(bang, bangKpi, ky, giaDung,
      bangLine && Array.isArray(bangLine.thu_tu) ? bangLine.thu_tu : null,
      doanhSoLineKyTruoc, bangCong, doanhSoLineNamTruoc, mtd);
    return bang;
  }

  /** Phần doanh số / số đơn phải trừ khỏi `bc/ky/<kỳ>` vì đã xoá tay.
   *
   *  Tách khỏi `truVaoCayKy` vì hai việc ở hai chỗ: cái này cần `bc/dong` của
   *  ĐÚNG kỳ có quyết định (Gateway chỉ đọc những kỳ ấy, không đọc cả 20 kỳ),
   *  còn cái kia chạy trên cây `bc/ky` nhiều kỳ mà Dashboard đã có sẵn. */
  async tinhTruDaXoa(dongCuaKy, quyetDinh) {
    return tinhTruDaXoa(dongCuaKy, quyetDinh, khoaNhanVien);
  }

  /** Cây `bc/ky` nhiều kỳ đã TRỪ phần xoá tay — cho biểu đồ và bảng line.
   *
   *  Chủ dự án chốt 12/09/2026: xoá một dòng thì trừ ở CẢ HAI. Không trừ ở
   *  đây thì bảng đơn và biểu đồ nói hai con số khác nhau cho cùng một tháng,
   *  và không ai biết bên nào đúng. */
  async truVaoCayKy(cayKy, truTheoKy) {
    return truVaoCayKy(cayKy, truTheoKy);
  }

  /** Kỳ này có GIÁ VỐN THEO NGÀY BÁN không.
   *
   *  Gateway hỏi để biết có đi lấy Min theo ngày hay không, và để màn hình
   *  nói đúng câu vì sao cột Giá nhập trống. Mốc là một LUẬT NGHIỆP VỤ nên nó
   *  ở Engine, không chép sang Gateway.
   *
   *  KHÔNG còn là cổng chặn khớp mã (19/09/2026) — khớp mã nay chạy ở mọi kỳ
   *  để tab [Kích hoạt bảo hành] có HÃNG của từng dòng. Xem `MOC_GIA_VON`. */
  async kyCoGiaVon(ky) {
    return kyCoGiaVon(ky);
  }

  /** TÊN CŨ của hàm ngay trên — giữ lại có chủ đích, không phải sót.
   *
   *  Hai Worker build SONG SONG khi merge (bẫy số 4 — ROADMAP.md), nên giữa
   *  hai lượt deploy sẽ có một khoảng bản Gateway CŨ gọi Engine MỚI. Bản
   *  Gateway cũ hỏi đúng cái tên này; bỏ nó đi là mọi lượt mở bảng đơn trong
   *  khoảng ấy nổ 503 chứ không phải chạy chậm hơn một chút.
   *
   *  Nó trả về cùng một câu trả lời như `kyCoGiaVon` — vì với bản Gateway cũ,
   *  "có khớp mã" và "có giá vốn" vẫn là một. Xoá được sau khi Gateway mới đã
   *  chạy ổn định. */
  async kyCoKhopMa(ky) {
    return kyCoGiaVon(ky);
  }

  /** Tập mã bảng giá cần hỏi Min theo ngày cho một kỳ.
   *
   *  Gateway gọi hàm này TRƯỚC `POST /api/min-ngay` — hợp đồng bên đó nhận
   *  một TẬP MÃ chứ không nhận "tất cả", và phép khớp tên → mã là luật nghiệp
   *  vụ nên nó ở Engine. */
  async maCanGiaVon(dongCuaKy, nguonTracking, ky) {
    return maCanGiaVon(dongCuaKy, nguonTracking, ky);
  }

  /** Điền CÁCH VIẾT cho danh sách mã của màn gán tay.
   *
   *  Gateway đã có sẵn `board` trong tay và chỉ cần thêm một chuỗi cho mỗi
   *  mục, nên trông như nó tự tính được. Nó KHÔNG được tự tính: phép quyết
   *  "chuỗi này có phải một cách viết của chính mã ấy không" chạy trên
   *  `maHoa()` — đúng công thức khoá `inv/map`, một LUẬT KHỚP MÃ. Chép nó
   *  sang Gateway là dựng bản thứ hai của một công thức mà cả hệ thống đang
   *  dựa vào để không gán nhầm mặt hàng (LUẬT SỐ 1, và cùng lý do
   *  `khoaTenHang` cũng phải hỏi qua đây).
   *
   *  Nhận `{ ma, ten }` chứ không nhận cả `board`: bảng giá ~400 KB, mà thứ
   *  hàm này cần chỉ là hai chuỗi mỗi dòng — và danh sách ấy Gateway vốn
   *  đang dựng sẵn để trả cho trình duyệt. */
  async cachVietDsMa(ds) {
    if (!Array.isArray(ds)) return [];
    return ds.map((m) => {
      const ma = m && m.ma;
      const gia = { [ma]: { name: m && m.ten } };
      return Object.assign({}, m, { hien: cachVietMa(ma, gia) });
    });
  }

  /** Khoá `inv/map` của một câu tên hàng.
   *
   *  Gateway hỏi Engine thay vì tự tính: công thức khoá là một LUẬT KHỚP MÃ,
   *  và luật thì ở Engine (LUẬT SỐ 1). Gateway dùng nó để đối chiếu với khoá
   *  mà `POST /api/inv-map` của Tracking dội lại — hai bên lệch công thức thì
   *  lộ ra ngay ở lượt ghi đầu tiên, không phải lúc giá vốn đã sai. */
  async khoaTenHang(ten) {
    return khoaTenHang(ten);
  }

  /* ─────────── P5 — doanh số quy đổi + KPI theo line ───────────
   *
   * Hai hàm dưới đây lên TRƯỚC lượt Gateway gọi chúng (bẫy số 4). Lượt này
   * là lượt "lên trước"; Gateway nối vào ở lượt merge sau.
   */

  /** Hệ số và KPI đang áp cho một line trong một kỳ, đã hợp nhất mặc định
   *  với bản ghi đè riêng kỳ. Xem `kpi.mjs` cho luật hợp nhất theo TỪNG
   *  TRƯỜNG (đặt riêng KPI tháng 9 thì hệ số vẫn là mặc định).
   *
   *  Gateway gọi sau mỗi lượt GHI để dội lại đúng con số đang áp — màn hình
   *  không tự suy ra "vừa ghi thì chắc là bằng cái vừa gõ", vì luật hợp nhất
   *  là nghiệp vụ và nó ở đây (LUẬT SỐ 1). */
  async hanhKpi(bangKpi, line, ky) {
    return hanhKpi(bangKpi, line, ky);
  }

  /** Bảng KPI có dùng được không — danh sách vấn đề, rỗng là dùng được.
   *
   *  Gateway gọi TRƯỚC một lượt ghi để từ chối một bộ số không dùng được
   *  ngay tại cửa, thay vì để nó nằm trên Firebase rồi mỗi lượt đọc lại phải
   *  bỏ qua. Luật "thế nào là hợp lệ" chỉ có MỘT bản, ở đây. */
  async kiemBangKpi(bang) {
    return kiemBangKpi(bang);
  }

  /** Bộ số KPI / hệ số quy đổi MẶC ĐỊNH chủ dự án chốt 12/09/2026.
   *
   *  Có hàm này để nạp lượt đầu KHÔNG cần khoá service account trên máy ai
   *  cả: Gateway đã giữ `FB_SA_EMAIL`/`FB_SA_KEY` làm Secret, nên nó hỏi
   *  Engine bộ số rồi tự ghi. Trước đó việc nạp bắt buộc phải chạy
   *  `bin/nap-kpi.mjs` dưới máy, tức phải tải khoá riêng về — và chủ dự án
   *  không clone repo trên máy.
   *
   *  Bộ số ở ĐÂY chứ không chép sang Gateway: nó là một quyết định nghiệp vụ
   *  (mục tiêu kinh doanh của từng line), và `kiemBangKpi()` cùng `kiem/kpi.js`
   *  đang canh đúng bản này. Hai bản là hai bản trôi khỏi nhau, mà chỗ trôi ở
   *  đây là mục tiêu của cả công ty lệch đi một cách không ai thấy.
   *
   *  Trả BẢN SAO, không trả chính hằng số: RPC qua Service Binding tuần tự
   *  hoá rồi mới gửi nên bên kia không chạm được vào nó, nhưng một lượt gọi
   *  trong cùng tiến trình (bộ kiểm) thì chạm được — và một bài kiểm sửa
   *  nhầm hằng số sẽ làm bài kế tiếp hỏng theo cách rất khó lần. */
  async bangKpiHatGiong() {
    return JSON.parse(JSON.stringify(BANG_KPI_HAT_GIONG));
  }

  /** Cây `bc/ky` một kỳ + bảng line → doanh số theo LINE × TỪNG NGÀY, kèm
   *  tổng của từng line.
   *
   *  Nguyên liệu của vế "tính tới hôm nay" ở hai cột so sánh — xem
   *  `gopLineTheoNgay` bên `line.mjs` cho toàn bộ lý do.
   *
   *  Gateway gọi hàm này THAY CHO `gopTheoLine` ở đường đọc kỳ mốc, nhưng
   *  phải có đường LÙI về `gopTheoLine` khi nó ném: giữa hai lượt deploy
   *  song song (bẫy số 4) một Gateway bản mới sẽ gặp Engine bản cũ chưa có
   *  hàm này. Lùi về thì hai cột mất vế MTD trong ít phút — đúng hành vi cũ,
   *  không phải một con số sai. */
  async gopLineTheoNgay(cayKy, bangLine) {
    return gopLineTheoNgay(cayKy, bangLine);
  }

  /** Bảng đơn hàng của một line → các khối ô để ghi sang Google Sheet.
   *
   *  Gateway KHÔNG tự dựng ma trận này, và trình duyệt lại càng không: bố
   *  cục cột, phép chia 1.000, và luật "chỉ dòng đầu của đơn mang ngày/số
   *  BH/khách" đều là luật nghiệp vụ (LUẬT SỐ 1). Gateway nhận khối đã xong
   *  rồi mang đi — xem `src/sheet.js`.
   *
   *  Ném khi vượt trần dòng. Để nó ném: đẩy sang Sheet một tháng thiếu dòng
   *  mà trên Sheet không có gì báo là thiếu thì tệ hơn hẳn một lượt đẩy hỏng
   *  có câu lỗi. */
  async dungKhoiSheet(bang) {
    return dungKhoiSheet(bang);
  }

  /* ─────────── Kích hoạt bảo hành (19/09/2026) ───────────
   *
   * Bốn hàm dưới đây lên TRƯỚC lượt Gateway gọi chúng (bẫy số 4 —
   * ROADMAP.md: hai Worker build SONG SONG khi merge, nên hàm Engine phải
   * có mặt ở một lượt merge riêng trước đó). Lượt này là lượt "lên trước".
   */

  /** Bảng đơn đã dựng + quyết định kích hoạt + hướng dẫn thô → mọi thứ tab
   *  [Kích hoạt bảo hành] cần, chia sẵn theo mười hãng. Xem `bao-hanh.mjs`.
   *
   *  GỘP hướng dẫn vào cùng một lượt gọi thay vì mở một hàm thứ hai: Gateway
   *  đọc cả hai nhánh trong cùng một lượt mở màn hình, và một RPC nữa qua
   *  Service Binding cho đúng một phép dọn dữ liệu là trả giá cho không.
   *
   *  `huongDanTho` là nhánh `bc/quyetdinh/bao-hanh` NGUYÊN BẢN — thứ người
   *  sửa được thẳng trên Firebase Console. Engine dọn nó (`donHuongDan`), vì
   *  "một hướng dẫn trông như thế nào" là luật, và luật thì ở đây. */
  async dsKichHoatBaoHanh(bang, quyetDinhKichHoat, huongDanTho) {
    const ds = dsKichHoat(bang, quyetDinhKichHoat);
    const tho = huongDanTho && typeof huongDanTho === "object" ? huongDanTho : {};
    const huong_dan = {};
    for (const h of HANG_BAO_HANH) huong_dan[h] = donHuongDan(tho[h]);
    /* `xuat_excel` (27/09/2026): hãng nào có nút xuất, kèm danh sách model
       không kích hoạt hàng loạt của hãng ấy. Màn hình vẽ nút theo đúng khoá
       của đối tượng này — nó không tự biết hãng nào có form. */
    const xuat_excel = ganLoaiTruXuat(ds, tho);
    return { ...ds, huong_dan, xuat_excel };
  }

  /** Xuất Excel theo form hãng (27/09/2026): bảng đơn đã dựng + quyết định
   *  kích hoạt + nhánh `model_loai_tru` thô của hãng → ma trận ô, cộng danh
   *  sách khoá dòng Gateway phải tick ngay sau đó.
   *
   *  Dựng lại danh sách bằng CHÍNH `dsKichHoat` chứ không nhận danh sách từ
   *  trình duyệt: dòng nào được xuất và được tick là quyết định của máy chủ,
   *  trên dữ liệu máy chủ vừa đọc — không phải của một danh sách ai đó gửi
   *  lên. Trả `null` nếu hãng không có form xuất. */
  async xuatExcelBaoHanh(bang, quyetDinhKichHoat, loaiTruTho, hang, ms) {
    const ten = hangXuatExcel(hang);
    if (!ten) return null;
    const ds = dsKichHoat(bang, quyetDinhKichHoat);
    return dongXuatExcel(ds.hang[ten].chua, ten, donModelLoaiTru(loaiTruTho), ms);
  }

  /** Danh sách model loại trừ người gõ → bản đã dọn để ghi. `null` nếu hãng
   *  không có form xuất; `{ loi }` nếu vượt trần. */
  async chuanHoaModelLoaiTru(hang, tho) {
    const ten = hangXuatExcel(hang);
    if (!ten) return null;
    return { hang: ten, ...chuanHoaDsModel(tho) };
  }

  /** Mười hãng có cổng kích hoạt bảo hành, đúng thứ tự tab con.
   *
   *  Gateway hỏi thay vì khai lại: danh sách hãng là một quyết định nghiệp
   *  vụ, và hai bản là hai bản trôi khỏi nhau — chỗ trôi ở đây là một hãng
   *  ghi được dữ liệu mà không tab nào hiện ra. */
  async hangBaoHanh() {
    return { thu_tu: HANG_BAO_HANH.slice(), buoc_toi_da: BUOC_TOI_DA };
  }

  /** Tên hãng CHÍNH THỨC của một chuỗi, `null` nếu không thuộc mười hãng.
   *
   *  Gateway gọi ở MỌI đường ghi, trước khi chạm Firebase: khoá nhánh phải
   *  là tên chính thức, không phải chuỗi trình duyệt gửi lên. Một cách viết
   *  thứ hai của cùng một hãng là hai nhánh dữ liệu cho cùng một thứ, và
   *  người dùng chỉ thấy một nửa hướng dẫn mình vừa gõ. */
  async chuanHoaHangBaoHanh(s) {
    return hangChinhThuc(s);
  }

  /** Số thứ tự cho một bước MỚI thêm vào cuối danh sách hướng dẫn. */
  async thuTuBuocTiepTheo(buoc) {
    return thuTuTiepTheo(buoc);
  }

  /** Hai bảng đơn (tháng đang xem, cùng kỳ năm trước) → cơ cấu ngành hàng ×
   *  hãng, đã gộp sẵn thành đúng những cột phải vẽ. Xem `co-cau.mjs`.
   *
   *  Lên TRƯỚC lượt Gateway gọi nó (bẫy số 4 — ROADMAP.md).
   *
   *  NHẬN CẢ HAI THÁNG trong một lượt, không phải gọi hai lần rồi ghép bên
   *  Gateway: danh sách tám ngành và danh sách hãng của từng ngành phải chốt
   *  MỘT LẦN cho cả hai, không thì hai cột đứng cạnh nhau nói về hai trục
   *  khác nhau và mảng cùng màu lại là hai hãng khác nhau.
   *
   *  `bangTruoc` vắng mặt là hợp lệ — kỳ đó chưa nạp sổ. Trả `co_ky_truoc:
   *  false` để màn hình nói thẳng, thay vì vẽ một cột cao 0 trông như "năm
   *  ngoái không bán gì". */
  async coCauNganhHang(bangNay, bangTruoc) {
    return coCauNganhHang(bangNay, bangTruoc);
  }

  /** Ba hằng bố cục Sheet, để Gateway phủ định dạng đúng cột mà không khai
   *  lại một bản thứ hai — hai bản là hai bản trôi khỏi nhau, và chỗ trôi ở
   *  đây là cột tiền mất định dạng hoặc cột ngày hiện ra số 46235. */
  async boCucSheet() {
    return { cot_ngay: COT_NGAY, cot_tien: COT_TIEN.slice(), hang_dau: HANG_DAU };
  }

  /** Gateway phải tra những gì bên CRM cho một kỳ — xem `doi-chieu-crm.mjs`.
   *  Nhận `bc/dong/<kỳ>` hoặc danh sách khoá của nó (lượt đọc nông).
   *
   *  ĐẶT LÊN TRƯỚC lượt merge có Gateway gọi nó (bẫy số 4 — ROADMAP.md). */
  async keHoachCrm(dongHoacKhoa, ky) {
    return keHoachCrm(dongHoacKhoa, ky);
  }

  /** Đặt cờ đối chiếu CRM lên bảng đơn đã dựng xong. Không đổi con số nào
   *  của bảng — chỉ thêm `crm` lên đơn, dòng và bảng. */
  async doiChieuCrm(bang, crm, ky, tuyChon) {
    return doiChieuCrm(bang, crm, ky, tuyChon);
  }
}
