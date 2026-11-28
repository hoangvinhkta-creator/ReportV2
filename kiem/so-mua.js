/* SỔ CHI TIẾT MUA HÀNG — giá nhập dự phòng (engine/src/so-mua.mjs, 28/11/2026).
 *
 * Bộ này canh, xếp theo mức đắt nếu hỏng:
 *
 *  A. ĐÈ GIÁ TRACKING. Giá mua MISA chỉ lấp chỗ Tracking KHÔNG có giá (chủ
 *     dự án chốt). Đè lên là đổi nguồn giá vốn của cả tháng mà không ai biết.
 *  B. LẤY LẦN MUA SAU NGÀY BÁN. Chỉ lần mua VÀO HOẶC TRƯỚC ngày bán; không có
 *     thì để trống (vào Chờ duyệt), không "mượn" giá tương lai.
 *  C. SAI ĐƠN GIÁ. Đơn giá = Giá trị nhập kho ÷ SL — SAU chiết khấu.
 *     R-211TV-BK 13/11: 16.800.000 ÷ 12 = 1.400.000, không phải 1.450.000.
 *  D. ĐỌC NHẦM FILE. Sổ bán hàng hay file khác phải bị từ chối, không trích
 *     ra một mớ số vô nghĩa.
 *  E. NẠP ĐÈ LÀM MẤT NGÀY. File mới ít ngày hơn dữ liệu đang có thì từ chối.
 *  F. SỬA TAY THUA MÁY. Giá mua chạy TRƯỚC sửa tay; sửa tay vẫn thắng.
 */
const path = require('path');
const { ok, xong, doc } = require('./khung');
const GOC = path.resolve(__dirname, '..');

(async () => {
  const M = await import('file://' + path.join(GOC, 'engine/src/so-mua.mjs'));
  const K = await import('file://' + path.join(GOC, 'engine/src/khop-ma.mjs'));
  const S = await import('file://' + path.join(GOC, 'engine/src/sua-tay.mjs'));

  /* Ngày Excel: 46339 = 13/11/2026, 46352 = 26/11/2026 (đúng file thật). */
  const SO = [
    ['SỔ CHI TIẾT MUA HÀNG', null, null, null, null, null, null, null],
    ['Tháng 11 năm 2026', null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    ['Ngày hạch toán', 'Mã nhà cung cấp', 'Tên nhà cung cấp', 'Tên hàng', 'Số lượng', 'Đơn giá',
      'Giá trị nhập kho/Tổng giá trị', 'Chiết khấu'],
    [null, null, null, null, 'Số lượng mua', null, null, null],
    [46339, 'V.NCC00007', 'CÔNG TY TNHH THƯƠNG MẠI XUẤT NHẬP KHẨU VIỆT HÀN', 'Lò vi sóng Sharp R-211TV-BK', 12, 1450000, 16800000, 600000],
    [46352, 'V.NCC00007', 'CÔNG TY TNHH THƯƠNG MẠI XUẤT NHẬP KHẨU VIỆT HÀN', 'Lò vi sóng Sharp R-211TV-BK', 19, 1400000, 26600000, 0],
    [46352, 'V.NCC00007', 'CÔNG TY TNHH THƯƠNG MẠI XUẤT NHẬP KHẨU VIỆT HÀN', 'Lò vi sóng R-211TV-SL', 5, 1400000, 7000000, 0],
    [46340, 'V.NCC00001', 'NCC Tặng', 'Quà tặng NCC', 2, 0, 0, 0],
    ['Tổng cộng', null, null, null, 38, null, 50400000, 600000],
  ];

  console.log('\nD) Bố cục: đúng sổ mua thì đọc, sai thì nổ');
  {
    ok('sổ mua đúng bố cục', M.kiemBoCucMua(SO), []);
    const sai = JSON.parse(JSON.stringify(SO)); sai[0][0] = 'SỔ CHI TIẾT BÁN HÀNG';
    let no = false; try { M.xuLySoMua(sai); } catch (e) { no = true; }
    ok('sổ BÁN HÀNG bị từ chối', no, true);
  }

  console.log('\nC) Đơn giá sau chiết khấu, bỏ dòng không dùng làm giá được');
  const so = M.xuLySoMua(SO);
  {
    const ky = so.ky['2026-11'];
    ok('một kỳ 11/2026', Object.keys(so.ky), ['2026-11']);
    ok('khoảng ngày', [ky.tu, ky.den], ['2026-11-13', '2026-11-26']);
    const r211 = ky.h[K.khoaTenHang('Lò vi sóng Sharp R-211TV-BK')];
    ok('13/11: 16.800.000 ÷ 12 = 1.400.000 (sau CK 600.000)', r211.m[0][1], 1400000);
    ok('26/11: 1.400.000', r211.m[1][1], 1400000);
    ok('hàng tặng 0 đồng KHÔNG làm giá (đếm vào cảnh báo)', so.canh_bao.khong_dung_duoc, 1);
    ok('dòng "Tổng cộng" không tính là dòng mua', so.tom_tat.so_dong, 3);
  }

  console.log('\nE) Nạp đè phải phủ đủ ngày đang có');
  {
    ok('kỳ mới thì được', M.kiemPhuSongMuaCaLuot({}, so.ky), []);
    ok('file mới phủ rộng hơn thì được',
       M.kiemPhuSongMuaCaLuot({ '2026-11': { tu: '2026-11-13', den: '2026-11-20' } }, so.ky), []);
    const v = M.kiemPhuSongMuaCaLuot({ '2026-11': { tu: '2026-11-01', den: '2026-11-28' } }, so.ky);
    ok('file mới ít ngày hơn → từ chối', v.length, 1);
    /* Sổ mua thưa ngày: xoá một phiếu đầu tháng trên MISA không được khoá
       mọi lượt nạp sau. File KHAI cả tháng ("Tháng 11 năm 2026") thì được đè. */
    ok('dòng 2 "Tháng 11 năm 2026" → phủ trọn 2026-11', so.ky_phu_tron, ['2026-11']);
    ok('…nên được đè dù ít ngày hơn',
       M.kiemPhuSongMuaCaLuot({ '2026-11': { tu: '2026-11-01', den: '2026-11-28' } }, so.ky, so.ky_phu_tron), []);
    ok('"Năm 2025" phủ trọn 12 tháng', M.kyPhuTronMua([[], ['Năm 2025']]).length, 12);
    ok('"Từ ngày 15/10/2026 đến ngày 30/11/2026" chỉ phủ trọn 11/2026',
       M.kyPhuTronMua([[], ['Từ ngày 15/10/2026 đến ngày 30/11/2026']]), ['2026-11']);
  }

  console.log('\nB) Lần mua gần nhất VÀO HOẶC TRƯỚC ngày bán');
  const NGUON = { board: { 'R211TVBK': { name: 'R-211TV-BK', brand: 'Sharp', category_label: 'Lò vi sóng' } },
    alias: {}, inv_map: {} };
  const gon = M.dungGiaMuaGon(so.ky);
  const cm = M.chiMucGiaMua(gon, NGUON);
  {
    const khoa = K.khoaTenHang('Lò vi sóng Sharp R-211TV-BK');
    ok('bán 14/11 → lần mua 13/11', M.timGiaMua(cm, { khoaTen: khoa }, '2026-11-14').ngay, '2026-11-13');
    ok('bán 26/11 → lần mua 26/11 (cùng ngày được)', M.timGiaMua(cm, { khoaTen: khoa }, '2026-11-26').ngay, '2026-11-26');
    ok('bán 10/11 (trước mọi lần mua) → KHÔNG có giá', M.timGiaMua(cm, { khoaTen: khoa }, '2026-11-10'), null);
    ok('tên khác hẳn nhưng cùng MÃ bảng giá → vẫn tìm thấy',
       M.timGiaMua(cm, { khoaTen: K.khoaTenHang('R-211TV-BK Shopee'), ma: 'R211TVBK' }, '2026-11-14').gia, 1400000);
    ok('khác mã, khác tên → không có', M.timGiaMua(cm, { khoaTen: 'N_KHAC', ma: 'KHAC' }, '2026-11-20'), null);
  }

  console.log('\nA+F) Chỉ lấp chỗ trống; sửa tay vẫn thắng');
  {
    const dongHang = (ten, them) => ({ khoa: 'BH|' + ten, ma_san_pham: ten, so_luong: 1, gia_ban: 1686000,
      tong_ban: 1686000, gia_nhap: null, loi_nhuan: null, la_chiet_khau: false, la_phu_phi_co_dinh: null,
      ma_bang_gia: 'R211TVBK', khoa_ten: K.khoaTenHang(ten), ly_do_chua_gia: 'NO_DATA', ...(them || {}) });
    const coGiaTracking = dongHang('Lò vi sóng Sharp R-211TV-BK', { khoa: 'BH2|x', gia_nhap: 1300000, ly_do_chua_gia: null });
    const thieu = dongHang('Lò vi sóng Sharp R-211TV-BK');
    const bang = { ngay: [{ ngay: '2026-11-14', don: [{ so_ct: 'BH78376', dong: [thieu, coGiaTracking] }] }],
      tom_tat_gia: { co_gia: 1, chua_co_gia: 1, theo_ly_do: { NO_DATA: 1 } } };
    M.dienGiaMua(bang, cm);
    ok('dòng thiếu giá → giá mua MISA 1.400.000', thieu.gia_nhap, 1400000);
    ok('…ghi nhãn nguồn', thieu.nguon_gia, 'misa-mua');
    ok('…ngày mua', thieu.ngay_gia, '2026-11-13');
    ok('…nơi nhập là NCC rút gọn', thieu.noi_nhap, 'VIỆT HÀN');
    ok('dòng ĐÃ có giá Tracking KHÔNG bị đè', coGiaTracking.gia_nhap, 1300000);
    ok('bản kê giá cập nhật', [bang.tom_tat_gia.co_gia, bang.tom_tat_gia.chua_co_gia, bang.tom_tat_gia.tu_so_mua], [2, 0, 1]);
    S.apDungSuaTay(bang, { [thieu.khoa]: { gia_nhap: 1350000 } });
    ok('sửa tay vẫn thắng giá mua', thieu.gia_nhap, 1350000);

    const btl = dongHang('Lò vi sóng Sharp R-211TV-BK', { khoa: 'BTL|x', la_btl: true, btl_can_gia_goc: true });
    const b2 = { ngay: [{ ngay: '2026-11-20', don: [{ so_ct: 'BTL1', dong: [btl] }] }] };
    M.dienGiaMua(b2, cm);
    ok('BTL chưa rõ đơn gốc KHÔNG tự lấp (chờ người duyệt)', btl.gia_nhap, null);
    const btlGoc = dongHang('Lò vi sóng Sharp R-211TV-BK', { khoa: 'BTL|y', la_btl: true, btl_ngay_goc: '2026-11-13' });
    const b3 = { ngay: [{ ngay: '2026-11-27', don: [{ so_ct: 'BTL2', dong: [btlGoc] }] }] };
    M.dienGiaMua(b3, cm);
    ok('BTL ghép được tra theo NGÀY BÁN GỐC (13/11), không ngày trả', btlGoc.ngay_gia, '2026-11-13');
  }

  console.log('\nH) "SHOPEE ONLINE" là hàng Shopee trả về, KHÔNG phải giá mua (chốt 28/11/2026)');
  {
    /* Shopee nhập trả MUỘN HƠN lần mua thật: chưa lọc thì nó là "lần mua gần
       nhất" và giá vốn tụt về giá Shopee trả — đúng ca gặp thật tháng 11. */
    const khoa = K.khoaTenHang('Máy giặt LG FX1410N5W');
    const cay = { '2026-11': { tu: '2026-11-01', den: '2026-11-30', so_dong: 2, h: { [khoa]: { t: 'Máy giặt LG FX1410N5W', m: [
      [20261105, 6200000, 2, 'V.NCC00009', 'CÔNG TY TNHH VIỆT HẢI'],
      [20261113, 6744000, 1, 'SHOPEE', 'SHOPEE ONLINE'],
    ] } } } };
    const g = M.dungGiaMuaGon(cay);
    ok('bản gọn bỏ lần nhập của SHOPEE ONLINE', g[khoa].m.length, 1);
    ok('bán 14/11 → lấy lần mua THẬT 05/11, không phải lần Shopee trả 13/11',
       M.timGiaMua(M.chiMucGiaMua(g, null), { khoaTen: khoa }, '2026-11-14').gia, 6200000);
    /* Bản gọn đã ghi TRƯỚC luật này vẫn mang dòng Shopee: chỉ mục phải lọc. */
    const gonCu = { [khoa]: { t: 'Máy giặt LG FX1410N5W', m: [[20261105, 6200000, 'CÔNG TY TNHH VIỆT HẢI'], [20261113, 6744000, 'SHOPEE ONLINE']] } };
    ok('bản gọn cũ: chỉ mục cũng lọc', M.timGiaMua(M.chiMucGiaMua(gonCu, null), { khoaTen: khoa }, '2026-11-14').gia, 6200000);
    const chiShopee = { '2026-11': { h: { [khoa]: { t: 'x', m: [[20261113, 6744000, 1, 'S', 'Shopee  online']] } } } };
    ok('chỉ có lần Shopee → mặt hàng không có giá mua (để trống, vào Chờ duyệt)', M.dungGiaMuaGon(chiShopee)[khoa], undefined);
    ok('so NGUYÊN tên, không so chứa chuỗi: NCC thật có chữ Shopee vẫn giữ',
       M.laNccLoai('CÔNG TY TNHH SHOPEE MALL LG'), false);
    ok('chữ hoa/thường, khoảng trắng thừa vẫn nhận ra', M.laNccLoai('  shopee   Online '), true);
  }

  console.log('\nG) Gateway + Engine nối đúng');
  {
    const GW = doc('src/index.js'), ENG = doc('engine/src/index.js'), LUAT = doc('CLAUDE.md');
    ok('có POST /api/tai-so-mua', /\["POST \/api\/tai-so-mua", taiSoMua\]/.test(GW), true);
    ok('Engine lấp giá mua SAU dienGiaNhap, TRƯỚC sửa tay',
       /dienGiaNhap\(bang, minNgay\);[\s\S]{0,700}dienGiaMua\([\s\S]{0,900}apDungSuaTay\(bang, quyetDinh\)/.test(ENG), true);
    ok('bảng đơn đọc bản GỌN bc/gia-mua, không đọc cả lịch sử', /docDb\(DUONG_GIA_MUA, env\)/.test(GW), true);
    const nap = GW.slice(GW.indexOf('const taiSoMua'), GW.indexOf('/* =================== MÀN CHỜ DUYỆT'));
    ok('nạp sổ mua: kiểm phủ sóng TRƯỚC khi ghi',
       nap.indexOf('kiemPhuSongMua') > 0 && nap.indexOf('kiemPhuSongMua') < nap.indexOf('vaDb(DUONG_MUA'), true);
    ok('CLAUDE.md ghi nguồn giá dự phòng', /Sổ chi tiết mua hàng[\s\S]{0,400}CHỈ khi Tracking không có giá/.test(LUAT), true);
  }

  xong();
})().catch((e) => { console.error('BÀI KIỂM CHẾT:', e); process.exit(1); });
