import React, { useEffect, useState } from 'react';
import { Table, Input, Spin, message } from 'antd';
import axios from 'axios';

const { Search } = Input;
const HARBOR_API = 'http://mingpower.cn:8866/api/v2.0/projects'; // 替换为你的Harbor API地址

const HarborRepoList = () => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRepos = async (searchVal = '') => {
    setLoading(true);
    try {
      const res = await axios.get(HARBOR_API, {
        params: searchVal ? { name: searchVal } : {},
        auth: {
          username: 'your-username', // Harbor用户名
          password: 'your-password', // Harbor密码
        },
      });
      setRepos(res.data);
    } catch (err) {
      message.error('获取仓库列表失败');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRepos();
  }, []);

  const columns = [
    { title: '项目名称', dataIndex: 'name', key: 'name' },
    { title: '公开', dataIndex: 'public', key: 'public', render: val => (val ? '是' : '否') },
    { title: '创建时间', dataIndex: 'creation_time', key: 'creation_time' },
  ];

  return (
    <div style={{ padding: 24 }}>
      <h2>Harbor 仓库列表</h2>
      <Search
        placeholder="输入项目名称搜索"
        enterButton="搜索"
        onSearch={val => fetchRepos(val)}
        style={{ width: 300, marginBottom: 16 }}
      />
      <Spin spinning={loading}>
        <Table rowKey="project_id" columns={columns} dataSource={repos} pagination={{ pageSize: 10 }} />
      </Spin>
    </div>
  );
};

export default HarborRepoList;
