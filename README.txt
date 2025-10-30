
# 簡易記帳（JS 版、可上 GitHub Pages / Vercel）

- `write.html`：寫入頁（本月/上月可記，首次需輸入「起始金額、預計花費（鎖定）」）
- `view.html`：檢視頁（月視圖，會從 localStorage 讀取）
- `assets/`：共用樣式與 JS 模組（ES Modules）

## 本地開啟
直接用瀏覽器打開 `write.html` / `view.html` 即可（需允許 ES Modules 的 file://，若有跨來源限制，建議用 VS Code Live Server 或任何靜態伺服器）。

## 發佈
- GitHub Pages：push 後設定 Pages 指向根目錄
- Vercel：New Project → Import → Framework: Other → Deploy

## 資料儲存
使用 `localStorage`：
- `budget.months`：各月的 { start, planned, plannedLocked }
- `budget.txns`：交易清單（含收入/支出）

> 目前「餘額」定義為：起始金額 − 當月支出（不含收入）。如要改為包含收入，之後可調整 `getMonthNumbers`。
