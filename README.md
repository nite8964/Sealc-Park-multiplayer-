# Sealc Park 多人版（Render 免費版）

真多人即時版 Sealc Park：訪客揀角色、寫名入園，見到其他真訪客即時行嚟行去，可以揸車、坐天星小輪過維港、撳成員派指令（模擬）。**冇資料庫、唔儲存任何資料**，全部喺記憶體，伺服器重啟就重置。

## 部署步驟（Cheng 自己做，約 10 分鐘）

Render 免費版要連 GitHub 倉庫部署，唔可以就咁上載檔案。

### 第一步：將程式放上 GitHub
1. 去 https://github.com 開帳戶（如果未有），登入。
2. 右上角「+」→「New repository」，名打 `sealc-park-multiplayer`，揀 **Public**，撳「Create repository」。
3. 將呢個資料夾入面所有檔案（`server.js`、`package.json`、`render.yaml`、`README.md`、`public/` 資料夾）上載：喺新倉庫頁面撳「uploading an existing file」，拖晒入去，撳「Commit changes」。
   - 唔使上載 `node_modules/`（如果有）。

### 第二步：喺 Render 開服務
1. 去 https://render.com 撳「Get Started」，用 GitHub 帳戶登入（免費，唔使信用卡）。
2. 撳「New +」→「Web Service」。
3. 揀啱啱個 GitHub 倉庫 `sealc-park-multiplayer`，撳「Connect」。
4. 設定：
   - Name：`sealc-park-multiplayer`（會變成網址一部分）
   - Region：揀 **Singapore**（離香港最近）
   - Branch：`main`
   - Build Command：`npm install`
   - Start Command：`npm start`
   - Instance Type：揀 **Free**
5. 撳「Create Web Service」，等幾分鐘部署完成。
6. 完成後頁面頂會有一條網址，類似 `https://sealc-park-multiplayer.onrender.com` —— 呢條就係公開連結，俾任何人撳入去就玩到。

> 倉庫入面有 `render.yaml`，Render 有機會自動讀取上面設定，你核對一次啱唔啱就得。

## 之後更新點算
改完程式上載去 GitHub（Commit），Render 會自動重新部署，網址唔變。

## 免費版限制（要知）
- **閒置 15 分鐘會瞓覺**：下一個訪客入嚟要等大約 1 分鐘伺服器瞓醒，頁面會顯示「伺服器瞓醒緊」畫面，唔好閂。
- 每月 750 小時免費額度，一個服務 24 小時開住都夠（瞓覺唔計）。
- 冇資料庫：訪客名、位置、車嘅位置全部唔儲存，重啟即重置。
- 免費版效能有限，同時太多人（幾十個以上）可能會慢。

## 本地試玩（可選）
```
npm install
npm start
```
開 http://localhost:3000

## 玩法
- 入園前：揀 1/10 角色 + 寫名
- 行路：WASD / 手機虛擬搖桿；拖動轉鏡頭；滾輪縮放
- 揸車：行近架車撳 E（或「上車揸」掣），WASD 駕駛，E 落車
- 天星小輪：行去碼頭，等小輪埋岸撳 E 上船，自動過海落船
- 成員：撳塔前成員（或左上角名單）派指令，模擬回覆，唔儲存
