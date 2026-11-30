/* HÀNG CHỜ DUYỆT — chủ dự án chốt 28/11/2026.
 *
 * ── VÌ SAO ──
 *
 * Bảng đơn đã có đủ công cụ sửa TẠI CHỖ: bấm ô Mã để gán mã, bấm ô Hãng để
 * phân loại, sửa ô Giá nhập. Nhưng việc cần làm nằm rải trên tab của từng
 * line, từng tháng — chủ dự án phải đi tìm từng ô trống mới biết còn gì chưa
 * xong. Màn Chờ duyệt gom tất cả về MỘT chỗ, mỗi ngày sau lượt nhập sổ tự
 * động, kèm một gợi ý sẵn để chỉ còn bấm "Duyệt".
 *
 * ── GỢI Ý KHÔNG PHẢI KHỚP TỰ ĐỘNG ──
 *
 * CLAUDE.md cấm máy đoán mã. Chủ dự án duyệt 28/11/2026 một ngoại lệ HẸP:
 * máy được ĐỀ XUẤT mã trên màn Chờ duyệt, nhưng KHÔNG BAO GIỜ tự ghi. Một gợi
 * ý chỉ thành quyết định khi người bấm Duyệt, và lượt bấm ấy đi đúng đường
 * gán tay (`POST /api/gan-ma` → `inv/map` của Tracking). Hai cách khớp tự
 * động của `khop-ma.mjs` KHÔNG đổi một chữ nào.
 *
 * Kỷ luật biên từ GIỮ NGUYÊN cho gợi ý: so TRỌN từ, không bao giờ so chuỗi
 * con. "65C6KS" không gợi ý ra "65C6K" — hai model khác nhau, và một gợi ý
 * sai mà người duyệt vội thì vẫn là sai tiền.
 *
 * ── BA NHÓM ──
 *
 *   gan_ma     tên hàng CHƯA có mã, chưa ai nói "bỏ qua" — gom theo TÊN
 *              (gán một tên là xong mọi dòng mang tên ấy, ở mọi kỳ)
 *   phan_loai  tên hàng KHÔNG có mã (người đã bấm "bỏ qua") mà còn thiếu
 *              hãng hoặc ngành — gom theo TÊN
 *   gia_nhap   từng DÒNG có mã mà giá nhập chưa ổn: lệch với CRM, sổ thiếu
 *              mà CRM có, hoặc cả hai đều thiếu — quyết định về một dòng.
 *              Thêm 28/11/2026: dòng BÁN TRẢ LẠI không tìm được đơn gốc
 *              (`loai: "btl"`) — cần giá nhập của đơn gốc để trừ đúng phần
 *              lãi; gợi ý giá mua MISA gần nhất trước ngày trả (`btl.mjs`).
 *              Thêm 28/11/2026 (lượt 2): dòng tên đã "Bỏ qua" cũng vào đây
 *              khi thiếu giá — `bo_qua: true`. Phí giao/lắp thì người gõ 0.
 *
 * Không nhóm nào chứa tên, SĐT, địa chỉ khách: bảng đơn đầu vào có, đầu ra
 * thì không (CLAUDE.md — `bc/khach` đóng với mọi vai).
 */
import { catTu, quyAlias, cachVietMa, khoaTenHang } from "./khop-ma.mjs";
import { mucPhanLoai } from "./phan-loai.mjs";
import { chiMucGiaMua, timGiaMua } from "./so-mua.mjs";

const laObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/* Một "từ model": đủ dài, có cả chữ lẫn số. Số trần ("500", "2024") và mấy
 * từ ngắn ("4K") gặp ở quá nhiều mặt hàng — đem làm gợi ý là gợi ý nhiễu. */
const laTuModel = (t) => t.length >= 3 && /[0-9]/.test(t) && /[A-Z]/.test(t);

/** Chỉ mục gợi ý mã: từ model → tập MÃ CHÍNH có từ ấy trong mã, tên hay
 *  alt. Thêm DẠNG VIẾT LIỀN của nhãn ngắn (2–3 từ) để "GR-X257BG" trên bảng
 *  giá gặp được "GRX257BG" trên sổ — vẫn là so trọn từ, chỉ là thêm một cách
 *  viết của CÙNG một nhãn.
 *
 *  Ném lỗi khi bảng giá rỗng — cùng kỷ luật `dungBoKhop`: một chỉ mục rỗng
 *  đọc lên thành "không mặt hàng nào có gợi ý", tức một kết luận nghiệp vụ
 *  thay cho một sự cố mạng. */
export function dungChiMucGoiY(nguon) {
  const n = laObj(nguon) ? nguon : {};
  const board = n.board;
  if (!laObj(board) || !Object.keys(board).length)
    throw new Error("cho-duyet: bảng giá Tracking rỗng hoặc sai kiểu");
  const alias = laObj(n.alias) ? n.alias : {};

  const chiMuc = new Map();
  const them = (k, ma) => {
    if (!chiMuc.has(k)) chiMuc.set(k, new Set());
    chiMuc.get(k).add(ma);
  };
  for (const k of Object.keys(board)) {
    const row = board[k];
    if (!laObj(row)) continue;
    const chinh = quyAlias(k, alias);
    if (!laObj(board[chinh])) continue;
    const alt = Array.isArray(row.alt) ? row.alt : [];
    for (const nhan of [k, row.name, ...alt]) {
      const tu = catTu(nhan);
      for (const t of tu) if (laTuModel(t)) them(t, chinh);
      if (tu.length >= 2 && tu.length <= 3) {
        const lien = tu.join("");
        if (laTuModel(lien)) them(lien, chinh);
      }
    }
  }
  return { board, chiMuc };
}

/** Các khoá đem đi tra của một câu tên hàng: từ model, cộng dạng viết liền
 *  của 2–3 từ đứng cạnh nhau ("GR X257BG" → "GRX257BG"). */
function khoaCuaTen(ten) {
  const tu = catTu(ten);
  const khoa = new Set();
  for (const t of tu) if (laTuModel(t)) khoa.add(t);
  for (let n = 2; n <= 3; n++) {
    for (let i = 0; i + n <= tu.length; i++) {
      const lien = tu.slice(i, i + n).join("");
      if (laTuModel(lien)) khoa.add(lien);
    }
  }
  return { tu, khoa };
}

/** Gợi ý tối đa `toiDa` mã cho một câu tên hàng.
 *
 *  Điểm của một mã = Σ 1/(số mã cùng có khoá ấy) qua mọi khoá trùng. Một từ
 *  model chỉ MỘT mã có thì góp trọn 1 điểm; từ mà mười mã cùng có ("500L")
 *  chỉ góp 0,1. Trùng hãng trên tên cộng thêm 0,05 — đủ để tách hai mã bằng
 *  điểm, không đủ để tự nâng một mã lên "chắc".
 *
 *  `chac` = mã đầu có ít nhất một từ model CỦA RIÊNG NÓ (điểm ≥ 1) và bỏ xa
 *  mã thứ hai (gấp đôi điểm). Chỉ những gợi ý `chac` mới được nút "Duyệt
 *  hết" bấm hộ — vẫn là người bấm, nhưng không bắt bấm từng cái cho những ca
 *  rõ như ban ngày. */
export function goiYMa(ten, chiMucGoiY, toiDa = 3) {
  const { board, chiMuc } = chiMucGoiY;
  const { tu, khoa } = khoaCuaTen(ten);
  const coTu = new Set(tu);
  const diem = new Map(), cum = new Map();
  for (const k of khoa) {
    const ds = chiMuc.get(k);
    if (!ds) continue;
    const w = 1 / ds.size;
    for (const ma of ds) {
      diem.set(ma, (diem.get(ma) || 0) + w);
      if (!cum.has(ma)) cum.set(ma, []);
      cum.get(ma).push(k);
    }
  }
  for (const ma of diem.keys()) {
    const hang = catTu(board[ma] && board[ma].brand);
    if (hang.length && hang.every((t) => coTu.has(t))) diem.set(ma, diem.get(ma) + 0.05);
  }
  const goi_y = [...diem.entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, toiDa)
    .map(([ma, d]) => {
      const row = board[ma] || {};
      return {
        ma,
        ma_hien: cachVietMa(ma, board),
        ten: String(row.name || ma),
        hang: row.brand ?? null,
        nganh: row.category_label ?? null,
        diem: Math.round(d * 100) / 100,
        cum: cum.get(ma).sort(),
      };
    });
  const chac = goi_y.length > 0 && goi_y[0].diem >= 1
    && (goi_y.length === 1 || goi_y[1].diem <= goi_y[0].diem / 2);
  return { goi_y, chac };
}

/** Gợi ý hãng + ngành cho một câu tên KHÔNG có mã.
 *
 *  Chỉ chọn trong danh sách ĐÓNG của Tracking (`mucPhanLoai`) — không bao
 *  giờ đẻ ra một hãng mới (CLAUDE.md). Một giá trị được gợi ý khi nó xuất
 *  hiện TRỌN TỪ trong tên; nhiều giá trị cùng xuất hiện thì lấy cái dài nhất
 *  ("Máy giặt sấy" thắng "Máy giặt"), hai cái dài bằng nhau thì KHÔNG gợi ý
 *  — không chọn bừa. */
export function goiYPhanLoai(ten, muc) {
  const tu = catTu(ten);
  const chuoi = " " + tu.join(" ") + " ";
  const tim = (ds) => {
    const thay = [];
    for (const v of Array.isArray(ds) ? ds : []) {
      const t = catTu(v);
      if (t.length && chuoi.includes(" " + t.join(" ") + " ")) thay.push({ v, n: t.length });
    }
    if (!thay.length) return null;
    thay.sort((a, b) => b.n - a.n);
    if (thay.length > 1 && thay[1].n === thay[0].n) return null;
    return thay[0].v;
  };
  return { hang: tim(muc && muc.hang), nganh: tim(muc && muc.nganh) };
}

const tien = (v) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));
const cungGia = (a, b) => (a === null && b === null)
  || (a !== null && b !== null && Math.round(a * 100) === Math.round(b * 100));

/** Gom bảng đơn ĐÃ DỰNG XONG của một kỳ (tab [Tổng hợp], mọi lớp đã áp —
 *  khớp mã, giá nhập, sửa tay, phân loại tay, đối chiếu CRM) thành ba nhóm
 *  việc chờ duyệt.
 *
 *  `tuyChon.giu_gia` = `bc/quyetdinh/giu-gia/<kỳ>`: khoá dòng → { gia_so,
 *  gia_crm } — những dòng lệch CRM người đã bấm "Giữ giá sổ". Ẩn đúng khi
 *  HAI con số còn y như lúc bấm; một bên đổi là hỏi lại, vì người đã quyết
 *  trên hai con số cũ chứ không quyết trên con số mới. */
export function hangChoDuyet(bang, nguon, tuyChon) {
  const tc = laObj(tuyChon) ? tuyChon : {};
  const giuGia = laObj(tc.giu_gia) ? tc.giu_gia : {};
  const chiMuc = dungChiMucGoiY(nguon);
  const muc = mucPhanLoai(nguon);
  const chiMucMua = laObj(tc.gia_mua_gon) ? chiMucGiaMua(tc.gia_mua_gon, nguon) : null;
  const ngoaiPhamViGia = !!(bang && bang.tom_tat_ma && bang.tom_tat_ma.ngoai_pham_vi_gia_von);

  const ganMa = new Map(), phanLoai = new Map(), giaNhap = [];
  const gom = (bo, khoa, d, don, them) => {
    let o = bo.get(khoa);
    if (!o) {
      o = { ten: d.ma_san_pham, khoa, so_dong: 0, doanh_so: 0, line: new Set(), ...them };
      bo.set(khoa, o);
    }
    o.so_dong++;
    o.doanh_so += Number(d.tong_ban) || 0;
    if (don.line) o.line.add(don.line);
  };

  for (const ng of (bang && Array.isArray(bang.ngay) ? bang.ngay : [])) {
    for (const don of (Array.isArray(ng.don) ? ng.don : [])) {
      for (const d of (Array.isArray(don.dong) ? don.dong : [])) {
        /* Chiết khấu là phép trừ của cả đơn, phụ phí cố định là tiền công:
           không cái nào là mặt hàng để gán mã, phân loại hay đòi giá nhập. */
        if (d.la_chiet_khau || d.la_phu_phi_co_dinh) continue;
        /* Phiếu thu hồi (`btl.mjs`, 30/11/2026): số chép từ dòng gốc, không gán
           mã, không hỏi giá. Chưa khớp đơn gốc thì báo cáo phân tích nói ra. */
        if (d.la_thu_hoi) continue;

        if (!d.ma_bang_gia) {
          const khoa = d.khoa_ten || khoaTenHang(d.ma_san_pham);
          if (d.nguon_ma !== "bo-qua") {
            /* Chưa ai quyết mã: gán mã trước, giá nhập theo mã mà về. */
            gom(ganMa, khoa, d, don, { ly_do: d.ly_do_chua_ma || null });
            continue;
          }
          /* Phân loại hãng/ngành KHÔNG còn vào hàng chờ — chủ dự án chốt
             29/11/2026: không đụng doanh số, không gấp, và bản trước còn hỏi
             lại mãi một tên đã phân loại tay mà chỉ chọn MỘT trong hai ô (đòi
             đủ cả hãng lẫn ngành). Việc phân loại vẫn làm được ở tab line. */
          /* Tên đã "Bỏ qua" (không có trên bảng giá) VẪN cần giá nhập — chủ dự
             án chốt 28/11/2026. Bản trước dừng ở đây, nên dòng bỏ qua mà sổ
             mua MISA không có tên trùng để trống lợi nhuận mà không màn nào
             hỏi tới (đo tháng 11: 18 dòng — phí giao/lắp, giá treo, quạt
             trần…). Rơi xuống các luật giá bên dưới như mọi dòng có mã. */
        }

        /* BÁN TRẢ LẠI không tìm được đơn gốc (luật 28/11/2026): doanh số đã
           trừ, lợi nhuận chờ người cho giá nhập của đơn gốc. */
        if (d.la_btl && d.btl_can_gia_goc && (d.gia_nhap === null || d.gia_nhap === undefined) && d.khoa) {
          const r = chiMucMua ? timGiaMua(chiMucMua,
            { khoaTen: d.khoa_ten || khoaTenHang(d.ma_san_pham), ma: d.ma_bang_gia }, ng.ngay) : null;
          giaNhap.push({
            khoa: d.khoa, so_ct: don.so_ct, ngay: ng.ngay, line: don.line || null,
            ten: d.ma_san_pham, ma_hien: d.ma_hien || d.ma_bang_gia,
            sl: Number(d.so_luong) || 0, tong_ban: Number(d.tong_ban) || 0,
            loai: "btl", gia_so: null, gia_crm: null,
            ...(d.ma_bang_gia ? {} : { bo_qua: true }),
            goi_y: r ? { gia: r.gia, ngay: r.ngay, ncc: r.ncc } : null,
          });
          continue;
        }
        /* Đơn gốc đã bị trả, dòng BTL đã có giá, hay BTL không rõ tiền —
           không còn giá nhập nào để mà đòi ở đây. */
        if (d.btl_thong_bao || d.btl_trang_thai || !d.khoa) continue;
        /* Giá đã SỬA TAY là người đã quyết — kể cả khi khác giá CRM (chủ dự
           án 29/11/2026: "CRM nhập sai"). Bản trước vẫn so với CRM nên dòng
           vừa bấm "Lưu giá này" lại hiện ra sau F5. */
        if (d.nguon_gia === "sua-tay") continue;
        const c = d.crm && d.crm.gia_nhap;
        const giaSo = tien(d.gia_nhap);
        let muc_ = null;
        if (c && c.tt === "lech") {
          const gs = tien(c.report), gc = tien(c.crm);
          const g = giuGia[d.khoa];
          if (laObj(g) && cungGia(tien(g.gia_so), gs) && cungGia(tien(g.gia_crm), gc)) continue;
          muc_ = { loai: "lech", gia_so: gs, gia_crm: gc };
        } else if (giaSo === null && c && c.tt === "thieu" && tien(c.crm) !== null) {
          muc_ = { loai: "so-thieu", gia_so: null, gia_crm: tien(c.crm) };
        } else if (giaSo === null && !ngoaiPhamViGia) {
          muc_ = { loai: "thieu", gia_so: null, gia_crm: null, ly_do: d.ly_do_chua_gia || null };
        }
        if (!muc_) continue;
        /* Giá CRM dưới 20% đơn giá bán gần như chắc là gõ nhầm (gặp thật
           28/11/2026: tivi 43 inch khai giá nhập 1.000 đ). Vẫn hiện, nhưng
           gắn cờ để nút "Lấy giá CRM" không phải nút chính. */
        const donGiaBan = (Number(d.tong_ban) || 0) / (Number(d.so_luong) || 1);
        if (muc_.gia_crm !== null && donGiaBan > 0 && muc_.gia_crm < 0.2 * donGiaBan) muc_.crm_bat_thuong = true;
        giaNhap.push({
          khoa: d.khoa, so_ct: don.so_ct, ngay: ng.ngay, line: don.line || null,
          ten: d.ma_san_pham, ma_hien: d.ma_hien || d.ma_bang_gia,
          sl: Number(d.so_luong) || 0, tong_ban: Number(d.tong_ban) || 0,
          ...(d.ma_bang_gia ? {} : { bo_qua: true }),
          ...muc_,
        });
      }
    }
  }

  const raMang = (bo) => [...bo.values()]
    .map((o) => ({ ...o, line: [...o.line].sort() }))
    .sort((a, b) => b.doanh_so - a.doanh_so || (a.ten < b.ten ? -1 : 1));

  const gan_ma = raMang(ganMa).map((o) => ({ ...o, ...goiYMa(o.ten, chiMuc) }));
  const phan_loai = raMang(phanLoai).map((o) => ({ ...o, goi_y: goiYPhanLoai(o.ten, muc) }));

  /* Dòng giá nhập xếp theo TIỀN LỆCH (|sổ − CRM| × SL): một chiếc tủ lạnh
     lệch 2 triệu đáng nhìn trước mười cái giá treo lệch 5 nghìn. Dòng thiếu
     giá xếp theo doanh số của nó. */
  const nang = (x) => (x.loai === "lech"
    ? Math.abs((x.gia_so || 0) - (x.gia_crm || 0)) * (x.sl || 1)
    : Math.abs(x.tong_ban));
  giaNhap.sort((a, b) => nang(b) - nang(a) || (a.so_ct < b.so_ct ? -1 : 1));

  const tong = (ds) => ds.reduce((s, x) => s + Math.abs(Number(x.doanh_so ?? x.tong_ban) || 0), 0);
  return {
    ky: tc.ky || null,
    gan_ma, phan_loai, gia_nhap: giaNhap,
    dem: {
      gan_ma: gan_ma.length,
      gan_ma_chac: gan_ma.filter((x) => x.chac).length,
      phan_loai: phan_loai.length,
      phan_loai_co_goi_y: phan_loai.filter((x) => x.goi_y.hang || x.goi_y.nganh).length,
      gia_nhap: giaNhap.length,
      gia_nhap_lech: giaNhap.filter((x) => x.loai === "lech").length,
      gia_nhap_btl: giaNhap.filter((x) => x.loai === "btl").length,
      tong: gan_ma.length + giaNhap.length,
      doanh_so_anh_huong: Math.round(tong(gan_ma) + tong(giaNhap)),
    },
  };
}
