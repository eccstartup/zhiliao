(() => {
  "use strict";

  const RELEASES_API = "https://api.github.com/repos/eccstartup/desktop-ai/releases?per_page=30";
  const stableDmg = /-arm64\.dmg$/i;
  const windowsExe = /-win-x64\.exe$/i;

  const setText = (selector, text) => {
    if (!text) return;
    document.querySelectorAll(selector).forEach((node) => {
      node.textContent = text;
    });
  };

  const setLink = (selector, href) => {
    if (!href) return;
    document.querySelectorAll(selector).forEach((node) => {
      node.href = href;
    });
  };

  const findAsset = (release, pattern) => (release.assets || []).find((asset) => pattern.test(asset.name));

  const displaySize = (bytes) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    return `约 ${Math.round(bytes / 1024 / 1024)} MB`;
  };

  const displayDate = (isoDate) => {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return "";
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Shanghai",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
        .formatToParts(date)
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, part.value]),
    );
    return `${parts.year}.${parts.month}.${parts.day}`;
  };

  const shortTitle = (release) => {
    const name = String(release.name || "").trim();
    const segments = name.split("·");
    return segments.length > 1 ? segments.slice(1).join("·").trim() : name || release.tag_name;
  };

  const publicVersion = (tag) => {
    const match = String(tag || "").match(/^v?(\d+(?:\.\d+)*)/);
    return match ? `v${match[1]}` : String(tag || "");
  };

  const platformOf = (release) => {
    const assets = release.assets || [];
    if (assets.some((asset) => /\.dmg$/i.test(asset.name))) return "macOS";
    if (assets.some((asset) => /\.exe$/i.test(asset.name))) return "Windows";
    return "其他";
  };

  const createReleaseRow = (release) => {
    const row = document.createElement("a");
    row.className = "release-row";
    row.href = release.html_url;
    row.target = "_blank";
    row.rel = "noopener noreferrer";

    const kind = release.prerelease ? "preview" : "stable";
    const tag = document.createElement("span");
    tag.className = `release-tag release-tag--${kind}`;
    tag.textContent = release.prerelease ? "预览版" : "稳定版";

    const version = document.createElement("span");
    version.className = "release-version";
    version.textContent = release.tag_name;

    const title = document.createElement("span");
    title.className = "release-title";
    title.textContent = shortTitle(release);

    const platform = document.createElement("span");
    platform.className = "release-platform";
    platform.textContent = platformOf(release);

    const date = document.createElement("time");
    date.dateTime = release.published_at || "";
    date.textContent = displayDate(release.published_at);

    const arrow = document.createElement("span");
    arrow.className = "release-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";

    row.append(tag, version, title, platform, date, arrow);
    return row;
  };

  const applyReleaseData = (releases) => {
    const sorted = releases
      .filter((release) => release && !release.draft && release.tag_name && Array.isArray(release.assets))
      .sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));

    const stable = sorted.find((release) => !release.prerelease && findAsset(release, stableDmg));
    const windows = sorted.find((release) => release.prerelease && findAsset(release, windowsExe));

    if (stable) {
      const dmg = findAsset(stable, stableDmg);
      setText("[data-stable-version]", publicVersion(stable.tag_name));
      setLink("[data-stable-download]", dmg.browser_download_url);
      setLink("[data-stable-notes]", stable.html_url);
      setText("[data-stable-size]", displaySize(dmg.size));
    }

    if (windows) {
      const exe = findAsset(windows, windowsExe);
      const sha = findAsset(windows, /\.exe\.sha256$/i);
      setText("[data-windows-version]", publicVersion(windows.tag_name));
      setLink("[data-windows-download]", exe.browser_download_url);
      setLink("[data-windows-notes]", windows.html_url);
      setText("[data-windows-size]", displaySize(exe.size));
      if (sha) {
        setLink("[data-windows-sha256]", sha.browser_download_url);
        document.querySelectorAll("[data-windows-sha256]").forEach((node) => {
          node.hidden = false;
        });
      } else {
        document.querySelectorAll("[data-windows-sha256]").forEach((node) => {
          node.hidden = true;
        });
      }
    }

    const releaseList = document.querySelector("[data-release-list]");
    if (releaseList && sorted.length) {
      releaseList.replaceChildren(...sorted.slice(0, 3).map(createReleaseRow));
    }
  };

  const syncReleases = async () => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(RELEASES_API, {
        headers: { Accept: "application/vnd.github+json" },
        signal: controller.signal,
      });
      if (!response.ok) return;

      const releases = await response.json();
      if (Array.isArray(releases)) applyReleaseData(releases);
    } catch {
      // Keep the static download links when GitHub is unreachable or rate-limited.
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const setupLightbox = () => {
    const dialog = document.querySelector("#lightbox");
    if (!dialog) return;

    const image = dialog.querySelector("#lightbox-image");
    const title = dialog.querySelector("#lightbox-title");
    const caption = dialog.querySelector("#lightbox-caption");
    const closeButton = dialog.querySelector(".lightbox-close");
    let lastTrigger = null;

    document.querySelectorAll("[data-lightbox]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        if (typeof dialog.showModal !== "function") {
          window.open(trigger.dataset.full, "_blank", "noopener,noreferrer");
          return;
        }

        lastTrigger = trigger;
        image.src = trigger.dataset.full;
        image.alt = trigger.querySelector("img")?.alt || "";
        title.textContent = trigger.dataset.title || "界面预览";
        caption.textContent = trigger.dataset.caption || "";
        dialog.showModal();
        document.body.classList.add("modal-open");
      });
    });

    closeButton?.addEventListener("click", () => dialog.close());

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      lastTrigger?.focus();
    });
  };

  setupLightbox();
  void syncReleases();
})();
