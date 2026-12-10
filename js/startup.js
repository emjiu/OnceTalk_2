
(function () {
  const MIN_SPLASH_TIME = 2800;

  let startupStarted = false;
  let themePromise = null;

  // 让 global.js 可以把主题加载任务交给启动系统
  window.onceTalkWaitForTheme = function (loadThemeFn) {
    if (!themePromise) {
      themePromise = Promise.resolve().then(() => loadThemeFn());
    }
    return themePromise;
  };

  async function startOnceTalk() {
    if (startupStarted) return;
    startupStarted = true;

    const startTime = Date.now();
    const boot = document.getElementById('bootBlackScreen');
    const app = document.getElementById('app');
    const lockScreen = document.getElementById('lockScreen');

    if (app) app.style.opacity = '1';

    // 等待主题加载任务和开屏最短时间
    const waitTheme = themePromise || Promise.resolve();

    await Promise.allSettled([
      waitTheme,
      new Promise(resolve => {
        const remaining = Math.max(
          0,
          MIN_SPLASH_TIME - (Date.now() - startTime)
        );
        setTimeout(resolve, remaining);
      })
    ]);

    // 开屏结束，显示锁屏
    if (lockScreen) {
      lockScreen.classList.remove('unlocked');
      lockScreen.style.display = '';
    }

    if (boot) {
      boot.style.opacity = '0';

      setTimeout(() => {
        boot.style.display = 'none';
      }, 400);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    startOnceTalk();
  });
})();

