import api, { unwrap } from "./api";

const UPLOAD = "/upload/";

const urlOf = (source) => (typeof source === "string" ? source : source?.secure_url || source?.url || "");

const isCloudinary = (url) => url.includes("res.cloudinary.com") && url.includes(UPLOAD);

/* Cloudinary picks the format and quality; static /images files are served as they are. */
export function imageUrl(source, width) {
  const url = urlOf(source);
  if (!url || !isCloudinary(url)) return url;
  const transform = width ? `f_auto,q_auto,c_limit,w_${width}` : "f_auto,q_auto";
  return url.replace(UPLOAD, `${UPLOAD}${transform}/`);
}

export function imageSrcSet(source, widths = [480, 800, 1200, 1600]) {
  const url = urlOf(source);
  if (!url || !isCloudinary(url)) return undefined;
  return widths.map((w) => `${imageUrl(source, w)} ${w}w`).join(", ");
}

export function videoPoster(video, width = 960) {
  if (video?.thumbnail) return imageUrl(video.thumbnail, width);
  const url = urlOf(video?.video);
  if (!url.includes("/video/upload/")) return "";
  return url
    .replace("/video/upload/", `/video/upload/so_1,c_fill,ar_16:9,w_${width},q_auto/`)
    .replace(/\.[a-z0-9]+$/i, ".jpg");
}

export function videoStream(video) {
  const url = urlOf(video?.video);
  if (!url.includes("/video/upload/")) return url;
  return url.replace("/video/upload/", "/video/upload/q_auto,vc_auto/").replace(/\.[a-z0-9]+$/i, ".mp4");
}

export function embedFor(video) {
  if (!video) return null;
  const provider = video.provider || video.source;
  const id = video.videoId || video.youtubeId || video.vimeoId;
  if (!id) return null;
  if (provider === "vimeo")
    return { provider, id, src: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`, thumb: "" };
  return {
    provider: "youtube",
    id,
    src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`,
    thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

export const UPLOAD_LIMITS = {
  image: {
    bytes: 10 * 1024 * 1024,
    types: ["image/jpeg", "image/png", "image/webp"],
    label: "JPG, PNG or WebP up to 10 MB",
  },
  video: {
    bytes: 100 * 1024 * 1024,
    types: ["video/mp4", "video/quicktime", "video/webm"],
    label: "MP4, MOV or WebM up to 100 MB",
  },
  raw: { bytes: 20 * 1024 * 1024, types: ["application/pdf"], label: "PDF up to 20 MB" },
};

export function checkFile(file, resourceType) {
  const limit = UPLOAD_LIMITS[resourceType];
  if (!limit.types.includes(file.type))
    return `${file.name}: choose a ${limit.label.split(" up to")[0]} file.`;
  if (file.size > limit.bytes) return `${file.name} is too large (${limit.label}).`;
  return "";
}

/*
 * Uploads straight from the browser to Cloudinary with a short-lived
 * signature from our API. The admin token is never sent to Cloudinary.
 */
export async function uploadFile(file, { resourceType = "image", folder, onProgress, signal } = {}) {
  const problem = checkFile(file, resourceType);
  if (problem) throw new Error(problem);

  const sig = unwrap(await api.post("/admin/uploads/signature", { resourceType, folder }));
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("signature", sig.signature);
  form.append("folder", sig.folder);

  const data = await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sig.cloudName}/${resourceType}/upload`);
    xhr.upload.onprogress = (event) =>
      event.lengthComputable && onProgress?.(Math.round((event.loaded / event.total) * 100));
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) resolve(body);
        else reject(new Error(body?.error?.message || "Upload failed."));
      } catch {
        reject(new Error("Upload failed."));
      }
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection and try again."));
    xhr.onabort = () => reject(new Error("Upload cancelled."));
    signal?.addEventListener("abort", () => xhr.abort());
    xhr.send(form);
  });

  return {
    asset: {
      public_id: data.public_id,
      secure_url: data.secure_url,
      width: data.width,
      height: data.height,
      format: data.format,
      resource_type: data.resource_type,
      bytes: data.bytes,
    },
    duration: data.duration || 0,
  };
}
