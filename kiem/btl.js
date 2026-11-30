/* CHỨNG TỪ BÁN TRẢ LẠI (engine/src/btl.mjs).
 *
 * Năm thứ bộ này canh, xếp theo mức đắt nếu hỏng:
 *
 *  A. TRỪ SAI CHỖ. Luật 28/11/2026: đơn gốc GIỮ NGUYÊN ở ngày bán (nó đã
 *     được tính rồi), dòng trả lại trừ ở ngày trả — doanh số −tiền, lợi
 *     nhuận = −(lãi của đơn gốc), giá nhập tra theo NGÀY BÁN GỐC chứ không
 *     theo ngày trả. Cả kỳ vẫn chỉ trừ ĐÚNG MỘT lần. (Luật cũ 12/09/2026 —
 *     "hai dòng về 0" — đã thay.)
 *
 *  B. KHÔNG TRỪ LẦN NÀO. Đơn gốc ở tháng khác thì doanh số đã tính ở tháng
 *     ấy, và lượt này là lần trừ DUY NHẤT. Bỏ qua là một lượt trả hàng không
 *     bao giờ được trừ — đúng hành vi của bản trước file này.
 *
 *  C. GHÉP NHẦM MÓN. Một khách mua ba món rồi trả một món là chuyện thường.
 *     Ghép theo mỗi khách là trả nhầm món, trừ nhầm tiền, và không ai thấy.
 *
 *  D. TRẢ HÀNG LÀM TĂNG LÃI. Số lượng −1 chạy vào `tổng bán − giá vốn × SL`.
 *     Nếu không truy ra được số tiền mà vẫn áp công thức ấy, kết quả là một
 *     số DƯƠNG: mỗi lượt trả hàng đẩy lợi nhuận lên.
 *
 *  E. HAI TAB HAI CON SỐ. Phép ghép chạy trên TOÀN kỳ chứ không trên bảng đã
 *     lọc line — nếu không, đơn gốc của line A và chứng từ BTL của line B chỉ
 *     tìm thấy nhau ở tab Tổng hợp.
 */
const path = require('path');
const { ok, xong } = require('./khung');
const GOC = path.resolve(__dirname, '..');

(async () => {
  const B = await import('file://' + path.join(GOC, 'engine/src/btl.mjs'));
  const D = await import('file://' + path.join(GOC, 'engine/src/dong-hang.mjs'));
  const S = await import('file://' + path.join(GOC, 'engine/src/sua-tay.mjs'));
  const K = await import('file://' + path.join(GOC, 'engine/src/khop-ma.mjs'));

  const BANG_LINE = { thu_tu: ['Nội thành', 'Ngoại thành'],
    cua_ten: { 'Đức Hiệp': 'Nội thành', 'Minh Tâm': 'Ngoại thành' } };

  const dg = (o) => ({ ngay: o.ngay, so_ct: o.ct, ten_hang: o.ten,
    so_luong: o.sl ?? 1, don_gia: o.dg ?? 0, doanh_so: o.ds ?? 0,
    chiet_khau: 0, nhan_vien: o.nv || 'Đức Hiệp', imei: null });

  /** Cây dòng + cây khách của một kỳ, khai bằng một danh sách cho gọn. */
  function ky(ds) {
    const dong = {}, khach = {};
    const dem = new Map();
    for (const o of ds) {
      const lan = (dem.get(o.ct + '\x1f' + o.ten) || 0) + 1;
      dem.set(o.ct + '\x1f' + o.ten, lan);
      dong[D.khoaDong(o.ct, o.ten, lan)] = dg(o);
      if (o.khach || o.dt)
        khach[D.deKhoa(o.ct)] = { ten: o.khach || '', dien_thoai: o.dt || '', dia_chi: '' };
    }
    return { dong, khach };
  }

  const moiDong = (b) => {
    const r = [];
    for (const ng of b.ngay) for (const don of ng.don) for (const d of don.dong) r.push(d);
    return r;
  };
  /** Dựng bảng đúng thứ tự thật của Engine: dựng → BTL → (giá vốn) → sửa tay. */
  const ve = (k, line) => {
    const ghep = B.ghepBTL(k.dong, k.khach);
    const b = D.dungBangDon(B.ganNguoiBanGocBTL(k.dong, ghep), k.khach, BANG_LINE, line || null);
    B.apDungBTL(b, ghep);
    return b;
  };
  const timTheoCt = (b, ct) => moiDong(b).filter((d) => String(d.khoa || '').startsWith(ct + '|'));

  /* ─────────── 1. Nhận dạng chứng từ ─────────── */

  console.log('\n1) Nhận dạng chứng từ bán trả lại');
  {
    ok('BTL là bán trả lại', B.laChungTuBTL('BTL123'), true);
    ok('thường hoá vẫn nhận', B.laChungTuBTL('btl123'), true);
    ok('BH không phải', B.laChungTuBTL('BH74228'), false);
    /* Nhận theo TIỀN TỐ, không theo "có chứa": một chứng từ bán hàng mang
       chữ BTL ở giữa số không phải một lượt trả hàng. */
    ok('BTL ở giữa số KHÔNG tính', B.laChungTuBTL('BH-BTL-9'), false);
    ok('rỗng không tính', B.laChungTuBTL(''), false);
    ok('null không nổ', B.laChungTuBTL(null), false);
  }

  /* ─────────── 2. Ghép được — hai dòng thông báo ─────────── */

  console.log('\n2) Đơn gốc NẰM TRONG kỳ — gốc GIỮ NGUYÊN, dòng trả lại trừ đúng lãi gốc (28/11/2026)');
  {
    const k = ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
    ]);
    const b = ve(k);
    const goc = timTheoCt(b, 'BH1')[0];
    const tra = timTheoCt(b, 'BTL1')[0];

    ok('dòng gốc GIỮ số lượng (đã tính ở ngày bán)', goc.so_luong, 1);
    ok('dòng gốc GIỮ tiền', goc.tong_ban, 9000000);
    ok('dòng trả lại SL −1', tra.so_luong, -1);
    ok('dòng trả lại trừ đúng tiền khách được trả', tra.tong_ban, -9000000);
    ok('dòng trả lại nhớ NGÀY BÁN GỐC để tra giá nhập', tra.btl_ngay_goc, '2026-09-02');
    ok('không còn cặp "thông báo" về 0', [goc.btl_thong_bao, tra.btl_thong_bao], [undefined, undefined]);
    ok('dòng gốc trỏ sang chứng từ trả lại', goc.btl_doi_ct, 'BTL1');
    ok('dòng trả lại trỏ về chứng từ gốc', tra.btl_doi_ct, 'BH1');
    ok('chỉ dòng BTL mang cờ la_btl', [goc.la_btl, tra.la_btl], [false, true]);
    ok('bản kê đếm đúng một cặp', b.tom_tat_btl.khop, 1);

    S.apDungSuaTay(b, {});
    ok('doanh số cả kỳ: +9tr rồi −9tr = 0, KHÔNG trừ hai lần', b.tom_tat.doanh_so, 0);

    /* Giá nhập tra theo NGÀY BÁN GỐC: ngày 02/09 giá 7tr, ngày trả 09/09 giá
       8tr. Dùng giá ngày trả là nhả ra 1tr lãi không có thật. */
    goc.ma_bang_gia = 'TCL65C6K'; tra.ma_bang_gia = 'TCL65C6K';
    K.dienGiaNhap(b, { currency_unit: 'VND_THOUSAND', records: [
      { product_code: 'TCL65C6K', effective_date: '2026-09-02', min_price: 7000, min_sources: [] },
      { product_code: 'TCL65C6K', effective_date: '2026-09-09', min_price: 8000, min_sources: [] },
    ], errors: [] });
    ok('dòng trả lại lấy giá nhập NGÀY BÁN GỐC (7tr), không phải ngày trả (8tr)', tra.gia_nhap, 7000000);
    S.apDungSuaTay(b, {});
    ok('lợi nhuận: gốc +2tr, dòng trả −2tr — nhả đúng phần lãi gốc', [goc.loi_nhuan, tra.loi_nhuan], [2000000, -2000000]);
    ok('lượt trả hàng KHÔNG bị bôi đỏ như dòng lỗ', tra.la_lo, false);
  }

  console.log('\n2b) Không ghép được đơn gốc — KHÔNG tra giá ngày trả, chờ duyệt');
  {
    const b = ve(ky([
      { ngay: '2026-09-09', ct: 'BTL9', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 0,
        khach: 'Anh Lạ', dt: '0911222333' },
    ]));
    const tra = timTheoCt(b, 'BTL9')[0];
    tra.ma_bang_gia = 'TCL65C6K';
    ok('đánh dấu cần giá nhập của đơn gốc', tra.btl_can_gia_goc, true);
    K.dienGiaNhap(b, { currency_unit: 'VND_THOUSAND', records: [
      { product_code: 'TCL65C6K', effective_date: '2026-09-09', min_price: 8000, min_sources: [] },
    ], errors: [] });
    ok('KHÔNG lấy giá ngày trả', tra.gia_nhap ?? null, null);
    ok('lý do nói rõ', tra.ly_do_chua_gia, 'btl-chua-ro-don-goc');
    S.apDungSuaTay(b, {});
    ok('doanh số vẫn trừ', b.tom_tat.doanh_so, -9000000);
    ok('lợi nhuận để trống, không bịa', tra.loi_nhuan, null);
  }

  /* ─────────── 3. Không ghép được — trừ đúng một lần ─────────── */

  console.log('\n3) Đơn gốc Ở THÁNG KHÁC — dòng trả lại mang số lượng −1');
  {
    const k = ky([
      { ngay: '2026-09-09', ct: 'BTL2', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
    ]);
    const b = ve(k);
    const tra = timTheoCt(b, 'BTL2')[0];

    ok('số lượng −1', tra.so_luong, -1);
    /* B — sổ ghi 0 đồng ở cột Doanh số bán nhưng vẫn giữ ĐƠN GIÁ. Đó là con
       số khách đã trả, và là con số phải trừ. */
    ok('tổng bán mang dấu âm, lấy từ đơn giá', tra.tong_ban, -9000000);
    ok('trạng thái là không khớp', tra.btl_trang_thai, 'khong-khop');

    S.apDungSuaTay(b, {});
    ok('doanh số cả kỳ âm đúng một lần', b.tom_tat.doanh_so, -9000000);

    /* Lợi nhuận: `−9tr − 7tr×(−1)` = `−2tr`, đúng phần lãi phải nhả lại. */
    tra.gia_nhap = 7000000;
    S.apDungSuaTay(b, {});
    ok('lợi nhuận = −(lãi đã ăn), không phải số dương', tra.loi_nhuan, -2000000);
  }

  /* ─────────── 4. Không truy ra được tiền ─────────── */

  console.log('\n4) Không truy ra được số tiền — KHÔNG bịa, và KHÔNG làm tăng lãi');
  {
    const k = ky([
      { ngay: '2026-09-09', ct: 'BTL3', ten: 'Tivi TCL 65C6K', dg: 0, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
    ]);
    const b = ve(k);
    const tra = timTheoCt(b, 'BTL3')[0];

    ok('trạng thái nói rõ là chưa rõ tiền', tra.btl_trang_thai, 'khong-ro-tien');
    ok('có cờ để màn hình bôi đỏ', tra.btl_chua_ro_tien, true);
    ok('KHÔNG bịa ra một khoản trừ', tra.tong_ban, 0);
    ok('bản kê đếm riêng', b.tom_tat_btl.khong_ro_tien, 1);

    /* D — TRẢ HÀNG LÀM TĂNG LÃI. Có giá vốn mà áp công thức chung thì ra
       `0 − 7tr×(−1)` = `+7tr`. Phải để trống, và đơn phải nói là thiếu. */
    tra.gia_nhap = 7000000;
    S.apDungSuaTay(b, {});
    ok('lợi nhuận dòng để TRỐNG, không phải số dương', tra.loi_nhuan, null);
    ok('lợi nhuận của đơn cũng để trống', b.ngay[0].don[0].loi_nhuan, null);
  }

  /* ─────────── 5. Điều kiện ghép — ba thứ, không "gần đúng" ─────────── */

  console.log('\n5) Ghép chỉ khi cùng khách, cùng tên hàng, và bán trước ngày trả');
  {
    /* C — GHÉP NHẦM MÓN. */
    const khacMon = ve(ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tủ lạnh Sharp', dg: 5000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
    ]));
    ok('khác TÊN HÀNG thì KHÔNG ghép', khacMon.tom_tat_btl.khop, 0);
    ok('  · dòng gốc giữ nguyên doanh số', timTheoCt(khacMon, 'BH1')[0].tong_ban, 9000000);

    const khacKhach = ve(ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 0,
        khach: 'Anh Long', dt: '0912000111' },
    ]));
    ok('khác KHÁCH thì KHÔNG ghép', khacKhach.tom_tat_btl.khop, 0);

    const banSau = ve(ky([
      { ngay: '2026-09-20', ct: 'BH1', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
    ]));
    ok('đơn bán SAU ngày trả thì KHÔNG ghép', banSau.tom_tat_btl.khop, 0);

    const cungNgay = ve(ky([
      { ngay: '2026-09-09', ct: 'BH1', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi TCL 65C6K', dg: 9000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
    ]));
    ok('mua rồi trả TRONG NGÀY vẫn ghép', cungNgay.tom_tat_btl.khop, 1);
  }

  /* ─────────── 6. Nhận khách ─────────── */

  console.log('\n6) Nhận khách — số điện thoại trước, tên là lựa chọn sau');
  {
    const khacCachViet = ve(ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988 456 479' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi', dg: 9000000, ds: 0,
        khach: 'chị nga', dt: '+84988456479' },
    ]));
    ok('cùng SĐT viết khác kiểu vẫn là một người', khacCachViet.tom_tat_btl.khop, 1);

    const khongSdt = ve(ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi', dg: 9000000, ds: 9000000, khach: 'Chị Nga' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi', dg: 9000000, ds: 0, khach: 'Chị  NGA' },
    ]));
    ok('không có SĐT thì ghép theo tên, bỏ qua hoa/thường và khoảng trắng',
      khongSdt.tom_tat_btl.khop, 1);

    /* Ô SĐT rác ("0", "123") không được biến thành một khoá nhận dạng — nó sẽ
       gộp mọi khách có cùng ô rác ấy thành một người. */
    const sdtRac = ve(ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '123' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi', dg: 9000000, ds: 0,
        khach: 'Anh Long', dt: '123' },
    ]));
    ok('ô SĐT quá ngắn KHÔNG được dùng làm khoá', sdtRac.tom_tat_btl.khop, 0);

    const khongTenKhongSdt = ve(ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi', dg: 9000000, ds: 9000000 },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi', dg: 9000000, ds: 0 },
    ]));
    ok('không có gì để nhận khách thì KHÔNG ghép bừa', khongTenKhongSdt.tom_tat_btl.khop, 0);
  }

  /* ─────────── 7. Một dòng gốc chỉ ghép một lần ─────────── */

  console.log('\n7) Mua một chiếc, trả hai lần — chỉ ghép được một');
  {
    const b = ve(ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi', dg: 9000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-10', ct: 'BTL2', ten: 'Tivi', dg: 9000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
    ]));
    ok('đúng một cặp ghép được', b.tom_tat_btl.khop, 1);
    ok('lượt trả thứ hai thành khoản trừ', b.tom_tat_btl.khong_khop, 1);
    ok('  · và nó là lượt đến SAU', timTheoCt(b, 'BTL2')[0].btl_trang_thai, 'khong-khop');

    /* Mua hai chiếc, trả hai lần thì cả hai phải ghép — nếu không, lượt thứ
       hai bị trừ thêm một lần nữa trong khi doanh số gốc vẫn nằm trong bảng. */
    const hai = ve(ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-03', ct: 'BH2', ten: 'Tivi', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi', dg: 9000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-10', ct: 'BTL2', ten: 'Tivi', dg: 9000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
    ]));
    ok('mua hai, trả hai thì ghép đủ hai cặp', hai.tom_tat_btl.khop, 2);
    S.apDungSuaTay(hai, {});
    ok('  · và doanh số cả kỳ về 0', hai.tom_tat.doanh_so, 0);
  }

  /* ─────────── 8. Ghép trên TOÀN kỳ, không theo tab line ─────────── */

  console.log('\n8) Đơn gốc và chứng từ BTL ở hai line khác nhau');
  {
    const k = ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479', nv: 'Đức Hiệp' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi', dg: 9000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479', nv: 'Minh Tâm' },
    ]);
    /* E — HAI TAB HAI CON SỐ. Mở tab "Ngoại thành" thì đơn gốc không có mặt
       trong bảng, nhưng phép ghép vẫn phải thấy nó — nếu không, dòng BTL
       thành một khoản trừ 9 triệu chỉ tồn tại ở đúng tab ấy. */
    /* E — HAI TAB HAI CON SỐ, và TRỪ ĐÚNG NGƯỜI. Chứng từ trả mang tên Minh
       Tâm (Ngoại thành) nhưng đơn gốc là của Đức Hiệp (Nội thành): lượt trừ
       phải nằm ở line người bán gốc — luật cũ "hai dòng về 0" vốn trừ đúng
       vào người ấy, luật 28/11/2026 giữ nguyên cách quy người. */
    const tabNgoai = ve(k, 'Ngoại thành');
    ok('tab của người làm chứng từ trả KHÔNG gánh lượt trừ', timTheoCt(tabNgoai, 'BTL1').length, 0);
    const tabNoi = ve(k, 'Nội thành');
    const tra = timTheoCt(tabNoi, 'BTL1')[0];
    ok('dòng trả lại nằm ở line người bán gốc', !!tra, true);
    ok('  · vẫn biết là đã ghép', tra && tra.btl_trang_thai, 'khop');
    ok('  · trừ đúng tiền', tra && tra.tong_ban, -9000000);
    ok('dòng gốc GIỮ NGUYÊN', timTheoCt(tabNoi, 'BH1')[0].so_luong, 1);

    const tong = ve(k, null);
    ok('tab Tổng hợp ra cùng một kết quả', tong.tom_tat_btl.khop, 1);
  }

  /* ─────────── 9. Không có BTL thì không đổi gì ─────────── */

  console.log('\n8b) Phiếu thu hồi đơn sàn (chốt 30/11/2026): gốc + thu hồi = 0, tới đồng');
  {
    const k = ky([
      { ngay: '2026-11-10', ct: 'BH79011', ten: 'Máy sấy bơm nhiệt Electrolux 8 kg EDH803J5WCR', dg: 15180000, ds: 15180000, nv: 'Đức Hiệp' },
      { ngay: '2026-11-10', ct: 'BH79011', ten: 'Giá treo Tivi', dg: 100000, ds: 100000, nv: 'Đức Hiệp' },
      { ngay: '2026-11-22', ct: 'BH79500', ten: 'Tới thu hồi BH79011 máy sấy EDH803J5WC-R', dg: 0, ds: 0, nv: 'Minh Tâm' },
      { ngay: '2026-11-23', ct: 'BH79501', ten: 'Tới thu hồi BH70000 máy giặt', dg: 0, ds: 0, nv: 'Minh Tâm' },
      { ngay: '2026-11-23', ct: 'BH79502', ten: 'Máy lọc nước Kangaroo BH1234', dg: 3000000, ds: 3000000, nv: 'Minh Tâm' },
    ]);
    ok('nhận số chứng từ trong tên (biên từ)', B.soCtThuHoi('Tới thu hồi BH79011 máy sấy'), 'BH79011');
    ok('"XBH79011" không phải số chứng từ', B.soCtThuHoi('XBH79011'), null);
    const b = ve(k, null);
    const goc = timTheoCt(b, 'BH79011').find((d) => /EDH/.test(d.ma_san_pham));
    const th = timTheoCt(b, 'BH79500')[0];
    ok('nhiều mặt hàng → khớp ĐÚNG món theo mã model (bỏ dấu gạch)', th.btl_trang_thai, 'khop');
    ok('…trỏ về đúng dòng gốc', th.thu_hoi_goc_khoa, goc.khoa);
    ok('dòng thu hồi tính cho NGƯỜI BÁN GỐC', th && b.ngay.some((ng) => ng.don.some((dn) => dn.so_ct === 'BH79500' && dn.nhan_vien === 'Đức Hiệp')), true);
    ok('dòng thu hồi KHÔNG phải quà tặng', th.la_dong_0d, undefined);
    /* Giá nhập gốc do một lớp khác điền (ở đây đặt tay như sửa tay); thu hồi
       phải chép đúng con số ấy, không tra lại. */
    goc.gia_nhap = 14450000; goc.nguon_gia = 'ton-kho';
    S.apDungSuaTay(b, {});
    ok('SL đối ứng', th.so_luong, -1);
    ok('doanh số: gốc + thu hồi = 0', goc.tong_ban + th.tong_ban, 0);
    ok('lợi nhuận: gốc + thu hồi = 0', goc.loi_nhuan + th.loi_nhuan, 0);
    ok('giá nhập chép từ dòng gốc', [th.gia_nhap, th.nguon_gia], [14450000, 'ton-kho']);
    ok('đơn gốc GIỮ NGUYÊN ở ngày bán', goc.so_luong, 1);
    const th2 = timTheoCt(b, 'BH79501')[0];
    ok('đơn gốc ở tháng khác → cờ, dòng về 0 (không lỗ giả)', [th2.btl_trang_thai, th2.tong_ban, th2.loi_nhuan], ['khong-thay-goc', 0, 0]);
    const sp = timTheoCt(b, 'BH79502')[0];
    ok('tên có "BH1234" nhưng không có chữ thu hồi, không có đơn → hàng thường', [sp.la_thu_hoi, sp.tong_ban], [undefined, 3000000]);
    ok('bản kê đếm phiếu thu hồi', [b.tom_tat_btl.thu_hoi, b.tom_tat_btl.thu_hoi_khop], [2, 1]);
  }

  console.log('\n9) Kỳ không có chứng từ BTL nào');
  {
    const b = ve(ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479' },
    ]));
    ok('không đánh dấu dòng nào', moiDong(b).filter((d) => d.btl_trang_thai).length, 0);
    ok('bản kê nói rõ là không có', b.tom_tat_btl.so_dong_btl, 0);
    S.apDungSuaTay(b, {});
    ok('doanh số nguyên vẹn', b.tom_tat.doanh_so, 9000000);
  }

  /* ─────────── 10. Dòng 0 đồng bị triệt tiêu KHÔNG phải quà tặng ─────────── */

  console.log('\n10) Dòng gốc về 0 đồng KHÔNG được bôi đỏ như quà tặng');
  {
    const K = await import('file://' + path.join(GOC, 'engine/src/khop-ma.mjs'));
    const k = ky([
      { ngay: '2026-09-02', ct: 'BH1', ten: 'Tivi', dg: 9000000, ds: 9000000,
        khach: 'Chị Nga', dt: '0988456479' },
      { ngay: '2026-09-09', ct: 'BTL1', ten: 'Tivi', dg: 9000000, ds: 0,
        khach: 'Chị Nga', dt: '0988456479' },
    ]);
    const b = ve(k);
    K.dienGiaNhap(b, { currency_unit: 'VND_THOUSAND', records: [], errors: [] });
    ok('dòng gốc bị triệt tiêu KHÔNG bị đánh dấu 0 đồng',
      timTheoCt(b, 'BH1')[0].la_dong_0d, false);
    ok('và bản kê 0 đồng cũng không đếm nó', b.tom_tat_gia.so_dong_0d, 0);
  }

  xong();
})();
