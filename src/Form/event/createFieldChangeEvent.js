import getFieldUtils from '../../core/getFieldUtils';
import get from 'lodash/get';

const createFieldChangeEvent =
  formContextRef =>
  async ({ id, defaultValue, ...fieldProps }) => {
    const { setFormState, initFormData, getInitFormData, emitter } = formContextRef.current;
    const { getField } = getFieldUtils(formContextRef);
    getField(id, async field => {
      field.setInfo(fieldProps);
      let didAssignValue = false;
      (() => {
        if (field.value !== void 0) {
          return;
        }
        const source = typeof getInitFormData === 'function' ? getInitFormData() : initFormData;
        const groupList = field.groupName && source ? get(source, field.groupName) : null;
        const beyondList = Array.isArray(groupList) && field.groupIndex != null && field.groupIndex >= groupList.length;
        const pendingStore = formContextRef.current.pendingStore;
        const pendingValue = pendingStore && pendingStore.getValueForField(field);
        if (!beyondList && pendingValue && pendingValue.found) {
          field.setFieldValue(pendingValue.value);
          didAssignValue = true;
          return;
        }
        const fieldInitData = field.getValueFromFormData(source);
        if (!beyondList && fieldInitData !== undefined && fieldInitData !== null) {
          field.setFieldValue(fieldInitData);
          didAssignValue = true;
          return;
        }
        if (defaultValue !== void 0) {
          field.setFieldValue(defaultValue);
          didAssignValue = true;
        }
      })();
      setFormState(formState => {
        const newState = new Map(formState);
        newState.set(id, field);
        return newState;
      });

      // 仅首次赋值时同步到控件；已有值时再发 input 会在父级重渲染 + 不稳定 props 时形成更新死循环
      if (didAssignValue && field.value !== void 0) {
        emitter.emit(`form-field:input:${field.id}`, { value: field.value });
      }
      emitter.emit(`form:field:ready`, field);
    });
  };

export default createFieldChangeEvent;
