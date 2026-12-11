/**
 * 数字 id 作为嵌套 map key（非 GroupList 下标）时，
 * getFormData / 提交结果应保留原 id，而不是变成稀疏数组再被压扁。
 *
 * 对照：下方 GroupList 仍使用真正的数组。
 */
const { default: ReactForm, useField, useSubmit, useReset, useFormApi, GroupList } = _ReactForm;
const { useState } = React;
const { Button, Space, Card, Input: AntInput, Typography, Alert, Switch, Checkbox, Divider } = antd;
const { Text, Paragraph } = Typography;

const QUESTION_IDS = ['99', '2822', '10001'];

const Input = props => {
  const fieldProps = useField(props);
  const isError = fieldProps.errState === 2;
  return (
    <div style={{ marginBottom: 8, minWidth: 160 }}>
      <div style={{ marginBottom: 4 }}>
        <Text type={isError ? 'danger' : undefined} style={{ fontSize: 12 }}>
          {fieldProps.label}
        </Text>
      </div>
      <AntInput
        ref={fieldProps.fieldRef}
        value={fieldProps.value ?? ''}
        onChange={e => fieldProps.onChange(e.target.value)}
        onBlur={fieldProps.triggerValidate}
        status={isError ? 'error' : undefined}
        size="small"
      />
    </div>
  );
};

const CheatSwitch = ({ name, label }) => {
  const fieldProps = useField({ name, label });
  return (
    <div style={{ marginBottom: 8 }}>
      <Text style={{ marginRight: 8, fontSize: 12 }}>{label}</Text>
      <Switch checked={!!fieldProps.value} onChange={checked => fieldProps.onChange(checked)} />
    </div>
  );
};

const CheatTypes = ({ name, label }) => {
  const fieldProps = useField({ name, label });
  const value = Array.isArray(fieldProps.value) ? fieldProps.value : [];
  return (
    <div style={{ marginBottom: 8 }}>
      <Text style={{ display: 'block', marginBottom: 4, fontSize: 12 }}>{label}</Text>
      <Checkbox.Group
        options={[
          { label: '读题', value: 'read' },
          { label: '切屏', value: 'leave' },
          { label: '代答', value: 'proxy' }
        ]}
        value={value}
        onChange={next => fieldProps.onChange(next)}
      />
    </div>
  );
};

const SnapshotPanel = () => {
  const { openApi } = useFormApi();
  const [snap, setSnap] = useState(null);
  return (
    <div style={{ marginTop: 12 }}>
      <Button
        size="small"
        onClick={() => {
          const data = openApi.getFormData();
          setSnap(data);
        }}>
        读取 getFormData
      </Button>
      {snap ? (
        <pre style={{ marginTop: 8, padding: 8, background: '#f6f8fa', fontSize: 12, overflow: 'auto' }}>
          {JSON.stringify(snap, null, 2)}
        </pre>
      ) : null}
      {snap?.feedback?.marks ? (
        <Paragraph style={{ marginTop: 8, marginBottom: 0 }}>
          <Text type={Array.isArray(snap.feedback.marks) ? 'danger' : 'success'}>
            marks 类型：{Array.isArray(snap.feedback.marks) ? 'Array（异常）' : 'Object（期望）'}；keys=
            {Object.keys(snap.feedback.marks).join(', ')}
          </Text>
        </Paragraph>
      ) : null}
    </div>
  );
};

const SubmitButton = ({ children }) => {
  const { isLoading, onClick } = useSubmit();
  return (
    <Button type="primary" loading={isLoading} onClick={onClick}>
      {children}
    </Button>
  );
};

const ResetButton = () => {
  const { onClick } = useReset();
  return <Button onClick={onClick}>重置</Button>;
};

const NumericMapPathExample = () => {
  const [lastSubmit, setLastSubmit] = useState(null);
  return (
    <Card title="数字 id map path">
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        message="字段名使用 feedback.marks.{questionId}.… 时，提交结果应保留 questionId 作为对象 key"
      />
      <ReactForm
        data={{
          feedback: {
            marks: {
              99: { isCheat: true, cheatType: ['read'], note: '题目 99' },
              2822: { isCheat: false, cheatType: [], note: '' }
            }
          },
          reviewers: [{ name: '审核员 A' }]
        }}
        onSubmit={async data => {
          setLastSubmit(data);
        }}>
        {QUESTION_IDS.map(id => (
          <Card key={id} size="small" title={`题目 id=${id}`} style={{ marginBottom: 12 }}>
            <CheatSwitch name={`feedback.marks.${id}.isCheat`} label="作弊嫌疑" />
            <CheatTypes name={`feedback.marks.${id}.cheatType`} label="标记类型" />
            <Input name={`feedback.marks.${id}.note`} label="备注" />
          </Card>
        ))}

        <Divider />
        <Text strong>对照：GroupList 仍为数组</Text>
        <GroupList name="reviewers" defaultLength={1} reverseOrder={false}>
          {({ index, onRemove }) => (
            <Space style={{ display: 'flex', marginTop: 8 }} align="end">
              <Text style={{ fontSize: 12 }}>审核员 {index + 1}</Text>
              <Input name="name" label="姓名" />
              <Button size="small" danger onClick={onRemove}>
                删
              </Button>
            </Space>
          )}
        </GroupList>

        <Space style={{ marginTop: 16 }}>
          <SubmitButton>提交</SubmitButton>
          <ResetButton />
        </Space>
        <SnapshotPanel />
      </ReactForm>

      {lastSubmit ? (
        <Alert
          style={{ marginTop: 16 }}
          type={Array.isArray(lastSubmit.feedback?.marks) ? 'error' : 'success'}
          showIcon
          message="最近一次提交"
          description={
            <pre style={{ margin: 0, fontSize: 12 }}>{JSON.stringify(lastSubmit, null, 2)}</pre>
          }
        />
      ) : null}
    </Card>
  );
};

render(<NumericMapPathExample />);
