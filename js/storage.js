const prefix = "family-dashboard:";

export function load(key) {
  try {
    const value = localStorage.getItem(prefix + key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.warn("无法读取本地缓存", error);
    return null;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value));
  } catch (error) {
    console.warn("无法保存本地缓存", error);
  }
}
