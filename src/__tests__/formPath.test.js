import { formSet, parseFormPath } from '../core/formPath';

describe('parseFormPath', () => {
  test('点分路径全部为对象 key（含纯数字段）', () => {
    expect(parseFormPath('feedback.marks.2822.isCheat')).toEqual([
      { key: 'feedback', asArrayIndex: false },
      { key: 'marks', asArrayIndex: false },
      { key: '2822', asArrayIndex: false },
      { key: 'isCheat', asArrayIndex: false }
    ]);
  });

  test('GroupList 风格 ["n"] 标记为数组下标', () => {
    expect(parseFormPath('users["0"].title')).toEqual([
      { key: 'users', asArrayIndex: false },
      { key: '0', asArrayIndex: true },
      { key: 'title', asArrayIndex: false }
    ]);
  });

  test('单引号下标与无引号下标', () => {
    expect(parseFormPath("items['1'].name")).toEqual([
      { key: 'items', asArrayIndex: false },
      { key: '1', asArrayIndex: true },
      { key: 'name', asArrayIndex: false }
    ]);
    expect(parseFormPath('items[2].name')).toEqual([
      { key: 'items', asArrayIndex: false },
      { key: '2', asArrayIndex: true },
      { key: 'name', asArrayIndex: false }
    ]);
  });
});

describe('formSet', () => {
  test('纯数字 path 段写入对象 map，不生成稀疏数组', () => {
    const data = {};
    formSet(data, 'feedback.marks.2822.isCheat', true);
    formSet(data, 'feedback.marks.99.cheatType', ['read']);
    expect(Array.isArray(data.feedback.marks)).toBe(false);
    expect(data.feedback.marks).toEqual({
      2822: { isCheat: true },
      99: { cheatType: ['read'] }
    });
  });

  test('GroupList path 仍写入真正的数组', () => {
    const data = {};
    formSet(data, 'users["0"].title', 'a');
    formSet(data, 'users["1"].title', 'b');
    expect(Array.isArray(data.users)).toBe(true);
    expect(data.users).toEqual([{ title: 'a' }, { title: 'b' }]);
  });

  test('数组行内的数字 map key 保持对象', () => {
    const data = {};
    formSet(data, 'users["0"].marks.99.flag', true);
    expect(Array.isArray(data.users)).toBe(true);
    expect(Array.isArray(data.users[0].marks)).toBe(false);
    expect(data.users[0].marks).toEqual({ 99: { flag: true } });
  });

  test('空 path 不改动对象', () => {
    const data = { a: 1 };
    expect(formSet(data, '', 'x')).toBe(data);
    expect(data).toEqual({ a: 1 });
  });
});
