const HOST =
  typeof window !== 'undefined' && window.location?.hostname
    ? window.location.hostname
    : 'localhost';

const API_BASE =
  process.env.REACT_APP_API_BASE || `http://${HOST}:8080/api/pathfinding`;

async function requestJson(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch (err) {
    throw new Error(
      `Không kết nối được Backend tại ${API_BASE} (${err.message || 'Network error'}). Hãy chắc chắn Backend Spring Boot đang chạy ở cổng 8080.`
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Lỗi từ máy chủ (${response.status})`);
  }
  return data;
}

export async function solvePathfinding(payload) {
  return requestJson(`${API_BASE}/solve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function comparePathfinding(payload) {
  return requestJson(`${API_BASE}/compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function fetchPresetMaps() {
  return requestJson(`${API_BASE}/presets`);
}
