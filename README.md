# 哈喵呱 HAMEOWGUA 官網 v2.11

純靜態網站（HTML/CSS/JS），可直接部署到 GitHub Pages、Netlify、Vercel 或 Railway。

## 檔案
| 檔案 | 用途 |
|---|---|
| `index.html` | 首頁：品牌介紹、教學模組、品牌視覺 |
| `propfirm.html` | Prop Firm 教學、兩種試算、三家期貨平台的規格手冊及合作邀請碼。規則異動時同步核對各章、對照表、試算與日期。搜尋及目錄使用 section[id] 與 data-label，新增章節時請同步更新目錄。 |
| `courses.html` | 出金實績、對沖與高階培訓共四個方案、資金門檻、流程、FAQ、免責聲明 |
| `contact.html` | IG / YouTube / Discord / Email 與諮詢表單（mailto） |
| `config.js` | **唯一需要修改的設定檔**：Shopify、Botpress、聯絡資訊 |
| `assets/` | 樣式、程式、圖片 |
| `download-images.ps1` | 把 Drive 圖片下載到 `assets/img`（可選） |

## 1. 串接 Shopify（課程購買）
1. 對沖指導與高階交易培訓各有兩種上課方式。若使用 Shopify，請分別建立四個數位商品。一對一為 NT$64,000 與 NT$96,000，影片版為 NT$32,000 與 NT$48,000。
2. 安裝 **Buy Button** 銷售管道 → 為商品建立 Buy Button → 產生程式碼。
3. 從程式碼中複製 `domain`、`storefrontAccessToken`、商品 `id`，填入 `config.js` 的 `shopify`。
4. 未填寫時，課程卡片會自動改為「私訊報名」按鈕導向聯絡頁。

## 2. 串接 Botpress（AI 客服）
1. Botpress Studio 建立 Bot，把 courses.html 的課程內容、FAQ、免責聲明放進 Knowledge Base。
2. Webchat → Share / Embed，複製兩行 `<script src="...">` 的網址：
   - 第一行（`cdn.botpress.cloud/webchat/.../inject.js`）→ `botpress.injectUrl`
   - 第二行（`files.bpcontent.cloud/...js`）→ `botpress.configUrl`
3. 在 Botpress 的 Allowed Origins 加入你的網站網域。
4. 未填寫時，右下角會顯示備用的聯絡小視窗（Discord / IG / Email）。

## 3. 圖片

三頁的社群分享圖為 `assets/img/hameowgua-share.png`。換圖時請同步調整預覽圖尺寸及替代文字。
所有圖片都放在 `assets/img/`、`assets/icons/`，不再讀取 Google Drive。換圖時覆蓋同名檔案並升版即可。
- 首頁首屏：`brand-2-cutout.png`（白貓貓去背表情特寫，樣式見 `assets/hero-photo.css`）
- 頁首、頁尾、客服頭像：`brand-1.png`；教學介紹：`brand-3.png`（右側裁切）
- 哈喵呱的日常（`#daily`）使用 `assets/previews/daily-mnq.mp4` 和 `daily-mv.mp4`，封面為同名 WebP，Instagram 主頁沿用 `config.js` 內的 `contact.instagram`；首頁邀請區：`welcome-sign.webp`（樣式見 `assets/welcome-sign.css`）
- 出金證書一律使用 `cert-*-redacted.webp`（已遮蔽姓名與證書 QR Code）；月度出金改為 courses.html 內的文字表格。**未遮蔽的原圖不可放進這個 repo。**

## 4. 合規提醒
- 已移除合約中的身分證字號、住址與銀行帳號，**請勿放到網站上**。
- 出金實績頁與頁尾均附「不保證獲利／歷史績效不代表未來」聲明，請保留。

## 5. 版本更新機制
- 每頁上方 Logo 旁顯示目前版本（取自 `<meta name="site-version">`）；點一下會檢查 `version.json`，有新版就直接更新，已是最新版則強制重新載入最新檔案。
- 網頁載入時、每 5 分鐘、以及切回分頁時，會讀取 `version.json`；若版本號比頁面新，會先跳出「網站有新版本」提示，訪客按「立即更新」才會強制重新下載並重新整理，按「稍後」則不打擾。
- 發布新版時：HTML 的 `site-version`、`?v=` 資源版本號與 `version.json` 需一起更新（同一版 zip 已處理好）。

## 6. PWA（安裝成 App）
- `manifest.webmanifest`＋`sw.js`：可在 Android／電腦版 Chrome、Edge 按「安裝 App」，iPhone 則由 Safari「分享 → 加入主畫面」。
- 離線時仍可瀏覽已看過的頁面；`version.json` 永遠走網路，所以更新提示照常運作。
- App 圖示在 `assets/icons/`，想改用品牌 Logo 時覆蓋同名 PNG（192、512、maskable-512、apple-touch-icon 180）即可。

## 7. GA4 流量分析
- `config.js` → `ga4.measurementId`（目前 `G-JNJEQCQR6T`，GA 資源「哈喵呱 HAMEOWGUA 官網」）。留空即停用。
- 自動記錄：網頁瀏覽、捲動、外連點擊（GA4 加強型評估），並附 `display_mode`（browser／pwa）與 `site_version`。
- 自訂事件：`generate_lead`（送出諮詢表單）、`enroll_click`（課程報名）、`add_to_cart`（Shopify 加入購物車）、`cta_click`、`sns_click`、`contact_email_click`、`chat_open`（AI 客服）、`faq_open`、`proof_filter`、`image_zoom`、`qr_open`、`pwa_install_click`、`pwa_installed`、`version_check`。
- 建議到 GA4「管理 → 事件」把 `generate_lead`、`enroll_click` 標成「關鍵事件」，就能看報名轉換率。

## 8. 累計訪客人數
- 頁首 QR Code 右邊顯示累計訪客（`config.js` → `counter`），使用免費的 Abacus 計數服務，每個瀏覽器只計一次（localStorage 記錄）。
- 服務無法連線時徽章自動隱藏，不影響網站。設定 `enabled: false` 可關閉。
- 計數器的管理金鑰（可重設或設定起始值）不放在 repo，請另外保存。

## 9. 影片版試看
- 站內入口 courses.html#preview，單片分享 courses.html#preview-po3 與 courses.html#preview-om。外部連結進站後由訪客自行按播放。
- 僅 assets/previews 中的兩段短片、繁中字幕與兩張封面屬於試看。勿放入完整版、付費講義或私人登入資料。播放需連線。
- GA4 沿用官網設定。preview_start 代表實際開始播放，preview_complete 代表播放器抵達片尾，preview_contact 代表點擊播放器內的諮詢，preview_plan 代表查看課程方案。依 clip 和 course 分組。諮詢與郵件草稿都不能直接當作成交。
- 已購課學員從導覽列的「學員登入」進入自習室，以購課信箱驗證。
