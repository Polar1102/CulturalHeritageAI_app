import type { BackendUploadResponse, RecognitionUpload } from "@/types";
import { Platform } from "react-native";

import { request } from "./client";
import { API_ENDPOINTS } from "./config";

async function createImageForm(payload: RecognitionUpload) {
  const form = new FormData();
  const mimeToExtension: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };
  if (Platform.OS === "web") {
    const response = await fetch(payload.uri);
    if (!response.ok) throw new Error("无法读取待上传的图片");
    const blob = await response.blob();
    const extension = mimeToExtension[blob.type] ?? "jpg";
    form.append("file", blob, payload.fileName ?? `heritage-image.${extension}`);
    return form;
  }
  const extension = payload.uri.match(/\.(jpe?g|png|webp|gif)(?:[?#]|$)/i)?.[1].toLowerCase();
  const mimeType = payload.mimeType ??
    (extension && !/^jpe?g$/.test(extension) ? `image/${extension}` : "image/jpeg");
  form.append(
    "file",
    {
      name: payload.fileName ?? `heritage-image.${mimeToExtension[mimeType] ?? "jpg"}`,
      type: mimeType,
      uri: payload.uri,
    } as unknown as Blob,
  );
  return form;
}

export const uploadApi = {
  async image(payload: RecognitionUpload) {
    const response = await request<BackendUploadResponse>({
      data: await createImageForm(payload),
      method: "POST",
      url: API_ENDPOINTS.upload,
    });
    if (!response.url) throw new Error("后端上传接口未返回图片地址");
    return response.url;
  },
};
