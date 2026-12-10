/* =================================
   小组件额外样式
================================= */

(function installWidgetGalleryStyles() {
  if (document.getElementById('deskWidgetExtraStyles')) return;

  const style = document.createElement('style');
  style.id = 'deskWidgetExtraStyles';

  style.textContent = `
    .desktop-widget.widget-photo {
      display: block !important;
      overflow: hidden !important;
      padding: 0 !important;
      box-sizing: border-box;
      border-radius: 20px;
    }

    .desktop-widget.widget-photo .widget-photo-image {
      display: block !important;
      width: 100% !important;
      height: 100% !important;
      object-fit: cover !important;
      border-radius: inherit;
    }

    .desktop-widget.widget-photo .widget-photo-empty {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 30px;
      color: rgba(255,255,255,.85);
      background: rgba(255,255,255,.18);
    }

    .widget-editor-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 18px;
    }

    .widget-editor-heading h2 {
      margin: 0;
    }

    .widget-editor-heading button {
      width: 34px;
      height: 34px;
      border: 0;
      border-radius: 50%;
      font-size: 22px;
      background: rgba(128,128,128,.15);
    }

    .widget-gallery-desc {
      opacity: .65;
      margin-bottom: 16px;
    }

    .widget-gallery-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .widget-gallery-item {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      padding: 12px;
      border: 1px solid rgba(128,128,128,.18);
      border-radius: 16px;
      background: rgba(128,128,128,.08);
      color: inherit;
      text-align: left;
    }

    .widget-gallery-preview {
      width: 100px;
      height: 76px;
      flex-shrink: 0;
      overflow: hidden;
      border-radius: 10px;
      background: rgba(128,128,128,.12);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .widget-gallery-info {
      display: flex;
      flex: 1;
      min-width: 0;
      flex-direction: column;
      gap: 5px;
    }

    .widget-gallery-info span,
    .widget-gallery-info small {
      font-size: 12px;
      opacity: .65;
    }

    .widget-gallery-plus {
      font-size: 24px;
      opacity: .7;
    }

    .wg-preview-profile,
    .wg-preview-number,
    .wg-preview-horizontal,
    .wg-preview-grid {
      width: 100%;
      height: 100%;
      padding: 8px;
      box-sizing: border-box;
      background: rgba(128,128,128,.12);
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
      overflow: hidden;
      font-size: 9px;
    }

    .wg-preview-cover {
      height: 18px;
      background: rgba(128,128,128,.35);
      border-radius: 5px;
    }

    .wg-preview-avatar {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: rgba(128,128,128,.5);
    }

    .wg-preview-number strong {
      font-size: 26px;
    }

    .wg-preview-horizontal {
      flex-direction: row;
      align-items: center;
      gap: 8px;
    }

    .wg-preview-image {
      width: 35px;
      height: 45px;
      flex-shrink: 0;
      border-radius: 5px;
      background: rgba(128,128,128,.4);
    }

    .wg-preview-horizontal > div:last-child {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .wg-preview-photo {
      width: 68px;
      height: 68px;
      border-radius: 9px;
      background: linear-gradient(135deg, #b8c7bd, #798e9b);
    }

    .wg-preview-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr;
    }

    .wg-preview-grid span,
    .wg-preview-grid div {
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(128,128,128,.15);
      border-radius: 4px;
    }

    .widget-restore-style {
      background: #777 !important;
      color: white !important;
      margin-top: 8px;
    }

    .widget-cancel {
      background: #888 !important;
      color: white !important;
    }

    .widget-photo-editor-preview {
      width: 130px;
      height: 130px;
      margin: 10px auto 18px;
      border-radius: 18px;
      overflow: hidden;
      display: flex;
      justify-content: center;
      align-items: center;
      background: rgba(128,128,128,.15);
      font-size: 32px;
    }

    .widget-photo-editor-preview img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .widget-image-hint {
      display: block;
      opacity: .6;
      font-size: 12px;
      margin-top: 5px;
    }
  `;

  document.head.appendChild(style);
})();

/* =================================
   窗口变化与初始化
================================= */

window.addEventListener('resize', () => {
  if (desktop && desktop.classList.contains('active')) {
    arrangeDesktop();
  }
});

window.addEventListener('load', initDesktop);
