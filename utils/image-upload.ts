import * as ImagePicker from "expo-image-picker";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export type ValidatedImagePick =
  | { asset: ImagePicker.ImagePickerAsset; canceled: false; error?: never }
  | { asset?: never; canceled: true; error?: string };

function inferSupportedExtension(asset: ImagePicker.ImagePickerAsset) {
  const source = `${asset.fileName ?? ""} ${asset.uri}`.toLowerCase();
  return ALLOWED_EXTENSIONS.some((extension) => source.includes(extension));
}

export function validateImageAsset(asset: ImagePicker.ImagePickerAsset, maxBytes = MAX_IMAGE_BYTES): string | null {
  if (!asset.uri) return "未读取到有效图片，请重新选择";
  if (asset.fileSize && asset.fileSize > maxBytes) {
    return `图片不能超过 ${maxBytes / (1024 * 1024)} MB`;
  }
  if (asset.width <= 0 || asset.height <= 0) return "图片尺寸无效，请重新选择";
  if (asset.mimeType && !ALLOWED_MIME_TYPES.has(asset.mimeType.toLowerCase())) {
    return "仅支持 JPG、PNG 或 WebP 图片";
  }
  if (!asset.mimeType && asset.fileName && !inferSupportedExtension(asset)) {
    return "仅支持 JPG、PNG 或 WebP 图片";
  }
  return null;
}

export async function pickValidatedImage(
  options: ImagePicker.ImagePickerOptions = {},
  maxBytes = MAX_IMAGE_BYTES,
): Promise<ValidatedImagePick> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return { canceled: true, error: "请允许访问相册后再选择图片" };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: false,
    mediaTypes: ["images"],
    quality: 0.9,
    ...options,
  });
  if (result.canceled) return { canceled: true };

  const asset = result.assets[0];
  const error = validateImageAsset(asset, maxBytes);
  if (error) return { canceled: true, error };
  return { asset, canceled: false };
}

export function pickRecognitionImage() {
  return pickValidatedImage({ quality: 1 }, 8 * 1024 * 1024);
}
