'use strict';
if (!window.MJUI||!window.MJStorage||!window.MJSettlement||!window.MJShareCard) {
  const app=document.getElementById('app');
  if(app)app.textContent='應用程式模組未能載入，請重新整理頁面或檢查網站檔案。';
} else window.MJUI.init();
