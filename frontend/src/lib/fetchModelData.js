export const BASE_URL = "https://photo-sharing-backend-l8ki.onrender.com";
// Khi nào đẩy lên GitHub/StackBlitz thì đổi dòng trên thành link Render:
// const BASE_URL = "https://photo-sharing-backend-l8ki.onrender.com";

function getAuthHeaders(extraHeaders = {}) {
  const token = localStorage.getItem("token");
  const headers = { ...extraHeaders };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}
export function uploadFile(url, formData){
  const fullUrl = url.startsWith("http")? url:`${BASE_URL}${url}`;
  return fetch(fullUrl,{
    method:"POST",
    headers: getAuthHeaders(),
    body:formData,
  }).then(async(response)=>{
    if (!response.ok){
      const message=await response.text();
      const error=new Error(message||`Lỗi HTTP! Mã trạng thái: ${response.status}`);
      error.status=response.status;
      throw error;
    }
    return response.json();
  });
}
function fetchModel(url) {
  const fullUrl = url.startsWith("http") ? url : `${BASE_URL}${url}`;
  return fetch(fullUrl, {
    headers: getAuthHeaders(),
  }).then(async (response) => {
    if (!response.ok) {
      const message = await response.text();
      const error = new Error(message || `Lỗi HTTP! Mã trạng thái: ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return response.json();
  });
}

export function postData(url, body = {}) {
  const fullUrl = url.startsWith("http") ? url : `${BASE_URL}${url}`;
  return fetch(fullUrl, {
    method: "POST",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  }).then(async (response) => {
    if (!response.ok) {
      const message = await response.text();
      const error = new Error(message || `Lỗi HTTP! Mã trạng thái: ${response.status}`);
      error.status = response.status;
      throw error;
    }
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return response.json();
    }
    return response.text();
  });
}

export default fetchModel;
