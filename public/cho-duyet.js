/* MÀN CHỜ DUYỆT — chủ dự án chốt 28/11/2026.
 *
 * Mở thẳng bằng `https://reports.tinphatcrm.com/#cho-duyet` — đúng đường mà
 * hộp thoại 9h00 trên máy Mac mở ra — hoặc bằng nút "Chờ duyệt" trên đầu
 * trang. Không phải bấm qua tab line hay tháng nào.
 *
 * TOÀN BỘ những gì file này làm:
 *   1. GET /api/cho-duyet?ky=… và VẼ ba nhóm Engine đã gom sẵn
 *   2. mỗi nút Duyệt gửi ĐÚNG một lượt sửa tay đang có: /api/gan-ma,
 *      /api/phan-loai, /api/sua-dong, hoặc /api/cho-duyet/giu-gia
 *   3. xong thì gỡ mục ấy khỏi danh sách tại chỗ, không tải lại cả màn
 *
 * LUẬT SỐ 1: không một luật gợi ý, gom nhóm hay so giá nào ở đây. "Gợi ý nào",
 * "chắc hay không", "dòng nào lệch" đều do Engine trả về (`cho-duyet.mjs`).
 * Nút "Duyệt hết" chỉ bấm hộ đúng những mục Engine đã gắn `chac`, từng lượt
 * một qua đúng đường gán tay — không có đường ghi hàng loạt nào.
 */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  function el(the, lop, chu) {
    const e = document.createElement(the);
    if (lop) e.className = lop;
    if (chu !== undefined && chu !== null) e.textContent = String(chu);
    return e;
  }

  const dong = (v) => (v === null || v === undefined ? "—"
    : Math.round(Number(v)).toLocaleString("vi-VN") + " đ");
  const ngayVN = (d) => { const m = String(d || "").match(/^\d{4}-(\d{2})-(\d{2})$/); return m ? m[2] + "/" + m[1] : String(d || ""); };

  async function goi(duong, than) {
    const user = firebase.auth().currentUser;
    if (!user) throw new Error("Chưa đăng nhập.");
    const token = await user.getIdToken();
    const r = await fetch(duong, {
      method: than ? "POST" : "GET",
      cache: "no-store",
      headers: than
        ? { Authorization: "Bearer " + token, "Content-Type": "application/json" }
        : { Authorization: "Bearer " + token },
      body: than ? JSON.stringify(than) : undefined,
    });
    const kq = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((kq.loi || ("HTTP " + r.status)) + (kq.rid ? " (mã: " + kq.rid + ")" : ""));
    return kq;
  }

  /* Kỳ đang xem: "" = tháng này (máy chủ tự hiểu theo giờ VN). */
  let ky = "";
  let duLieu = null;
  let daDoi = false;   // có lượt duyệt nào chưa — để báo bảng đơn tải lại lúc quay về

  /* ---------- vẽ ---------- */

  function veTomTat() {
    const o = $("tomTatChoDuyet");
    o.innerHTML = "";
    if (!duLieu) return;
    const d = duLieu.dem;
    const p = el("p", "tomTatChoDuyet");
    p.textContent = d.tong
      ? `Còn ${d.tong} mục: ${d.gan_ma} tên chờ gán mã · ${d.phan_loai} tên chờ phân loại · `
        + `${d.gia_nhap} dòng giá nhập — ảnh hưởng ${dong(d.doanh_so_anh_huong)} doanh số.`
      : "Không còn mục nào chờ duyệt cho tháng này. ✓";
    o.appendChild(p);
    if (duLieu.loi_nguon_crm) {
      o.appendChild(el("p", "canhBaoDam",
        "⚠ Chưa đối chiếu được CRM lượt này — nhóm giá nhập thiếu phần \"lệch CRM\"."));
    }
  }

  function datLoi(muc, e) {
    const l = muc.querySelector(".loiMuc") || muc.appendChild(el("div", "loiMuc canhBao"));
    l.textContent = e && e.message ? e.message : String(e || "Chưa ghi được — thử lại.");
  }

  function goMuc(muc, nhom, phanTu) {
    daDoi = true;
    const i = duLieu[nhom].indexOf(phanTu);
    if (i >= 0) duLieu[nhom].splice(i, 1);
    duLieu.dem[nhom] = duLieu[nhom].length;
    duLieu.dem.tong = duLieu.gan_ma.length + duLieu.phan_loai.length + duLieu.gia_nhap.length;
    if (nhom === "gan_ma") duLieu.dem.gan_ma_chac = duLieu.gan_ma.filter((x) => x.chac).length;
    muc.classList.add("daDuyet");
    setTimeout(() => { muc.remove(); veTomTat(); capNhatNutHet(); }, 350);
  }

  async function bam(nut, muc, viec) {
    for (const n of muc.querySelectorAll("button, input")) n.disabled = true;
    const cu = nut.textContent;
    nut.textContent = "Đang ghi…";
    try {
      await viec();
    } catch (e) {
      for (const n of muc.querySelectorAll("button, input")) n.disabled = false;
      nut.textContent = cu;
      datLoi(muc, e);
      throw e;
    }
  }

  function dongMeta(x) {
    return `${x.so_dong} dòng · ${dong(x.doanh_so)} · ${(x.line || []).join(", ")}`;
  }

  /* --- Nhóm 1: gán mã --- */
  async function duyetMa(muc, x, ma) {
    const kq = await goi("/api/gan-ma", { ten: x.ten, ma });
    if (kq.ghi === false) throw new Error(kq.cau || "Tracking từ chối lượt ghi.");
    goMuc(muc, "gan_ma", x);
  }

  function veMucMa(x) {
    const muc = el("div", "mucDuyet");
    muc.appendChild(el("div", "mucTen", x.ten));
    muc.appendChild(el("div", "viDu", dongMeta(x)));
    const hang = el("div", "hangNut");
    x.goi_y.forEach((g, i) => {
      const nut = el("button", "nutDuyet" + (i === 0 && x.chac ? " chinh" : ""));
      nut.type = "button";
      nut.textContent = "✓ " + (g.ma_hien || g.ma)
        + (g.ten && g.ten !== g.ma_hien ? " — " + g.ten : "")
        + (g.hang || g.nganh ? " (" + [g.hang, g.nganh].filter(Boolean).join(" · ") + ")" : "");
      nut.title = "Trùng: " + (g.cum || []).join(", ");
      nut.addEventListener("click", () => bam(nut, muc, () => duyetMa(muc, x, g.ma)).catch(() => {}));
      hang.appendChild(nut);
    });
    if (!x.goi_y.length) hang.appendChild(el("span", "viDu", "Máy không có gợi ý."));
    const khac = el("button", "nutNho", "Chọn mã khác…");
    khac.type = "button";
    khac.addEventListener("click", () => {
      if (!window.GanMa) return;
      window.GanMa.moChonMa(x.ten, null, () => goMuc(muc, "gan_ma", x));
    });
    hang.appendChild(khac);
    const khong = el("button", "nutNho", "Không có mã");
    khong.type = "button";
    khong.title = "Bỏ qua: mặt hàng không có trên bảng giá — chuyển sang chờ phân loại hãng/ngành.";
    khong.addEventListener("click", () => bam(khong, muc, () => duyetMa(muc, x, "-")).catch(() => {}));
    hang.appendChild(khong);
    muc.appendChild(hang);
    muc._x = x;
    return muc;
  }

  /* --- Nhóm 2: phân loại --- */
  async function duyetPhanLoai(muc, x, hangChon, nganhChon) {
    const kq = await goi("/api/phan-loai", { khoa: x.khoa, hang: hangChon, nganh: nganhChon });
    if (kq.ghi === false) throw new Error(kq.cau || "Chưa ghi được.");
    goMuc(muc, "phan_loai", x);
  }

  function veMucPhanLoai(x) {
    const muc = el("div", "mucDuyet");
    muc.appendChild(el("div", "mucTen", x.ten));
    muc.appendChild(el("div", "viDu", dongMeta(x)
      + (x.hang || x.nganh ? " · đang có: " + [x.hang, x.nganh].filter(Boolean).join(" · ") : "")));
    const hang = el("div", "hangNut");
    const gHang = x.goi_y.hang || x.hang, gNganh = x.goi_y.nganh || x.nganh;
    if (x.goi_y.hang || x.goi_y.nganh) {
      const nut = el("button", "nutDuyet chinh");
      nut.type = "button";
      nut.textContent = "✓ Hãng: " + (gHang || "—") + " · Ngành: " + (gNganh || "—");
      nut.addEventListener("click", () => bam(nut, muc, () => duyetPhanLoai(muc, x, gHang, gNganh)).catch(() => {}));
      hang.appendChild(nut);
    } else {
      hang.appendChild(el("span", "viDu", "Máy không có gợi ý."));
    }
    const khac = el("button", "nutNho", "Chọn khác…");
    khac.type = "button";
    khac.addEventListener("click", () => {
      if (!window.PhanLoai) return;
      window.PhanLoai.moPhanLoai(x.ten, x.khoa, { hang: gHang, nganh: gNganh }, null,
        () => goMuc(muc, "phan_loai", x));
    });
    hang.appendChild(khac);
    muc.appendChild(hang);
    muc._x = x;
    return muc;
  }

  /* --- Nhóm 3: giá nhập --- */
  async function luuGia(muc, x, gia) {
    await goi("/api/sua-dong", { ky: duLieu.ky, khoa: x.khoa, gia_nhap: gia });
    goMuc(muc, "gia_nhap", x);
  }

  function veMucGia(x) {
    const muc = el("div", "mucDuyet");
    muc.appendChild(el("div", "mucTen", `${x.ten} × ${x.sl}`));
    muc.appendChild(el("div", "viDu",
      `${x.so_ct} · ${ngayVN(x.ngay)} · ${x.line || "—"} · mã ${x.ma_hien || "—"}`));
    const so = el("div", "soSanhGia");
    if (x.loai === "btl") {
      so.appendChild(el("span", null, "Hàng trả lại " + dong(Math.abs(x.tong_ban))
        + " — không tìm thấy đơn gốc trong tháng. Cho giá nhập của đơn gốc để trừ đúng phần lãi."));
    } else {
      so.appendChild(el("span", null, "Sổ: " + (x.gia_so === null ? "chưa có giá" : dong(x.gia_so))));
      so.appendChild(el("span", null, "CRM: " + (x.gia_crm === null ? "không có" : dong(x.gia_crm))));
      if (x.ly_do && !x.bo_qua) so.appendChild(el("span", "viDu", "(" + x.ly_do + ")"));
    }
    muc.appendChild(so);
    if (x.bo_qua) {
      muc.appendChild(el("p", "viDu",
        "Tên đã \u201cBỏ qua\u201d (không có trên bảng giá) và sổ mua MISA cũng không có tên này. "
        + "Gõ giá nhập; phí giao, phí lắp thì gõ 0."));
    }
    const hang = el("div", "hangNut");
    if (x.loai === "btl" && x.goi_y) {
      const nut = el("button", "nutDuyet chinh",
        "✓ Giá mua MISA " + ngayVN(x.goi_y.ngay) + ": " + dong(x.goi_y.gia));
      nut.type = "button";
      nut.title = x.goi_y.ncc || "";
      nut.addEventListener("click", () => bam(nut, muc, () => luuGia(muc, x, x.goi_y.gia)).catch(() => {}));
      hang.appendChild(nut);
    }
    if (x.crm_bat_thuong) {
      muc.appendChild(el("p", "canhBaoDam", "⚠ Giá CRM thấp bất thường so với giá bán — nhiều khả năng nhân viên gõ nhầm."));
    }
    if (x.gia_crm !== null) {
      const nut = el("button", "nutDuyet" + (x.crm_bat_thuong ? "" : " chinh"), "✓ Lấy giá CRM");
      nut.type = "button";
      nut.addEventListener("click", () => bam(nut, muc, () => luuGia(muc, x, x.gia_crm)).catch(() => {}));
      hang.appendChild(nut);
    }
    if (x.loai === "lech") {
      const giu = el("button", "nutDuyet", "Giữ giá sổ");
      giu.type = "button";
      giu.addEventListener("click", () => bam(giu, muc, async () => {
        await goi("/api/cho-duyet/giu-gia", { ky: duLieu.ky, khoa: x.khoa, gia_so: x.gia_so, gia_crm: x.gia_crm });
        goMuc(muc, "gia_nhap", x);
      }).catch(() => {}));
      hang.appendChild(giu);
    }
    /* Ô này gõ theo NGHÌN ĐỒNG, đúng như ô sửa giá ở bảng Đơn hàng và mọi
       cột tiền của report — bản trước gõ theo đồng, nên người gõ "13500"
       (ý 13,5 triệu, quen tay với cả app) bị ghi 13.500 đ và lợi nhuận phồng
       lên gấp nhiều lần (gặp thật 28/11/2026). Đổi sang đồng ở đây là ĐỊNH
       DẠNG ở biên, cùng phép ×1.000 với `don-hang.js`; dòng "= … đ" hiện
       ngay số đồng sẽ ghi để mắt bắt được nếu gõ lệch đơn vị. */
    const o = el("input", "oGiaTay");
    o.type = "text"; o.inputMode = "decimal"; o.placeholder = "Giá nhập khác (nghìn đ)";
    o.title = "Gõ theo nghìn đồng: 13500 = 13.500.000 đ";
    const xem = el("span", "viDu xemGia", "");
    const doiDong = () => {
      const t = o.value.trim().replace(/\./g, "").replace(",", ".");
      if (!t) return null;
      const n = Number(t);
      return Number.isFinite(n) && n >= 0 ? Math.round(n * 1000) : NaN;
    };
    o.addEventListener("input", () => {
      const d = doiDong();
      xem.textContent = d === null ? "" : Number.isNaN(d) ? "không phải số" : "= " + dong(d);
    });
    const luu = el("button", "nutNho", "Lưu giá này");
    luu.type = "button";
    luu.addEventListener("click", () => {
      const d = doiDong();
      if (d === null || Number.isNaN(d)) { datLoi(muc, "Gõ giá nhập theo nghìn đồng, ví dụ 13500 = 13.500.000 đ."); return; }
      bam(luu, muc, () => luuGia(muc, x, d)).catch(() => {});
    });
    hang.appendChild(o);
    hang.appendChild(luu);
    hang.appendChild(xem);
    muc.appendChild(hang);
    muc._x = x;
    return muc;
  }

  /* --- Nút "Duyệt hết" — bấm hộ từng mục Engine gắn `chac`, tuần tự --- */
  let nutHetMa = null, nutHetPl = null;
  function capNhatNutHet() {
    if (nutHetMa) {
      const n = duLieu.gan_ma.filter((x) => x.chac).length;
      nutHetMa.hidden = !n;
      nutHetMa.textContent = `✓ Duyệt hết ${n} gợi ý chắc`;
    }
    if (nutHetPl) {
      const n = duLieu.phan_loai.filter((x) => x.goi_y.hang && x.goi_y.nganh).length;
      nutHetPl.hidden = !n;
      nutHetPl.textContent = `✓ Duyệt hết ${n} gợi ý đủ hãng + ngành`;
    }
  }

  async function duyetHet(nhomDom, loc, lam) {
    const ds = [...nhomDom.querySelectorAll(".mucDuyet")].filter((m) => m._x && loc(m._x));
    for (const m of ds) {
      const nut = m.querySelector(".nutDuyet.chinh") || m.querySelector(".nutDuyet");
      try { await bam(nut, m, () => lam(m, m._x)); } catch (e) { /* lỗi đã hiện ngay tại mục */ }
    }
  }

  function veNhom(cha, tieuDe, ghiChu, ds, veMuc) {
    const khoi = el("div", "khoiKq nhomDuyet");
    const dau = el("div", "dauNhom");
    dau.appendChild(el("h3", null, `${tieuDe} (${ds.length})`));
    khoi.appendChild(dau);
    if (ghiChu) khoi.appendChild(el("p", "viDu", ghiChu));
    const than = el("div", "dsMuc");
    for (const x of ds) than.appendChild(veMuc(x));
    if (!ds.length) than.appendChild(el("p", "viDu", "Không còn mục nào. ✓"));
    khoi.appendChild(than);
    cha.appendChild(khoi);
    return { dau, than };
  }

  function veTatCa() {
    const o = $("dsChoDuyet");
    o.innerHTML = "";
    veTomTat();
    if (!duLieu) return;

    const n1 = veNhom(o, "Gán mã bảng giá",
      "Gợi ý là của máy — chỉ ghi khi bạn bấm. Duyệt một tên là áp cho mọi dòng mang tên ấy, ở mọi tháng.",
      duLieu.gan_ma, veMucMa);
    nutHetMa = el("button", "nutDuyet chinh");
    nutHetMa.type = "button";
    nutHetMa.addEventListener("click", () => duyetHet(n1.than, (x) => x.chac, (m, x) => duyetMa(m, x, x.goi_y[0].ma)));
    n1.dau.appendChild(nutHetMa);

    const n2 = veNhom(o, "Phân loại hãng / ngành",
      "Tên hàng không có trên bảng giá (đã chọn \"Không có mã\"). Hãng và ngành chỉ chọn trong danh sách của bảng giá.",
      duLieu.phan_loai, veMucPhanLoai);
    nutHetPl = el("button", "nutDuyet chinh");
    nutHetPl.type = "button";
    nutHetPl.addEventListener("click", () => duyetHet(n2.than, (x) => x.goi_y.hang && x.goi_y.nganh,
      (m, x) => duyetPhanLoai(m, x, x.goi_y.hang, x.goi_y.nganh)));
    n2.dau.appendChild(nutHetPl);

    veNhom(o, "Giá nhập",
      "Lệch với giá nhân viên khai bên CRM, hoặc chưa có giá. \"Lấy giá CRM\" ghi giá ấy làm giá nhập của dòng; \"Giữ giá sổ\" là đã xem, sổ đúng. Ô giá gõ theo NGHÌN đồng (13500 = 13.500.000 đ).",
      duLieu.gia_nhap, veMucGia);
    capNhatNutHet();
  }

  /* ---------- tải ---------- */

  async function taiLai() {
    $("loiChoDuyet").textContent = "";
    $("dsChoDuyet").innerHTML = '<p class="dangTai">Đang gom việc chờ duyệt… (vài giây)</p>';
    $("tomTatChoDuyet").innerHTML = "";
    try {
      duLieu = await goi("/api/cho-duyet" + (ky ? "?ky=" + encodeURIComponent(ky) : ""));
      veTatCa();
    } catch (e) {
      $("dsChoDuyet").innerHTML = "";
      $("loiChoDuyet").textContent = "Không tải được: " + e.message;
    }
  }

  function kyLui(n) {
    const t = new Date(Date.now() + 7 * 3600 * 1000);
    const d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() - n, 1));
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0");
  }

  function veNutKy() {
    const o = $("nutKyChoDuyet");
    o.innerHTML = "";
    for (const [nhan, gt] of [["Tháng này", ""], ["Tháng trước", kyLui(1)]]) {
      const n = el("button", "nutNho" + (ky === gt ? " dangChon" : ""), nhan);
      n.type = "button";
      n.addEventListener("click", () => { ky = gt; veNutKy(); taiLai(); });
      o.appendChild(n);
    }
  }

  function moMan() {
    for (const id of ["manChu", "manTaiLen", "manPhanTich"]) { const m = $(id); if (m) m.hidden = true; }
    $("manChoDuyet").hidden = false;
    if (location.hash !== "#cho-duyet") history.replaceState(null, "", "#cho-duyet");
    veNutKy();
    taiLai();
  }

  function dongMan() {
    $("manChoDuyet").hidden = true;
    $("manChu").hidden = false;
    history.replaceState(null, "", location.pathname + location.search);
    if (daDoi && window.DonHang && window.DonHang.taiLai) window.DonHang.taiLai();
    daDoi = false;
  }

  document.addEventListener("DOMContentLoaded", function () {
    const the = $("theChoDuyet");
    if (the) the.addEventListener("click", moMan);
    const quay = $("nutQuayChoDuyet");
    if (quay) quay.addEventListener("click", dongMan);
    /* Mở thẳng từ link `#cho-duyet` (hộp thoại 9h00 trên máy Mac). Chờ đăng
       nhập xong rồi mới mở — trước đó Gateway chưa có token để hỏi. */
    let daMoTuLink = false;
    firebase.auth().onAuthStateChanged(function (user) {
      if (!user) { $("manChoDuyet").hidden = true; daMoTuLink = false; return; }
      if (!daMoTuLink && location.hash === "#cho-duyet") {
        daMoTuLink = true;
        moMan();
      }
    });
    window.addEventListener("hashchange", function () {
      if (location.hash === "#cho-duyet" && firebase.auth().currentUser) moMan();
    });
  });
})();
