/**
 * 解析表单字段 path。
 * - GroupList 使用的 `name["0"]` / `name['0']`：标记为数组下标
 * - 点分路径中的纯数字段（如 marks.2822）：一律当作对象 key，避免 lodash/set 建成稀疏数组
 */
export const parseFormPath = path => {
  const str = String(path || '');
  const parts = [];
  let i = 0;
  while (i < str.length) {
    if (str[i] === '.') {
      i += 1;
      continue;
    }
    if (str[i] === '[') {
      const close = str.indexOf(']', i);
      if (close === -1) {
        break;
      }
      const inner = str.slice(i + 1, close);
      const doubleQuoted = /^"([^"]*)"$/.exec(inner);
      const singleQuoted = /^'([^']*)'$/.exec(inner);
      if (doubleQuoted) {
        parts.push({ key: doubleQuoted[1], asArrayIndex: /^\d+$/.test(doubleQuoted[1]) });
      } else if (singleQuoted) {
        parts.push({ key: singleQuoted[1], asArrayIndex: /^\d+$/.test(singleQuoted[1]) });
      } else if (/^\d+$/.test(inner)) {
        parts.push({ key: inner, asArrayIndex: true });
      } else {
        parts.push({ key: inner, asArrayIndex: false });
      }
      i = close + 1;
      continue;
    }
    let j = i;
    while (j < str.length && str[j] !== '.' && str[j] !== '[') {
      j += 1;
    }
    parts.push({ key: str.slice(i, j), asArrayIndex: false });
    i = j;
  }
  return parts;
};

/**
 * 按表单 path 语义写入：仅 GroupList 风格的 ["n"] 创建数组，其余数字段保持对象 map。
 */
export const formSet = (object, path, value) => {
  if (!object || !path) {
    return object;
  }
  const parts = parseFormPath(path);
  if (parts.length === 0) {
    return object;
  }
  let cur = object;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const { key } = parts[i];
    const next = parts[i + 1];
    const existing = cur[key];
    if (existing == null || typeof existing !== 'object') {
      cur[key] = next.asArrayIndex ? [] : {};
    }
    cur = cur[key];
  }
  const last = parts[parts.length - 1];
  cur[last.key] = value;
  return object;
};

export default formSet;
