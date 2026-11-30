/* MÀN CHỜ DUYỆT — chủ dự án chốt 28/11/2026.
 *
 * Bộ này canh, xếp theo mức đắt nếu hỏng:
 *
 *  A. GỢI Ý PHÁ BIÊN TỪ. "65C6KS" gợi ý ra "65C6K" là gợi ý một model khác;
 *     người duyệt vội bấm là sai tiền. So TRỌN từ, như cách 2 của khớp mã.
 *  B. GỢI Ý NHIỄU ĐƯỢC GẮN "CHẮC". Nút "Duyệt hết" chỉ bấm hộ những gợi ý
 *     chắc — một từ chung nhiều mã ("500L") không được thành chắc.
 *  C. GỢI Ý PHÂN LOẠI NGOÀI DANH SÁCH ĐÓNG, hoặc chọn bừa khi hai giá trị
 *     cùng xuất hiện (CLAUDE.md cấm bộ phân loại thứ hai).
 *  D. HÀNG CHỜ ĐẾM SAI: tên gom sai, chiết khấu/phụ phí lọt vào, dòng "Giữ
 *     giá sổ" không ẩn — hoặc ẩn luôn khi con số đã đổi.
 *  E. RÒ DỮ LIỆU KHÁCH: bảng đầu vào có tên/SĐT/địa chỉ khách, đầu ra thì
 *     tuyệt đối không.
 *  F. NGUỒN HỎNG TRẢ RỖNG. Bảng giá rỗng phải nổ, không ra "không còn gì
 *     phải duyệt".
 *  G. ĐƯỜNG CỦA GATEWAY: chỉ đọc, Tracking hỏng thì 503, gợi ý không tự ghi.
 */
const path = require('path');
const { ok, xong, doc } = require('./khung');
const GOC = path.resolve(__dirname, '..');

(async () => {
  const C = await import('file://' + path.join(GOC, 'engine/src/cho-duyet.mjs'));
  const K = await import('file://' + path.join(GOC, 'engine/src/khop-ma.mjs'));

  const NGUON = {
    board: {
      '65C6K': { name: '65C6K', brand: 'TCL', category_label: 'Tivi' },
      'GRX257BG': { name: 'GR-X257BG', brand: 'LG', category_label: 'Tủ lạnh' },
      'XA500': { name: 'Tủ XA500 bản 500L', brand: 'Hitachi', category_label: 'Tủ lạnh' },
      'XB500': { name: 'Tủ XB500 bản 500L', brand: 'Hitachi', category_label: 'Tủ lạnh' },
      'WF10': { name: 'WF10 máy giặt', brand: 'Samsung', category_label: 'Máy giặt' },
      'WD11': { name: 'WD11 máy giặt sấy', brand: 'Samsung', category_label: 'Máy giặt sấy' },
    },
    alias: {},
    inv_map: {},
  };
  const CM = C.dungChiMucGoiY(NGUON);

  console.log('\nA) Gợi ý mã so TRỌN từ, không chuỗi con');
  {
    ok('"Tivi TCL 65C6KS" KHÔNG gợi ý 65C6K (model khác)',
       C.goiYMa('Tivi TCL 65C6KS', CM).goi_y.length, 0);
    const g = C.goiYMa('Tủ lạnh LG GRX257BG 2 cánh', CM);
    ok('viết liền "GRX257BG" gặp được mã "GR-X257BG"', g.goi_y[0] && g.goi_y[0].ma, 'GRX257BG');
    ok('…và là gợi ý CHẮC (từ model của riêng một mã)', g.chac, true);
    ok('gợi ý mang cách viết của mã để người duyệt đọc', g.goi_y[0].ma_hien, 'GR-X257BG');
    const g2 = C.goiYMa('Tủ lạnh LG GR X257BG', CM);
    ok('tách rời "GR X257BG" cũng gặp (viết liền hai từ cạnh nhau)', g2.goi_y[0] && g2.goi_y[0].ma, 'GRX257BG');
    ok('tên không có từ model nào thì không gợi ý', C.goiYMa('Giá treo tivi đa năng', CM).goi_y.length, 0);
  }

  console.log('\nB) Từ chung nhiều mã KHÔNG thành "chắc"');
  {
    const g = C.goiYMa('Tủ lạnh 500L cũ', CM);
    ok('"500L" ra cả hai mã', g.goi_y.map((x) => x.ma).sort().join(','), 'XA500,XB500');
    ok('…mỗi mã nửa điểm', g.goi_y[0].diem, 0.5);
    ok('…và KHÔNG chắc', g.chac, false);
    ok('tối đa 3 gợi ý', C.goiYMa('XA500 XB500 GRX257BG 65C6K WF10', CM).goi_y.length, 3);
  }

  console.log('\nC) Gợi ý phân loại: danh sách ĐÓNG, dài nhất thắng, ngang nhau thì thôi');
  {
    const muc = { hang: ['Hitachi', 'LG', 'Samsung', 'TCL'], nganh: ['Máy giặt', 'Máy giặt sấy', 'Tivi', 'Tủ lạnh'] };
    const p = C.goiYPhanLoai('Máy giặt sấy LG cũ', muc);
    ok('hãng LG', p.hang, 'LG');
    ok('"Máy giặt sấy" thắng "Máy giặt"', p.nganh, 'Máy giặt sấy');
    ok('dấu không làm trật ("Tu lanh" không dấu vẫn ra "Tủ lạnh")',
       C.goiYPhanLoai('Tu lanh Hitachi 2 canh', muc).nganh, 'Tủ lạnh');
    ok('hai hãng cùng có mặt thì KHÔNG chọn bừa', C.goiYPhanLoai('Combo LG Samsung', muc).hang, null);
    ok('không có trong danh sách thì không đẻ ra hãng mới', C.goiYPhanLoai('Quạt Senko', muc).hang, null);
  }

  console.log('\nD) Gom hàng chờ');
  const dongTho = (ten, them) => ({
    khoa: 'k|' + ten + '|' + Math.random(), ma_san_pham: ten, so_luong: 1, tong_ban: 1000000,
    ma_bang_gia: null, nguon_ma: null, khoa_ten: K.khoaTenHang(ten), ly_do_chua_ma: 'chua-khop',
    hang: null, nganh_hang: null, gia_nhap: null, la_chiet_khau: false, la_phu_phi_co_dinh: null,
    ...(them || {}),
  });
  const dongLech = dongTho('Tivi TCL 65C6K', { khoa: 'BH9|65C6K|0', ma_bang_gia: '65C6K', gia_nhap: 9000000,
    crm: { gia_nhap: { tt: 'lech', report: 9000000, crm: 8500000 } } });
  const bang = {
    tom_tat_ma: { ngoai_pham_vi_gia_von: false },
    ngay: [
      { ngay: '2026-11-01', don: [
        { so_ct: 'BH1', line: 'Nội thành', ten_khach: 'Chị Bí Mật', dien_thoai: '0900000001', dia_chi: '1 Phố Kín',
          dong: [
            dongTho('Tủ lạnh LG GRX257BG'),
            dongTho('Chiết khấu', { la_chiet_khau: true, khoa: null }),
            dongTho('Chi phí vận chuyển', { la_phu_phi_co_dinh: 'Chi phí vận chuyển' }),
            dongTho('Quạt cũ Senko', { nguon_ma: 'bo-qua', ly_do_chua_ma: null }),
            dongTho('Máy lọc Kangaroo', { nguon_ma: 'bo-qua', hang: 'Kangaroo', nganh_hang: 'Lọc nước', phan_loai_tay: true }),
            dongLech,
          ] },
        { so_ct: 'BH2', line: 'Shopee', dong: [
          dongTho('Tủ lạnh LG GRX257BG', { tong_ban: 2000000 }),
          dongTho('Máy giặt Samsung WF10', { khoa: 'BH2|WF10|0', ma_bang_gia: 'WF10',
            crm: { gia_nhap: { tt: 'thieu', report: null, crm: 5000000 } } }),
          dongTho('Máy giặt Samsung WD11', { khoa: 'BH2|WD11|0', ma_bang_gia: 'WD11', ly_do_chua_gia: 'NO_DATA' }),
          dongTho('Tivi TCL 65C6K', { khoa: 'BH2|65C6K|0', ma_bang_gia: '65C6K', btl_thong_bao: 'tra-lai' }),
        ] },
      ] },
    ],
  };
  const kq = C.hangChoDuyet(JSON.parse(JSON.stringify(bang)), NGUON, { ky: '2026-11' });
  {
    ok('một tên chờ gán mã, gom 2 dòng ở 2 line', kq.gan_ma.length, 1);
    ok('…số dòng', kq.gan_ma[0].so_dong, 2);
    ok('…doanh số cộng dồn', kq.gan_ma[0].doanh_so, 3000000);
    ok('…hai line', kq.gan_ma[0].line.join(','), 'Nội thành,Shopee');
    ok('…kèm gợi ý chắc', kq.gan_ma[0].chac && kq.gan_ma[0].goi_y[0].ma, 'GRX257BG');
    ok('chiết khấu và phụ phí KHÔNG vào hàng chờ',
       JSON.stringify(kq).includes('Chiết khấu') || JSON.stringify(kq).includes('Chi phí vận chuyển'), false);
    /* Chốt 29/11/2026: phân loại hãng/ngành không còn vào hàng chờ. */
    ok('phân loại hãng/ngành KHÔNG vào hàng chờ', kq.phan_loai.length, 0);
    ok('tên đã phân loại tay đủ hai ô thì KHÔNG chờ', kq.phan_loai.some((x) => /Kangaroo/.test(x.ten)), false);
    const loai = Object.fromEntries(kq.gia_nhap.map((x) => [x.ten, x.loai]));
    ok('lệch CRM → "lech"', loai['Tivi TCL 65C6K'], 'lech');
    ok('sổ thiếu, CRM có → "so-thieu"', loai['Máy giặt Samsung WF10'], 'so-thieu');
    ok('cả hai thiếu → "thieu"', loai['Máy giặt Samsung WD11'], 'thieu');
    ok('giá CRM hợp lý không bị gắn cờ', kq.gia_nhap.find((x) => x.loai === 'so-thieu').crm_bat_thuong, undefined);
    ok('dòng bán trả lại KHÔNG đòi giá nhập', kq.gia_nhap.filter((x) => x.so_ct === 'BH2' && /65C6K/.test(x.ten)).length, 0);
    /* Chốt 28/11/2026 (lượt 2): tên đã "Bỏ qua" vẫn cần giá nhập. */
    const boQua = kq.gia_nhap.filter((x) => x.bo_qua);
    ok('tên "Bỏ qua" thiếu giá → vào nhóm giá nhập, gắn bo_qua', boQua.map((x) => x.ten).sort().join(','), 'Máy lọc Kangaroo,Quạt cũ Senko');
    ok('…loại "thieu"', boQua.every((x) => x.loai === 'thieu'), true);
    ok('tên CHƯA quyết mã KHÔNG đòi giá (gán mã trước)', kq.gia_nhap.some((x) => /GRX257BG/.test(x.ten)), false);
    const coGia = JSON.parse(JSON.stringify(bang));
    coGia.ngay[0].don[0].dong[3].gia_nhap = 350000;
    ok('tên "Bỏ qua" đã có giá (sổ mua) → không hỏi',
       C.hangChoDuyet(coGia, NGUON, {}).gia_nhap.some((x) => /Senko/.test(x.ten)), false);
    ok('đếm tổng (gán mã + giá nhập)', kq.dem.tong, 1 + 5);
    /* Chốt 29/11/2026: giá đã SỬA TAY là người đã quyết, kể cả khi lệch CRM —
       bản trước hỏi lại sau F5. */
    const suaTay = JSON.parse(JSON.stringify(bang));
    const dl = suaTay.ngay[0].don[0].dong[5];
    dl.nguon_gia = 'sua-tay'; dl.da_sua_tay = true;
    ok('dòng lệch CRM đã sửa tay → không hỏi lại',
       C.hangChoDuyet(suaTay, NGUON, {}).gia_nhap.some((x) => x.loai === 'lech'), false);

    const giu = { [dongLech.khoa]: { gia_so: 9000000, gia_crm: 8500000 } };
    const kq2 = C.hangChoDuyet(JSON.parse(JSON.stringify(bang)), NGUON, { ky: '2026-11', giu_gia: giu });
    ok('"Giữ giá sổ" cùng hai con số → ẩn', kq2.gia_nhap.some((x) => x.loai === 'lech'), false);
    const giuCu = { [dongLech.khoa]: { gia_so: 9000000, gia_crm: 8000000 } };
    const kq3 = C.hangChoDuyet(JSON.parse(JSON.stringify(bang)), NGUON, { ky: '2026-11', giu_gia: giuCu });
    ok('CRM đã đổi giá sau lúc bấm → hỏi lại', kq3.gia_nhap.some((x) => x.loai === 'lech'), true);

    const ngoai = JSON.parse(JSON.stringify(bang));
    ngoai.tom_tat_ma.ngoai_pham_vi_gia_von = true;
    ok('kỳ ngoài phạm vi giá vốn KHÔNG đòi giá cho mọi dòng',
       C.hangChoDuyet(ngoai, NGUON, {}).gia_nhap.some((x) => x.loai === 'thieu'), false);
  }

  console.log('\nD2) Hàng trả lại không rõ đơn gốc → chờ giá nhập đơn gốc, gợi ý giá mua MISA');
  {
    const M = await import('file://' + path.join(GOC, 'engine/src/so-mua.mjs'));
    const gon = { [K.khoaTenHang('Tivi TCL 65C6K')]: { t: 'Tivi TCL 65C6K', m: [[20261020, 8200000, 'Việt Hàn']] } };
    const btl = dongTho('Tivi TCL 65C6K', { khoa: 'BTL7|65C6K|0', ma_bang_gia: '65C6K', la_btl: true,
      btl_trang_thai: 'khong-khop', btl_can_gia_goc: true, so_luong: -1, tong_ban: -9000000 });
    const b = { tom_tat_ma: { ngoai_pham_vi_gia_von: false },
      ngay: [{ ngay: '2026-11-15', don: [{ so_ct: 'BTL7', line: 'Shopee', dong: [btl] }] }] };
    const kqB = C.hangChoDuyet(b, NGUON, { ky: '2026-11', gia_mua_gon: gon });
    const x = kqB.gia_nhap.find((y) => y.so_ct === 'BTL7');
    ok('dòng BTL vào nhóm giá nhập, loại "btl"', x && x.loai, 'btl');
    ok('gợi ý giá mua MISA gần nhất trước ngày trả', x && x.goi_y && x.goi_y.gia, 8200000);
    ok('đếm riêng', kqB.dem.gia_nhap_btl, 1);
    void M;
  }

  console.log('\nD3) Giá CRM bất thường (gõ nhầm) bị gắn cờ');
  {
    const tv = dongTho('Tivi LG 43LB65', { khoa: 'BH8|43LB|0', ma_bang_gia: 'WF10', so_luong: 6, tong_ban: 48000000,
      crm: { gia_nhap: { tt: 'thieu', report: null, crm: 1000 } } });
    const b = { tom_tat_ma: { ngoai_pham_vi_gia_von: false },
      ngay: [{ ngay: '2026-11-20', don: [{ so_ct: 'BH8', line: 'Shopee', dong: [tv] }] }] };
    const x = C.hangChoDuyet(b, NGUON, {}).gia_nhap[0];
    ok('CRM khai 1.000 đ cho tivi 8 triệu → cờ bất thường', x.crm_bat_thuong, true);
  }

  console.log('\nE) Không rò dữ liệu khách');
  {
    const s = JSON.stringify(kq);
    ok('không có tên khách', s.includes('Chị Bí Mật'), false);
    ok('không có SĐT khách', s.includes('0900000001'), false);
    ok('không có địa chỉ khách', s.includes('1 Phố Kín'), false);
  }

  console.log('\nF) Nguồn hỏng thì nổ, không trả rỗng');
  {
    let no = false;
    try { C.hangChoDuyet(bang, { board: {} }, {}); } catch (e) { no = true; }
    ok('bảng giá rỗng → ném lỗi', no, true);
  }

  console.log('\nH) Ô "Giá nhập khác" gõ theo NGHÌN đồng (gặp thật 28/11/2026: 13500 bị ghi 13.500 đ)');
  {
    const JS = doc('public/cho-duyet.js');
    const khoi = JS.slice(JS.indexOf('const o = el("input", "oGiaTay")'), JS.indexOf('hang.appendChild(xem)'));
    ok('nhãn ô nói nghìn đ', /placeholder = "Giá nhập khác \(nghìn đ\)"/.test(khoi), true);
    ok('đổi ×1.000 trước khi gửi', /Math\.round\(n \* 1000\)/.test(khoi), true);
    ok('gửi số đã đổi, không gửi số thô', /luuGia\(muc, x, d\)/.test(khoi) && !/luuGia\(muc, x, n\)/.test(khoi), true);
    ok('hiện ngay số đồng sẽ ghi', /"= " \+ dong\(d\)/.test(khoi), true);
  }

  console.log('\nG) Gateway: chỉ đọc, Tracking hỏng thì 503, gợi ý không tự ghi');
  {
    const GW = doc('src/index.js');
    const ENG = doc('engine/src/index.js');
    const LUAT = doc('CLAUDE.md');
    ok('có GET /api/cho-duyet', /\["GET \/api\/cho-duyet", layChoDuyet\]/.test(GW), true);
    ok('có POST /api/cho-duyet/giu-gia', /\["POST \/api\/cho-duyet\/giu-gia", datGiuGia\]/.test(GW), true);
    /* Từ 28/11/2026 phần dựng hàng chờ tách ra `tinhChoDuyet` — dùng chung với
       báo cáo phân tích 10h — nên đoạn soi tính từ đó. */
    const doc1 = GW.slice(GW.indexOf('async function tinhChoDuyet'), GW.indexOf('const datGiuGia'));
    ok('layChoDuyet dựng hàng chờ qua tinhChoDuyet', /const layChoDuyet[\s\S]{0,400}tinhChoDuyet\(env, ky, rid\)/.test(doc1), true);
    ok('layChoDuyet KHÔNG ghi gì', /ghiDb|vaDb|xoaDb|ghiPhanLoai/.test(doc1), false);
    ok('Tracking hỏng → 503, không trả hàng chờ rỗng',
       /if \(kq\.loi_nguon_ma\) throw new LoiXacThuc\(503, "tracking-hong:/.test(doc1), true);
    ok('Engine cũ chưa có cửa → mã lỗi riêng (bẫy số 4)',
       /engine-chua-co-cho-duyet/.test(doc1), true);
    ok('dựng bảng bằng ĐÚNG dungBangDonHang của tab Tổng hợp',
       /dungBangDonHang\(env, ky, null, rid\)/.test(doc1), true);
    ok('Engine mở cửa hangChoDuyet', /async hangChoDuyet\(/.test(ENG), true);
    const motDuong = doc('engine/src/cho-duyet.mjs');
    ok('module gợi ý KHÔNG ghi Tracking / Firebase', /fetch\(|inv-map|ghiDb|vaDb/.test(motDuong), false);
    ok('CLAUDE.md ghi quyết định: gợi ý không bao giờ tự ghi',
       /Chờ duyệt[\s\S]{0,600}KHÔNG BAO GIỜ tự ghi/.test(LUAT), true);
  }

  xong();
})().catch((e) => { console.error('BÀI KIỂM CHẾT:', e); process.exit(1); });
