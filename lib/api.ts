const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://127.0.0.1:8000";

type ApiErrorPayload = {
  detail?: string;
  message?: string;
};

export type UploadResponse = {
  status: "stored";
  hash: string;
  stored_path: string;
  ext: string;
};

export type VerifyResponse = {
  status: "verified";
  hash: string;
  input_file: string;
  image_check_total_urls: number;
  image_check_broken_count: number;
  image_check_report: string;
};

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    return (await response.json()) as T;
  }

  let message = `Request failed with status ${response.status}`;
  try {
    const data = (await response.json()) as ApiErrorPayload;
    message = data.detail || data.message || message;
  } catch {
    // response body not JSON, keep default message
  }

  throw new Error(message);
}

const FILES_BASE_PATH = "/api/v1/files/files";

export async function uploadSpreadsheet(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}${FILES_BASE_PATH}/upload`, {
    method: "POST",
    body: formData,
  });

  return handleResponse<UploadResponse>(response);
}

export async function verifySpreadsheet(
  hash?: string
): Promise<VerifyResponse> {
  const url = new URL(`${API_BASE_URL}${FILES_BASE_PATH}/verify`);
  if (hash) {
    url.searchParams.set("hash", hash);
  }

  const response = await fetch(url.toString(), {
    method: "POST",
  });
  console.log("verifySpreadsheet response:", response);
  return handleResponse<VerifyResponse>(response);
}
