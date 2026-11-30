"use strict";

// Shared by the scoring service and the offline Pages preview.
const workbench = (() => {
  const views = {head: "头部", left_wrist: "左腕", right_wrist: "右腕"};
  const versions = {clean: "原片", comp: "压缩片"};
  const specs = {
    ms_ssim: ["MS-SSIM", "", 4, "越高越好。先对每个视角的帧取平均，再对有效视角等权平均。"],
    psnr: ["PSNR", "dB", 2, "越高越好。先汇总各帧的 RGB 均方误差，再换算为 dB。像素完全一致时显示 ∞。"],
    ssim: ["SSIM", "", 4, "越高越好。先对每个视角的帧取平均，再对有效视角等权平均。"],
    vsd: ["VSD", "px", 2, "越低越好。取可靠帧中的最大整幅平移量，再取各视角最大值。"],
    mv_rolelocal: ["MV-RoleLocal", "", 4, "越低越好。RGB 归一化至 0–1，取两腕所有有效帧中最大的区域 RMSE。头部不参与。"],
  };

  const byId = (id) => document.getElementById(id);
  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function legacyMetrics(result) {
    if (!result.views || !Number.isFinite(result.mean)) throw new Error("结果缺少视角统计。");
    const oldViews = {};
    for (const camera of Object.keys(views)) {
      const stat = result.views[camera];
      if (!stat || !Number.isFinite(stat.mean)) throw new Error("缺少" + views[camera] + "的统计。");
      oldViews[camera] = {...stat, value: stat.mean, valid_frames: stat.frames, status: "ok"};
    }
    return {ms_ssim: {value: result.mean, views: oldViews, status: "ok"}};
  }

  function valueText(id, data) {
    if (id === "psnr" && data?.perfect) return "∞";
    if (!data) return "—";
    return Number.isFinite(data.value) ? data.value.toFixed(specs[id][2]) : "未测得";
  }

  function renderScores(result) {
    const metrics = result.metrics || (result.status && specs[result.metric]
      ? {[result.metric]: result} : legacyMetrics(result));
    const ids = Object.keys(specs).filter(id => metrics[id]?.views);
    if (!ids.length) throw new Error("结果缺少指标统计。");
    const overview = byId("metric-scores");
    overview.replaceChildren();

    function select(id) {
      for (const button of overview.querySelectorAll("button")) {
        button.setAttribute("aria-pressed", String(button.dataset.metric === id));
      }
      byId("detail-title").textContent = specs[id][0] + " · 视角统计";
      const coverage = metrics[id].status;
      let note = specs[id][3];
      if (coverage === "partial") note += " 部分帧或视角缺少有效测量，汇总仅覆盖有效数据。";
      if (coverage === "unavailable") note += " 本次数据没有符合条件的有效帧。";
      byId("metric-note").textContent = note;
      const hasQuantiles = id === "ms_ssim";
      byId("median-heading").hidden = !hasQuantiles;
      byId("p95-heading").hidden = !hasQuantiles;
      const detail = byId("score-rows");
      detail.replaceChildren();
      for (const [camera, name] of Object.entries(views)) {
        const view = metrics[id].views[camera];
        if (!view) continue;
        const row = node("tr");
        const header = node("th", "", name);
        header.scope = "row";
        row.append(header, node("td", "", view.valid_frames + " / " + view.frames),
          node("td", "", valueText(id, view)));
        if (hasQuantiles) {
          for (const quantile of [view.median, view.p95]) {
            row.append(node("td", "", Number.isFinite(quantile) ? quantile.toFixed(4) : "—"));
          }
        }
        detail.append(row);
      }
    }

    for (const id of ids) {
      const metric = metrics[id];
      const [name, unit] = specs[id];
      const row = node("tr");
      const header = node("th");
      header.scope = "row";
      const button = node("button", "score-choice", name);
      button.dataset.metric = id;
      button.type = "button";
      button.setAttribute("aria-controls", "metric-detail-panel");
      button.addEventListener("click", () => select(id));
      header.append(button);
      if (unit) header.append(node("span", "score-unit", unit));
      row.append(header);
      const overall = node("td", "overall-score", valueText(id, metric));
      if (id === "ms_ssim") overall.id = "mean-score";
      row.append(overall);
      for (const camera of Object.keys(views)) row.append(node("td", "", valueText(id, metric.views[camera])));
      overview.append(row);
    }
    select(ids[0]);
  }

  const wrists = ["left_wrist", "right_wrist"];
  const files = new Map();
  let source = "sample";
  let currentVersion = "clean";
  let job;
  let release = [];

  // Match Python's round(n / 2), including half-to-even on odd raster dimensions.
  function centerOf(length) {
    return Math.floor(length / 2) + (length % 4 === 3 ? 1 : 0);
  }

  function centerRoi(width, height) {
    const x = centerOf(width);
    const y = centerOf(height);
    if (width < 24 || height < 24) return null;
    return {x0: x - 12, x1: x + 12, y0: y - 12, y1: y + 12};
  }

  function preview(camera) {
    const name = views[camera] + versions[currentVersion];
    const figure = node("figure", "roi-figure");
    const title = node("h4", "", views[camera]);
    const stage = node("div", "roi-stage");
    const caption = node("figcaption", "roi-coordinates");
    figure.append(title, stage, caption);

    const file = files.get(camera + "_" + currentVersion);
    if (source === "files" && !file) {
      stage.append(node("span", "roi-placeholder", "请选择" + name));
      return figure;
    }
    const measured = source === "job" ? job.metric.views[camera] : null;
    if (source === "job" && !measured) {
      stage.append(node("span", "roi-placeholder", "本次任务未包含该视角"));
      return figure;
    }
    const local = source === "files";
    const frame = node("div", "roi-frame");
    const media = node(local ? "video" : "img");
    if (local) {
      media.muted = true;
      media.playsInline = true;
      media.preload = "auto";
      media.setAttribute("aria-label", name + "本地画面");
    } else {
      media.alt = name + (source === "sample" ? "合成样例首帧" : "任务解码首帧");
    }
    const outline = node("span", "roi-outline");
    outline.hidden = true;
    outline.setAttribute("aria-hidden", "true");
    frame.append(media, outline);
    stage.append(frame);

    function showRoi() {
      const width = measured?.width ?? (local ? media.videoWidth : media.naturalWidth);
      const height = measured?.height ?? (local ? media.videoHeight : media.naturalHeight);
      if (!width || !height) return;
      const roi = measured ? measured.roi : centerRoi(width, height);
      frame.style.aspectRatio = width + " / " + height;
      frame.style.setProperty("--roi-aspect", width / height);
      frame.style.width = "min(100%, " + (164 * width / height) + "px)";
      stage.style.setProperty("--roi-zoom", Math.max(1, Math.min(width, height) / 96));
      if (!roi) {
        caption.textContent = width + " × " + height + " px · 画幅不足 24 × 24 px";
        return;
      }
      outline.style.left = (100 * roi.x0 / width) + "%";
      outline.style.top = (100 * roi.y0 / height) + "%";
      outline.style.width = (100 * (roi.x1 - roi.x0) / width) + "%";
      outline.style.height = (100 * (roi.y1 - roi.y0) / height) + "%";
      outline.hidden = false;
      caption.textContent = width + " × " + height + " px · x [" + roi.x0 + ", " + roi.x1 +
        ") · y [" + roi.y0 + ", " + roi.y1 + ")";
    }
    function unavailable() {
      stage.replaceChildren(node("span", "roi-placeholder", local ? "浏览器无法预览该视频" : "首帧图像读取失败"));
      if (local) {
        caption.textContent = byId("roi-panel").dataset.live ? "仍可提交，在计算完成后查看解码首帧。" : "可在 gnode05 工作台提交并查看解码首帧。";
      }
      if (measured) showRoi();
    }
    media.addEventListener(local ? "loadedmetadata" : "load", showRoi);
    media.addEventListener("error", unavailable, {once: true});
    if (local) {
      const url = URL.createObjectURL(file);
      release.push(() => {
        media.removeEventListener("error", unavailable);
        media.removeAttribute("src");
        media.load();
        URL.revokeObjectURL(url);
      });
      media.src = url;
    } else if (measured) {
      media.src = "/api/jobs/" + encodeURIComponent(job.id) + "/previews/" + camera + "/" + currentVersion + ".png";
      showRoi();
    } else {
      media.src = byId("roi-panel").dataset.samples + camera + "_" + currentVersion + ".png";
    }
    return figure;
  }

  function renderWrists() {
    release.forEach(cleanup => cleanup());
    release = [];
    byId("roi-source").textContent = {
      sample: "合成样例首帧", files: "本地视频预览", job: "本次任务解码首帧",
    }[source];
    byId("roi-local-note").hidden = source !== "files";
    for (const button of byId("roi-version").querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.version === currentVersion));
    }
    byId("roi-pair").replaceChildren(...wrists.map(preview));
  }

  function useFiles() {
    source = files.size ? "files" : "sample";
    job = null;
    renderWrists();
  }

  function setFile(key, file) {
    if (file) files.set(key, file);
    else files.delete(key);
    if (file && !key.startsWith("head_")) currentVersion = key.endsWith("_clean") ? "clean" : "comp";
    useFiles();
  }

  function init() {
    for (const button of byId("roi-version").querySelectorAll("button")) {
      button.addEventListener("click", () => {
        currentVersion = button.dataset.version;
        renderWrists();
      });
    }
    byId("roi-zoom").addEventListener("change", event => {
      byId("roi-pair").classList.toggle("zoom-in", event.target.checked);
    });
    renderWrists();
  }

  return {
    init, renderScores, setFile, useFiles,
    useSample() { source = "sample"; renderWrists(); },
    showJob(id, metric) {
      if (!id || !metric?.views) return;
      job = {id, metric};
      source = "job";
      renderWrists();
    },
  };
})();
