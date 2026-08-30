/*
  ============================================================
  唐意赢 · 个人简历网站 - 全局交互脚本
  ============================================================
  本网站为个人简历网站，非单页简历网页，包含多页面结构与交互逻辑。
  
  功能清单：
    01. 导航栏滚动效果（背景加深 + 阴影）
    02. 移动端汉堡菜单 / 侧边栏切换
    03. 当前页面导航高亮（自动识别）
    04. 滚动渐入动画（Intersection Observer）
    05. 页面链接点击淡出过渡
    06. 证书图片加载失败占位符
  ============================================================
*/

(function () {
  "use strict";

  // ========================================
  // 01. DOM 元素缓存
  // ========================================
  const navbar = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const sidebarClose = document.getElementById("sidebarClose");
  const sidebarLinks = document.querySelectorAll(".sidebar-link");
  const navLinks = document.querySelectorAll(".nav-link");
  const fadeElements = document.querySelectorAll(".fade-in-up");
  const pageLinks = document.querySelectorAll('a[href$=".html"]');

  // ========================================
  // 02. 导航栏滚动效果
  //    - 滚动超过 50px 后，导航栏添加 .scrolled 类
  //    - CSS 中 .navbar.scrolled 会加深背景并添加阴影
  // ========================================
  function handleNavbarScroll() {
    if (!navbar) return;

    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  // 使用 passive 监听提升滚动性能
  window.addEventListener("scroll", handleNavbarScroll, { passive: true });
  // 页面加载时立即执行一次
  handleNavbarScroll();

  // ========================================
  // 03. 移动端汉堡菜单 / 侧边栏
  // ========================================

  /**
   * 打开侧边栏
   */
  function openSidebar() {
    if (!sidebar || !sidebarOverlay || !hamburger) return;
    sidebar.classList.add("active");
    sidebarOverlay.classList.add("active");
    hamburger.classList.add("active");
    // 禁止背景滚动
    document.body.style.overflow = "hidden";
  }

  /**
   * 关闭侧边栏
   */
  function closeSidebar() {
    if (!sidebar || !sidebarOverlay || !hamburger) return;
    sidebar.classList.remove("active");
    sidebarOverlay.classList.remove("active");
    hamburger.classList.remove("active");
    // 恢复背景滚动
    document.body.style.overflow = "";
  }

  // 汉堡菜单按钮点击 → 切换侧边栏
  if (hamburger) {
    hamburger.addEventListener("click", function () {
      if (sidebar.classList.contains("active")) {
        closeSidebar();
      } else {
        openSidebar();
      }
    });
  }

  // 点击遮罩层 → 关闭侧边栏
  if (sidebarOverlay) {
    sidebarOverlay.addEventListener("click", closeSidebar);
  }

  // 点击关闭按钮 → 关闭侧边栏
  if (sidebarClose) {
    sidebarClose.addEventListener("click", closeSidebar);
  }

  // 按 ESC 键 → 关闭侧边栏
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && sidebar && sidebar.classList.contains("active")) {
      closeSidebar();
    }
  });

  // 侧边栏链接点击后自动关闭侧边栏
  sidebarLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      closeSidebar();
    });
  });

  // 窗口尺寸变化时，如果回到桌面端则自动关闭侧边栏
  window.addEventListener("resize", function () {
    if (window.innerWidth > 768 && sidebar && sidebar.classList.contains("active")) {
      closeSidebar();
    }
  });

  // ========================================
  // 04. 当前页面导航高亮
  //     根据当前文件名自动为对应的导航链接添加 .active 类
  // ========================================
  function highlightCurrentPage() {
    // 获取当前页面文件名（如 index.html、about.html）
    var path = window.location.pathname;
    var currentPage = path.substring(path.lastIndexOf("/") + 1) || "index.html";

    // 如果直接打开文件（file:// 协议），pathname 可能包含完整路径
    // 取最后一段作为文件名
    if (currentPage.indexOf("\\") !== -1) {
      currentPage = currentPage.substring(currentPage.lastIndexOf("\\") + 1);
    }

    // 处理桌面端导航链接
    navLinks.forEach(function (link) {
      link.classList.remove("active");
      var href = link.getAttribute("href");
      if (href === currentPage) {
        link.classList.add("active");
      }
    });

    // 处理侧边栏导航链接
    sidebarLinks.forEach(function (link) {
      link.classList.remove("active");
      var href = link.getAttribute("href");
      if (href === currentPage) {
        link.classList.add("active");
      }
    });
  }

  highlightCurrentPage();

  // ========================================
  // 05. 滚动渐入动画（Intersection Observer）
  //     当 .fade-in-up 元素进入视口时，添加 .visible 类触发 CSS 动画
  // ========================================
  function initScrollAnimations() {
    // 如果浏览器不支持 IntersectionObserver，直接显示所有元素
    if (!("IntersectionObserver" in window)) {
      fadeElements.forEach(function (el) {
        el.classList.add("visible");
      });
      return;
    }

    var observerOptions = {
      root: null,          // 以视口为基准
      rootMargin: "0px",
      threshold: 0.15,     // 元素可见 15% 时触发
    };

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // 获取自定义延迟（用于错开动画时间）
          var delay = entry.target.style.animationDelay || "0s";
          var delayMs = parseFloat(delay) * 1000;

          setTimeout(function () {
            entry.target.classList.add("visible");
          }, delayMs);

          // 动画触发后取消观察，避免重复触发
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    fadeElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  initScrollAnimations();

  // ========================================
  // 06. 页面链接点击淡出过渡
  //     点击站内链接时，先淡出当前页面，再跳转
  // ========================================
  pageLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      var href = this.getAttribute("href");

      // 跳过外部链接、锚点链接、空链接
      if (!href || href.startsWith("http") || href.startsWith("#") || href.startsWith("mailto:")) {
        return;
      }

      // 如果是当前页面链接，不做过渡
      var currentPath = window.location.pathname;
      var currentFile = currentPath.substring(currentPath.lastIndexOf("/") + 1);
      if (href === currentFile) {
        return;
      }

      e.preventDefault();

      // 添加淡出动画类
      document.body.classList.add("page-leaving");

      // 动画结束后跳转（与 CSS 中 page-fade-out 的 0.3s 对应）
      setTimeout(function () {
        window.location.href = href;
      }, 300);
    });
  });

  // ========================================
  // 07. 证书图片加载失败处理
  //     当证书图片加载失败时，显示占位符
  // ========================================
  function initCertPlaceholders() {
    var certImages = document.querySelectorAll(".cert-image-wrapper img");

    certImages.forEach(function (img) {
      // 如果图片已经加载失败（complete 为 true 但 naturalWidth 为 0）
      if (img.complete && img.naturalWidth === 0) {
        showCertPlaceholder(img);
      }

      // 监听加载错误事件
      img.addEventListener("error", function () {
        showCertPlaceholder(this);
      });
    });
  }

  /**
   * 将加载失败的图片替换为占位符
   * @param {HTMLImageElement} img - 加载失败的图片元素
   */
  function showCertPlaceholder(img) {
    img.style.display = "none";

    // 检查是否已经创建了占位符（避免重复创建）
    if (img.parentElement.querySelector(".cert-placeholder")) return;

    var placeholder = document.createElement("div");
    placeholder.className = "cert-placeholder";
    placeholder.innerHTML =
      '<div class="cert-placeholder-icon">📄</div>' +
      "<span>图片待添加</span>";

    img.parentElement.appendChild(placeholder);
  }

  initCertPlaceholders();

  // ========================================
  // 08. 头像图片加载失败处理
  //     当头像图片加载失败时，显示文字占位符
  //     （HTML 中已通过 onerror 内联处理，此处作为备用方案）
  // ========================================
  function initAvatarFallback() {
    var avatarImg = document.querySelector(".hero-avatar img");
    if (!avatarImg) return;

    avatarImg.addEventListener("error", function () {
      this.style.display = "none";
      var placeholder = this.nextElementSibling;
      if (placeholder && placeholder.classList.contains("avatar-placeholder")) {
        placeholder.style.display = "flex";
      }
    });
  }

  initAvatarFallback();

  // ========================================
  // 09. 平滑滚动到顶部
  //     页面加载时自动滚动到顶部，避免浏览器记住上次滚动位置
  // ========================================
  window.addEventListener("load", function () {
    window.scrollTo(0, 0);
  });

  // ========================================
  // 10. 控制台欢迎信息
  // ========================================
  console.log(
    "%c⚡ 唐意赢 · IC探索者 %c个人简历网站",
    "color: #38bdf8; font-size: 16px; font-weight: bold;",
    "color: #94a3b8; font-size: 14px;"
  );
  console.log(
    "%c集成电路新生 · 用AI思维探索芯片未来",
    "color: #64748b; font-size: 12px;"
  );

})();